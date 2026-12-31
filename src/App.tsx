import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { RouteFallback } from "./components/Skeleton";
import PwaPrompt from "./components/PwaPrompt";

const Map = lazy(() => import("./pages/Map"));
const StationsPage = lazy(() => import("./pages/Stations"));

function App() {
  const location = useLocation();
  // Keep the map mounted while its /trip/... URL changes so selecting stops
  // doesn't reload the map and drop partially picked points.
  const pageKey = location.pathname.startsWith("/stations")
    ? "stations"
    : "map";

  return (
    <Suspense fallback={<RouteFallback />}>
      <div key={pageKey} className="page-transition">
        <Routes location={location}>
          <Route path="/" element={<Map />} />
          <Route path="/trip/bus/:startId/:endId" element={<Map />} />
          <Route path="/trip/:startId/:endId" element={<Map />} />
          <Route path="/stations" element={<StationsPage />} />
          {/* <Route path="/settings" element={<SettingsPage />} /> */}
        </Routes>
      </div>

      <PwaPrompt />
    </Suspense>
  );
}

export default App;
