import { useEffect, useMemo, useState } from "react";
import type { LatLngExpression } from "leaflet";
import type { Station } from "../types/type";
import { smoothPath } from "../utils/geometry";
import { stationToLatLng } from "../utils/station";

const NO_ROUTES: LatLngExpression[][] = [];

export function useMetroRoute(
  stations: Station[],
  // Third argument is the API's `holiday` flag, not a direction flag — the
  // previous name (`reversed`) made the hardcoded `false` below read as a bug.
  fetchSchedule: (fromId: string, toId: string, holiday: boolean) => void,
  isHoliday: boolean,
) {
  const [startIndex, setStartIndex] = useState<number | null>(null);
  const [endIndex, setEndIndex] = useState<number | null>(null);

  const hasSelection =
    startIndex !== null && endIndex !== null && startIndex !== endIndex;

  useEffect(() => {
    if (!hasSelection) return;

    const from = stations[startIndex];
    const to = stations[endIndex];

    if (!from || !to) return;

    fetchSchedule(from.id, to.id, isHoliday);
  }, [hasSelection, startIndex, endIndex, stations, fetchSchedule]);

  // The full line is only recomputed when the station list itself changes;
  // smoothPath is the most expensive call on this page.
  const fullPath = useMemo(
    () =>
      stations.length > 0 ? smoothPath(stations.map(stationToLatLng)) : null,
    [stations],
  );

  const segmentPath = useMemo(() => {
    if (!hasSelection || stations.length === 0) return null;

    const from = Math.min(startIndex, endIndex);
    const to = Math.max(startIndex, endIndex);

    return smoothPath(stations.slice(from, to + 1).map(stationToLatLng));
  }, [hasSelection, startIndex, endIndex, stations]);

  // Derived rather than stored in state: the previous version drove this
  // through four effects, so every selection change cost several extra renders
  // and handed Leaflet a new array identity each time.
  const routes = useMemo<LatLngExpression[][]>(() => {
    if (!fullPath) return NO_ROUTES;

    return segmentPath ? [fullPath, segmentPath] : [fullPath];
  }, [fullPath, segmentPath]);

  const isReversed =
    startIndex !== null && endIndex !== null && startIndex > endIndex;

  return {
    routes,
    startIndex,
    endIndex,
    setStartIndex,
    setEndIndex,
    isReversed,
  };
}
