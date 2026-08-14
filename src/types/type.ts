// ─── Schedule ────────────────────────────────────────────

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

// ─── Lines ───────────────────────────────────────────────

export type LineId = "line1" | "line2" | "line3" | string;

export interface Line {
  id: LineId;
  name: string;
  name_en: string;
  color: string;
  stations: Station[];
}

// ─── Stations ────────────────────────────────────────────

export type WheelchairAccess = "yes" | "no" | "limited";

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
  landmarks: string[];
  street_access: string[];
  neighborhoods: string[];
}

// ─── Shared API shapes ──────────────────────────────────

export interface ApiError {
  message: string;
  statusCode?: number;
}

// ─── Station Search ──────────────────────────────────────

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
