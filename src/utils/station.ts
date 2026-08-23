import type { LatLngExpression } from "leaflet";
import type { Station } from "../types/type";

// Station coordinates arrive as either numbers or numeric strings, so every
// consumer has to normalise them. Kept in one place instead of repeating
// `parseFloat(String(...))` at each call site.
export const stationToLatLng = (station: Station): LatLngExpression => [
  parseFloat(String(station.lat)),
  parseFloat(String(station.lon)),
];
