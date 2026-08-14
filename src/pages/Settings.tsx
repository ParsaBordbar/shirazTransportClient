import { Moon, Sun, Palette } from "lucide-react";
import { useThemeApp } from "../components/themes/ThemeContext";
import ShirazBackground from "../components/ShirazBackground";

export default function SettingsPage() {
  const { theme, toggleTheme, setTheme } = useThemeApp();

  const isDark = theme === "dark";

  return (
    <div className="min-h-screen p-6 transition-colors duration-300">
      <ShirazBackground />

      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-right text-2xl font-semibold text-black dark:text-white">
            تنظیمات
          </h1>

          <p className="mt-1 text-right text-sm text-black/70 dark:text-gray-300">
            شخصی‌سازی تجربه‌ی شما
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl bg-white/20 backdrop-blur-xl">
          <div className="flex flex-row-reverse items-center gap-2 px-5 py-4">
            <Palette className="size-4 text-black/70 dark:text-gray-300" />

            <h2 className="text-right text-sm font-medium text-black/70 dark:text-gray-300">
              ظاهر
            </h2>
          </div>

          <div className="flex flex-row-reverse items-center justify-between px-5 py-4">
            <div className="flex flex-row-reverse items-center gap-3">
              <div className="rounded-lg bg-white/10 p-2 backdrop-blur-xl">
                {isDark ? (
                  <Moon className="size-5 text-indigo-400" />
                ) : (
                  <Sun className="size-5 text-amber-500" />
                )}
              </div>

              <div>
                <p className="text-right text-sm font-medium text-black dark:text-white">
                  {isDark ? "حالت تاریک" : "حالت روشن"}
                </p>

                <p className="mt-0.5 text-right text-xs text-black/60 dark:text-gray-300">
                  {isDark
                    ? "پس‌زمینه تیره فعال است"
                    : "پس‌زمینه روشن فعال است"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label={
                isDark
                  ? "فعال کردن حالت روشن"
                  : "فعال کردن حالت تاریک"
              }
              className={`relative h-6 w-12 rounded-full transition-colors duration-300
                focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
                ${
                  isDark
                    ? "bg-indigo-600"
                    : "bg-black/20 dark:bg-white/20"
                }`}
            >
              <span
                className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full
                  bg-white shadow-md transition-transform duration-300
                  ${isDark ? "translate-x-6" : "translate-x-0"}`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 px-5 pb-5">
            {[
              {
                label: "روشن",
                value: "light" as const,
                icon: <Sun className="size-5" />,
              },
              {
                label: "تاریک",
                value: "dark" as const,
                icon: <Moon className="size-5" />,
              },
            ].map(({ label, value, icon }) => {
              const active = theme === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTheme(value)}
                  aria-pressed={active}
                  className={`flex flex-row-reverse items-center gap-3 rounded-xl
                    px-4 py-3 text-sm font-medium backdrop-blur-xl
                    transition-all duration-200
                    ${
                      active
                        ? "bg-indigo-500/20 text-indigo-600 dark:text-indigo-300"
                        : "bg-white/20 text-black/70 hover:bg-white/30 dark:text-gray-300"
                    }`}
                >
                  {icon}

                  <span>{label}</span>

                  {active && (
                    <span className="mr-auto h-2 w-2 rounded-full bg-indigo-500" />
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