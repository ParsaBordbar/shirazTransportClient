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

export interface ThemeDefinition {
  id: string;
  name: string;
  mapFilter: string | null;
  mapURL: string;
  mode: ThemeMode;

  meta: ThemeMeta;

  colors: ThemeColors;

  mui: ThemeMuiPalette;
}
