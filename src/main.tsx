import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import "./fix-leaflet-icon";

import { ThemeProvider } from "@mui/material/styles";

import theme, { getTheme } from "./theme.ts";
import { ThemeProviderMode, useThemeApp } from "./components/themes/ThemeContext.tsx";
import BottomPanel from "./components/BottomPanel.tsx";

function AppProviders() {
  return (
    <ThemeProviderMode>
      <MuiThemeProvider>
        <BrowserRouter>
          <App />
          <BottomPanel />
        </BrowserRouter>
      </MuiThemeProvider>
    </ThemeProviderMode>
  );
}

function MuiThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = useThemeApp();

  const muiTheme = getTheme(theme);

  return (
    <ThemeProvider theme={muiTheme}>
      {children}
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <AppProviders />
);