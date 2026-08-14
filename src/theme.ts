import { createTheme } from "@mui/material/styles";

export const getTheme = (mode: "light" | "dark") =>
  createTheme({
    typography: {
      fontFamily: '"Estedad", "Roboto", "Arial", sans-serif',
    },

    palette: {
      mode,

      primary: {
        main: "#6366f1",
      },

      secondary: {
        main: "#8b5cf6",
      },

      ...(mode === "light"
        ? {
            background: {
              default: "#f8fafc",
              paper: "#ffffff",
            },

            text: {
              primary: "#111827",
              secondary: "#6b7280",
            },
          }
        : {
            background: {
              default: "#0f172a",
              paper: "#1e293b",
            },

            text: {
              primary: "#f8fafc",
              secondary: "#cbd5e1",
            },
          }),
    },
  });

export default getTheme;
