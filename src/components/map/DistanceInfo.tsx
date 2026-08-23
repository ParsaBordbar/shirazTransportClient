import { memo } from "react";
import { Clock, TrainFront } from "lucide-react";
import Skeleton from "../Skeleton";
import RouteReview from "./RouteReview";
import type { ScheduleResponse } from "../../types/type";
import { getActiveSchedule, getNextSchedule } from "../../utils/schedule";

interface DistanceInfoProps {
  scheduleData: ScheduleResponse | null;
  scheduleLoading: boolean;
  startIndex: number | null;
  endIndex: number | null;
}

function DistanceInfo({
  scheduleData,
  scheduleLoading,
  startIndex,
  endIndex,
}: DistanceInfoProps) {
  if (startIndex == null || endIndex == null) return null;

  // Loading is checked before the data guard: on the first route selection
  // scheduleData is still null while the request is in flight, so testing it
  // first made this skeleton unreachable.
  if (scheduleLoading || !scheduleData) {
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

  return (
    <div className="flex items-center gap-2 w-full">
      <ul className="p-3 flex justify-between items-center mx-auto gap-4 w-full rounded-xl bg-white/10 backdrop-blur-xl">
        <li className="flex items-center flex-row gap-1.5">
          <p className="font-semibold text-black dark:text-white md:text-base text-sm">
            {activeSchedule
              ? `${activeSchedule.departure} → ${activeSchedule.arrival}`
              : nextSchedule
                ? nextSchedule.departure
                : "امروز حرکت دیگری نیست"}
          </p>
          <Clock className="max-md:size-4 dark:text-white text-black" />
        </li>

        <li className="flex items-center flex-row gap-1.5">
          <section className="flex items-center gap-1">
            <p className="font-semibold flex flex-row-reverse dark:text-white text-black md:text-base text-sm">
              دقیقه
            </p>
            <p className="font-semibold flex flex-row-reverse dark:text-white text-black md:text-base text-sm">
              {scheduleData.tripDuration}
            </p>
          </section>
          <TrainFront className="dark:text-white text-black max-md:size-4" />
        </li>
      </ul>

      <RouteReview data={scheduleData} />
    </div>
  );
}

export default memo(DistanceInfo);
