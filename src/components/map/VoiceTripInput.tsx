import { memo } from "react";
import { AudioLines, Loader2, Mic, Square, X } from "lucide-react";
import Tooltips from "../Tooltips";
import { toPersianDigits } from "../../utils/toPersianDigits";
import type { VoiceState, VoiceStatus } from "../../voice/protocol";

const START_LABEL = "ورود صوتی مبدا و مقصد";
const STOP_LABEL = "پایان ضبط و تشخیص ایستگاه‌ها";
const UNSUPPORTED_LABEL = "مرورگر شما ورود صوتی را پشتیبانی نمی‌کند";

interface VoiceTripButtonProps {
  status: VoiceStatus;
  supported: boolean;
  onClick: () => void;
}

/**
 * The mic button in the middle of the station picker. First tap downloads
 * the on-device model (once), the next taps listen: say «از … به …» and the
 * trip fills itself. Everything runs locally in the browser.
 */
function VoiceTripButton({ status, supported, onClick }: VoiceTripButtonProps) {
  const listening = status === "listening";
  const busy = status === "loading" || status === "decoding";

  return (
    <Tooltips.Glass
      title={
        supported ? (listening ? STOP_LABEL : START_LABEL) : UNSUPPORTED_LABEL
      }
    >
      <button
        type="button"
        onClick={onClick}
        disabled={!supported || (busy && !listening)}
        aria-label={listening ? STOP_LABEL : START_LABEL}
        aria-pressed={listening}
        className={`rounded-full border-none! glass-surface p-2 transition-all ${
          listening
            ? "cursor-pointer !bg-red-500/25 animate-pulse"
            : busy
              ? "cursor-wait opacity-70"
              : supported
                ? "cursor-pointer hover:!bg-blue-500/20 active:scale-95"
                : "cursor-not-allowed opacity-40"
        }`}
      >
        {listening ? (
          <Square className="size-4 !text-red-600 dark:!text-red-400" />
        ) : busy ? (
          <Loader2 className="size-4 animate-spin dark:!text-white !text-black" />
        ) : (
          <Mic className="size-4 dark:!text-white !text-black" />
        )}
      </button>
    </Tooltips.Glass>
  );
}

interface VoiceStatusStripProps {
  state: VoiceState;
  /** Result / guidance line from the picker (announces detected stations). */
  message: string | null;
  onCancel: () => void;
}

function statusText(state: VoiceState): string {
  switch (state.status) {
    case "loading":
      return state.progress === 1
        ? "بارگذاری مدل صوتی در حافظه…"
        : `دانلود مدل صوتی… ${toPersianDigits(
            Math.max(1, Math.round((state.progress ?? 0) * 100)),
          )}٪ (فقط بار اول)`;
    case "listening":
      return "در حال شنیدن… بگویید: «از … به …»";
    case "decoding":
      return "در حال تشخیص گفتار…";
    default:
      return "";
  }
}

/**
 * Voice status line under the picker: live transcript, download progress and
 * the final result. role="status" + aria-live announce every change to
 * screen readers — the feature is primarily an accessibility input.
 */
function VoiceStatusStrip({ state, message, onCancel }: VoiceStatusStripProps) {
  const { status, error, transcript } = state;
  if (status === "idle" && !error && !message) return null;

  const listening = status === "listening";
  const headline =
    error || (status !== "idle" ? statusText(state) : "") || message || "";

  return (
    <div
      role="status"
      aria-live="polite"
      dir="rtl"
      className="glass w-full rounded-2xl px-3 py-2 flex flex-row-reverse items-center justify-between gap-2"
    >
      <div className="flex-1 min-w-0">
        <p className="text-xs sm:text-sm font-semibold text-black dark:text-white text-right">
          {headline}
        </p>
        {listening && (
          <p className="text-xs text-black/50 dark:text-white/60 text-right truncate">
            {transcript || "…"}
          </p>
        )}
      </div>
      {listening && (
        <AudioLines className="size-4 shrink-0 animate-pulse !text-red-600 dark:!text-red-400" />
      )}
      {(listening || status === "loading") && (
        <button
          type="button"
          onClick={onCancel}
          aria-label="انصراف از ورود صوتی"
          className="shrink-0 cursor-pointer rounded-full glass-surface border-none! p-1.5"
        >
          <X className="size-3.5 dark:!text-white !text-black" />
        </button>
      )}
    </div>
  );
}

export const VoiceTripButtonMemo = memo(VoiceTripButton);
export const VoiceStatusStripMemo = memo(VoiceStatusStrip);
