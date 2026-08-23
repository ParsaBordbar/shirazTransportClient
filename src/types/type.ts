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

export type Point = [number, number];
export interface SelectorProps {
  label?: string;
  onChange: (value: string) => void;
  from?: boolean;
  to?: boolean;
  initialSelect?: string;
  selected?: string;
  stations: Station[];
}
