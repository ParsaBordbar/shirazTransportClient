"use client";

import { Button } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { API_BASE_URL } from "../lib/apiClient";
import { toPersianDigits } from "../utils/toPersianDigits";

// --- API Types ---
export interface CalendarDay {
  date: string; // e.g. "2026-08-23"
  jalali_day: number;
  weekday: string;
  holiday: boolean;
  today?: boolean;
}

export interface MonthApiResponse {
  jalali_year: number;
  jalali_month: number;
  month_name: string;
  month_name_en: string;
  gregorian_span: string;
  starts_on: string;
  ends_on: string;
  leading_blanks: number;
  days: CalendarDay[];
  holidays: number;
}

export type JalaaliDate = { jy: number; jm: number; jd: number };

interface PersianCalendarProps {
  value?: JalaaliDate | null;
  onChange?: (date: JalaaliDate, dayDetail?: CalendarDay) => void;
  className?: string;
}

const WEEKDAY_NAMES = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

// Fallback helper to calculate current Jalali date using native browser Intl API
function getTodayJalaliFallback(): { jy: number; jm: number; jd: number } {
  try {
    const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    const parts = formatter.formatToParts(new Date());
    let jy = 1405,
      jm = 6,
      jd = 1;
    parts.forEach((p) => {
      if (p.type === "year") jy = parseInt(p.value, 10);
      if (p.type === "month") jm = parseInt(p.value, 10);
      if (p.type === "day") jd = parseInt(p.value, 10);
    });
    return { jy, jm, jd };
  } catch {
    return { jy: 1405, jm: 6, jd: 1 };
  }
}

export default function PersianCalendar({
  value = null,
  onChange,
  className = "",
}: PersianCalendarProps) {
  const [viewYear, setViewYear] = useState<number>(value?.jy ?? 1405);
  const [viewMonth, setViewMonth] = useState<number>(value?.jm ?? 6);

  const [monthData, setMonthData] = useState<MonthApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Store actual Jalali year, month & day details for Today once fetched from API
  const [todayInfo, setTodayInfo] = useState<{
    jy: number;
    jm: number;
    day: CalendarDay;
  } | null>(null);

  // Flag if user clicks "Go to Today" while today's month isn't loaded yet
  const [pendingSelectToday, setPendingSelectToday] = useState<boolean>(false);

  // Default selected day detail state
  const [selectedDayDetail, setSelectedDayDetail] =
    useState<CalendarDay | null>(null);

  // Helper function to handle day selection with optional custom year/month overrides
  const handleSelect = (
    day: CalendarDay | null,
    year = viewYear,
    month = viewMonth,
  ) => {
    if (!day) return;
    const selected: JalaaliDate = {
      jy: year,
      jm: month,
      jd: day.jalali_day,
    };
    setSelectedDayDetail(day);
    onChange?.(selected, day);
  };

  // Handler for "بازگشت به امروز" button click
  const handleGoToToday = () => {
    if (todayInfo) {
      setViewYear(todayInfo.jy);
      setViewMonth(todayInfo.jm);
      handleSelect(todayInfo.day, todayInfo.jy, todayInfo.jm);
    } else {
      const today = getTodayJalaliFallback();
      setPendingSelectToday(true);
      setViewYear(today.jy);
      setViewMonth(today.jm);
    }
  };

  // show today on initial render
  useEffect(() => {
    handleGoToToday();
  }, []);

  // Fetch month data from API whenever viewYear or viewMonth changes
  useEffect(() => {
    let isMounted = true;
    const fetchMonthData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_BASE_URL}/calendar/month?year=${viewYear}&month=${viewMonth}`,
          {
            headers: {
              accept: "application/json",
            },
          },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch calendar data");
        }

        const data: MonthApiResponse = await response.json();
        if (isMounted) {
          setMonthData(data);

          // Find today in the returned month days
          const todayDay = data.days.find((d) => d.today);

          // Save today's complete details
          if (todayDay) {
            setTodayInfo({
              jy: data.jalali_year,
              jm: data.jalali_month,
              day: todayDay,
            });
          }

          // 1. If user clicked "Go to Today" and we just loaded today's month data
          if (pendingSelectToday && todayDay) {
            setPendingSelectToday(false);
            handleSelect(todayDay, data.jalali_year, data.jalali_month);
          }
          // 2. If value prop exists and matches this month/year, select it
          else if (
            value &&
            value.jy === data.jalali_year &&
            value.jm === data.jalali_month
          ) {
            const found = data.days.find((d) => d.jalali_day === value.jd);
            setSelectedDayDetail(found || todayDay || null);
          } else {
            // 3. Otherwise default to Today if present in the viewed month
            setSelectedDayDetail(todayDay || null);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Error loading data");
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchMonthData();

    return () => {
      isMounted = false;
    };
  }, [viewYear, viewMonth]);

  // Construct grid cells (leading blanks + days)
  const cells = useMemo(() => {
    if (!monthData) return [];
    const grid: (CalendarDay | null)[] = [];

    // Fill leading blanks
    for (let i = 0; i < monthData.leading_blanks; i++) {
      grid.push(null);
    }

    // Fill days
    monthData.days.forEach((day) => grid.push(day));

    // Fill trailing blanks to complete full 7-column rows
    while (grid.length % 7 !== 0) {
      grid.push(null);
    }

    return grid;
  }, [monthData]);

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goPrevYear = () => setViewYear((y) => y - 1);
  const goNextYear = () => setViewYear((y) => y + 1);

  const isSelected = (day: CalendarDay) =>
    !!selectedDayDetail &&
    selectedDayDetail.jalali_day === day.jalali_day &&
    monthData?.jalali_year === viewYear &&
    monthData?.jalali_month === viewMonth;

  return (
    <div
      dir="rtl"
      className={`w-full mx-auto rounded-2xl p-3 bg-white shadow-sm select-none sm:max-w-md glass ${className}`}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={goPrevYear}
          aria-label="سال قبل"
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 active:scale-95 dark:text-gray-400 glass-surface"
        >
          <DoubleChevron direction="right" />
        </button>
        <button
          type="button"
          onClick={goPrevMonth}
          aria-label="ماه قبل"
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 active:scale-95 dark:text-gray-400 glass-surface"
        >
          <Chevron direction="right" />
        </button>

        <div className="flex-1 text-center text-sm font-semibold text-gray-800 sm:text-base dark:text-gray-100">
          {isLoading ? (
            <span className="animate-pulse text-gray-400">
              در حال دریافت...
            </span>
          ) : (
            `${monthData?.month_name ?? ""} ${toPersianDigits(viewYear)}`
          )}
        </div>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="ماه بعد"
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 active:scale-95 dark:text-gray-400 glass-surface"
        >
          <Chevron direction="left" />
        </button>
        <button
          type="button"
          onClick={goNextYear}
          aria-label="سال بعد"
          className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 active:scale-95 dark:text-gray-400 glass-surface"
        >
          <DoubleChevron direction="left" />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-gray-700 sm:text-xs dark:text-white">
        {WEEKDAY_NAMES.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Days grid */}
      {error ? (
        <div className="py-8 text-center text-xs text-red-500">
          مشکلی پیش امده لطفا دوباره امتحان کنید
        </div>
      ) : (
        <div
          className={`grid grid-cols-7 gap-1 transition-opacity ${
            isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
          }`}
        >
          {cells.map((cell, i) => {
            if (!cell) {
              return (
                <div key={`empty-${i}`} className="aspect-square w-full" />
              );
            }

            const active = isSelected(cell);
            const isToday = cell.today;

            return (
              <Button
                variant={active ? "contained" : "text"}
                key={cell.date}
                type="button"
                onClick={() => handleSelect(cell)}
                className={[
                  "relative aspect-square min-w-8! w-full rounded-2xl! p-0! text-xs sm:text-sm font-medium transition-all flex flex-col items-center justify-center cursor-pointer",
                  active
                    ? "bg-blue-600 text-white hover:bg-blue-600 dark:hover:bg-blue-600"
                    : cell.holiday
                      ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                      : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800",
                  isToday && !active
                    ? "ring-1 ring-inset ring-blue-500 font-bold"
                    : "",
                ].join(" ")}
              >
                <span>{toPersianDigits(cell.jalali_day)}</span>

                {/* Holiday Indicator Dot */}
                {cell.holiday && !active && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-red-500" />
                )}
              </Button>
            );
          })}
        </div>
      )}

      {/* Selected Day Info Card */}
      {selectedDayDetail && (
        <div className="mt-3 rounded-xl bg-gray-50 p-2.5 text-xs text-gray-700 dark:text-white glass-surface">
          <div className="flex items-center justify-between font-semibold">
            <span>
              {toPersianDigits(selectedDayDetail.jalali_day)}{" "}
              {monthData?.month_name} {toPersianDigits(viewYear)}
            </span>
            <span
              className={`text-[10px] ${
                selectedDayDetail.holiday
                  ? "text-red-700 dark:text-red-300"
                  : "text-gray-700 dark:text-gray-300"
              }`}
            >
              {selectedDayDetail.holiday ? "تعطیل رسمی" : "روزکاری"}
            </span>
          </div>

          <div className="mt-1 flex justify-between text-[11px] text-gray-500 dark:text-gray-400">
            <span>تاریخ میلادی: {toPersianDigits(selectedDayDetail.date)}</span>
            <span>{toPersianDigits(selectedDayDetail.weekday)}</span>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-[11px] text-gray-700 sm:text-xs dark:border-gray-800 dark:text-white">
        <button
          type="button"
          onClick={handleGoToToday}
          className="rounded-md cursor-pointer px-2 py-1 hover:bg-gray-100 glass-surface"
        >
          بازگشت به امروز
        </button>
      </div>
    </div>
  );
}

// Icon Helpers
function Chevron({ direction }: { direction: "left" | "right" }) {
  const rotate = direction === "left" ? "rotate-180" : "";
  return (
    <svg
      className={`h-4 w-4 ${rotate}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DoubleChevron({ direction }: { direction: "left" | "right" }) {
  const rotate = direction === "left" ? "rotate-180" : "";
  return (
    <svg
      className={`h-4 w-4 ${rotate}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path d="M18 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
