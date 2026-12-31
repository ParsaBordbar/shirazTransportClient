import { memo, useCallback, useEffect, useMemo } from "react";
import { ArrowLeftRight, ArrowRight } from "lucide-react";

import useGetBusStops from "../../hooks/useGetBusStops";
import type { BusStop, BusTripPlan } from "../../types/bus";
import { distanceMeters, metroNear } from "../../utils/busPlanner";
import useGetBusConnections from "../../hooks/useGetBusConnections";
import useGetBusTrip from "../../hooks/useGetBusTrip";
import Selector from "../Selector";
import Tooltips from "../Tooltips";
import ResetStationsButton from "../stations/ResetStationsButton";
import BusRouteReview from "./BusRouteReview";

const WALK_ONLY_LIMIT = 600; // metres: closer than this, just walk

const fa = (n: number) => n.toLocaleString("fa-IR");

const sameCoords = (a: BusStop | null, b: BusStop | null) =>
  Boolean(
    a &&
      b &&
      a.lat != null &&
      a.lon != null &&
      b.lat != null &&
      b.lon != null &&
      Math.abs(a.lat - b.lat) < 1e-5 &&
      Math.abs(a.lon - b.lon) < 1e-5,
  );

interface BusTripPlannerProps {
  start: BusStop | null;
  end: BusStop | null;
  onStartChange: (point: BusStop | null) => void;
  onEndChange: (point: BusStop | null) => void;
  onPlanChange: (plan: BusTripPlan | null) => void;
}

function BusTripPlanner({
  start,
  end,
  onStartChange,
  onEndChange,
  onPlanChange,
}: BusTripPlannerProps) {
  const { data: stops, fetchBusStops, error: stopsError } = useGetBusStops();
  const { data: connections, fetchBusConnections } = useGetBusConnections();
  const {
    data: trip,
    fetchBusTrip,
    clearBusTrip,
    loading,
    error,
  } = useGetBusTrip();

  useEffect(() => {
    fetchBusStops();
    fetchBusConnections();
  }, [fetchBusStops, fetchBusConnections]);

  const locatedStops = useMemo(
    () =>
      stops.filter(
        (stop) => Number.isFinite(stop.lat) && Number.isFinite(stop.lon),
      ),
    [stops],
  );

  const startSelected = useMemo(() => {
    if (!start) return undefined;
    const direct = locatedStops.find((stop) => stop.id === start.id);
    return (
      direct?.id ?? locatedStops.find((stop) => sameCoords(stop, start))?.id
    );
  }, [locatedStops, start]);
  const endSelected = useMemo(() => {
    if (!end) return undefined;
    const direct = locatedStops.find((stop) => stop.id === end.id);
    return direct?.id ?? locatedStops.find((stop) => sameCoords(stop, end))?.id;
  }, [locatedStops, end]);

  const startStops = useMemo(
    () => locatedStops.filter((stop) => !sameCoords(stop, end)),
    [locatedStops, end],
  );
  const endStops = useMemo(
    () => locatedStops.filter((stop) => !sameCoords(stop, start)),
    [locatedStops, start],
  );

  const handleStartSelect = useCallback(
    (id: string) => {
      const stop = locatedStops.find((candidate) => candidate.id === id);
      if (!stop) return;

      if (sameCoords(stop, end)) onEndChange(null);

      onStartChange(stop);
    },
    [locatedStops, end, onStartChange, onEndChange],
  );

  const handleEndSelect = useCallback(
    (id: string) => {
      const stop = locatedStops.find((candidate) => candidate.id === id);
      if (!stop) return;

      if (sameCoords(stop, start)) onStartChange(null);

      onEndChange(stop);
    },
    [locatedStops, start, onStartChange, onEndChange],
  );

  const handleSwap = useCallback(() => {
    if (!start || !end) return;

    onStartChange(end);
    onEndChange(start);
  }, [start, end, onStartChange, onEndChange]);

  const handleReset = useCallback(() => {
    if (!start && !end) return;

    onStartChange(null);
    onEndChange(null);
  }, [start, end, onStartChange, onEndChange]);

  const ready = Boolean(start && end);
  const directMeters = start && end ? distanceMeters(start, end) : null;
  const walkOnly = directMeters !== null && directMeters <= WALK_ONLY_LIMIT;

  const startStopId = start?.id ?? null;
  const endStopId = end?.id ?? null;

  useEffect(() => {
    if (!startStopId || !endStopId || startStopId === endStopId || walkOnly) {
      clearBusTrip();
      return;
    }

    fetchBusTrip(startStopId, endStopId);
  }, [startStopId, endStopId, walkOnly, fetchBusTrip, clearBusTrip]);

  const plan = useMemo<BusTripPlan | null>(() => {
    if (!start || !end) return null;
    if (walkOnly) return { start, end, legs: [] };
    if (!trip || trip.from.id !== startStopId || trip.to.id !== endStopId)
      return null;

    const byId = new Map(stops.map((stop) => [stop.id, stop]));

    // The trip response can omit coordinates for some stops; fill them in
    // from the full stop list when available.
    const hydrate = (stop: BusStop): BusStop => {
      const full = byId.get(stop.id);
      if (!full) return stop;

      return {
        ...full,
        ...stop,
        lat: stop.lat ?? full.lat,
        lon: stop.lon ?? full.lon,
        routes: full.routes ?? stop.routes ?? [],
      };
    };

    const tripStart = hydrate(trip.from);
    const tripEnd = hydrate(trip.to);

    return {
      start: tripStart,
      end: tripEnd,
      transfers: trip.transfers,
      distanceKm: trip.distance_km,
      legs: trip.legs.map((leg) => {
        const legStops = leg.stops.map(hydrate);

        return {
          route: { id: leg.route_id, name: leg.route_name },
          toward: legStops.at(-1)?.name ?? "",
          stops: legStops,
          distanceKm: leg.distance_km,
        };
      }),
    };
  }, [start, end, walkOnly, trip, stops, startStopId, endStopId]);

  useEffect(() => {
    onPlanChange(plan);
  }, [plan, onPlanChange]);

  const from = plan && metroNear(connections, plan.legs[0]?.stops[0]?.id ?? "");
  const to =
    plan && metroNear(connections, plan.legs.at(-1)?.stops.at(-1)?.id ?? "");
  const notFound =
    ready &&
    !walkOnly &&
    !loading &&
    !plan &&
    !error &&
    Boolean(startStopId && endStopId && startStopId !== endStopId);

  const totalStops = plan
    ? plan.legs.reduce(
        (total, leg) => total + Math.max(0, leg.stops.length - 1),
        0,
      )
    : 0;
  const hasSelection = Boolean(start || end);
  const canSwap = Boolean(start && end);

  return (
    <div dir="rtl" className="glass relative z-10 w-full rounded-2xl p-2">
      {!(start && end) && (
        <p className="mb-1 text-xs font-semibold text-black dark:text-white">
          {start
            ? "حالا مقصد را از منوی مقصد انتخاب کنید."
            : "مبدأ را از منوی مبدأ انتخاب کنید."}
        </p>
      )}

      <div className="w-full glass-surface p-1 border-none! rounded-xl flex flex-row-reverse items-center gap-1 sm:gap-2">
        <Selector.Stops
          stops={startStops}
          label="مبدا"
          selected={startSelected}
          selectedLabel={
            locatedStops.find((stop) => stop.id === start?.id)?.name ??
            start?.name
          }
          onChange={handleStartSelect}
        />

        <div className="flex items-center gap-1">
          <Tooltips.Glass title="تعویض مبدا و مقصد">
            <button
              type="button"
              onClick={handleSwap}
              aria-disabled={!canSwap}
              aria-label="تعویض مبدا و مقصد"
              className={`rounded-full border-none! glass-surface p-1 transition-opacity ${
                canSwap ? "cursor-pointer" : "cursor-not-allowed opacity-40"
              }`}
            >
              <ArrowLeftRight className="size-4 dark:!text-white !text-black" />
            </button>
          </Tooltips.Glass>
          <ResetStationsButton
            hasSelection={hasSelection}
            onReset={handleReset}
          />
        </div>

        <Selector.Stops
          stops={endStops}
          label="مقصد"
          selected={endSelected}
          selectedLabel={
            locatedStops.find((stop) => stop.id === end?.id)?.name ?? end?.name
          }
          onChange={handleEndSelect}
        />
      </div>

      <div aria-live="polite" className="text-xs text-black dark:text-white">
        {loading && <p className="mt-1">در حال یافتن مسیر…</p>}
        {(error || stopsError) && (
          <p className="mt-1 text-red-600">{error || stopsError}</p>
        )}
        {notFound && !error && (
          <p className="mt-1">مسیری با حداکثر دو تعویض خط پیدا نشد.</p>
        )}

        {plan && (
          <div className="mt-1.5 flex items-center gap-2">
            <ul className="p-2 flex justify-between items-center mx-auto gap-2 sm:gap-3 w-full rounded-xl glass-surface border-none!">
              {plan.legs.length === 0 ? (
                <li className="flex items-center gap-1">
                  <p className="font-semibold text-black dark:text-white md:text-sm text-xs">
                    پیاده‌روی
                    {directMeters !== null && ` (${fa(directMeters)} متر)`}
                  </p>
                </li>
              ) : (
                <>
                  <li className="flex items-center gap-1">
                    <p className="font-semibold text-black dark:text-white md:text-sm text-xs flex items-center flex-wrap gap-1">
                      {plan.legs.map((leg, index) => (
                        <span
                          key={`${leg.route.id}-${index}`}
                          className="flex items-center gap-1"
                        >
                          {index > 0 && (
                            <ArrowRight size={14} className="shrink-0" />
                          )}
                          {leg.route.name}
                        </span>
                      ))}
                    </p>
                  </li>
                  <li className="flex items-center gap-1">
                    <p className="font-semibold text-black dark:text-white md:text-sm text-xs whitespace-nowrap">
                      {fa(totalStops)} ایستگاه
                    </p>
                  </li>
                  {plan.legs.length > 1 && (
                    <li className="flex items-center gap-1">
                      <p className="font-semibold text-black dark:text-white md:text-sm text-xs whitespace-nowrap">
                        {fa(plan.legs.length - 1)} تعویض خط
                      </p>
                    </li>
                  )}
                </>
              )}
            </ul>
            <BusRouteReview plan={plan} />
          </div>
        )}

        {plan && from && to && from.id !== to.id && (
          <p className="mt-1 opacity-70">
            با مترو هم می‌توانید بروید: از ایستگاه «{from.name}» تا «{to.name}».
          </p>
        )}
      </div>
    </div>
  );
}

export default memo(BusTripPlanner);
