import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "../fix-leaflet-icon";
import type { LatLngExpression } from "leaflet";

import useGetStations from "../hooks/useGetStations";
import useGetLines from "../hooks/useGetLines";
import useGetSchedule from "../hooks/useGetSchedule";
import { useMetroRoute, type Transfer } from "../hooks/useMetroRoute";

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
import { supportsWebGL } from "../map/webgl";
import type { BusStop, LineId, ScheduleResponse, Station } from "../types/type";
import { createLineDot } from "../constants/mapIcons";
import type { VectorStyleId } from "../components/themes/theme.types";
import { isStationOpen, stationToLatLng } from "../utils/station";
import { useTodayCalendar } from "../hooks/useTodayCalendar";
import TodayCalendarCard from "../components/map/TodayCalendarCard";
import useGetBusGeoJSON from "../hooks/useGetBusGeoJSON";
import { useGeolocation } from "../hooks/useGeolocation";
import useNearbyStations from "../hooks/useNearbyStations";
import MapCornerControls from "../components/map/MapCornerControls";
import BusNetworkLayer from "../components/map/BusNetworkLayer";
import NearbyBusStops from "../components/map/NearbyBusStops";
import UserLocationMarker from "../components/map/UserLocationMarker";
import NearbyStationsCard from "../components/map/NearbyStationsCard";
import useGetBusRoute from "../hooks/useGetBusRoute";
import useAddHistory from "../hooks/useAddHistory";
import { getCookie, HISTORY_TOKEN_COOKIE } from "../utils/cookie";
import useCreateHistoryToken from "../hooks/useCreateHistoryToken";
import { useIsMobile } from "../hooks/useIsMobile";
import type {
  BusRoute,
  GeoJSONFeatureCollection,
  MapNetworkLayer,
  UserLocation,
} from "../types/type";

const SHIRAZ_CENTER: LatLngExpression = [29.5918, 52.5837];
const DEFAULT_FOCUS_POSITION: LatLngExpression = [29.6248, 52.5397];

const PRIMARY_LINE: LineId = "line1";
const SECONDARY_LINE: LineId = "line2";

const FALLBACK_PRIMARY_COLOR = "#1e88e5";
const FALLBACK_SECONDARY_COLOR = "#e53935";

const tripPath = (start: string, end: string) =>
  `/trip/${encodeURIComponent(start)}/${encodeURIComponent(end)}`;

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
  legs: LatLngExpression[][];
  busPath: LatLngExpression[] | null;
  transfer: Transfer | null;
  scheduleData: ScheduleResponse | null;
  networkLayer: MapNetworkLayer;
  busGeo: GeoJSONFeatureCollection | null;
  userLocation: UserLocation | null;
  /** Nearby view active: the map shows only the user + what is near them. */
  nearbyActive: boolean;
  nearbyStations: Station[];
  nearbyBusStops: BusStop[];
  selectedRouteId: string | null;
  selectedRoute: BusRoute | null;
  onRouteSelect: (routeId: string) => void;
}

const ThemeMapContent = memo(function ThemeMapContent({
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
  networkLayer,
  busGeo,
  userLocation,
  nearbyActive,
  nearbyStations,
  nearbyBusStops,
  selectedRouteId,
  selectedRoute,
  onRouteSelect,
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

  // In bus mode the metro network lines and the all-station markers make way
  // for the bus network — except the trip's own anchors, which stay put.
  const tripAnchors = useMemo(
    () =>
      [...primaryStations, ...secondaryStations].filter(
        (station) => station.id === startId || station.id === endId,
      ),
    [primaryStations, secondaryStations, startId, endId],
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

      <BoundaryRestrictor />

      <MarkerScale />

      <FlyToStation
        minZoom={13}
        maxZoom={15}
        zoom={15}
        position={focusPosition}
      />

      {nearbyActive ? null : networkLayer === "metro" ? (
        <>
          <LinePath
            key={`line2-${secondaryColor}`}
            stations={secondaryStations}
            color={secondaryColor}
            halo
            patternWhenColorBlind
          />

          <LinePath
            key={`line1-${primaryColor}`}
            stations={primaryStations}
            color={primaryColor}
          />
        </>
      ) : (
        busGeo && (
          <BusNetworkLayer
            data={busGeo}
            selectedRouteId={selectedRouteId}
            selectedRoute={selectedRoute}
            onRouteSelect={onRouteSelect}
          />
        )
      )}

      <RouteLines
        legs={legs}
        busPath={busPath}
        scheduleData={scheduleData}
        transfer={transfer}
      />

      {nearbyActive ? (
        // Only the stations near the user: full markers for the metro
        // stations (trip actions still work), plain dots for the bus stops.
        <>
          <StationMarkers
            stations={nearbyStations}
            startId={startId}
            endId={endId}
            onSetStart={onSetStart}
            onSetEnd={onSetEnd}
            showLine
          />
          <NearbyBusStops stops={nearbyBusStops} />
        </>
      ) : networkLayer === "metro" ? (
        <>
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
      ) : (
        <StationMarkers
          stations={tripAnchors}
          startId={startId}
          endId={endId}
          onSetStart={onSetStart}
          onSetEnd={onSetEnd}
          showLine
        />
      )}

      {userLocation && <UserLocationMarker location={userLocation} />}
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

const GuideLines = memo(function GuideLines() {
  const { theme } = useThemeApp();
  const { route } = THEMES[theme].colors;

  const items = [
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

  const stations = useMemo(
    () => [
      ...primaryStations,
      ...secondaryStations.filter(
        (station) => !station.interchange_with?.includes(PRIMARY_LINE),
      ),
    ],
    [primaryStations, secondaryStations],
  );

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
    stations,
    fetchSchedule,
    dataCalandarToday?.holiday ?? false,
  );

  const hasSelection = Boolean(start && end && start.id !== end.id);

  const [focusPosition, setFocusPosition] = useState<LatLngExpression>(
    DEFAULT_FOCUS_POSITION,
  );

  // --- Map corner controls: network layer + "what is near me" ------------
  const [networkLayer, setNetworkLayer] = useState<MapNetworkLayer>("metro");
  const [nearbyOpen, setNearbyOpen] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  const { fetchBusGeoJSON, data: busGeo } = useGetBusGeoJSON();
  const {
    status: geoStatus,
    location: userLocation,
    error: geoError,
    locate,
  } = useGeolocation();
  const {
    metro: nearbyMetro,
    bus: nearbyBus,
    loading: nearbyLoading,
    error: nearbyError,
    fetchNearby,
    clear: clearNearby,
  } = useNearbyStations();
  const { route: selectedRoute, fetchBusRoute } = useGetBusRoute();

  // The bus network is big and metro stays the default: fetch it on the
  // first switch only (cached afterwards, like the station data).
  useEffect(() => {
    if (networkLayer === "bus") void fetchBusGeoJSON();
  }, [networkLayer, fetchBusGeoJSON]);

  // Clicking the same route again clears the isolation.
  const handleRouteSelect = useCallback((routeId: string) => {
    setSelectedRouteId((prev) => (prev === routeId ? null : routeId));
  }, []);

  // Isolating a route fetches its ordered stop list (/bus/routes/:id).
  useEffect(() => {
    if (selectedRouteId) void fetchBusRoute(selectedRouteId);
  }, [selectedRouteId, fetchBusRoute]);

  const handleLayerChange = useCallback((layer: MapNetworkLayer) => {
    // Leaving the bus network also drops the isolated route.
    if (layer === "metro") setSelectedRouteId(null);
    setNetworkLayer(layer);
  }, []);

  const handleLocate = useCallback(async () => {
    const loc = await locate();

    if (!loc) return;

    setNearbyOpen(true);
    // The nearby view is the point: zoom to the user, not just list them.
    setFocusPosition([loc.lat, loc.lon]);
    void fetchNearby(loc);
  }, [locate, fetchNearby]);

  const handleLocateStation = useCallback(
    (station: Station) => setFocusPosition(stationToLatLng(station)),
    [],
  );

  const handleNearbyClose = useCallback(() => {
    setNearbyOpen(false);
    clearNearby();
  }, [clearNearby]);

  const nearbyActive = nearbyOpen && userLocation !== null;
  const nearbyStations = useMemo(
    () => nearbyMetro.map((result) => result.station),
    [nearbyMetro],
  );
  const nearbyBusStops = useMemo(
    () => nearbyBus.map((result) => result.stop),
    [nearbyBus],
  );

  const nearbyCard = useMemo(
    () => (
      <NearbyStationsCard
        metro={nearbyMetro}
        bus={nearbyBus}
        loading={nearbyLoading}
        geoError={geoError}
        nearbyError={nearbyError}
        onClose={handleNearbyClose}
        onLocateStation={handleLocateStation}
        onRetry={handleLocate}
      />
    ),
    [
      nearbyMetro,
      nearbyBus,
      nearbyLoading,
      geoError,
      nearbyError,
      handleNearbyClose,
      handleLocateStation,
      handleLocate,
    ],
  );

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { startId: routeStartId, endId: routeEndId } = useParams();
  const appliedTripRef = useRef<string | null>(null);
  const recordedTripRef = useRef<string | null>(null);

  const requestedStationId = searchParams.get("station");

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

      <div className="map-hud fixed flex flex-wrap gap-2 max-[600px]:bottom-15! min-[600px]:top-4! left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-4xl">
        {loading ? (
          <div className="glass flex h-12 w-full items-center justify-between gap-3 rounded-xl px-3">
            <Skeleton className="h-3 w-28 rounded" />
            <Skeleton className="h-3 w-20 rounded" />
          </div>
        ) : (
          <div className="flex w-full flex-wrap items-center gap-3">
            {distanceInfo}
            {stationPicker}
            <div className="w-full md:min-w-4/12">
              <TodayCalendarCard
                data={dataCalandarToday}
                isLoading={isLoadingClandarToday}
              />
            </div>
            {((nearbyOpen && userLocation) || geoError) && (
              <div className="w-full">{nearbyCard}</div>
            )}
          </div>
        )}
      </div>

      {!loading && (
        <MapCornerControls
          layer={networkLayer}
          onLayerChange={handleLayerChange}
          geolocationStatus={geoStatus}
          onLocate={handleLocate}
          selectedRouteId={selectedRouteId}
          onClearRoute={() => setSelectedRouteId(null)}
        />
      )}

      {!loading && <GuideLines />}

      <MapView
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
        networkLayer={networkLayer}
        busGeo={busGeo}
        userLocation={userLocation}
        nearbyActive={nearbyActive}
        nearbyStations={nearbyStations}
        nearbyBusStops={nearbyBusStops}
        selectedRouteId={selectedRouteId}
        selectedRoute={selectedRoute}
        onRouteSelect={handleRouteSelect}
      />
    </>
  );
}
