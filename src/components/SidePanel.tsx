import { Map, Settings, SquareM } from "lucide-react";
import { NavLink } from "react-router-dom";

const btnClass =
  "flex items-center gap-2 !rounded-xl px-4 py-2 w-full !justify-end text-xs sm:text-sm md:text-base dark:text-white text-black bg-white/10 backdrop-blur-xl";

const items = [
  {
    label: "تنظیمات",
    icon: <Settings className=" text-black dark:text-white" />,
    path: "/settings",
  },
  {
    label: "ایستگاه‌ها",
    icon: <SquareM className=" text-black dark:text-white" />,
    path: "/stations",
  },
  {
    label: "نقشه",
    icon: <Map className=" text-black dark:text-white" />,
    path: "/",
  },
];

const SidePanel = () => {
  return (
    <div className="fixed z-10 bottom-4 left-1/2 -translate-x-1/2 flex justify-center items-center gap-2">
      {" "}
      {items.map(({ label, icon, path }) => (
        <NavLink key={path} to={path} className={btnClass}>
          {label}
          {icon}
        </NavLink>
      ))}
    </div>
  );
};

export default SidePanel;
