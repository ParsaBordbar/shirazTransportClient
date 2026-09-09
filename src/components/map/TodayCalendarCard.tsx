import { CalendarDays, Clock, TrainFront, CircleDot, PartyPopper } from "lucide-react";
import type { TodayCalendarResponse } from "../../hooks/useTodayCalendar";

interface TodayCalendarCardProps {
  data: TodayCalendarResponse | null;
  isLoading: boolean;
}

function formatMinutesUntilClose(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  const pad = (n: number) => String(n).padStart(2, "0");

  return `${pad(hours)}:${pad(mins)}`;
}

export default function TodayCalendarCard({
  data,
  isLoading,
}: TodayCalendarCardProps) {
  if (isLoading) {
    return (
      <div className="glass flex h-10 min-w-0 w-full animate-pulse items-center gap-2 rounded-xl px-2 sm:h-11 sm:gap-2.5 sm:rounded-xl sm:px-3 lg:h-12 lg:px-3.5">
        <div className="h-6 w-6 shrink-0 rounded-full bg-white/10 sm:h-7 sm:w-7" />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="h-2 w-16 max-w-full rounded-full bg-white/10 sm:w-20" />
          <div className="hidden h-2 w-14 rounded-full bg-white/10 sm:block" />
        </div>
      </div>
    );
  }

  const isOpen = data?.open_now;
  const isHoliday = Boolean(data?.holiday);

  return (
    <div className="glass group flex min-w-0 w-full flex-col gap-1.5 overflow-hidden rounded-xl p-2 transition-all hover:bg-white/[0.07] sm:gap-2 sm:rounded-xl sm:p-2.5 lg:p-3">
      <div className="flex min-w-0 w-full items-center gap-2 sm:gap-2.5 lg:gap-3">
        {/* Date + status */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2 justify-between">
          <div className="flex items-center gap-1.5">
            {/* Calendar */}
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 sm:h-7 sm:w-7 lg:h-8 lg:w-8">
              <CalendarDays className="h-3 w-3 dark:!text-white !text-black sm:h-3.5 sm:w-3.5 lg:h-4 lg:w-4" />
            </div>

            {/* Date */}
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate dark:!text-white !text-black font-medium text-xs sm:text-sm">
                {data?.jalali}
              </span>

              <span className="hidden truncate dark:!text-white !text-black opacity-60 sm:block text-xs sm:text-sm">
                {data?.weekday_fa}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Train hours */}
            <div className="flex min-w-0 shrink items-center gap-1.5 opacity-70 sm:gap-2 text-xs sm:text-sm">
              <span className="whitespace-nowrap dark:!text-white !text-black">
                {data?.first_train} - {data?.last_train}
              </span>
              <TrainFront className="h-3 w-3 shrink-0 dark:!text-white !text-black sm:h-3.5 sm:w-3.5" />
            </div>

            {/* Countdown */}
            {isOpen && data?.minutes_until_close != null && (
              <>
                <div className="h-6 w-px shrink-0 bg-white/10" />

                <div className="flex min-w-0 shrink items-center gap-1 opacity-70 sm:gap-1.5 sm:text-[10px] text-xs sm:text-sm">
                  <span className="hidden whitespace-nowrap dark:!text-white !text-black md:inline">
                    تا بسته شدن
                  </span>

                  <span className="whitespace-nowrap font-medium dark:!text-white text-xs sm:text-sm !text-black">
                    {formatMinutesUntilClose(data.minutes_until_close)}
                  </span>

                  <Clock className="h-3 w-3 shrink-0 dark:!text-white !text-black sm:h-3.5 sm:w-3.5" />
                </div>
              </>
            )}
          </div>
          {/* Status */}
          <div
            className={`flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[8px] font-medium sm:gap-1 sm:px-2 sm:py-0.5 sm:text-[9px] lg:px-2.5 lg:py-1 lg:text-[10px] ${
              isOpen
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-rose-500/15 text-rose-400"
            }`}
          >
            <CircleDot
              className={`h-1.5 w-1.5 sm:h-2 sm:w-2 ${
                isOpen ? "animate-pulse" : ""
              }`}
              fill="currentColor"
            />

            <span className="text-xs sm:text-sm">{isOpen ? "باز" : "بسته"}</span>
          </div>
        </div>
      </div>

      {isHoliday && (
        <div className="flex min-w-0 items-center gap-1.5 rounded-lg bg-amber-500/15 px-2 py-1 text-amber-400">
          <PartyPopper className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          <span className="truncate text-xs font-medium sm:text-sm">
            تعطیل رسمی
          </span>
        </div>
      )}
    </div>
  );
}