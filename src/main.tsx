import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import "./fix-leaflet-icon";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./theme.ts";
import { ThemeProviderMode } from "./components/themes/ThemeContext.tsx";
import SidePanel from "./components/SidePanel.tsx";

createRoot(document.getElementById("root")!).render(
  <ThemeProvider theme={theme}>
    <ThemeProviderMode>
      <BrowserRouter>
        <App />
        <SidePanel />
      </BrowserRouter>
    </ThemeProviderMode>
  </ThemeProvider>,
);
