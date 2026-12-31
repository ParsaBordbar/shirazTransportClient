import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useMatch,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "../fix-leaflet-icon";
import type { LatLngExpression } from "leaflet";

import useGetStations from "../hooks/useGetStations";
import useGetLines from "../hooks/useGetLines";
import useGetSchedule from "../hooks/useGetSchedule";
import {
  useMetroRoute,
  type RouteLeg,
  type Transfer,
} from "../hooks/useMetroRoute";

import { THEMES, useThemeApp } from "../components/themes/ThemeContext";

import Skeleton, { RouteFallback } from "../components/Skeleton";

import DistanceInfo from "../components/map/DistanceInfo";
import StationPicker from "../components/map/StationPicker";
import StationMarkers from "../components/map/StationMarkers";
import RouteLines from "../components/map/RouteLines";
import LinePath from "../components/map/LinePath";
import BoundaryRestrictor from "../components/map/BoundaryRestrictor";
import MarkerScale from "../components/map/MarkerScale";
import FlyToStation from "../components/map/FlyToStation";
import VectorBaseLayer from "../components/map/VectorBaseLayer";
import BusStopsLayer from "../components/map/BusStopsLayer";
import ModeSwitch, { type MapMode } from "../components/map/ModeSwitch";
import BusRoutePicker from "../components/map/BusRoutePicker";
import BusTripPlanner from "../components/map/BusTripPlanner";
import BusTripLayer from "../components/map/BusTripLayer";
import type { BusStop, BusTripPlan } from "../types/bus";
import { supportsWebGL } from "../map/webgl";
import type { LineId, ScheduleResponse, Station } from "../types/type";
import { createLineDot } from "../constants/mapIcons";
import type { VectorStyleId } from "../components/themes/theme.types";
import { isStationOpen, stationToLatLng } from "../utils/station";
import { useTodayCalendar } from "../hooks/useTodayCalendar";
import TodayCalendarCard from "../components/map/TodayCalendarCard";
import useAddHistory from "../hooks/useAddHistory";
import { getCookie, HISTORY_TOKEN_COOKIE } from "../utils/cookie";
import useCreateHistoryToken from "../hooks/useCreateHistoryToken";
import { useIsMobile } from "../hooks/useIsMobile";

const SHIRAZ_CENTER: LatLngExpression = [29.5918, 52.5837];
const DEFAULT_FOCUS_POSITION: LatLngExpression = [29.6248, 52.5397];

const PRIMARY_LINE: LineId = "line1";
const SECONDARY_LINE: LineId = "line2";

const FALLBACK_PRIMARY_COLOR = "#1e88e5";
const FALLBACK_SECONDARY_COLOR = "#e53935";

const MODE_KEY = "map-mode";

const readMode = (): MapMode => {
  try {
    return localStorage.getItem(MODE_KEY) === "bus" ? "bus" : "metro";
  } catch {
    return "metro";
  }
};

const tripPath = (start: string, end: string) =>
  `/trip/${encodeURIComponent(start)}/${encodeURIComponent(end)}`;

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

// Bus trips can only start/end at real stops; ignore old free-coordinate URLs.
const parseBusPoint = (raw: string): BusStop | null => {
  const value = safeDecode(raw).trim();
  if (!value || value.startsWith("@")) return null;

  return { id: value, name: value, routes: [] };
};

/**
 * Toggles a class on <html> while the map is being dragged / zoomed.
 * No React state involved -> zero re-renders. Pair it with the CSS below
 * to switch off the expensive backdrop-filter blur during interaction.
 */
function DragPerf() {
  useMapEvents({
    dragstart: () => document.documentElement.classList.add("map-moving"),
    dragend: () => document.documentElement.classList.remove("map-moving"),
    zoomstart: () => document.documentElement.classList.add("map-moving"),
    zoomend: () => document.documentElement.classList.remove("map-moving"),
  });

  useEffect(
    () => () => document.documentElement.classList.remove("map-moving"),
    [],
  );

  return null;
}

interface ThemeMapContentProps {
  mode: MapMode;
  busRouteId: string | null;
  onSelectBusRoute: (routeId: string) => void;
  busPlan: BusTripPlan | null;
  themeVersion: number;
  currentTheme: string;
  mapStyle?: VectorStyleId;
  mapTiles?: string;
  mapAttribution?: string;
  primaryStations: Station[];
  secondaryStations: Station[];
  startId: string | null;
  endId: string | null;
  onSetStart: (id: string) => void;
  onSetEnd: (id: string) => void;
  focusPosition: LatLngExpression | null;
  legs: RouteLeg[];
  busPath: LatLngExpression[] | null;
  transfer: Transfer | null;
  scheduleData: ScheduleResponse | null;
}

const ThemeMapContent = memo(function ThemeMapContent({
  mode,
  busRouteId,
  onSelectBusRoute,
  busPlan,
  themeVersion,
  currentTheme,
  mapStyle,
  mapTiles,
  mapAttribution,
  primaryStations,
  secondaryStations,
  startId,
  endId,
  onSetStart,
  onSetEnd,
  focusPosition,
  legs,
  busPath,
  transfer,
  scheduleData,
}: ThemeMapContentProps) {
  const { theme } = useThemeApp();
  const { route } = THEMES[theme].colors;

  const primaryColor = route.full ?? FALLBACK_PRIMARY_COLOR;
  const secondaryColor = route.line2 ?? FALLBACK_SECONDARY_COLOR;

  // depends on the color, so it's rebuilt when the theme changes
  const secondaryIcon = useMemo(
    () => createLineDot(secondaryColor),
    [secondaryColor],
  );

  const secondaryMarkers = useMemo(
    () =>
      secondaryStations.filter(
        (station) => !station.interchange_with?.includes(PRIMARY_LINE),
      ),
    [secondaryStations],
  );

  return (
    <Fragment key={themeVersion}>
      {mapStyle && supportsWebGL() ? (
        <VectorBaseLayer
          key={`${currentTheme}-${mapStyle}-${themeVersion}`}
          styleId={mapStyle}
        />
      ) : (
        <TileLayer
          key={`${currentTheme}-${mapTiles}-${themeVersion}`}
          url={mapTiles ?? ""}
          attribution={mapAttribution}
        />
      )}

      <DragPerf />

      <BoundaryRestrictor mode={mode} />

      <MarkerScale />

      {mode === "bus" ? (
        busPlan ? (
          <BusTripLayer plan={busPlan} />
        ) : (
          <BusStopsLayer
            routeId={busRouteId}
            onSelectRoute={onSelectBusRoute}
            stopColor={primaryColor}
          />
        )
      ) : (
        <>
          <FlyToStation
            minZoom={13}
            maxZoom={15}
            zoom={15}
            position={focusPosition}
          />

          <LinePath stations={primaryStations} color={primaryColor} />

          <LinePath
            stations={secondaryStations}
            color={secondaryColor}
            halo
            patternWhenColorBlind
          />

          <RouteLines
            legs={legs}
            busPath={busPath}
            scheduleData={scheduleData}
            transfer={transfer}
          />

          <StationMarkers
            stations={secondaryMarkers}
            startId={startId}
            endId={endId}
            onSetStart={onSetStart}
            onSetEnd={onSetEnd}
            defaultIcon={secondaryIcon}
            showLine
          />

          <StationMarkers
            stations={primaryStations}
            startId={startId}
            endId={endId}
            onSetStart={onSetStart}
            onSetEnd={onSetEnd}
          />
        </>
      )}
    </Fragment>
  );
});

type MapViewProps = Omit<
  ThemeMapContentProps,
  "themeVersion" | "currentTheme" | "mapStyle" | "mapTiles" | "mapAttribution"
>;

/**
 * Isolated + memoized: HUD updates (calendar refetch, loading skeletons,
 * picker changes...) no longer re-render the map subtree.
 */
const MapView = memo(function MapView(props: MapViewProps) {
  const isMobile = useIsMobile();
  const { theme: currentTheme, appTheme, themeVersion } = useThemeApp();

  return (
    <div className="w-full -z-10 absolute h-screen">
      <MapContainer
        center={SHIRAZ_CENTER}
        zoom={isMobile ? 13 : 14}
        className="h-full w-full"
        zoomAnimation
        doubleClickZoom
        zoomControl={false}
        markerZoomAnimation
      >
        <ThemeMapContent
          key={themeVersion}
          themeVersion={themeVersion}
          currentTheme={currentTheme}
          mapStyle={appTheme.map.style}
          mapTiles={appTheme.map.tiles}
          mapAttribution={appTheme.map.attribution}
          {...props}
        />
      </MapContainer>
    </div>
  );
});

const GuideLines = memo(function GuideLines({ mode }: { mode: MapMode }) {
  const { theme } = useThemeApp();
  const { route } = THEMES[theme].colors;

  const items =
    mode === "bus"
      ? [
          {
            label: "ایستگاه اتوبوس",
            color: route.full ?? FALLBACK_PRIMARY_COLOR,
          },
        ]
      : [
          { label: "خط ۱", color: route.full },
          { label: "خط ۲", color: route.line2 },
          { label: "خط مسیر", color: route.segment },
        ];

  return (
    <aside
      dir="rtl"
      aria-label="راهنمای رنگ خطوط"
      className="glass guide-lines pointer-events-none fixed z-20 select-none rounded-2xl px-3 py-2 shadow-lg
        max-[600px]:top-3 max-[600px]:right-3
        min-[600px]:bottom-4 min-[600px]:left-4 md:px-4 md:py-3"
    >
      <h3 className="mb-2 hidden text-xs font-semibold text-black/60 dark:text-white/60 min-[600px]:block">
        راهنمای خطوط
      </h3>

      <ul className="flex items-center gap-3 min-[600px]:flex-col min-[600px]:items-stretch min-[600px]:gap-2">
        {items.map(({ label, color }) => (
          <li key={label} className="flex items-center gap-2">
            <span
              aria-hidden
              className="h-1.5 w-6 shrink-0 rounded-full ring-1 ring-black/15 dark:ring-white/25"
              style={{ background: color }}
            />
            <span className="text-nowrap text-xs font-medium text-black dark:text-white md:text-sm">
              {label}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
});

export default function MetroMap() {
  const { createHistoryToken } = useCreateHistoryToken();
  const { addHistory } = useAddHistory();

  const {
    data: primaryStations,
    fetchStations: fetchPrimaryStations,
    error,
    loading,
  } = useGetStations(PRIMARY_LINE);

  const { data: secondaryStations, fetchStations: fetchSecondaryStations } =
    useGetStations(SECONDARY_LINE);

  const { fetchLines } = useGetLines();

  // Complete station dataset for routing.
  // Do not remove interchange stations from either line.
  const allStations = useMemo(
    () => [...primaryStations, ...secondaryStations],
    [primaryStations, secondaryStations],
  );

  // Unique/display station list for the picker and selection UI.
  const stations = allStations;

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
    startId,
    endId,
    setStartId,
    setEndId,
    start,
    end,
    legs,
    busPath,
    transfer,
    trip,
    tripLoading,
  } = useMetroRoute(
    allStations,
    fetchSchedule,
    dataCalandarToday?.holiday ?? false,
  );

  const hasSelection = Boolean(start && end && start.id !== end.id);

  const [focusPosition, setFocusPosition] = useState<LatLngExpression>(
    DEFAULT_FOCUS_POSITION,
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useParams();
  const busTripMatch = useMatch("/trip/bus/:startId/:endId");
  const routeStartId = busTripMatch ? undefined : params.startId;
  const routeEndId = busTripMatch ? undefined : params.endId;
  const appliedTripRef = useRef<string | null>(null);
  const recordedTripRef = useRef<string | null>(null);
  const appliedBusTripRef = useRef<string | null>(null);
  const hadBusTripRef = useRef(false);
  const restoringBusTripRef = useRef(false);

  const requestedStationId = searchParams.get("station");

  const [mode, setMode] = useState<MapMode>(readMode);
  const [busRouteId, setBusRouteId] = useState<string | null>(null);
  const [busTrip, setBusTrip] = useState<{
    start: BusStop | null;
    end: BusStop | null;
  }>({ start: null, end: null });

  const setBusStart = useCallback(
    (start: BusStop | null) => setBusTrip((trip) => ({ ...trip, start })),
    [],
  );
  const setBusEnd = useCallback(
    (end: BusStop | null) => setBusTrip((trip) => ({ ...trip, end })),
    [],
  );
  const [busPlan, setBusPlan] = useState<BusTripPlan | null>(null);

  const handleModeChange = useCallback(
    (next: MapMode) => {
      setMode(next);

      try {
        localStorage.setItem(MODE_KEY, next);
      } catch {
        // storage unavailable: the mode just isn't remembered
      }

      if (next === "metro" && busTripMatch) {
        appliedBusTripRef.current = null;
        hadBusTripRef.current = false;
        navigate("/", { replace: true });
      }
    },
    [busTripMatch, navigate],
  );

  // Restore a bus trip from /trip/bus/:start/:end.
  useEffect(() => {
    if (!busTripMatch) return;

    const rawStart = busTripMatch.params.startId;
    const rawEnd = busTripMatch.params.endId;
    if (!rawStart || !rawEnd) return;

    const key = `${rawStart}->${rawEnd}`;
    if (appliedBusTripRef.current === key) return;

    const startPoint = parseBusPoint(rawStart);
    const endPoint = parseBusPoint(rawEnd);

    if (!startPoint || !endPoint || startPoint.id === endPoint.id) {
      appliedBusTripRef.current = key;
      navigate("/", { replace: true });
      return;
    }

    appliedBusTripRef.current = key;
    hadBusTripRef.current = true;
    restoringBusTripRef.current = true;
    setMode("bus");

    try {
      localStorage.setItem(MODE_KEY, "bus");
    } catch {
      // storage unavailable: the mode just isn't remembered
    }

    setBusTrip({ start: startPoint, end: endPoint });
  }, [busTripMatch, navigate]);

  // Keep the URL in sync once both bus trip points are selected.
  useEffect(() => {
    if (mode !== "bus") return;

    if (restoringBusTripRef.current) {
      if (busTrip.start && busTrip.end) restoringBusTripRef.current = false;
      return;
    }

    if (!busTrip.start || !busTrip.end) {
      if (hadBusTripRef.current && busTripMatch) {
        hadBusTripRef.current = false;
        appliedBusTripRef.current = null;
        navigate("/", { replace: true });
      }
      return;
    }

    hadBusTripRef.current = true;
    const startParam = busTrip.start.id;
    const endParam = busTrip.end.id;

    if (
      busTripMatch &&
      safeDecode(busTripMatch.params.startId ?? "") === startParam &&
      safeDecode(busTripMatch.params.endId ?? "") === endParam
    ) {
      return;
    }

    appliedBusTripRef.current = `${startParam}->${endParam}`;
    navigate(
      `/trip/bus/${encodeURIComponent(startParam)}/${encodeURIComponent(endParam)}`,
      { replace: true },
    );
  }, [mode, busTrip, busTripMatch, navigate]);

  // Trip links and "show on map" links always open the metro layer.
  useEffect(() => {
    if (routeStartId || requestedStationId) setMode("metro");
  }, [routeStartId, requestedStationId]);

  useEffect(() => {
    if (!requestedStationId || stations.length === 0) {
      return;
    }

    const station = stations.find(
      (candidate) => String(candidate.id) === requestedStationId,
    );

    if (!station) {
      return;
    }

    setFocusPosition(stationToLatLng(station));

    if (isStationOpen(station)) {
      setStartId(station.id);
    }

    setSearchParams({}, { replace: true });
  }, [requestedStationId, stations, setStartId, setSearchParams]);

  const isSelectable = useCallback(
    (id: string) => {
      const station = stations.find((candidate) => candidate.id === id);
      return !station || isStationOpen(station);
    },
    [stations],
  );

  const handleSetStart = useCallback(
    (id: string) => {
      if (!isSelectable(id)) return;

      if (id === endId) {
        // same station picked as both start and end: clear the end
        setEndId(null);
        setStartId(id);
        navigate("/", { replace: true });
        return;
      }

      setStartId(id);

      if (endId) navigate(tripPath(id, endId), { replace: true });
    },
    [endId, setEndId, setStartId, navigate, isSelectable],
  );

  const handleSetEnd = useCallback(
    (id: string) => {
      if (!isSelectable(id)) return;

      if (id === startId) {
        setStartId(null);
        setEndId(id);
        navigate("/", { replace: true });
        return;
      }

      setEndId(id);

      if (startId) navigate(tripPath(startId, id), { replace: true });
    },
    [startId, setStartId, setEndId, navigate, isSelectable],
  );

  useEffect(() => {
    if (!getCookie(HISTORY_TOKEN_COOKIE)) createHistoryToken();
  }, [createHistoryToken]);

  useEffect(() => {
    refetch();
    fetchPrimaryStations();
    fetchSecondaryStations();
    fetchLines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPrimaryStations, fetchSecondaryStations, fetchLines]);

  // Fly/zoom to the start station whenever it's selected (marker click or picker).
  useEffect(() => {
    if (!startId || !endId) return;

    const station = stations.find((candidate) => candidate.id === startId);

    if (!station) return;

    setFocusPosition(stationToLatLng(station));
  }, [startId, endId, stations]);

  useEffect(() => {
    if (!requestedStationId || stations.length === 0) {
      return;
    }

    const station = stations.find(
      (candidate) => String(candidate.id) === requestedStationId,
    );

    if (!station) {
      return;
    }

    // "Show on map" for a station that isn't open: fly to it, don't select it.
    if (isStationOpen(station)) {
      setStartId(station.id);
    } else {
      setFocusPosition(stationToLatLng(station));
    }

    setSearchParams({}, { replace: true });
  }, [requestedStationId, stations, setStartId, setSearchParams]);

  // select start + end coming from the /trip/:startId/:endId route
  useEffect(() => {
    if (!routeStartId || !routeEndId) {
      appliedTripRef.current = null;
      return;
    }

    if (stations.length === 0) return;

    const key = `${routeStartId}->${routeEndId}`;
    if (appliedTripRef.current === key) return;

    const startStation = stations.find(
      (candidate) => String(candidate.id) === routeStartId,
    );
    const endStation = stations.find(
      (candidate) => String(candidate.id) === routeEndId,
    );

    if (!startStation || !endStation) return;

    // A shared /trip link to a station that isn't open yet: ignore it.
    if (!isStationOpen(startStation) || !isStationOpen(endStation)) {
      appliedTripRef.current = key;
      navigate("/", { replace: true });
      return;
    }

    appliedTripRef.current = key;
    setStartId(startStation.id);
    setEndId(endStation.id);
  }, [routeStartId, routeEndId, stations, setStartId, setEndId, navigate]);

  // record the trip in history once start + end are both selected
  useEffect(() => {
    if (!startId || !endId || startId === endId) {
      recordedTripRef.current = null;
      return;
    }

    const key = `${startId}->${endId}`;
    if (recordedTripRef.current === key) return;
    recordedTripRef.current = key;

    const record = async () => {
      // the request needs the token cookie, so wait for it if missing
      if (!getCookie(HISTORY_TOKEN_COOKIE)) {
        await createHistoryToken();
      }

      addHistory({
        origin: startId,
        dest: endId,
        mode: "metro",
        wheelchair: false,
      });
    };

    record();
  }, [startId, endId, addHistory, createHistoryToken]);

  const distanceInfo = useMemo(
    () => (
      <DistanceInfo
        scheduleData={scheduleData}
        scheduleLoading={scheduleLoading}
        trip={trip}
        tripLoading={tripLoading}
        hasSelection={hasSelection}
      />
    ),
    [scheduleData, scheduleLoading, trip, tripLoading, hasSelection],
  );

  const stationPicker = useMemo(
    () => (
      <StationPicker
        startId={startId}
        endId={endId}
        onStartChange={setStartId}
        onEndChange={setEndId}
        stations={stations}
      />
    ),
    [startId, endId, stations, setStartId, setEndId],
  );

  if (error) {
    return <p className="text-red text-center">Error: {error}</p>;
  }

  return (
    <>
      {loading && <RouteFallback />}

      <div className="map-hud fixed flex flex-wrap gap-2 max-[600px]:bottom-20! min-[600px]:top-3! left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-2xl">
        {loading ? (
          <div className="glass flex h-8 w-full items-center justify-between gap-2 rounded-2xl px-2.5">
            <Skeleton className="h-2.5 w-24 rounded" />
            <Skeleton className="h-2.5 w-16 rounded" />
          </div>
        ) : (
          <div className="flex w-full flex-wrap items-center gap-2">
            <ModeSwitch mode={mode} onChange={handleModeChange} />

            <div className="min-w-0 flex-1">
              <TodayCalendarCard
                data={dataCalandarToday}
                isLoading={isLoadingClandarToday}
                mode={mode}
              />
            </div>

            {mode === "metro" ? (
              <div className="glass w-full rounded-2xl p-2 flex flex-col gap-2">
                {stationPicker}
                {distanceInfo}
              </div>
            ) : (
              <div className="w-full flex flex-col gap-2">
                <BusTripPlanner
                  start={busTrip.start}
                  end={busTrip.end}
                  onStartChange={setBusStart}
                  onEndChange={setBusEnd}
                  onPlanChange={setBusPlan}
                />
                {!busPlan && (
                  <BusRoutePicker
                    routeId={busRouteId}
                    onChange={setBusRouteId}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {!loading && <GuideLines mode={mode} />}

      <MapView
        mode={mode}
        busRouteId={busRouteId}
        onSelectBusRoute={setBusRouteId}
        busPlan={busPlan}
        primaryStations={primaryStations}
        secondaryStations={secondaryStations}
        startId={startId}
        endId={endId}
        onSetStart={handleSetStart}
        onSetEnd={handleSetEnd}
        focusPosition={focusPosition}
        legs={legs}
        busPath={busPath}
        transfer={transfer}
        scheduleData={scheduleData}
      />
    </>
  );
}
