
import { useEffect, useMemo, useState } from "react";
import type { LatLngExpression } from "leaflet";
import type { LineId, Station, TripStep } from "../types/type";
import {
  belongsToLine,
  groupByLine,
  resolveStationOnLine,
  stationsBetween,
  stationToLatLng,
} from "../utils/station";
import useGetTrip from "./useGetTrip";

export interface Transfer {
  station: Station;
  fromLine: LineId;
  toLine: LineId;
}

export interface RouteLeg {
  lineId: LineId;
  color: string;
  coords: LatLngExpression[];
}

const NO_LEGS: RouteLeg[] = [];

const rideSteps = (steps: TripStep[]) =>
  steps.filter((step) => step.kind === "ride");

export function useMetroRoute(
  stations: Station[],
  fetchSchedule: (fromId: string, toId: string, holiday: boolean) => void,
  isHoliday: boolean,
) {
  const [startId, setStartId] = useState<string | null>(null);
  const [endId, setEndId] = useState<string | null>(null);

  const {
    data: trip,
    fetchTrip,
    reset: resetTrip,
    loading: tripLoading,
  } = useGetTrip();

  const byId = useMemo(
    () => new Map(stations.map((station) => [station.id, station])),
    [stations],
  );

  const byLine = useMemo(() => groupByLine(stations), [stations]);

  const start = startId ? byId.get(startId) : undefined;
  const end = endId ? byId.get(endId) : undefined;

  const hasSelection = Boolean(start && end && start.id !== end.id);

  // Find a line shared by both endpoints.
  // Interchange stations can belong to two lines.
  const sameLineId = useMemo<LineId | null>(() => {
    if (!hasSelection || !start || !end) return null;

    const candidates: LineId[] = [start.line_id, end.line_id];

    return (
      candidates.find(
        (lineId) =>
          belongsToLine(start, lineId) &&
          belongsToLine(end, lineId),
      ) ?? null
    );
  }, [hasSelection, start, end]);

  const sameLine = sameLineId !== null;

  // Fetch trip or timetable.
  useEffect(() => {
    if (!hasSelection || !start || !end) {
      resetTrip();
      return;
    }

    if (sameLine && sameLineId) {
      const lineStations = byLine.get(sameLineId);

      if (!lineStations) {
        resetTrip();
        return;
      }

      const from = resolveStationOnLine(
        start,
        sameLineId,
        lineStations,
      );

      const to = resolveStationOnLine(
        end,
        sameLineId,
        lineStations,
      );

      if (!from || !to) {
        resetTrip();
        return;
      }

      resetTrip();
      fetchSchedule(from.id, to.id, isHoliday);
      return;
    }

    fetchTrip(start.id, end.id, isHoliday);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hasSelection,
    sameLine,
    sameLineId,
    startId,
    endId,
    isHoliday,
    fetchSchedule,
    fetchTrip,
    resetTrip,
    byLine,
  ]);

  // Fetch timetable for the first ride of a cross-line journey.
  useEffect(() => {
    if (!trip || sameLine) return;

    const firstRide = rideSteps(trip.steps)[0];

    if (firstRide) {
      fetchSchedule(firstRide.from, firstRide.to, isHoliday);
    }
  }, [trip, sameLine, isHoliday, fetchSchedule]);

  // Build selected route.
  const legs = useMemo<RouteLeg[]>(() => {
    if (!hasSelection || !start || !end) {
      return NO_LEGS;
    }

    // ==========================================
    // SAME-LINE JOURNEY
    // ==========================================
    if (sameLine && sameLineId) {
      const lineStations = byLine.get(sameLineId);

      if (!lineStations) return NO_LEGS;

      // Convert interchange IDs to the corresponding
      // station IDs belonging to the selected line.
      const from = resolveStationOnLine(
        start,
        sameLineId,
        lineStations,
      );

      const to = resolveStationOnLine(
        end,
        sameLineId,
        lineStations,
      );

      if (!from || !to) return NO_LEGS;

      const routeStations = stationsBetween(
        lineStations,
        from,
        to,
      );

      if (routeStations.length < 2) return NO_LEGS;

      return [
        {
          lineId: sameLineId,
          color: "",
          coords: routeStations.map(stationToLatLng),
        },
      ];
    }

    // ==========================================
    // CROSS-LINE JOURNEY
    // ==========================================
    if (!trip) return NO_LEGS;

    return rideSteps(trip.steps).flatMap((step) => {
      const lineStations = byLine.get(step.line);

      if (!lineStations) return [];

      // First resolve the original API endpoint.
      const fromSource = byId.get(step.from);
      const toSource = byId.get(step.to);

      if (!fromSource || !toSource) return [];

      // Resolve each endpoint against this ride's line.
      // This handles different IDs for interchange stations.
      const from = resolveStationOnLine(
        fromSource,
        step.line,
        lineStations,
      );

      const to = resolveStationOnLine(
        toSource,
        step.line,
        lineStations,
      );

      if (!from || !to) return [];

      const routeStations = stationsBetween(
        lineStations,
        from,
        to,
      );

      if (routeStations.length < 2) return [];

      return [
        {
          lineId: step.line,
          color: step.line_color,
          coords: routeStations.map(stationToLatLng),
        },
      ];
    });
  }, [
    hasSelection,
    sameLine,
    sameLineId,
    start,
    end,
    byLine,
    byId,
    trip,
  ]);

  // Find transfer between consecutive rides.
  const transfer = useMemo<Transfer | null>(() => {
    if (sameLine || !trip) return null;

    const rides = rideSteps(trip.steps);

    for (let i = 0; i < rides.length - 1; i++) {
      const current = rides[i];
      const next = rides[i + 1];

      if (current.line === next.line) continue;

      const station =
        byId.get(current.to) ?? byId.get(next.from);

      if (station) {
        return {
          station,
          fromLine: current.line,
          toLine: next.line,
        };
      }
    }

    return null;
  }, [sameLine, trip, byId]);

  return {
    startId,
    endId,
    setStartId,
    setEndId,
    start: start ?? null,
    end: end ?? null,
    sameLine,
    legs,
    busPath: legs[0]?.coords ?? null,
    transfer,
    trip: sameLine ? null : trip,
    tripLoading: !sameLine && tripLoading,
  };
}
