import { memo } from "react";
import { ArrowRight, Clock, TrainFront } from "lucide-react";
import Skeleton from "../Skeleton";
import RouteReview from "./RouteReview";
import type { ScheduleResponse, TripResponse } from "../../types/type";
import { getActiveSchedule, getNextSchedule } from "../../utils/schedule";
import { lineLabel } from "../../utils/station";
import { toPersianDigits } from "../../utils/toPersianDigits";

interface DistanceInfoProps {
  scheduleData: ScheduleResponse | null;
  scheduleLoading: boolean;
  trip: TripResponse | null;
  tripLoading: boolean;
  hasSelection: boolean;
}

function DistanceInfo({
  scheduleData,
  scheduleLoading,
  trip,
  tripLoading,
  hasSelection,
}: DistanceInfoProps) {
  if (!hasSelection) return null;

  // Loading is checked before the data guard: on the first route selection
  // scheduleData is still null while the request is in flight, so testing it
  // first made this skeleton unreachable.
  if (scheduleLoading || tripLoading || !scheduleData) {
    return (
      <div className="glass-surface flex h-8 w-full items-center justify-between gap-2 rounded-xl px-2.5">
        <Skeleton className="h-2.5 w-20 rounded" />
        <Skeleton className="h-2.5 w-14 rounded" />
        <Skeleton className="h-2.5 w-16 rounded" />
      </div>
    );
  }

  const activeSchedule = getActiveSchedule(scheduleData.schedule);
  const nextSchedule = getNextSchedule(scheduleData.schedule);

  const minutes = trip ? trip.total_minutes : scheduleData.tripDuration;

  return (
    <div className="flex items-center gap-2 w-full">
      <ul className="p-2 flex justify-between items-center mx-auto gap-2 sm:gap-3 w-full rounded-xl glass-surface">
        <li className="flex items-center flex-row gap-1">
          <p className="font-semibold text-black dark:text-white md:text-sm text-xs flex items-center gap-1">
            {activeSchedule ? (
              <>
                {toPersianDigits(activeSchedule.departure)}
                <ArrowRight size={16} className="shrink-0" />
                {toPersianDigits(activeSchedule.arrival)}
              </>
            ) : nextSchedule ? (
              <>
                {toPersianDigits(nextSchedule.departure)}
                <ArrowRight size={16} className="shrink-0" />
                {toPersianDigits(nextSchedule.arrival)}
              </>
            ) : (
              "امروز حرکت دیگری نیست"
            )}
          </p>
          <Clock className="size-3.5 dark:text-white text-black" />
        </li>

        {trip && trip.transfers > 0 && (
          <li className="flex items-center flex-row gap-1">
            <p className="font-semibold dark:text-white text-black md:text-sm text-xs whitespace-nowrap flex items-center gap-1">
              {trip.lines_used.map((line, i) => (
                <span key={line} className="flex items-center gap-1">
                  {i > 0 && <ArrowRight size={14} className="shrink-0" />}
                  {lineLabel(line)}
                </span>
              ))}
            </p>
          </li>
        )}

        <li className="flex items-center flex-row gap-1">
          <section className="flex items-center gap-0.5">
            <p className="font-semibold flex flex-row-reverse dark:text-white text-black md:text-sm text-xs">
              دقیقه
            </p>
            <p className="font-semibold flex flex-row-reverse dark:text-white text-black md:text-sm text-xs">
              {toPersianDigits(minutes)}
            </p>
          </section>
          <TrainFront className="size-3.5 dark:text-white text-black" />
        </li>
      </ul>

      <RouteReview data={scheduleData} trip={trip} />
    </div>
  );
}

export default memo(DistanceInfo);
