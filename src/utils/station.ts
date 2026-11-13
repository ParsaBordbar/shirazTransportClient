import type { LatLngExpression } from "leaflet";
import type { Station } from "../types/type";

// Station coordinates arrive as either numbers or numeric strings, so every
// consumer has to normalise them. Kept in one place instead of repeating
// `parseFloat(String(...))` at each call site.
export const stationToLatLng = (station: Station): LatLngExpression => [
  parseFloat(String(station.lat)),
  parseFloat(String(station.lon)),
];

export const UNDER_CONSTRUCTION_LABEL = "در حال ساخت";

// Only open stations can be a trip's origin or destination; the API refuses
// to route to or from anything else.
export const isStationOpen = (station: Pick<Station, "status">) =>
  !station.status || station.status === "operational";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export const lineLabel = (lineId: string) => {
  const digits = lineId.replace(/\D/g, "");

  if (!digits) return lineId;

  return `خط ${digits.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)])}`;
};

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

export const stationsBetween = (
  line: Station[],
  from: Station,
  to: Station,
) => {
  const lo = Math.min(from.order, to.order);
  const hi = Math.max(from.order, to.order);

  const slice = line.filter((s) => s.order >= lo && s.order <= hi);

  return from.order <= to.order ? slice : slice.reverse();
};
