import { Map, Settings, SquareM } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import SettingsModal from "./settings/SettingsModal";
import { Typography } from "@mui/material";

const btnClass =
  "glass border-none! tab-link flex cursor-pointer items-center gap-2 !rounded-2xl px-4 py-2 w-full !justify-end text-xs sm:text-sm md:text-base dark:text-white text-black";

const items = [
  // {
  //   label: "تنظیمات",
  //   icon: <Settings className=" text-black dark:text-white" />,
  //   path: "/settings",
  // },
  {
    label: "نقشه",
    icon: (
      <Map className=" min-[600px]:size-6 size-5 text-black dark:text-white" />
    ),
    path: "/",
    tour: "map",
  },
  {
    label: "ایستگاه‌ها",
    icon: (
      <SquareM className=" min-[600px]:size-6 size-5 text-black dark:text-white" />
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
      {items.map(({ label, icon, path, tour }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={btnClass}
          data-tour={`tab-${tour}`}
        >
          <Typography
            // display={{ xs: "none", sm: "block" }}
            variant="body2"
            className="text-black dark:text-white"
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

  return (
    <>
      <button
        className={btnClass}
        onClick={() => setOpen(true)}
        aria-label="تنظیمات"
        data-tour="tab-settings"
      >
        <Typography
          // display={{ xs: "none", sm: "block" }}
          variant="body2"
          className="text-black dark:text-white"
        >
          تنظیمات
        </Typography>
        <Settings className="min-[600px]:size-6 size-5 text-black dark:text-white" />
      </button>

      <SettingsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
