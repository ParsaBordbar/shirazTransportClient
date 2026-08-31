import { createTheme } from "@mui/material/styles";
import {
  getThemeDefinition,
  type Theme,
} from "./components/themes/themeRegistry";

export type { Theme };

export const getTheme = (theme: Theme) => {
  const definition = getThemeDefinition(theme);

  return createTheme({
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
};

export default getTheme;
