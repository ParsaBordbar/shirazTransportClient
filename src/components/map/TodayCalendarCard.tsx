import { useState } from "react";
import {
  CalendarDays,
  Clock,
  TrainFront,
  CircleDot,
  PartyPopper,
  BriefcaseBusiness,
} from "lucide-react";
import type { TodayCalendarResponse } from "../../hooks/useTodayCalendar";
import PersianCalendar, { type JalaaliDate } from "../PersianCalendar";
import Tooltips from "../Tooltips";
import ModalTheme from "../Modal";
import { toPersianDigits } from "../../utils/toPersianDigits";
import { Box, Typography } from "@mui/material";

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
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<JalaaliDate | null>(null);

  const handleCalendarClick = () => {
    setIsCalendarOpen(true);
  };

  const handleClose = () => {
    setIsCalendarOpen(false);
    setSelectedDate(null);
  };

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
            <Tooltips.Glass title="تقویم">
              <button
                type="button"
                onClick={handleCalendarClick}
                className="flex h-6 cursor-pointer w-6 shrink-0 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20 sm:h-7 sm:w-7 lg:h-8 lg:w-8"
              >
                <CalendarDays className="h-4 w-4 dark:!text-white !text-black" />
              </button>
            </Tooltips.Glass>

            {/* Date */}
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <Typography
                fontSize={{ xs: "12px", sm: "14px" }}
                className="truncate dark:!text-white !text-black font-medium"
              >
                {toPersianDigits(data?.jalali ?? "")}
              </Typography>

              <Typography
                fontSize={{ xs: "12px", sm: "14px" }}
                display={{ xs: "none", sm: "inline-block" }}
                className="truncate dark:!text-white !text-black opacity-60"
              >
                {data?.weekday_fa}
              </Typography>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Train hours */}
            <div className="flex min-w-0 shrink items-center gap-1.5 opacity-70 sm:gap-2 text-xs sm:text-sm">
              <Typography
                fontSize={{ xs: "12px", sm: "14px" }}
                className="whitespace-nowrap dark:!text-white !text-black"
              >
                {toPersianDigits(data?.first_train ?? "")} -{" "}
                {toPersianDigits(data?.last_train ?? "")}
              </Typography>
              <TrainFront className="h-4 w-4 shrink-0 dark:!text-white !text-black" />
            </div>

            {/* Countdown */}
            {isOpen && data?.minutes_until_close != null && (
              <Box
                component={"div"}
                display={{ xs: "none", sm: "flex" }}
                className="flex min-w-0 shrink items-center gap-1 opacity-70 sm:gap-1.5 sm:text-[10px] text-xs sm:text-sm"
              >
                <Typography
                  fontSize={{ xs: "12px", sm: "14px" }}
                  className="whitespace-nowrap dark:!text-white !text-black"
                >
                  تا بسته شدن
                </Typography>

                <Typography
                  fontSize={{ xs: "12px", sm: "14px" }}
                  className="whitespace-nowrap font-medium dark:!text-white !text-black"
                >
                  {toPersianDigits(
                    formatMinutesUntilClose(data.minutes_until_close),
                  )}
                </Typography>

                <Clock className="h-4 w-4 shrink-0 dark:!text-white text-black" />
              </Box>
            )}
          </div>

          {/* Status */}
          <div className="flex items-center gap-1.5">
            <div
              className={`flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[8px] font-medium sm:gap-1 sm:px-2 sm:py-0.5 sm:text-[9px] lg:px-2.5 lg:py-1 lg:text-[10px] ${
                isOpen
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-rose-500/15 text-rose-400"
              }`}
            >
              <Typography fontSize={{ xs: "12px", sm: "14px" }}>
                {isOpen ? "باز" : "بسته"}
              </Typography>
              <CircleDot
                className={`h-2 w-2 ${isOpen ? "animate-pulse" : ""}`}
                fill="currentColor"
              />
            </div>
            <div className="flex w-fit justify-end items-center gap-1.5 rounded-full bg-amber-500/15 px-2 py-1 text-amber-400">
              {isHoliday ? (
                <>
                  <Typography
                    className="truncate"
                    fontSize={{ xs: "12px", sm: "14px" }}
                  >
                    تعطیل رسمی
                  </Typography>
                  <PartyPopper className="h-4 w-4 shrink-0" />
                </>
              ) : (
                <>
                  <Typography
                    className="truncate"
                    fontSize={{ xs: "12px", sm: "14px" }}
                  >
                    روزکاری
                  </Typography>
                  <BriefcaseBusiness className="h-4 w-4 shrink-0" />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Persian Calendar Glass Modal */}
      <ModalTheme.Glass
        style={{
          padding: "20px",
        }}
        open={isCalendarOpen}
        onClose={handleClose}
        size="xs"
      >
        <div className="flex items-center w-fulll justify-center">
          <PersianCalendar
            value={selectedDate}
            onChange={(data) => {
              setSelectedDate(data);
            }}
          />
        </div>
      </ModalTheme.Glass>
    </div>
  );
}
