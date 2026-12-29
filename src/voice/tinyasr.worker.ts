// TinyASR WebAssembly worker: owns the speech engine so the ~32 MB model
// download and every decode stay off the main thread. Vendored assets and
// the pinned upstream revision live in public/vendor/tinyasr/ (README there).
// The exports used here — and the whole streaming flow — come from the
// upstream web demo, as extracted in public/voice-spike.html.

import type { WorkerRequest, WorkerResponse } from "./protocol";

const BASE = "/vendor/tinyasr/";
// The en-fa pack recognizes either; the app's users speak Persian.
const LANG = "fa";
// Greedy decoding: the upstream demo measures beam 4 ~20% slower in wasm.
const BEAM = 1;

interface TinyasrExports {
  memory: WebAssembly.Memory;
  tinyasr_alloc(bytes: number): number;
  tinyasr_dealloc(ptr: number, bytes: number): void;
  tinyasr_load(
    model: number,
    modelBytes: number,
    vad: number,
    vadBytes: number,
    err: number,
    errBytes: number,
  ): number;
  tinyasr_session_new(
    model: number,
    lang: number,
    clock: number,
    beam: number,
    flags: number,
    err: number,
    errBytes: number,
  ): number;
  tinyasr_session_push(session: number, pcm: number, samples: number): number;
  tinyasr_session_finish(session: number): number;
  tinyasr_session_free(session: number): void;
  tinyasr_clock(): number;
}

interface Word {
  text: string;
  start?: number;
  join?: boolean;
}
type AsrEvent =
  | { type: "commit"; words: Word[] }
  | { type: "replace"; words: Word[] }
  | { type: "partial"; open: Word[]; tail: Word[] };

// The DOM lib types `self` as Window; the worker scope posts differently.
const scope = self as unknown as {
  postMessage: (message: WorkerResponse) => void;
  addEventListener: (
    type: "message",
    listener: (ev: MessageEvent<WorkerRequest>) => void,
  ) => void;
};
const post = (message: WorkerResponse) => scope.postMessage(message);

let ex: TinyasrExports | null = null;
let model = 0;
let session = 0;
let committed: Word[] = [];
let partial: Word[] = [];
let loading: Promise<void> | null = null;

const bytes = () => new Uint8Array(ex!.memory.buffer);

function cstr(p: number): string {
  const m = bytes();
  let e = p;
  while (m[e]) e++;
  return new TextDecoder().decode(m.slice(p, e));
}

function put(b: Uint8Array): [number, number] {
  const p = ex!.tinyasr_alloc(b.length);
  bytes().set(b, p);
  return [p, b.length];
}

const drop = ([p, n]: [number, number]) => ex!.tinyasr_dealloc(p, n);

function withPcm(a: Float32Array, f: (p: number) => number): number {
  const p = ex!.tinyasr_alloc(a.length * 4);
  new Float32Array(ex!.memory.buffer, p, a.length).set(a);
  try {
    return f(p);
  } finally {
    ex!.tinyasr_dealloc(p, a.length * 4);
  }
}

// Packs are stored gzip-compressed; a plain file (or a server that already
// unpacked it via Content-Encoding) passes through unchanged.
async function gunzip(buf: ArrayBuffer): Promise<ArrayBuffer> {
  const head = new Uint8Array(buf, 0, 2);
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buf;
  return new Response(
    new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).arrayBuffer();
}

async function fetchAsset(
  name: string,
  onProgress?: (done: number, total: number) => void,
): Promise<ArrayBuffer> {
  // Older deployments returned the SPA shell for missing binaries. Use a
  // separate cache key only on affected devices to preserve offline use.
  const isHtml = (response: Response) =>
    response.headers.get("content-type")?.includes("text/html");
  let res = await fetch(BASE + name);
  if (res.ok && isHtml(res)) {
    res = await fetch(BASE + name + "?recovery=1");
    if (res.ok && isHtml(res)) throw new Error(`${name}: unexpected HTML`);
  }
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  if (!res.body || !onProgress) return res.arrayBuffer();

  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let done = 0;
  let reported = -Infinity;
  for (;;) {
    const step = await reader.read();
    if (step.done) break;
    parts.push(step.value);
    done += step.value.length;
    if (done - reported >= 262144) {
      reported = done;
      onProgress(done, total);
    }
  }
  onProgress(done, total || done);
  return new Blob(parts).arrayBuffer();
}

async function loadEngine(): Promise<void> {
  if (!loading) {
    loading = (async () => {
      post({ type: "phase", text: "downloading-engine" });
      // Relaxed-SIMD build where the browser has it (same results, faster).
      const relaxed = await fetchAsset("tinyasr-relaxed.wasm").catch(
        () => null,
      );
      const wasmBuf =
        relaxed && WebAssembly.validate(relaxed)
          ? relaxed
          : await fetchAsset("tinyasr.wasm");

      post({ type: "phase", text: "downloading-model" });
      const [modelBuf, vadBuf] = await Promise.all([
        fetchAsset("en-fa.tzf.gz", (done, total) =>
          post({ type: "progress", value: total ? done / total : 0 }),
        ),
        fetchAsset("silero_vad.onnx.gz"),
      ]);

      post({ type: "phase", text: "instantiating" });
      ex = (
        await WebAssembly.instantiate(wasmBuf, {
          env: { now: () => performance.now() / 1000 },
        })
      ).instance.exports as unknown as TinyasrExports;

      post({ type: "phase", text: "loading-model" });
      const pack = put(new Uint8Array(await gunzip(modelBuf)));
      const vad = put(new Uint8Array(await gunzip(vadBuf)));
      const err = ex.tinyasr_alloc(256);
      model = ex.tinyasr_load(pack[0], pack[1], vad[0], vad[1], err, 256);
      drop(pack);
      drop(vad);
      const message = cstr(err);
      ex.tinyasr_dealloc(err, 256);
      if (!model) throw new Error(message || "tinyasr_load failed");
    })();
    // A failed load must stay retryable: drop the cached rejection.
    loading.catch(() => {
      loading = null;
    });
  }
  await loading;
}

function drain(json: number): void {
  if (!json) return;
  const events = JSON.parse(cstr(json)) as AsrEvent[];
  for (const event of events) {
    if (event.type === "commit") {
      committed.push(...event.words);
      partial = [];
    } else if (event.type === "replace") {
      committed = event.words.slice();
      partial = [];
    } else {
      partial = [...event.open, ...event.tail];
    }
  }
  post({
    type: "transcript",
    committed: committed.map((w) => w.text).join(" "),
    partial: partial.map((w) => w.text).join(" "),
  });
}

function startSession(): void {
  if (!ex || !model) throw new Error("model-not-loaded");
  freeSession(false);
  const lang = put(new TextEncoder().encode(LANG + "\0"));
  const err = ex.tinyasr_alloc(512);
  bytes()[err] = 0;
  session = ex.tinyasr_session_new(
    model,
    lang[0],
    ex.tinyasr_clock(),
    BEAM,
    0,
    err,
    512,
  );
  const message = cstr(err);
  drop(lang);
  ex.tinyasr_dealloc(err, 512);
  if (!session) throw new Error(message || "tinyasr_session_new failed");
  committed = [];
  partial = [];
}

function freeSession(finish: boolean): string {
  if (!session || !ex) return "";
  let text = "";
  if (finish) {
    drain(ex.tinyasr_session_finish(session));
    text = committed.map((w) => w.text).join(" ");
  }
  ex.tinyasr_session_free(session);
  session = 0;
  return text;
}

scope.addEventListener("message", (ev) => {
  void (async () => {
    const m = ev.data;
    try {
      if (m.type === "load") {
        await loadEngine();
        post({ type: "ready" });
      } else if (m.type === "start") {
        startSession();
      } else if (m.type === "audio") {
        if (session && ex) {
          drain(
            withPcm(m.chunk, (p) =>
              ex!.tinyasr_session_push(session, p, m.chunk.length),
            ),
          );
        }
      } else if (m.type === "stop") {
        post({ type: "result", text: freeSession(true) });
      } else if (m.type === "cancel") {
        freeSession(false);
        committed = [];
        partial = [];
        post({ type: "cancelled" });
      }
    } catch (err) {
      post({
        type: "error",
        message: err instanceof Error ? err.message : String(err),
      });
    }
  })();
});
