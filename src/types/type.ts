export interface ScheduleEntry {
  departure: string;
  arrival: string;
}

export interface ScheduleResponse {
  startStation: string;
  destinationStation: string;
  schedule: ScheduleEntry[];
  tripDuration: number;
}

export type LineId = "line1" | "line2" | "line3" | string;

export interface Line {
  id: LineId;
  name: string;
  name_en: string;
  color: string;
  stations: Station[];
}

export interface LineInfo {
  id: LineId;
  number: number;
  name: string;
  name_en: string;
  color: string;
  status: "operational" | "under_construction" | "planned" | string;
  from: string;
  to: string;
  station_count: number;
}

export type WheelchairAccess = "yes" | "no" | "limited" | "planned";

export type StationStatus = "operational" | "under_construction" | "planned";

export interface Station {
  id: string;
  line_id: LineId;
  order: number;
  name: string;
  name_en: string;
  lat: number;
  lon: number;
  wheelchair: WheelchairAccess;
  interchange: boolean;
  interchange_with?: LineId[];
  // Missing on older API responses, which only listed open stations.
  status?: StationStatus | string;
  landmarks: string[];
  street_access: string[];
  neighborhoods: string[];
}

export type TripStepKind = "ride" | "transfer" | string;

export interface TripStep {
  kind: TripStepKind;
  line: LineId;
  line_name: string;
  line_color: string;
  from: string;
  to: string;
  from_name_fa: string;
  to_name_fa: string;
  stops: number;
  minutes: number;
  direction: string;
  station_ids?: string[];
}

export interface TripResponse {
  origin: string;
  destination: string;
  origin_name: string;
  destination_name: string;
  total_stops: number;
  transfers: number;
  total_minutes: number;
  ride_minutes: number;
  transfer_minutes: number;
  lines_used: LineId[];
  path: string[];
  steps: TripStep[];
}

export interface ApiError {
  message: string;
  statusCode?: number;
}

export type MatchedField =
  | "name"
  | "name_en"
  | "landmarks"
  | "street_access"
  | "neighborhoods"
  | string;

export interface StationSearchResult {
  station: Station;
  score: number;
  matched_on: MatchedField;
  matched_value: string;
}

export interface StationSearchResponse {
  query: string;
  count: number;
  results: StationSearchResult[];
}

// --- Bus ---------------------------------------------------------------
// Mirrors the backend's BusStopInfo (see /bus/stops in the API docs): a
// BusStopRecord plus the route numbers calling there. lat/lon are present
// only when the stop has been matched to OpenStreetMap (~60% of them);
// unlocated stops are still listed, just never shown on a map.

export interface BusStop {
  id: string;
  name: string;
  aliases?: string[];
  lat?: number;
  lon?: number;
  coord_match?: string;
  osm_node_id?: number;
  /** The metro station this stop stands at, when it does (station ID). */
  metro_station_id?: string;
  /** Route numbers (strings: "1", "27b", …) serving this stop. */
  routes?: string[];
}

export interface BusStopsResponse {
  query?: string;
  count: number;
  stops: BusStop[];
}

// One bus route: its ordered stop list. lat/lon only on stops OpenStreetMap
// has located (~60%); unlocated stops are still listed, just never mapped.
export interface BusRouteStop {
  order: number;
  stop_id: string;
  name: string;
  lat?: number;
  lon?: number;
  metro_station_id?: string;
}

export interface BusRoute {
  id: string;
  code: string;
  name: string;
  name_en: string;
  from: string;
  to: string;
  source?: string;
  stop_count: number;
  stops: BusRouteStop[];
  metro_stations?: string[];
}

export type TransportMode = "metro" | "bus";

// --- Map network layer + geolocation ------------------------------------

export type MapNetworkLayer = "metro" | "bus";

/** Loosely typed GeoJSON: the backend controls the feature properties. */
export interface GeoJSONFeature {
  type: "Feature";
  id?: string | number;
  geometry: { type: string; coordinates: unknown };
  properties?: Record<string, unknown>;
}

export interface GeoJSONFeatureCollection {
  type: "FeatureCollection";
  features: GeoJSONFeature[];
}

export interface UserLocation {
  lat: number;
  lon: number;
  /** Accuracy radius in metres from the Geolocation API. */
  accuracy: number;
}

// Mirrors the backend's NearbyStation / BusNearbyStop: distance, walking
// time (80 m/min), bearing and compass point from the query coordinates.
export interface NearbyStationResult {
  station: Station;
  distance_meters: number;
  walking_minutes: number;
  bearing_degrees: number;
  compass_direction: string;
}

export interface NearbyStationsResponse {
  lat: number;
  lon: number;
  radius_meters: number;
  count: number;
  stations: NearbyStationResult[];
}

export interface NearbyBusStopResult {
  stop: BusStop;
  distance_meters: number;
  walking_minutes: number;
  bearing_degrees: number;
  compass_direction: string;
}

export interface NearbyBusStopsResponse {
  lat: number;
  lon: number;
  radius_meters: number;
  count: number;
  stops: NearbyBusStopResult[];
}

export type Point = [number, number];
export interface SelectorProps {
  label?: string;
  onChange: (value: string) => void;
  from?: boolean;
  to?: boolean;
  initialSelect?: string;
  selected?: string;
  selectedLabel?: string;
  stations: Station[];
}
