import { useCallback, useEffect, useMemo, useState } from "react";
import { THEME_META, ThemeContext, isTheme, type Theme } from "./themeState";

export function ThemeProviderMode({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme");

    if (isTheme(saved)) return saved;

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  const meta = THEME_META[theme];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    document.documentElement.classList.toggle("dark", meta.isDark);

    localStorage.setItem("theme", theme);
  }, [theme, meta.isDark]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (THEME_META[current].isDark ? "light" : "dark"));
  }, []);

  // Every consumer of this context re-renders whenever the value identity
  // changes, so it is memoised on the theme rather than rebuilt each render.
  const value = useMemo(
    () => ({
      theme,
      meta,
      isDark: meta.isDark,
      setTheme,
      toggleTheme,
    }),
    [theme, meta, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
