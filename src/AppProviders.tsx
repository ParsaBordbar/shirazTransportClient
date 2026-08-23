import { useMemo } from "react";
import { ThemeProvider } from "@mui/material/styles";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { getTheme } from "./theme";
import { ThemeProviderMode } from "./components/themes/ThemeContext";
import { useThemeApp } from "./components/themes/themeState";
import { AccessibilityProvider } from "./components/themes/AccessibilityContext";
import ColorVisionFilters from "./components/themes/ColorVisionFilters";
import MapFilters from "./components/map/MapFilters";
import BottomPanel from "./components/BottomPanel";

function MuiThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useThemeApp();

  // getTheme builds a full MUI theme object; without memoising, every render
  // of this provider hands a new theme identity to the entire component tree.
  const muiTheme = useMemo(() => getTheme(theme), [theme]);

  return <ThemeProvider theme={muiTheme}>{children}</ThemeProvider>;
}

export default function AppProviders() {
  return (
    <ThemeProviderMode>
      <AccessibilityProvider>
        <MuiThemeProvider>
          <BrowserRouter>
            <ColorVisionFilters />
            <MapFilters />
            <App />
            <BottomPanel />
          </BrowserRouter>
        </MuiThemeProvider>
      </AccessibilityProvider>
    </ThemeProviderMode>
  );
}
