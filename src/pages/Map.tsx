import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "../fix-leaflet-icon";
import type { LatLngExpression } from "leaflet";
import { useMediaQuery, useTheme } from "@mui/material";

import useGetStations from "../hooks/useGetStations";
import useGetSchedule from "../hooks/useGetSchedule";
import { useMetroRoute } from "../hooks/useMetroRoute";

import { useThemeApp } from "../components/themes/ThemeContext";

import Skeleton, { RouteFallback } from "../components/Skeleton";

import DistanceInfo from "../components/map/DistanceInfo";
import StationPicker from "../components/map/StationPicker";
import StationMarkers from "../components/map/StationMarkers";
import RouteLines from "../components/map/RouteLines";
import BoundaryRestrictor from "../components/map/BoundaryRestrictor";
import MarkerScale from "../components/map/MarkerScale";
import FlyToStation from "../components/map/FlyToStation";
import VectorBaseLayer from "../components/map/VectorBaseLayer";
import { supportsWebGL } from "../map/webgl";
import type { AppThemeMap } from "../components/themes/createAppTheme";

import { stationToLatLng } from "../utils/station";
import { useTodayCalendar } from "../hooks/useTodayCalendar";
import TodayCalendarCard from "../components/map/TodayCalendarCard";

const SHIRAZ_CENTER: LatLngExpression = [29.5918, 52.5837];

interface ThemeMapContentProps {
  themeVersion: number;
  currentTheme: string;
  mapConfig: AppThemeMap;
  stations: any[];
  startIndex: number | null;
  endIndex: number | null;
  isOverMd: boolean;
  onSetStart: (index: number) => void;
  onSetEnd: (index: number) => void;
  focusPosition: LatLngExpression | null;
  routes: any;
  scheduleData: any;
  isReversed: boolean;
}

function ThemeMapContent({
  themeVersion,
  currentTheme,
  mapConfig,
  stations,
  startIndex,
  endIndex,
  isOverMd,
  onSetStart,
  onSetEnd,
  focusPosition,
  routes,
  scheduleData,
  isReversed,
}: ThemeMapContentProps) {
  return (
    <Fragment key={themeVersion}>
      {mapConfig.style && supportsWebGL() ? (
        <VectorBaseLayer
          key={`${currentTheme}-${mapConfig.style}-${themeVersion}`}
          styleId={mapConfig.style}
        />
      ) : (
        <TileLayer
          key={`${currentTheme}-${mapConfig.tiles}-${themeVersion}`}
          url={mapConfig.tiles}
          attribution={mapConfig.attribution}
        />
      )}

      <BoundaryRestrictor />

      <MarkerScale />

      <FlyToStation position={focusPosition} />

      <StationMarkers
        stations={stations}
        startIndex={startIndex}
        endIndex={endIndex}
        isOverMd={isOverMd}
        onSetStart={onSetStart}
        onSetEnd={onSetEnd}
      />

      <RouteLines
        routes={routes}
        scheduleData={scheduleData}
        isReversed={isReversed}
      />
    </Fragment>
  );
}

export default function MetroMap() {
  const { theme: currentTheme, appTheme, themeVersion } = useThemeApp();

  const themeData = appTheme.definition;

  const { data: stations, fetchStations, error, loading } = useGetStations();

  const {
    data: scheduleData,
    fetchSchedule,
    loading: scheduleLoading,
  } = useGetSchedule();

  const {
    data: dataCalandarToday,
    isLoading: isLoadingClandarToday,
    refetch,
  } = useTodayCalendar({ refetchInterval: 60_000 });

  const {
    routes,
    startIndex,
    endIndex,
    setStartIndex,
    setEndIndex,
    isReversed,
  } = useMetroRoute(
    stations,
    fetchSchedule,
    dataCalandarToday?.holiday ?? false,
  );

  const [focusPosition, setFocusPosition] = useState<LatLngExpression | null>(
    null,
  );

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedStationId = searchParams.get("station");

  const muiTheme = useTheme();

  const isOverMd = useMediaQuery(muiTheme.breakpoints.up("md"));

  useEffect(() => {
    console.log("Theme changed:", currentTheme);

    console.log("Theme version:", themeVersion);

    console.log("Theme data:", themeData);

    console.log("MUI theme:", muiTheme);
  }, [currentTheme, themeVersion, themeData, muiTheme]);

  const handleSetStart = useCallback(
    (index: number) => {
      if (index === endIndex) {
        setEndIndex(null);
      }

      setStartIndex(index);
    },
    [endIndex, setEndIndex, setStartIndex],
  );

  const handleSetEnd = useCallback(
    (index: number) => {
      if (index === startIndex) {
        setStartIndex(null);
      }

      setEndIndex(index);
    },
    [startIndex, setStartIndex, setEndIndex],
  );

  useEffect(() => {
    refetch();
    fetchStations();
  }, [fetchStations]);

  useEffect(() => {
    if (!requestedStationId || stations.length === 0) {
      return;
    }

    const index = stations.findIndex(
      (station) => String(station.id) === requestedStationId,
    );

    if (index === -1) {
      return;
    }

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

  if (error) {
    return <p className="text-red text-center">Error: {error}</p>;
  }

  return (
    <>
      {loading && <RouteFallback />}

      <div className="map-hud absolute flex flex-wrap gap-2 top-4 left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-4xl">
        {loading ? (
          <div className="glass flex h-12 w-full items-center justify-between gap-3 rounded-xl px-3">
            <Skeleton className="h-3 w-28 rounded" />
            <Skeleton className="h-3 w-20 rounded" />
          </div>
        ) : (
          <div className="w-full flex flex-wrap items-center gap-3">
            {distanceInfo}
            {stationPicker}
            <div className="w-full md:min-w-4/12 ">
              <TodayCalendarCard
                data={dataCalandarToday}
                isLoading={isLoadingClandarToday}
              />
            </div>
          </div>
        )}
      </div>

      <div className="w-full -z-10 absolute h-screen">
        <MapContainer
          center={SHIRAZ_CENTER}
          zoom={13}
          className="h-full w-full"
          minZoom={11}
          maxZoom={18}
        >
          <ThemeMapContent
            key={themeVersion}
            themeVersion={themeVersion}
            currentTheme={currentTheme}
            mapConfig={appTheme.map}
            stations={stations}
            startIndex={startIndex}
            endIndex={endIndex}
            isOverMd={isOverMd}
            onSetStart={handleSetStart}
            onSetEnd={handleSetEnd}
            focusPosition={focusPosition}
            routes={routes}
            scheduleData={scheduleData}
            isReversed={isReversed}
          />
        </MapContainer>
      </div>
    </>
  );
}
