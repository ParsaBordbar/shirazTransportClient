import { History, Map, Settings, SquareM } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import SettingsModal from "./settings/SettingsModal";
import HistoryModal from "./modal/history/HistoryModal";
import { Typography } from "@mui/material";
import { usePwaUpdate } from "../pwa/usePwaUpdate";

const btnClass =
  "glass border-none! tab-link flex cursor-pointer items-center gap-2 !rounded-2xl px-4 py-2 w-full !justify-end text-xs sm:text-sm md:text-base dark:text-white text-black";

const items = [
  {
    label: "نقشه",
    icon: <Map className=" min-md:size-6 size-5 text-black dark:text-white" />,
    path: "/",
    tour: "map",
  },
  {
    label: "ایستگاه‌ها",
    icon: (
      <SquareM className=" min-md:size-6 size-5 text-black dark:text-white" />
    ),
    path: "/stations",
    tour: "stations",
  },
];

const BottomPanel = () => {
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="bottom-nav fixed z-10 bottom-4 left-1/2 -translate-x-1/2 flex justify-center items-center gap-2"
    >
      <SettingsButton />
      <HistoryButton />
      {items.map(({ label, icon, path, tour }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={btnClass}
          data-tour={`tab-${tour}`}
        >
          <Typography
            variant="body2"
            className="text-black hidden min-md:inline-block dark:text-white"
          >
            {label}
          </Typography>
          {icon}
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomPanel;

function SettingsButton() {
  const [open, setOpen] = useState(false);
  const { needRefresh } = usePwaUpdate();

  return (
    <>
      <button
        className={`${btnClass} relative`}
        onClick={() => setOpen(true)}
        aria-label={needRefresh ? "تنظیمات (به‌روزرسانی موجود است)" : "تنظیمات"}
        data-tour="tab-settings"
      >
        <Typography
          variant="body2"
          className="text-black hidden min-md:inline-block dark:text-white"
        >
          تنظیمات
        </Typography>
        <Settings className="min-md:size-6 size-5 text-black dark:text-white" />

        {needRefresh && (
          <span
            aria-hidden
            className="absolute right-1 top-1 size-2.5 rounded-full bg-[var(--accent)] ring-2 ring-white dark:ring-black"
          />
        )}
      </button>

      <SettingsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function HistoryButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className={btnClass}
        onClick={() => setOpen(true)}
        aria-label="تاریخچه"
        data-tour="tab-history"
      >
        <Typography
          variant="body2"
          className="text-black hidden min-md:inline-block dark:text-white"
        >
          تاریخچه
        </Typography>
        <History className="min-md:size-6 size-5 text-black dark:text-white" />
      </button>

      <HistoryModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
