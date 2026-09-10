export type ThemeMode = "light" | "dark";

export interface ThemeColors {
  appBg: string;

  accent: string;
  accentSoft: string;

  text: {
    primary: string;
    secondary: string;
  };

  surface: {
    background: string;
    backgroundHover: string;
    border: string;
    shadow: string;
  };

  chip: {
    background: string;
  };

  background: string;

  route: {
    start: string;
    end: string;
    full: string;
    segment: string;
    line2?: string;
  };
}

export interface ThemeMuiPalette {
  primary: {
    main: string;
    light: string;
    dark: string;
    contrastText: string;
  };

  secondary: {
    main: string;
    light?: string;
    dark?: string;
    contrastText: string;
  };

  divider: string;
}

export interface ThemeMeta {
  description: string;
  author: string;
  version: string;
}

/** Hex colour, e.g. "#0a1628". */
export type HexColor = string;

/**
 * Maps tile luminance onto a two-colour ramp. `slope`/`intercept` stretch the
 * luminance before the ramp is applied (higher slope = harsher contrast).
 */
export interface DuotoneMapFilter {
  type: "duotone";
  from: HexColor;
  to: HexColor;
  slope: number;
  intercept: number;
}

/**
 * Per-channel lookup table built from colour pairs: each `[from, to]` says
 * "tiles of colour `from` should render as `to`"; everything in between is
 * interpolated.
 */
export interface LutMapFilter {
  type: "lut";
  pairs: [HexColor, HexColor][];
}

export type MapFilter = DuotoneMapFilter | LutMapFilter;

/** Bundled MapLibre styles; see src/map/vectorStyles.ts. */
export type VectorStyleId = "dark-matter";

export interface ThemeMap {
  /**
   * Bundled vector style. When set (and WebGL is available) it is used instead
   * of `tiles`; `tiles` then only serves as a fallback.
   */
  style?: VectorStyleId;

  /** Raster tile URL template (Leaflet syntax). */
  tiles: string;

  /** Attribution shown for the raster tiles. */
  attribution: string;

  /** SVG filter applied to the whole tile pane; null leaves tiles as-is. */
  filter: MapFilter | null;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  mode: ThemeMode;

  map: ThemeMap;

  meta: ThemeMeta;

  colors: ThemeColors;

  mui: ThemeMuiPalette;
}
