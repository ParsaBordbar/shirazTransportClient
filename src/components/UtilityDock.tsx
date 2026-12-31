import { History, Settings } from "lucide-react";
import { useState } from "react";
import SettingsModal from "./settings/SettingsModal";
import HistoryModal from "./modal/history/HistoryModal";
import Tooltips from "./Tooltips";
import { usePwaUpdate } from "../pwa/usePwaUpdate";

const btnClass =
  "relative flex size-8 sm:size-9 cursor-pointer items-center justify-center rounded-xl text-black dark:text-white transition-colors hover:bg-[var(--surface-bg-hover)]";

const UtilityDock = () => {
  return (
    <div
      aria-label="ابزارها"
      className="utility-dock glass fixed z-30 flex items-center gap-0.5 rounded-2xl p-1"
      role="group"
    >
      <HistoryButton />
      <SettingsButton />
    </div>
  );
};

export default UtilityDock;

function SettingsButton() {
  const [open, setOpen] = useState(false);
  const { needRefresh } = usePwaUpdate();

  return (
    <>
      <Tooltips.Glass title="تنظیمات">
        <button
          type="button"
          className={btnClass}
          onClick={() => setOpen(true)}
          aria-label={
            needRefresh ? "تنظیمات (به‌روزرسانی موجود است)" : "تنظیمات"
          }
          data-tour="tab-settings"
        >
          <Settings className="size-5 text-black dark:text-white" />

          {needRefresh && (
            <span
              aria-hidden
              className="absolute right-0.5 top-0.5 size-2.5 rounded-full bg-[var(--accent)] ring-2 ring-white dark:ring-black"
            />
          )}
        </button>
      </Tooltips.Glass>

      <SettingsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function HistoryButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Tooltips.Glass title="تاریخچه">
        <button
          type="button"
          className={btnClass}
          onClick={() => setOpen(true)}
          aria-label="تاریخچه"
          data-tour="tab-history"
        >
          <History className="size-5 text-black dark:text-white" />
        </button>
      </Tooltips.Glass>

      <HistoryModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
