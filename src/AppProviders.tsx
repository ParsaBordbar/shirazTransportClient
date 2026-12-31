import { ThemeProvider } from "@mui/material/styles";
import { BrowserRouter } from "react-router-dom";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";

import App from "./App";

import {
  ThemeProviderMode,
  useThemeApp,
} from "./components/themes/ThemeContext";

import { AccessibilityProvider } from "./components/themes/AccessibilityContext";
import ColorVisionFilters from "./components/themes/ColorVisionFilters";
import MapFilters from "./components/map/MapFilters";
import BottomPanel from "./components/BottomPanel";
import UtilityDock from "./components/UtilityDock";
import TourGuide from "./components/TourGuide";

function MuiThemeProvider({ children }: { children: React.ReactNode }) {
  const { appTheme } = useThemeApp();

  return <ThemeProvider theme={appTheme.mui}>{children}</ThemeProvider>;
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
                  visibility: "hidden",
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
            <UtilityDock />
            <TourGuide />
          </BrowserRouter>
        </MuiThemeProvider>
      </AccessibilityProvider>
    </ThemeProviderMode>
  );
}
