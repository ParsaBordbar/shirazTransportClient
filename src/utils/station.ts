
import type { LatLngExpression } from "leaflet";
import type { Station } from "../types/type";

// Normalize station coordinates.
export const stationToLatLng = (station: Station): LatLngExpression => [
  parseFloat(String(station.lat)),
  parseFloat(String(station.lon)),
];

export const UNDER_CONSTRUCTION_LABEL = "در حال ساخت";

// Only operational stations can be selected as trip endpoints.
export const isStationOpen = (station: Pick<Station, "status">) =>
  !station.status || station.status === "operational";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export const lineLabel = (lineId: string) => {
  const digits = lineId.replace(/\D/g, "");

  if (!digits) return lineId;

  return `خط ${digits.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)])}`;
};

// Group stations by their actual line.
export const groupByLine = (stations: Station[]) => {
  const byLine = new Map<string, Station[]>();

  for (const station of stations) {
    const list = byLine.get(station.line_id) ?? [];

    list.push(station);
    byLine.set(station.line_id, list);
  }

  for (const list of byLine.values()) {
    list.sort((a, b) => a.order - b.order);
  }

  return byLine;
};

// Check whether a station belongs to a particular line.
export const belongsToLine = (
  station: Station,
  lineId: string,
) =>
  station.line_id === lineId ||
  Boolean(station.interchange_with?.includes(lineId));

// Resolve a station to its corresponding record on another line.
//
// Example:
// L1-12 (Line 1 interchange)
//       |
//       v
// L2-06 (Line 2 interchange)
export const resolveStationOnLine = (
  station: Station,
  lineId: string,
  lineStations: Station[],
): Station | undefined => {
  // The station already belongs to this line.
  const exactMatch = lineStations.find(
    (candidate) => candidate.id === station.id,
  );

  if (exactMatch) return exactMatch;

  // The station must explicitly connect to the requested line.
  if (!station.interchange_with?.includes(lineId)) {
    return undefined;
  }

  // Find the reciprocal interchange record.
  return lineStations.find(
    (candidate) =>
      candidate.line_id === lineId &&
      candidate.interchange === true &&
      candidate.interchange_with?.includes(station.line_id) &&
      candidate.name_en.trim().toLowerCase() ===
        station.name_en.trim().toLowerCase(),
  );
};

// Return all stations between two endpoints in travel order.
export const stationsBetween = (
  line: Station[],
  from: Station,
  to: Station,
) => {
  const lo = Math.min(from.order, to.order);
  const hi = Math.max(from.order, to.order);

  const slice = line.filter(
    (station) => station.order >= lo && station.order <= hi,
  );

  return from.order <= to.order ? slice : slice.reverse();
};
