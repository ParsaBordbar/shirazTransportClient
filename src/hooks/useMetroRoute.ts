import { useEffect, useMemo, useState } from "react";
import type { LatLngExpression } from "leaflet";
import type { LineId, Station, TripStep } from "../types/type";
import { smoothPath } from "../utils/geometry";
import {
  groupByLine,
  stationsBetween,
  stationToLatLng,
} from "../utils/station";
import useGetTrip from "./useGetTrip";

const NO_LEGS: LatLngExpression[][] = [];

export interface Transfer {
  station: Station;
  fromLine: LineId;
  toLine: LineId;
}

const rideSteps = (steps: TripStep[]) =>
  steps.filter(
    (step) => step.kind === "ride" && (step.station_ids?.length ?? 0) > 1,
  );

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
  const sameLine = hasSelection && start!.line_id === end!.line_id;

  useEffect(() => {
    if (!hasSelection) {
      resetTrip();
      return;
    }

    if (sameLine) {
      resetTrip();
      fetchSchedule(start!.id, end!.id, isHoliday);
      return;
    }

    fetchTrip(start!.id, end!.id, isHoliday);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    hasSelection,
    sameLine,
    startId,
    endId,
    isHoliday,
    fetchSchedule,
    fetchTrip,
    resetTrip,
  ]);

  useEffect(() => {
    if (!trip || sameLine) return;

    const [firstLeg] = rideSteps(trip.steps);

    if (firstLeg) fetchSchedule(firstLeg.from, firstLeg.to, isHoliday);
  }, [trip, sameLine, isHoliday, fetchSchedule]);

  const legs = useMemo<LatLngExpression[][]>(() => {
    if (!hasSelection) return NO_LEGS;

    if (sameLine) {
      const line = byLine.get(start!.line_id);

      if (!line) return NO_LEGS;

      return [
        smoothPath(stationsBetween(line, start!, end!).map(stationToLatLng)),
      ];
    }

    if (!trip) return NO_LEGS;

    return rideSteps(trip.steps).map((step) =>
      smoothPath(
        step
          .station_ids!.map((id) => byId.get(id))
          .filter((s): s is Station => Boolean(s))
          .map(stationToLatLng),
      ),
    );
  }, [hasSelection, sameLine, start, end, byLine, byId, trip]);

  const transfer = useMemo<Transfer | null>(() => {
    if (sameLine || !trip || trip.steps.length < 2) return null;

    const [first, second] = trip.steps;
    const station = byId.get(first.to) ?? byId.get(second.from);

    return station
      ? { station, fromLine: first.line, toLine: second.line }
      : null;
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
    busPath: legs[0] ?? null,
    transfer,
    trip: sameLine ? null : trip,
    tripLoading: !sameLine && tripLoading,
  };
}
