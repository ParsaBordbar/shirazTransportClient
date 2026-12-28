// Microphone capture for the on-device voice input (TinyASR).
//
// The mic runs at the device's own sample rate — a 16 kHz AudioContext on a
// 48 kHz input yields silence on some setups — and this AudioWorklet
// resamples it to the 16 kHz mono Float32 PCM the model expects: linear
// interpolation over a 3-tap average, delivered in 40 ms chunks.
// Verbatim from the verified spike (public/voice-spike.html).

export interface MicHandle {
  stream: MediaStream;
  ctx: AudioContext;
}

interface OpenMicOptions {
  /**
   * Raw constraints (echoCancellation / noiseSuppression / autoGainControl
   * off) match how the model was trained. Some setups only deliver sound
   * with the browser's own processing, so the caller retries with false.
   */
  raw: boolean;
  /** 16 kHz mono PCM chunks; the buffer is only valid until the call returns. */
  onChunk: (chunk: Float32Array) => void;
}

const RESAMPLER = `class P extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.t=0;this.p=0;this.q=0;this.o=[]}
process(i){const c=i[0][0];if(!c)return true;const r=this.r,n=c.length,x=new Float32Array(n);
for(let j=0;j<n;j++){const a=j>0?c[j-1]:this.p,b=c[j],d=j+1<n?c[j+1]:c[j];x[j]=r>=2?(a+b+d)/3:b}
let t=this.t;while(t<n-1){const k=Math.floor(t),f=t-k,a=k<0?this.q:x[k];this.o.push(a+(x[k+1]-a)*f);t+=r}
this.t=t-n;this.p=c[n-1];this.q=x[n-1];
if(this.o.length>=640){const o=Float32Array.from(this.o);this.o=[];this.port.postMessage(o,[o.buffer])}return true}}
registerProcessor("p",P)`;

export async function openMic({
  raw,
  onChunk,
}: OpenMicOptions): Promise<MicHandle> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: raw
      ? {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        }
      : true,
  });

  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule(
    URL.createObjectURL(new Blob([RESAMPLER], { type: "text/javascript" })),
  );
  const src = ctx.createMediaStreamSource(stream);
  const node = new AudioWorkletNode(ctx, "p");
  node.port.onmessage = (ev) => onChunk(ev.data as Float32Array);
  src.connect(node);
  if (ctx.state === "suspended") await ctx.resume();

  return { stream, ctx };
}

export function closeMic(mic: MicHandle): void {
  mic.stream.getTracks().forEach((t) => t.stop());
  void mic.ctx.close();
}
