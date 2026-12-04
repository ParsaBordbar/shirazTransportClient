import { Download, RefreshCw, RotateCw } from "lucide-react";
import { useState } from "react";

import SettingsSection from "./SettingsSection";
import { usePwaUpdate } from "../../pwa/usePwaUpdate";

const actionBtn =
  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl glass-surface px-4 py-3 text-sm font-semibold text-black transition active:scale-[0.98] disabled:opacity-60 dark:text-white";

export default function UpdateSection() {
  const { needRefresh, checking, checkForUpdate, applyUpdate, hardRefresh } =
    usePwaUpdate();

  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleCheck = async () => {
    setMessage(null);
    const hasUpdate = await checkForUpdate();
    setMessage(hasUpdate ? "نسخه جدید آماده نصب است" : "نسخه شما به‌روز است");
  };

  const handleApply = async () => {
    setBusy(true);
    await applyUpdate();
  };

  const handleHardRefresh = async () => {
    setBusy(true);
    await hardRefresh();
  };

  return (
    <SettingsSection title="به‌روزرسانی برنامه" icon={RefreshCw}>
      <div dir="rtl" className="flex flex-col gap-2.5 p-2.5 min-[600px]:p-4">
        {needRefresh && (
          <button
            type="button"
            onClick={handleApply}
            disabled={busy}
            className={actionBtn}
          >
            <Download size={16} />
            <span className="flex flex-1 items-center gap-2 text-right">
              <span className="size-2 rounded-full bg-red-500" />
              نصب نسخه جدید و بارگذاری مجدد
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCheck}
          disabled={checking || busy}
          className={actionBtn}
        >
          <RefreshCw size={16} className={checking ? "animate-spin" : ""} />
          <span className="flex-1 text-right">
            {checking ? "در حال بررسی…" : "بررسی به‌روزرسانی"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleHardRefresh}
          disabled={busy}
          className={actionBtn}
        >
          <RotateCw size={16} />
          <span className="flex-1 text-right">
            بازآوری کامل (پاک‌کردن کش و بارگذاری مجدد)
          </span>
        </button>

        {message && (
          <p
            role="status"
            className="text-right text-xs text-black/60 dark:text-[#9fb3cc]"
          >
            {message}
          </p>
        )}
      </div>
    </SettingsSection>
  );
}
