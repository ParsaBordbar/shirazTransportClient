import { memo } from "react";
import { RotateCcw } from "lucide-react";
import Tooltips from "../Tooltips";

interface ResetStationsButtonProps {
  hasSelection: boolean;
  onReset: () => void;
  title?: string;
}

function ResetStationsButton({
  hasSelection,
  onReset,
  title = "پاک کردن انتخاب‌ها",
}: ResetStationsButtonProps) {
  return (
    <Tooltips.Glass title={title}>
      <button
        type="button"
        onClick={onReset}
        aria-disabled={!hasSelection}
        aria-label={title}
        className={`rounded-full border-none! glass-surface p-2 transition-all ${
          hasSelection
            ? "cursor-pointer hover:!bg-red-500/20 active:scale-95"
            : "cursor-not-allowed opacity-40"
        }`}
      >
        <RotateCcw
          className={`size-4 ${
            hasSelection
              ? "!text-red-600 dark:!text-red-400"
              : "dark:!text-white !text-black"
          }`}
        />
      </button>
    </Tooltips.Glass>
  );
}

export default memo(ResetStationsButton);
