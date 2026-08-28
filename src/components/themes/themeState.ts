import { useEffect, useMemo, useState } from "react";
import {
  THEME_NAMES,
  THEMES,
  getThemeCSSVariables,
  getThemeDefinition,
  type Theme,
} from "./themeRegistry";

export { THEME_NAMES, THEMES };

export type { Theme };

const STORAGE_KEY = "theme";

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") {
    return "light";
  }

  const storedTheme = localStorage.getItem(STORAGE_KEY);

  if (storedTheme && storedTheme in THEMES) {
    return storedTheme as Theme;
  }

  return "light";
};

export const applyTheme = (theme: Theme) => {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  const definition = getThemeDefinition(theme);

  root.classList.remove(...THEME_NAMES);
  root.classList.add(theme);

  const variables = getThemeCSSVariables(theme);

  Object.entries(variables).forEach(([property, value]) => {
    if (value !== undefined) {
      root.style.setProperty(property, String(value));
    }
  });

  root.style.colorScheme = definition.mode;

  localStorage.setItem(STORAGE_KEY, theme);
};

export const useThemeApp = () => {
  const [theme, setThemeState] =
    useState<Theme>(getInitialTheme);

  const themeDefinition = useMemo(
    () => getThemeDefinition(theme),
    [theme],
  );

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = (nextTheme: Theme) => {
    if (!(nextTheme in THEMES)) {
      return;
    }

    setThemeState(nextTheme);
  };

  return {
    theme,
    setTheme,
    themeDefinition,
    themeData: THEMES[theme],
  };
};

export const getCurrentTheme = (): Theme => {
  return getInitialTheme();
};
