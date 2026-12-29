// Voice engine: the single TinyASR worker + microphone session shared by the
// app (only the station picker uses it today). The model loads once per page
// load and stays in worker memory; every activation is just a mic open plus
// a recognition session. React binds through useVoiceInput; the engine is
// framework-free and StrictMode-safe (idempotent cancel, singleton worker).

import { useCallback, useEffect, useState } from "react";
import { closeMic, openMic, type MicHandle } from "./micRecorder";
import type { VoiceState, WorkerRequest, WorkerResponse } from "./protocol";

/** Persian, user-facing message for a raw failure. */
const humanizeError = (message: string): string => {
  const m = message.toLowerCase();
  if (m.includes("notallowed") || m.includes("permission"))
    return "دسترسی به میکروفون داده نشد؛ از تنظیمات مرورگر اجازه دهید و دوباره تلاش کنید.";
  if (m.includes("notfound")) return "میکروفونی روی این دستگاه پیدا نشد.";
  if (m.includes("http 404") || m.includes("unexpected html"))
    return "فایل مدل صوتی روی سرور یافت نشد؛ بعداً دوباره تلاش کنید.";
  if (m.includes("network") || m.includes("failed to fetch"))
    return "دانلود مدل صوتی ناموفق بود؛ اتصال اینترنت را بررسی کنید.";
  return "ورود صوتی با خطا مواجه شد.";
};

class VoiceEngine {
  private state: VoiceState = {
    status: "idle",
    progress: null,
    transcript: "",
    error: null,
  };
  private listeners = new Set<(state: VoiceState) => void>();
  private worker: Worker | null = null;
  private mic: MicHandle | null = null;
  private modelReady = false;
  private preparing: Promise<void> | null = null;
  private resolvePrepare: (() => void) | null = null;
  private rejectPrepare: ((reason: Error) => void) | null = null;
  private resolveResult: ((text: string) => void) | null = null;

  readonly supported =
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof WebAssembly?.instantiate === "function" &&
    typeof window !== "undefined" &&
    typeof window.AudioWorkletNode === "function" &&
    typeof window.DecompressionStream === "function";

  subscribe(listener: (state: VoiceState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private patch(next: Partial<VoiceState>): void {
    this.state = { ...this.state, ...next };
    for (const listener of this.listeners) listener(this.state);
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL("./tinyasr.worker.ts", import.meta.url),
        {
          type: "module",
        },
      );
      this.worker.addEventListener(
        "message",
        (ev: MessageEvent<WorkerResponse>) => this.onMessage(ev.data),
      );
      this.worker.addEventListener("error", () => this.fail("worker error"));
    }
    return this.worker;
  }

  private send(request: WorkerRequest): void {
    this.ensureWorker().postMessage(request);
  }

  /**
   * First use only: download + instantiate the model (~32 MB download, then
   * a few seconds loading it into wasm memory). Resolves when ready.
   */
  prepare(): Promise<void> {
    if (this.modelReady) return Promise.resolve();
    if (!this.preparing) {
      this.patch({
        status: "loading",
        progress: 0,
        transcript: "",
        error: null,
      });
      this.send({ type: "load" });
      this.preparing = new Promise<void>((resolve, reject) => {
        this.resolvePrepare = resolve;
        this.rejectPrepare = reject;
      });
    }
    return this.preparing;
  }

  /** Open the mic and start recognizing. Errors surface through state. */
  async listen(): Promise<void> {
    if (!this.modelReady) {
      this.fail("model-not-ready");
      return;
    }
    this.patch({ status: "listening", transcript: "", error: null });
    this.send({ type: "start" });
    const onChunk = (chunk: Float32Array) => {
      this.worker?.postMessage({ type: "audio", chunk }, [chunk.buffer]);
    };
    try {
      this.mic = await openMic({ raw: true, onChunk });
    } catch {
      // Some setups only deliver sound with the browser's own processing
      // (gain control etc.); retry that way before giving up.
      try {
        this.mic = await openMic({ raw: false, onChunk });
      } catch (err) {
        this.send({ type: "cancel" });
        this.fail(
          err instanceof Error ? `${err.name}: ${err.message}` : String(err),
        );
        return;
      }
    }
  }

  /** Stop the mic and resolve with the final transcript. */
  finish(): Promise<string> {
    if (!this.mic) return Promise.resolve("");
    closeMic(this.mic);
    this.mic = null;
    this.patch({ status: "decoding" });
    this.send({ type: "stop" });
    return new Promise<string>((resolve) => {
      this.resolveResult = resolve;
    });
  }

  cancel(): void {
    if (!this.worker && !this.mic) return;
    if (this.mic) {
      closeMic(this.mic);
      this.mic = null;
    }
    this.send({ type: "cancel" });
    this.resolveResult?.("");
    this.resolveResult = null;
    this.patch({ status: "idle", transcript: "", progress: null });
  }

  /** Clear transcript/error without touching an ongoing session. */
  reset(): void {
    if (this.mic) return;
    this.patch({ status: "idle", transcript: "", error: null, progress: null });
  }

  get currentState(): VoiceState {
    return this.state;
  }

  get isModelReady(): boolean {
    return this.modelReady;
  }

  private onMessage(m: WorkerResponse): void {
    if (m.type === "progress") {
      this.patch({ progress: m.value });
    } else if (m.type === "phase") {
      // The wasm-memory load of the pack: seconds with no byte progress.
      if (m.text === "loading-model") this.patch({ progress: 1 });
    } else if (m.type === "ready") {
      this.modelReady = true;
      this.preparing = null;
      this.patch({ status: "idle", progress: null });
      this.resolvePrepare?.();
      this.resolvePrepare = null;
      this.rejectPrepare = null;
    } else if (m.type === "transcript") {
      const text = [m.committed, m.partial].filter(Boolean).join(" ");
      this.patch({ transcript: text });
    } else if (m.type === "result") {
      this.patch({ status: "idle", transcript: m.text });
      this.resolveResult?.(m.text);
      this.resolveResult = null;
    } else if (m.type === "cancelled") {
      this.resolveResult?.("");
      this.resolveResult = null;
    } else if (m.type === "error") {
      this.fail(m.message);
    }
  }

  private fail(message: string): void {
    console.error("[voice]", message);
    if (this.mic) {
      closeMic(this.mic);
      this.mic = null;
    }
    const error = humanizeError(message);
    if (this.preparing && !this.modelReady) {
      this.preparing = null;
      this.rejectPrepare?.(new Error(error));
      this.resolvePrepare = null;
      this.rejectPrepare = null;
    }
    this.resolveResult?.("");
    this.resolveResult = null;
    this.patch({ status: "error", error, progress: null });
  }
}

const engine = new VoiceEngine();

export interface UseVoiceInput extends VoiceState {
  supported: boolean;
  modelReady: boolean;
  prepare: () => Promise<void>;
  listen: () => Promise<void>;
  finish: () => Promise<string>;
  cancel: () => void;
  reset: () => void;
}

export function useVoiceInput(): UseVoiceInput {
  const [state, setState] = useState<VoiceState>(engine.currentState);

  useEffect(() => engine.subscribe(setState), []);
  // If the picker unmounts mid-recording (route change), stop the mic.
  useEffect(() => () => engine.cancel(), []);

  return {
    ...state,
    supported: engine.supported,
    modelReady: engine.isModelReady,
    prepare: useCallback(() => engine.prepare(), []),
    listen: useCallback(() => engine.listen(), []),
    finish: useCallback(() => engine.finish(), []),
    cancel: useCallback(() => engine.cancel(), []),
    reset: useCallback(() => engine.reset(), []),
  };
}
