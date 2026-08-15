import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLngExpression } from "leaflet";
import { useMediaQuery, useTheme } from "@mui/material";
import useGetStations from "../hooks/useGetStations";
import useGetSchedule from "../hooks/useGetSchedule";
import { useMetroRoute } from "../hooks/useMetroRoute";
import { useThemeApp } from "../components/themes/ThemeContext";
import Loading from "../components/Loading";
import DistanceInfo from "../components/map/DistanceInfo";
import StationPicker from "../components/map/StationPicker";
import StationMarkers from "../components/map/StationMarkers";
import RouteLines from "../components/map/RouteLines";
import BoundaryRestrictor from "../components/map/BoundaryRestrictor";

const SHIRAZ_CENTER: LatLngExpression = [29.5918, 52.5837];

export default function MetroMap() {
  const { theme: themeApp } = useThemeApp();
  const isDark = themeApp === "dark";

  const { data: stations, fetchStations, error, loading } = useGetStations();
  const {
    data: scheduleData,
    fetchSchedule,
    loading: scheduleLoading,
  } = useGetSchedule();

  const {
    routes,
    startIndex,
    endIndex,
    setStartIndex,
    setEndIndex,
    isReversed,
    handleStationClick,
  } = useMetroRoute(stations, fetchSchedule);

  const theme = useTheme();
  const isOverMd = useMediaQuery(theme.breakpoints.up("md"));

  useEffect(() => {
    fetchStations();
  }, []);

  const distanceInfo = useMemo(
    () => (
      <DistanceInfo
        scheduleData={scheduleData}
        scheduleLoading={scheduleLoading}
        startIndex={startIndex}
        endIndex={endIndex}
      />
    ),
    [scheduleData, scheduleLoading, startIndex, endIndex],
  );

  const stationPicker = useMemo(
    () => (
      <StationPicker
        startIndex={startIndex}
        endIndex={endIndex}
        onStartChange={setStartIndex}
        onEndChange={setEndIndex}
        stations={stations}
      />
    ),
    [startIndex, endIndex, stations],
  );

  if (loading) return <Loading.Spinner />;
  if (error) return <p className="text-red text-center">Error: {error}</p>;

  return (
    <>
      <div className="absolute flex flex-wrap gap-2 top-4 left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-3xl">
        {distanceInfo}
        {stationPicker}
      </div>

      <div className="w-full -z-10 absolute h-screen">
        <MapContainer
          center={SHIRAZ_CENTER}
          zoom={13}
          className="h-full w-full"
          minZoom={11}
          maxZoom={18}
        >
          <TileLayer
            url={
              isDark
                ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            }
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
          />
          <BoundaryRestrictor />
          <StationMarkers
            stations={stations}
            startIndex={startIndex}
            endIndex={endIndex}
            isOverMd={isOverMd}
            onStationClick={handleStationClick}
          />
          <RouteLines
            routes={routes}
            scheduleData={scheduleData}
            isReversed={isReversed}
          />
        </MapContainer>
      </div>
    </>
  );
}
