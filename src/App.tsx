import { Routes, Route } from "react-router-dom";
import Map from "./pages/Map";
import StationsPage from "./pages/Stations";
import PwaPrompt from "./components/PwaPrompt";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Map />} />
        <Route path="/stations" element={<StationsPage />} />
      </Routes>
      <PwaPrompt />
    </>
  );
}

export default App;
