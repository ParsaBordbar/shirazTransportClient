
import { useEffect, useMemo, useState } from "react";
import type { LatLngExpression } from "leaflet";
import type { LineId, Station, TripStep } from "../types/type";
import {
  groupByLine,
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

const belongsToLine = (station: Station, lineId: LineId) =>
  station.line_id === lineId ||
  Boolean(station.interchange_with?.includes(lineId));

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

  // Keep the first station representation.
  // MetroMap provides Line 1 stations first, followed by Line 2.
  const byId = useMemo(() => {
    const result = new Map<string, Station>();

    for (const station of stations) {
      if (!result.has(station.id)) {
        result.set(station.id, station);
      }
    }

    return result;
  }, [stations]);

  // IMPORTANT: This map must contain stations from BOTH complete lines.
  const byLine = useMemo(() => groupByLine(stations), [stations]);

  const start = startId ? byId.get(startId) : undefined;
  const end = endId ? byId.get(endId) : undefined;

  const hasSelection = Boolean(start && end && start.id !== end.id);

  // An interchange station can belong to either line.
  // Find a common line instead of comparing line_id directly.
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

  useEffect(() => {
    if (!hasSelection || !start || !end) {
      resetTrip();
      return;
    }

    if (sameLine && sameLineId) {
      resetTrip();
      fetchSchedule(start.id, end.id, isHoliday);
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
  ]);

  // Fetch the timetable for the first metro ride in a cross-line journey.
  useEffect(() => {
    if (!trip || sameLine) return;

    const firstRide = rideSteps(trip.steps)[0];

    if (firstRide) {
      fetchSchedule(firstRide.from, firstRide.to, isHoliday);
    }
  }, [trip, sameLine, isHoliday, fetchSchedule]);

  const legs = useMemo<RouteLeg[]>(() => {
    if (!hasSelection || !start || !end) {
      return NO_LEGS;
    }

    // SAME-LINE JOURNEY
    if (sameLine && sameLineId) {
      const lineStations = byLine.get(sameLineId);

      if (!lineStations) return NO_LEGS;

      // Resolve both stations using the selected line's own records.
      const from = lineStations.find(
        (station) => station.id === start.id,
      );

      const to = lineStations.find(
        (station) => station.id === end.id,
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

    // DIFFERENT-LINE JOURNEY
    if (!trip) return NO_LEGS;

    return rideSteps(trip.steps).flatMap((step) => {
      const lineStations = byLine.get(step.line);

      if (!lineStations) return [];

      // Find endpoints INSIDE the current line.
      // Never resolve an interchange through the global byId map here.
      const from = lineStations.find(
        (station) => station.id === step.from,
      );

      const to = lineStations.find(
        (station) => station.id === step.to,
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
    trip,
  ]);

  // Find the interchange between consecutive metro rides.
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
