import type { ThemeDefinition } from "./theme.types";

import dark from "./themes/dark.json";
import light from "./themes/light.json";
import persepolis from "./themes/persepolis.json";
import gta from "./themes/gta.json";
import cyberpunk from "./themes/cyberpunk.json";
import watchdogs from "./themes/watchdogs.json";

export const THEMES = {
  dark: dark as ThemeDefinition,
  light: light as ThemeDefinition,
  persepolis: persepolis as ThemeDefinition,
  gta: gta as ThemeDefinition,
  cyberpunk: cyberpunk as ThemeDefinition,
  watchdogs: watchdogs as ThemeDefinition,
} as const;

export type Theme = keyof typeof THEMES;

export const THEME_NAMES = Object.keys(THEMES) as Theme[];

export const getThemeDefinition = (theme: Theme): ThemeDefinition => {
  return THEMES[theme] ?? THEMES.light;
};

export const getThemeCSSVariables = (theme: Theme) => {
  const definition = getThemeDefinition(theme);
  const { colors } = definition;

  return {
    "--app-bg": colors.appBg,

    "--accent": colors.accent,
    "--accent-soft": colors.accentSoft,

    "--text-primary": colors.text.primary,
    "--text-secondary": colors.text.secondary,

    "--surface-bg": colors.surface.background,
    "--surface-bg-hover": colors.surface.backgroundHover,
    "--surface-border": colors.surface.border,
    "--surface-shadow": colors.surface.shadow,

    "--chip-bg": colors.chip.background,

    "--bg": colors.background,

    "--start-color": colors.route.start,
    "--end-color": colors.route.end,
    "--route-full": colors.route.full,
    "--route-segment": colors.route.segment,
  } as React.CSSProperties;
};
