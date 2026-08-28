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
  THEME_NAMES,
  THEMES,
  getThemeCSSVariables,
  getThemeDefinition,
  type Theme,
} from "./themeRegistry";

const STORAGE_KEY = "theme";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themeDefinition: ReturnType<typeof getThemeDefinition>;
  themeData: (typeof THEMES)[Theme];
  themeVersion: number;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") {
    return "light";
  }

  const storedTheme = localStorage.getItem(STORAGE_KEY);

  if (
    storedTheme &&
    THEME_NAMES.includes(storedTheme as Theme)
  ) {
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

  Object.entries(variables).forEach(
    ([property, value]) => {
      if (value !== undefined) {
        root.style.setProperty(
          property,
          String(value),
        );
      }
    },
  );

  root.style.colorScheme = definition.mode;

  localStorage.setItem(
    STORAGE_KEY,
    theme,
  );
};

export function ThemeProviderMode({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setThemeState] =
    useState<Theme>(getInitialTheme);

  const [themeVersion, setThemeVersion] =
    useState(0);

  const themeDefinition = useMemo(
    () => getThemeDefinition(theme),
    [theme],
  );

  const themeData = useMemo(
    () => THEMES[theme],
    [theme],
  );

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      if (!THEME_NAMES.includes(nextTheme)) {
        return;
      }

      setThemeState((previousTheme) => {
        if (previousTheme === nextTheme) {
          return previousTheme;
        }
        
        return nextTheme;
      });

      setThemeVersion(
        (version) => version + 1,
      );
    },
    [],
  );

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      themeDefinition,
      themeData,
      themeVersion,
    }),
    [
      theme,
      setTheme,
      themeDefinition,
      themeData,
      themeVersion,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeApp() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useThemeApp must be used inside ThemeProviderMode",
    );
  }

  return context;
}

export const getCurrentTheme = (): Theme => {
  return getInitialTheme();
};

export { THEME_NAMES, THEMES };

export type { Theme };
