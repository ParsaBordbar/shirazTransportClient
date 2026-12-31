import { Map, SquareM, type LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Typography } from "@mui/material";

const btnClass =
  "tab-link flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-xs sm:text-sm md:text-base dark:text-white text-black";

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
      className="bottom-nav glass fixed z-10 bottom-4 left-1/2 -translate-x-1/2 flex justify-center items-center gap-0.5 rounded-2xl p-2"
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
                className="text-black hidden min-md:inline-block dark:text-white"
              >
                {label}
              </Typography>
              <Icon
                aria-hidden="true"
                className="size-5 min-md:size-6 text-black dark:text-white"
                fill={isActive ? "currentColor" : "none"}
                strokeWidth={isActive ? 1.75 : 2}
              />
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomPanel;
