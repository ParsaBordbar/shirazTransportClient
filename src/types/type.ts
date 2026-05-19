export type StationPropsT = {
  x: number;
  y: number;
  name: string;
  isStart?: boolean;
  isDestination?: boolean;
  url?: string;
  paths: string[];
  neighborhoods: string[];
};

export type LinePropsT = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type selectorPropsT = {
  title: string;
  options: string[];
  onChange?: (value: string) => void;
  bg?: string;
};

export interface sugraphT {
  from: string;
  to: string;
}

export interface NominatimSubwayEntrance {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: [string, string, string, string];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  extratags: Record<string, string> | null;
  name: string;
  address: {
    city?: string;
    state?: string;
    postcode?: string;
    country?: string;
    country_code?: string;
    county?: string;
    district?: string;
    suburb?: string;
    neighbourhood?: string;
    road?: string;
    railway?: string;
    [key: string]: any;
  };

  addresstype: string;
}

export interface Station {
  name: string;
  title: string;
  lat: number;
  lon: number;
}

export interface SelectorProps {
  label?: string;
  onChange: (value: string) => void;
  from?: boolean;
  to?: boolean;
  initialSelect?: string;
  selected?: string;
  stations: Station[];
}

// export interface RouteResponse {
//   code: string;
//   routes: RouteInfo[];
//   waypoints: WaypointInfo[];
// }

// export interface RouteInfo {
//   legs: LegInfo[];
//   weightName: string;
//   weight: number;
//   duration: number;
//   distance: number;
// }

// export interface LegInfo {
//   weight: number;
//   summary: string;
//   duration: number;
//   distance: number;
// }

// export interface WaypointInfo {
//   hint: string;
//   location: [number, number];
//   name: string;
//   distance: number;
// }

export interface ScheduleResponse {
  destinationStation: string;
  startStation: string;
  schedule: ScheduleItem[];
  tripDuration: number;
}

export interface ScheduleItem {
  departure: string;
  arrival: string;
}
export type Point = [number, number];
