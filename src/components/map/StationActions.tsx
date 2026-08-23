import { Info, MapPin, Navigation2 } from "lucide-react";
import type { Station } from "../../types/type";

interface StationActionsProps {
  station: Station;
  isStart: boolean;
  isEnd: boolean;
  onSetStart: () => void;
  onSetEnd: () => void;
  onShowDetails: () => void;
}

const BUTTON_CLASS = `flex w-full flex-row-reverse items-center gap-2 rounded-lg px-3 py-2
  text-xs font-semibold transition-colors text-black dark:text-white`;

export default function StationActions({
  station,
  isStart,
  isEnd,
  onSetStart,
  onSetEnd,
  onShowDetails,
}: StationActionsProps) {
  return (
    <div dir="rtl" className="flex w-40 flex-col gap-1">
      <p className="px-1 pb-1 text-right text-sm font-bold text-black dark:text-white">
        {station.name}
      </p>

      <button
        type="button"
        onClick={onSetStart}
        aria-pressed={isStart}
        className={`${BUTTON_CLASS} ${isStart ? "bg-[var(--chip-bg)]" : "hover:bg-[var(--surface-bg-hover)]"}`}
      >
        <Navigation2 className="size-4 shrink-0" />
        <span>{isStart ? "مبدا انتخاب شده" : "انتخاب به عنوان مبدا"}</span>
      </button>

      <button
        type="button"
        onClick={onSetEnd}
        aria-pressed={isEnd}
        className={`${BUTTON_CLASS} ${isEnd ? "bg-[var(--chip-bg)]" : "hover:bg-[var(--surface-bg-hover)]"}`}
      >
        <MapPin className="size-4 shrink-0" />
        <span>{isEnd ? "مقصد انتخاب شده" : "انتخاب به عنوان مقصد"}</span>
      </button>

      <button
        type="button"
        onClick={onShowDetails}
        className={`${BUTTON_CLASS} hover:bg-[var(--surface-bg-hover)]`}
      >
        <Info className="size-4 shrink-0" />
        <span>جزئیات ایستگاه</span>
      </button>
    </div>
  );
}
