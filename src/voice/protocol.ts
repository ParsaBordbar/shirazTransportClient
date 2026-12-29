// Message protocol between the voice UI (voiceEngine.ts, main thread) and
// the TinyASR worker (tinyasr.worker.ts). Type-only: erased at build so the
// worker bundle never pulls the engine (and React) in with it.

/** Main thread → worker. */
export type WorkerRequest =
  /** Download + instantiate the model; the worker answers "ready" once per page load. */
  | { type: "load" }
  /** Open a recognition session (the model must be loaded). */
  | { type: "start" }
  /** Stream one 16 kHz PCM chunk into the current session; its buffer is transferred. */
  | { type: "audio"; chunk: Float32Array }
  /** Close the session and answer with the final transcript. */
  | { type: "stop" }
  /** Drop the session without transcribing. */
  | { type: "cancel" };

/** Worker → main thread. */
export type WorkerResponse =
  | {
      type: "phase";
      text:
        | "downloading-engine"
        | "downloading-model"
        | "instantiating"
        | "loading-model";
    }
  | { type: "progress"; value: number }
  | { type: "ready" }
  | { type: "transcript"; committed: string; partial: string }
  | { type: "result"; text: string }
  | { type: "cancelled" }
  | { type: "error"; message: string };

export type VoiceStatus =
  | "idle"
  | "loading"
  | "listening"
  | "decoding"
  | "error";

export interface VoiceState {
  status: VoiceStatus;
  /** 0..1 while the model downloads, null otherwise. */
  progress: number | null;
  /** Live transcript while listening, final text after a result. */
  transcript: string;
  error: string | null;
}
