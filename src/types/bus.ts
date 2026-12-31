export interface BusStop {
  id: string;
  name: string;
  aliases?: string[];
  lat?: number;
  lon?: number;
  coord_match?: string;
  osm_node_id?: number;
  metro_station_id?: string;
  routes: string[];
}

export interface BusRoute {
  id: string;
  code: string;
  name: string;
  name_en: string;
  from: string;
  to: string;
  source: "operator" | "osm";
  length_km?: number;
  stop_count: number;
  metro_stations: string[];
}

export interface BusRoutesResponse {
  count: number;
  routes: BusRoute[];
}

export interface BusStopsResponse {
  query?: string;
  count: number;
  stops: BusStop[];
}

export interface BusRouteStop {
  order: number;
  stop_id: string;
  name: string;
  lat?: number;
  lon?: number;
}

export interface BusRouteDetail extends BusRoute {
  osm_relation_ids?: number[];
  stops: BusRouteStop[];
}

export interface BusRouteGeoJson {
  type: "FeatureCollection";
  features: {
    type: "Feature";
    id: string;
    geometry:
      | { type: "LineString"; coordinates: [number, number][] }
      | { type: "MultiLineString"; coordinates: [number, number][][] }
      | { type: "Point"; coordinates: [number, number] };
    properties: { kind: string; direction?: "forward" | "backward" };
  }[];
}

export interface BusConnectionStop extends BusStop {
  link: "verified" | "nearby";
  distance_meters?: number;
  walking_minutes?: number;
}

export interface BusConnection {
  station: {
    id: string;
    line_id: string;
    name: string;
    status: string;
    lat: number;
    lon: number;
  };
  radius_meters: number;
  stops: BusConnectionStop[];
  routes: string[];
}

export interface BusTripLeg {
  route: Pick<BusRouteDetail, "id" | "name">;
  toward: string;
  stops: BusStop[]; // from boarding to alighting
  distanceKm?: number;
}

export interface BusTripPlan {
  start: BusStop;
  end: BusStop;
  legs: BusTripLeg[];
  transfers?: number;
  distanceKm?: number;
}

export interface BusTripResponseLeg {
  route_id: string;
  route_name: string;
  distance_km?: number;
  stops: BusStop[];
}

export interface BusTripResponse {
  from: BusStop;
  to: BusStop;
  transfers: number;
  distance_km?: number;
  legs: BusTripResponseLeg[];
}
