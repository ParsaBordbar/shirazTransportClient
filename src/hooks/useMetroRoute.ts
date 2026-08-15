import { useEffect, useMemo, useState } from "react";
import type { LatLngExpression } from "leaflet";
import type { Station } from "../types/type";

const toLatLng = (s: Station): LatLngExpression => [
  parseFloat(String(s.lat)),
  parseFloat(String(s.lon)),
];

export function useMetroRoute(
  stations: Station[],
  fetchSchedule: (fromId: string, toId: string, reversed: boolean) => void,
) {
  const [routes, setRoutes] = useState<LatLngExpression[][]>([]);
  const [startIndex, setStartIndex] = useState<number | null>(null);
  const [endIndex, setEndIndex] = useState<number | null>(null);

  useEffect(() => {
    if (startIndex != null && endIndex != null) {
      fetchSchedule(stations[startIndex].id, stations[endIndex].id, false);
    }
  }, [startIndex, endIndex]);

  useEffect(() => {
    if (stations.length > 0) {
      setRoutes([stations.map(toLatLng)]);
    }
  }, [stations]);

  useEffect(() => {
    if (
      startIndex !== null &&
      endIndex !== null &&
      startIndex !== endIndex &&
      stations.length > 0
    ) {
      const from = Math.min(startIndex, endIndex);
      const to = Math.max(startIndex, endIndex);
      const segment = stations.slice(from, to + 1).map(toLatLng);
      setRoutes((prev) => [prev[0], segment]);
    }
  }, [startIndex, endIndex, stations]);

  const isReversed = useMemo(
    () => startIndex !== null && endIndex !== null && startIndex > endIndex,
    [startIndex, endIndex],
  );

  const handleStationClick = (index: number) => {
    if (startIndex === null) {
      setStartIndex(index);
    } else if (index !== startIndex && endIndex === null) {
      setEndIndex(index);
    } else {
      setStartIndex(index);
      setEndIndex(null);
      setRoutes((prev) => [prev[0]]);
    }
  };

  return {
    routes,
    startIndex,
    endIndex,
    setStartIndex,
    setEndIndex,
    isReversed,
    handleStationClick,
  };
}
