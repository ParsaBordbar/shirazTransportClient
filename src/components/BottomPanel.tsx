import { Map, Settings, SquareM } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import SettingsModal from "./settings/SettingsModal";

const btnClass =
  "glass border-none! tab-link flex cursor-pointer items-center gap-2 !rounded-xl px-4 py-2 w-full !justify-end text-xs sm:text-sm md:text-base dark:text-white text-black";

const items = [
  // {
  //   label: "تنظیمات",
  //   icon: <Settings className=" text-black dark:text-white" />,
  //   path: "/settings",
  // },
  {
    label: "نقشه",
    icon: <Map className=" text-black dark:text-white" />,
    path: "/",
  },
  {
    label: "ایستگاه‌ها",
    icon: <SquareM className=" text-black dark:text-white" />,
    path: "/stations",
  },
];

const BottomPanel = () => {
  return (
    <nav
      aria-label="ناوبری اصلی"
      className="bottom-nav fixed z-10 bottom-4 left-1/2 -translate-x-1/2 flex justify-center items-center gap-2"
    >
      <SettingsButton />
      {items.map(({ label, icon, path }) => (
        <NavLink key={path} to={path} end={path === "/"} className={btnClass}>
          {label}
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
      >
        <p>تنظیمات</p>
        <Settings className="size-5" />
      </button>

      <SettingsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
