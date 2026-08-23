import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "../fix-leaflet-icon";
import type { LatLngExpression } from "leaflet";
import type { Station } from "../types/type";
import { useMediaQuery, useTheme } from "@mui/material";
import useGetStations from "../hooks/useGetStations";
import useGetSchedule from "../hooks/useGetSchedule";
import { useMetroRoute } from "../hooks/useMetroRoute";
import { useThemeApp } from "../components/themes/themeState";
import Skeleton, { RouteFallback } from "../components/Skeleton";
import DistanceInfo from "../components/map/DistanceInfo";
import StationPicker from "../components/map/StationPicker";
import StationMarkers from "../components/map/StationMarkers";
import RouteLines from "../components/map/RouteLines";
import BoundaryRestrictor from "../components/map/BoundaryRestrictor";
import FlyToStation from "../components/map/FlyToStation";
import StationDetailsDialog from "../components/map/StationDetailsDialog";
import { stationToLatLng } from "../utils/station";

const SHIRAZ_CENTER: LatLngExpression = [29.5918, 52.5837];

const DARK_TILES =
  "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const LIGHT_TILES = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

export default function MetroMap() {
  const { isDark } = useThemeApp();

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
  } = useMetroRoute(stations, fetchSchedule);

  const [detailsStation, setDetailsStation] = useState<Station | null>(null);
  const [focusPosition, setFocusPosition] = useState<LatLngExpression | null>(
    null,
  );

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedStationId = searchParams.get("station");

  const theme = useTheme();
  const isOverMd = useMediaQuery(theme.breakpoints.up("md"));

  const tileUrl = isDark ? DARK_TILES : LIGHT_TILES;

  const handleSetStart = useCallback(
    (index: number) => {
      if (index === endIndex) setEndIndex(null);

      setStartIndex(index);
    },
    [endIndex, setEndIndex, setStartIndex],
  );

  const handleSetEnd = useCallback(
    (index: number) => {
      if (index === startIndex) setStartIndex(null);

      setEndIndex(index);
    },
    [startIndex, setStartIndex, setEndIndex],
  );

  const handleCloseDetails = useCallback(() => setDetailsStation(null), []);

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  useEffect(() => {
    if (!requestedStationId || stations.length === 0) return;

    const index = stations.findIndex(
      (station) => String(station.id) === requestedStationId,
    );

    if (index === -1) return;

    setStartIndex(index);
    setFocusPosition(stationToLatLng(stations[index]));

    setSearchParams({}, { replace: true });
  }, [requestedStationId, stations, setStartIndex, setSearchParams]);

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
    [startIndex, endIndex, stations, setStartIndex, setEndIndex],
  );

  if (error) return <p className="text-red text-center">Error: {error}</p>;

  return (
    <>
      {loading && <RouteFallback />}

      <div className="absolute flex flex-wrap gap-2 top-4 left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-3xl">
        {loading ? (
          <div className="glass flex h-12 w-full items-center justify-between gap-3 rounded-xl px-3">
            <Skeleton className="h-3 w-28 rounded" />
            <Skeleton className="h-3 w-20 rounded" />
          </div>
        ) : (
          <>
            {distanceInfo}
            {stationPicker}
          </>
        )}
      </div>

      <StationDetailsDialog
        station={detailsStation}
        onClose={handleCloseDetails}
      />

      <div className="w-full -z-10 absolute h-screen">
        <MapContainer
          center={SHIRAZ_CENTER}
          zoom={13}
          className="h-full w-full"
          minZoom={11}
          maxZoom={18}
        >
          <TileLayer
            url={tileUrl}
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
          />
          <BoundaryRestrictor />
          <FlyToStation position={focusPosition} />
          <StationMarkers
            stations={stations}
            startIndex={startIndex}
            endIndex={endIndex}
            isOverMd={isOverMd}
            onSetStart={handleSetStart}
            onSetEnd={handleSetEnd}
            onShowDetails={setDetailsStation}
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
