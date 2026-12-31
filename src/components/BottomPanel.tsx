import { History, Map, Settings, SquareM, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Typography } from "@mui/material";

import Tooltips from "./Tooltips";
import SettingsModal from "./settings/SettingsModal";
import HistoryModal from "./modal/history/HistoryModal";
import { usePwaUpdate } from "../pwa/usePwaUpdate";

const btnClass =
  "tab-link relative flex min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs text-black dark:text-white sm:px-3 sm:text-sm md:text-base";

const items: {
  label: string;
  icon: LucideIcon;
  path: string;
  tour: string;
}[] = [
  {
    label: "نقشه",
    icon: Map,
    path: "/",
    tour: "map",
  },
  {
    label: "ایستگاه‌ها",
    icon: SquareM,
    path: "/stations",
    tour: "stations",
  },
];

const BottomPanel = () => {
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="bottom-nav glass fixed bottom-4 left-1/2 z-30 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center justify-center gap-0.5 rounded-2xl p-1.5 sm:p-2"
    >
      {items.map(({ label, icon: Icon, path, tour }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={btnClass}
          data-tour={`tab-${tour}`}
        >
          {({ isActive }) => (
            <>
              <Typography
                variant="body2"
                className="hidden text-black dark:text-white min-md:inline-block"
              >
                {label}
              </Typography>
              <Icon
                aria-hidden="true"
                className="size-5 shrink-0 text-black dark:text-white sm:size-6"
                strokeWidth={isActive ? 1.75 : 2}
              />
            </>
          )}
        </NavLink>
      ))}

      <span
        aria-hidden="true"
        className="mx-0.5 h-6 w-px shrink-0 bg-black/10 dark:bg-white/15"
      />

      <HistoryButton />
      <SettingsButton />
    </nav>
  );
};

export default BottomPanel;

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
          <Settings
            aria-hidden="true"
            className="size-5 shrink-0 text-black dark:text-white sm:size-6"
            strokeWidth={2}
          />

          {needRefresh && (
            <span
              aria-hidden="true"
              className="absolute right-1 top-1 size-2.5 rounded-full bg-[var(--accent)] ring-2 ring-white dark:ring-black"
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
          <History
            aria-hidden="true"
            className="size-5 shrink-0 text-black dark:text-white sm:size-6"
            strokeWidth={2}
          />
        </button>
      </Tooltips.Glass>

      <HistoryModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
