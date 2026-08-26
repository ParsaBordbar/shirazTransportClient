import { createTheme } from "@mui/material/styles";
import type { Theme as AppTheme } from "./components/themes/themeState";

export const mapPalette = {
  night: "#0a1628",
  nightSurface: "#12233a",
  gold: "#d6b352",
  goldSoft: "#e3c877",
  sky: "#7aa2f7",
  asphalt: "#1a1d1f",
  asphaltSurface: "#262b2f",
  ctos: "#3f8fd0",
  ctosSoft: "#79c0f5",
  limestone: "#e6d8b8",
  limestoneSurface: "#f5ecd8",
  lapis: "#1f4e8c",
  ochre: "#c8973f",
  turquoise: "#2a9d8f",
  losSantos: "#d9dfd0",
  losSantosSurface: "#f7f9f2",
  hills: "#a0b76f",
  highway: "#e8a33d",
  highwaySoft: "#f5c173",
} as const;

const PALETTES = {
  light: {
    mode: "light" as const,
    primary: { main: "#6366f1" },
    secondary: { main: "#8b5cf6" },
    background: { default: "#f8fafc", paper: "#ffffff" },
    text: { primary: "#111827", secondary: "#6b7280" },
  },

  // persepolis: {
  //   mode: "light" as const,
  //   primary: {
  //     main: mapPalette.lapis,
  //     light: "#3d72b8",
  //     dark: "#153761",
  //     contrastText: "#f5ecd8",
  //   },
  //   secondary: { main: mapPalette.ochre, contrastText: "#2b2115" },
  //   background: {
  //     default: mapPalette.limestone,
  //     paper: mapPalette.limestoneSurface,
  //   },
  //   text: { primary: "#3b2f1e", secondary: "#6d5a3f" },
  //   divider: "rgba(59,47,30,0.22)",
  // },

  // gta: {
  //   mode: "light" as const,
  //   primary: {
  //     main: mapPalette.highway,
  //     light: mapPalette.highwaySoft,
  //     dark: "#c07f22",
  //     contrastText: "#2b2f24",
  //   },
  //   secondary: { main: mapPalette.hills, contrastText: "#2b2f24" },
  //   background: {
  //     default: mapPalette.losSantos,
  //     paper: mapPalette.losSantosSurface,
  //   },
  //   text: { primary: "#2b2f24", secondary: "#5f6656" },
  //   divider: "rgba(51,56,44,0.18)",
  // },

  dark: {
    mode: "dark" as const,
    primary: {
      main: mapPalette.sky,
      light: "#a5c0fa",
      dark: "#4d78c8",
      contrastText: mapPalette.night,
    },
    secondary: { main: "#6ee7c8", contrastText: mapPalette.night },
    background: { default: mapPalette.night, paper: mapPalette.nightSurface },
    text: { primary: "#eef2f8", secondary: "#9fb3cc" },
    divider: "rgba(122,162,247,0.18)",
  },

  // cyberpunk: {
  //   mode: "dark" as const,
  //   primary: {
  //     main: mapPalette.gold,
  //     light: mapPalette.goldSoft,
  //     dark: "#a8873a",
  //     contrastText: mapPalette.night,
  //   },
  //   secondary: { main: mapPalette.sky, contrastText: mapPalette.night },
  //   background: { default: mapPalette.night, paper: mapPalette.nightSurface },
  //   text: { primary: "#eef2f8", secondary: "#9fb3cc" },
  //   divider: "rgba(214,179,82,0.16)",
  // },

  // watchdogs: {
  //   mode: "dark" as const,
  //   primary: {
  //     main: mapPalette.ctos,
  //     light: mapPalette.ctosSoft,
  //     dark: "#2b6ba3",
  //     contrastText: "#f2f6f8",
  //   },
  //   secondary: { main: "#f2f2f2", contrastText: mapPalette.asphalt },
  //   background: {
  //     default: mapPalette.asphalt,
  //     paper: mapPalette.asphaltSurface,
  //   },
  //   text: { primary: "#e9edef", secondary: "#93a1a8" },
  //   divider: "rgba(63,143,208,0.22)",
  // },
} satisfies Record<AppTheme, object>;

export const getTheme = (theme: AppTheme) =>
  createTheme({
    typography: {
      fontFamily: '"Estedad", "Roboto", "Arial", sans-serif',
    },

    palette: PALETTES[theme] ?? PALETTES.light,

    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            backgroundColor: "var(--surface-bg)",
            // border: "1px solid var(--surface-border)",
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
            // border: "1px solid var(--surface-border)",
          },
        },
      },
    },
  });

export default getTheme;
