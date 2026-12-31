import { useState } from "react";
import {
  Bus,
  CalendarDays,
  Clock,
  TrainFront,
  CircleDot,
  PartyPopper,
  BriefcaseBusiness,
} from "lucide-react";
import type { TodayCalendarResponse } from "../../hooks/useTodayCalendar";
import type { MapMode } from "./ModeSwitch";
import PersianCalendar, { type JalaaliDate } from "../PersianCalendar";
import Tooltips from "../Tooltips";
import ModalTheme from "../Modal";
import { toPersianDigits } from "../../utils/toPersianDigits";
import { Box, Typography } from "@mui/material";

interface TodayCalendarCardProps {
  data: TodayCalendarResponse | null;
  isLoading: boolean;
  mode: MapMode;
}

// The bus API doesn't publish timetables yet; these are the city's published
// operating hours, used to show service hours and open/closed state in bus mode.
const BUS_FIRST_TIME = "06:00";
const BUS_LAST_TIME = "22:00";

function formatMinutesUntilClose(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hours)}:${pad(mins)}`;
}

function parseTimeToMinutes(value?: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function getBusServiceState(now?: string) {
  const nowMinutes = parseTimeToMinutes(now);
  const first = parseTimeToMinutes(BUS_FIRST_TIME);
  const last = parseTimeToMinutes(BUS_LAST_TIME);
  if (nowMinutes === null || first === null || last === null) {
    return { isOpen: false, minutesUntilClose: null };
  }
  const isOpen = nowMinutes >= first && nowMinutes < last;
  return {
    isOpen,
    minutesUntilClose: isOpen ? last - nowMinutes : null,
  };
}

export default function TodayCalendarCard({
  data,
  isLoading,
  mode,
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
      <div className="glass flex h-8 min-w-0 w-full animate-pulse items-center gap-2 rounded-2xl px-2">
        <div className="h-5 w-5 shrink-0 rounded-full bg-white/10" />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="h-2 w-16 max-w-full rounded-full bg-white/10" />
        </div>
      </div>
    );
  }

  const isBus = mode === "bus";
  const busState = isBus ? getBusServiceState(data?.now) : null;
  const isOpen = isBus ? busState?.isOpen : data?.open_now;
  const minutesUntilClose = isBus
    ? busState?.minutesUntilClose
    : data?.minutes_until_close;
  const firstTime = isBus ? BUS_FIRST_TIME : data?.first_train;
  const lastTime = isBus ? BUS_LAST_TIME : data?.last_train;
  const isHoliday = Boolean(data?.holiday);

  return (
    <div className="glass group flex min-w-0 w-full items-center gap-2 overflow-hidden rounded-2xl p-2">
      {/* Date + status */}
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {/* Calendar */}
          <Tooltips.Glass title="تقویم">
            <button
              type="button"
              onClick={handleCalendarClick}
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md bg-white/10 transition-colors hover:bg-white/20"
            >
              <CalendarDays className="h-3.5 w-3.5 dark:!text-white !text-black" />
            </button>
          </Tooltips.Glass>

          {/* Date */}
          <div className="flex min-w-0 items-baseline gap-1 leading-tight">
            <Typography
              fontSize={{ xs: "11px", sm: "12px" }}
              className="truncate font-medium dark:!text-white !text-black"
            >
              {toPersianDigits(data?.jalali ?? "")}
            </Typography>

            <Typography
              fontSize={{ xs: "10px", sm: "11px" }}
              display={{ xs: "none", sm: "inline-block" }}
              className="truncate opacity-60 dark:!text-white !text-black"
            >
              {data?.weekday_fa}
            </Typography>
          </div>
        </div>

        <div className="flex min-w-0 shrink items-center gap-2">
          {/* Service hours */}
          <div
            title={
              isBus
                ? `ساعت فعالیت اتوبوس: ${BUS_FIRST_TIME} تا ${BUS_LAST_TIME}`
                : `ساعت فعالیت مترو: ${data?.first_train ?? ""} تا ${data?.last_train ?? ""}`
            }
            className={`${
              isBus ? "flex" : "hidden sm:flex"
            } min-w-0 shrink items-center gap-1 opacity-70`}
          >
            <Typography
              fontSize={{ xs: "10px", sm: "12px" }}
              className="whitespace-nowrap dark:!text-white !text-black"
            >
              {toPersianDigits(firstTime ?? "")} {isBus ? "تا" : "-"}{" "}
              {toPersianDigits(lastTime ?? "")}
            </Typography>
            {isBus ? (
              <Bus className="hidden h-3.5 w-3.5 shrink-0 dark:text-white text-black sm:block" />
            ) : (
              <TrainFront className="hidden h-3.5 w-3.5 shrink-0 dark:!text-white !text-black sm:block" />
            )}
          </div>

          {/* Countdown */}
          {isOpen && minutesUntilClose != null && (
            <Box
              component={"div"}
              display={{ xs: "none", sm: "flex" }}
              className="flex min-w-0 shrink items-center gap-1 opacity-70"
            >
              <Typography
                fontSize={{ xs: "11px", sm: "12px" }}
                className="whitespace-nowrap dark:!text-white !text-black"
              >
                تا بسته شدن
              </Typography>

              <Typography
                fontSize={{ xs: "11px", sm: "12px" }}
                className="whitespace-nowrap font-medium dark:!text-white !text-black"
              >
                {toPersianDigits(formatMinutesUntilClose(minutesUntilClose))}
              </Typography>

              <Clock className="h-3.5 w-3.5 shrink-0 dark:!text-white text-black" />
            </Box>
          )}
        </div>

        {/* Status */}
        <div className="flex shrink-0 items-center gap-1">
          <div
            className={`flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium sm:text-[10px] ${
              isOpen
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-rose-500/15 text-rose-400"
            }`}
          >
            <Typography fontSize={{ xs: "10px", sm: "11px" }}>
              {isOpen ? "باز" : "بسته"}
            </Typography>
            <CircleDot
              className={`h-2 w-2 ${isOpen ? "animate-pulse" : ""}`}
              fill="currentColor"
            />
          </div>
          <div className="flex w-fit items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-amber-400">
            {isHoliday ? (
              <>
                <Typography
                  className="hidden truncate sm:inline"
                  fontSize={{ xs: "10px", sm: "11px" }}
                >
                  تعطیل رسمی
                </Typography>
                <PartyPopper className="h-3.5 w-3.5 shrink-0" />
              </>
            ) : (
              <>
                <Typography
                  className="hidden truncate sm:inline"
                  fontSize={{ xs: "10px", sm: "11px" }}
                >
                  روزکاری
                </Typography>
                <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0" />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Persian Calendar glass Modal */}
      <ModalTheme.Glass
        style={{
          padding: "20px",
        }}
        open={isCalendarOpen}
        onClose={handleClose}
        size="xs"
      >
        <div className="flex w-full items-center justify-center">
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
