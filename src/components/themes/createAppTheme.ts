import { createTheme, type Theme as MuiTheme } from "@mui/material/styles";
import type { CSSProperties } from "react";

import type {
  MapFilter,
  ThemeDefinition,
  ThemeMap,
  ThemeMode,
} from "./theme.types";

/**
 * Central theme creator.
 *
 * Every theme is a JSON file in ./themes. This module discovers them, validates
 * them and derives everything the app needs from a theme — CSS variables, the
 * MUI theme, the basemap configuration and the SVG filter id — so no other file
 * needs to know a theme's id.
 *
 * Adding a theme = dropping a JSON file into ./themes.
 */

export type ThemeId = string;

export interface AppThemeMap extends ThemeMap {
  /** id of the <filter> rendered by <MapFilters>, or null when unfiltered. */
  filterId: string | null;
}

export interface AppTheme {
  id: ThemeId;
  definition: ThemeDefinition;
  cssVariables: CSSProperties;
  mui: MuiTheme;
  map: AppThemeMap;
}

export const DEFAULT_THEME: ThemeId = "light";

const MODES: ThemeMode[] = ["light", "dark"];

const HEX = /^#[0-9a-f]{6}$/i;

// A function declaration (not an arrow) so TS treats calls as `never` and
// narrows the checked value afterwards.
function fail(file: string, message: string): never {
  throw new Error(`[themes] ${file}: ${message}`);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const expectString = (file: string, value: unknown, path: string) => {
  if (typeof value !== "string" || value.length === 0) {
    fail(file, `"${path}" must be a non-empty string`);
  }
};

const expectHex = (file: string, value: unknown, path: string) => {
  if (typeof value !== "string" || !HEX.test(value)) {
    fail(file, `"${path}" must be a hex colour like #0a1628`);
  }
};

const expectNumber = (file: string, value: unknown, path: string) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    fail(file, `"${path}" must be a number`);
  }
};

const validateFilter = (file: string, filter: unknown): MapFilter | null => {
  if (filter === null) return null;

  if (!isRecord(filter)) fail(file, `"map.filter" must be an object or null`);

  if (filter.type === "duotone") {
    expectHex(file, filter.from, "map.filter.from");
    expectHex(file, filter.to, "map.filter.to");
    expectNumber(file, filter.slope, "map.filter.slope");
    expectNumber(file, filter.intercept, "map.filter.intercept");

    return filter as unknown as MapFilter;
  }

  if (filter.type === "lut") {
    if (!Array.isArray(filter.pairs) || filter.pairs.length === 0) {
      fail(file, `"map.filter.pairs" must be a non-empty array`);
    }

    (filter.pairs as unknown[]).forEach((pair, i) => {
      if (!Array.isArray(pair) || pair.length !== 2) {
        fail(file, `"map.filter.pairs[${i}]" must be a [from, to] pair`);
      }

      expectHex(file, pair[0], `map.filter.pairs[${i}][0]`);
      expectHex(file, pair[1], `map.filter.pairs[${i}][1]`);
    });

    return filter as unknown as MapFilter;
  }

  return fail(file, `"map.filter.type" must be "duotone" or "lut"`);
};

const validateDefinition = (file: string, raw: unknown): ThemeDefinition => {
  if (!isRecord(raw)) fail(file, "theme must be a JSON object");

  expectString(file, raw.id, "id");
  expectString(file, raw.name, "name");

  if (!MODES.includes(raw.mode as ThemeMode)) {
    fail(file, `"mode" must be one of ${MODES.join(", ")}`);
  }

  if (!isRecord(raw.map)) fail(file, `"map" must be an object`);

  expectString(file, raw.map.tiles, "map.tiles");
  expectString(file, raw.map.attribution, "map.attribution");

  if (raw.map.style !== undefined) {
    expectString(file, raw.map.style, "map.style");
  }

  validateFilter(file, raw.map.filter);

  if (!isRecord(raw.meta)) fail(file, `"meta" must be an object`);
  if (!isRecord(raw.colors)) fail(file, `"colors" must be an object`);
  if (!isRecord(raw.mui)) fail(file, `"mui" must be an object`);

  return raw as unknown as ThemeDefinition;
};

const DEFAULT_LINE2_COLOR = "#ff4fa3";

const buildCSSVariables = (
  { colors }: ThemeDefinition,
  filterId: string | null,
): CSSProperties =>
  ({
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
    "--route-line2": colors.route.line2 ?? DEFAULT_LINE2_COLOR,

    "--map-filter": filterId ? `url(#${filterId})` : "none",
  }) as CSSProperties;

const buildMuiTheme = (definition: ThemeDefinition): MuiTheme =>
  createTheme({
    typography: {
      fontFamily: '"Estedad", "Roboto", "Arial", sans-serif',
    },

    palette: {
      mode: definition.mode,

      primary: definition.mui.primary,

      secondary: definition.mui.secondary,

      background: {
        default: definition.colors.appBg,
        paper: definition.colors.surface.background,
      },

      text: {
        primary: definition.colors.text.primary,
        secondary: definition.colors.text.secondary,
      },

      divider: definition.mui.divider,
    },

    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            backgroundColor: "var(--surface-bg)",
            boxShadow: "var(--surface-shadow)",
            backdropFilter: "blur(24px) saturate(140%)",
            WebkitBackdropFilter: "blur(24px) saturate(140%)",
          },
        },
      },

      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: "var(--surface-border)",
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--chip-bg)",
          },
        },
      },
    },
  });

export const mapFilterId = (themeId: ThemeId) => `map-filter-${themeId}`;

export const createAppTheme = (definition: ThemeDefinition): AppTheme => {
  const filterId = definition.map.filter ? mapFilterId(definition.id) : null;

  return {
    id: definition.id,
    definition,
    cssVariables: buildCSSVariables(definition, filterId),
    mui: buildMuiTheme(definition),
    map: { ...definition.map, filterId },
  };
};

const loadThemes = (): Record<ThemeId, AppTheme> => {
  const files = import.meta.glob("./themes/*.json", {
    eager: true,
    import: "default",
  }) as Record<string, unknown>;

  const themes: Record<ThemeId, AppTheme> = {};

  for (const [file, raw] of Object.entries(files)) {
    const definition = validateDefinition(file, raw);

    if (themes[definition.id]) {
      fail(file, `duplicate theme id "${definition.id}"`);
    }

    themes[definition.id] = createAppTheme(definition);
  }

  if (!themes[DEFAULT_THEME]) {
    throw new Error(`[themes] default theme "${DEFAULT_THEME}" is missing`);
  }

  return themes;
};

export const APP_THEMES: Record<ThemeId, AppTheme> = loadThemes();

export const THEME_NAMES: ThemeId[] = Object.keys(APP_THEMES);

/** Plain definitions, keyed by id — what the JSON files declare. */
export const THEMES: Record<ThemeId, ThemeDefinition> = Object.fromEntries(
  Object.values(APP_THEMES).map((theme) => [theme.id, theme.definition]),
);

export const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === "string" && value in APP_THEMES;

export const getAppTheme = (theme: ThemeId): AppTheme =>
  APP_THEMES[theme] ?? APP_THEMES[DEFAULT_THEME];

export const getThemeDefinition = (theme: ThemeId): ThemeDefinition =>
  getAppTheme(theme).definition;
