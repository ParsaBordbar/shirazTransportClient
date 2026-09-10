import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  DEFAULT_THEME,
  THEME_NAMES,
  THEMES,
  getAppTheme,
  isThemeId,
  type AppTheme,
  type ThemeId,
} from "./createAppTheme";
import type { ThemeDefinition } from "./theme.types";

const STORAGE_KEY = "theme";

/** Kept as an alias so existing imports (`type Theme`) keep working. */
export type Theme = ThemeId;

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  /** Everything derived from the theme JSON (CSS vars, MUI theme, map). */
  appTheme: AppTheme;
  themeDefinition: ThemeDefinition;
  /** @deprecated alias of `themeDefinition`. */
  themeData: ThemeDefinition;
  themeVersion: number;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }

  const storedTheme = localStorage.getItem(STORAGE_KEY);

  return isThemeId(storedTheme) ? storedTheme : DEFAULT_THEME;
};

export const applyTheme = (theme: Theme) => {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  const { definition, cssVariables } = getAppTheme(theme);

  root.classList.remove(...THEME_NAMES);
  root.classList.add(theme);

  root.setAttribute("data-theme", theme);

  Object.entries(cssVariables).forEach(([property, value]) => {
    if (value !== undefined) {
      root.style.setProperty(property, String(value));
    }
  });

  root.style.colorScheme = definition.mode;

  localStorage.setItem(STORAGE_KEY, theme);
};

export function ThemeProviderMode({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  const [themeVersion, setThemeVersion] = useState(0);

  const appTheme = useMemo(() => getAppTheme(theme), [theme]);

  const setTheme = useCallback((nextTheme: Theme) => {
    if (!isThemeId(nextTheme)) {
      return;
    }

    setThemeState((previousTheme) => {
      if (previousTheme === nextTheme) {
        return previousTheme;
      }

      return nextTheme;
    });

    setThemeVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      appTheme,
      themeDefinition: appTheme.definition,
      themeData: appTheme.definition,
      themeVersion,
    }),
    [theme, setTheme, appTheme, themeVersion],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useThemeApp() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useThemeApp must be used inside ThemeProviderMode");
  }

  return context;
}

export const getCurrentTheme = (): Theme => {
  return getInitialTheme();
};

export { THEME_NAMES, THEMES };

export type { AppTheme, ThemeId };
