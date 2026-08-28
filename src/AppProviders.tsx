import { useMemo } from "react";
import { ThemeProvider } from "@mui/material/styles";
import { BrowserRouter } from "react-router-dom";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";

import App from "./App";
import { getTheme } from "./theme";

import {
  ThemeProviderMode,
  useThemeApp,
} from "./components/themes/ThemeContext";

import { AccessibilityProvider } from "./components/themes/AccessibilityContext";
import ColorVisionFilters from "./components/themes/ColorVisionFilters";
import MapFilters from "./components/map/MapFilters";
import BottomPanel from "./components/BottomPanel";

function MuiThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = useThemeApp();

  const muiTheme = useMemo(
    () => getTheme(theme),
    [theme],
  );
  console.log(muiTheme)
  return (
    <ThemeProvider theme={muiTheme}>
      {children}
    </ThemeProvider>
  );
}

export default function AppProviders() {
  return (
    <ThemeProviderMode>
      <AccessibilityProvider>
        <MuiThemeProvider>
          <BrowserRouter>
            <ColorVisionFilters />
            <MapFilters />
            <OverlayScrollbarsComponent
              options={{
                scrollbars: {
                  theme: "os-theme-light",
                  autoHide: "leave",
                  autoHideDelay: 300,
                },
              }}
              style={{
                height: "100vh",
              }}
              defer
              id="map-gta"
            >
              <App />
            </OverlayScrollbarsComponent>

            <BottomPanel />
          </BrowserRouter>
        </MuiThemeProvider>
      </AccessibilityProvider>
    </ThemeProviderMode>
  );
}
