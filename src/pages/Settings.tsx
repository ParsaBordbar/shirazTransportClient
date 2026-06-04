import { Moon, Sun, Palette } from "lucide-react";
import { useThemeApp } from "../components/themes/ThemeContext";
import ShirazBackground from "../components/ShirazBackground";

export default function SettingsPage() {
  const { theme, toggleTheme } = useThemeApp();
  const isDark = theme === "dark";

  return (
    <div className="min-h-screen transition-colors duration-300 p-6">
      <ShirazBackground />
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold text-right dark:text-white text-black">
            تنظیمات
          </h1>
          <p className="text-sm text-right dark:text-gray-300 text-black/70 mt-1">
            شخصی‌سازی تجربه‌ی شما
          </p>
        </div>

        {/* Appearance Section */}
        <div className="bg-white/20 backdrop-blur-xl rounded-2xl overflow-hidden">
          {/* Section Header */}
          <div className="flex flex-row-reverse items-center gap-2 px-5 py-4 ">
            <Palette className="size-4 dark:text-gray-300 text-black/70" />
            <h2 className="text-sm font-medium text-right dark:text-gray-300 text-black/70">
              ظاهر
            </h2>
          </div>

          {/* Theme Row */}
          <div className="flex flex-row-reverse items-center justify-between px-5 py-4">
            <div className="flex flex-row-reverse items-center gap-3">
              <div className="p-2 rounded-lg bg-white/5 backdrop-blur-xl">
                {isDark ? (
                  <Moon className="size-5 text-indigo-400" />
                ) : (
                  <Sun className="size-5 text-amber-500" />
                )}
              </div>
              <div>
                <p className="text-sm text-right font-medium dark:text-white text-black">
                  {isDark ? "حالت تاریک" : "حالت روشن"}
                </p>
                <p className="text-xs text-right dark:text-gray-300 text-black/60 mt-0.5">
                  {isDark ? "پس‌زمینه تیره فعال است" : "پس‌زمینه روشن فعال است"}
                </p>
              </div>
            </div>

            {/* Slider Switch */}
            <button
              onClick={toggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label="تغییر تم"
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
                isDark ? "bg-indigo-600" : "bg-white/40"
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${
                  isDark ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Theme Cards */}
          <div className="px-5 pb-5 grid grid-cols-2 gap-3">
            {[
              {
                label: "روشن",
                value: "light",
                icon: <Sun className="size-5" />,
              },
              {
                label: "تاریک",
                value: "dark",
                icon: <Moon className="size-5" />,
              },
            ].map(({ label, value, icon }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  onClick={() => !active && toggleTheme()}
                  className={`flex flex-row-reverse items-center gap-3 px-4 py-3 rounded-xl  text-sm font-medium transition-all duration-200 backdrop-blur-xl ${
                    active
                      ? " bg-indigo-500/20 text-indigo-600 dark:text-indigo-300"
                      : " bg-white/20 dark:text-gray-300 text-black/70 hover:bg-white/30"
                  }`}
                >
                  {icon}
                  {label}
                  {active && (
                    <span className="mr-auto w-2 h-2 rounded-full bg-indigo-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
