import { Clock, TrainFront } from "lucide-react";
import Loading from "../Loading";
import RouteReview from "./RouteReview";
import type { ScheduleResponse } from "../../types/type";
import { getActiveSchedule, getNextSchedule } from "../../utils/schedule";

interface DistanceInfoProps {
  scheduleData: ScheduleResponse | null;
  scheduleLoading: boolean;
  startIndex: number | null;
  endIndex: number | null;
}

export default function DistanceInfo({
  scheduleData,
  scheduleLoading,
  startIndex,
  endIndex,
}: DistanceInfoProps) {
  if (!scheduleData || startIndex == null || endIndex == null) return null;

  if (scheduleLoading) {
    return (
      <div className="w-full rounded-xl h-12 bg-white/10 backdrop-blur-xl flex items-center justify-center">
        <Loading.Spinner />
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
