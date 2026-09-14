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
      <div className="glass flex h-12 w-full items-center justify-between gap-3 rounded-xl px-3">
        <Skeleton className="h-3 w-24 rounded" />
        <Skeleton className="h-3 w-16 rounded" />
        <Skeleton className="h-3 w-20 rounded" />
      </div>
    );
  }

  const activeSchedule = getActiveSchedule(scheduleData.schedule);
  const nextSchedule = getNextSchedule(scheduleData.schedule);

  const minutes = trip ? trip.total_minutes : scheduleData.tripDuration;

  return (
    <div className="flex items-center gap-2 w-full">
      <ul className="p-3 flex justify-between items-center mx-auto gap-4 w-full rounded-xl glass border-none!">
        <li className="flex items-center flex-row gap-1.5">
          <p className="font-semibold text-black dark:text-white md:text-base text-sm flex items-center gap-1.5">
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
          <Clock className="max-md:size-4 dark:text-white text-black" />
        </li>

        {trip && trip.transfers > 0 && (
          <li className="flex items-center flex-row gap-1.5">
            <p className="font-semibold dark:text-white text-black md:text-base text-sm whitespace-nowrap flex items-center gap-1.5">
              {trip.lines_used.map((line, i) => (
                <span key={line} className="flex items-center gap-1.5">
                  {i > 0 && <ArrowRight size={16} className="shrink-0" />}
                  {lineLabel(line)}
                </span>
              ))}
            </p>
          </li>
        )}

        <li className="flex items-center flex-row gap-1.5">
          <section className="flex items-center gap-1">
            <p className="font-semibold flex flex-row-reverse dark:text-white text-black md:text-base text-sm">
              دقیقه
            </p>
            <p className="font-semibold flex flex-row-reverse dark:text-white text-black md:text-base text-sm">
              {toPersianDigits(minutes)}
            </p>
          </section>
          <TrainFront className="dark:text-white text-black max-md:size-4" />
        </li>
      </ul>

      <RouteReview data={scheduleData} trip={trip} />
    </div>
  );
}

export default memo(DistanceInfo);
