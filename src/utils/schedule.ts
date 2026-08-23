import type { ScheduleResponse } from "../types/type";
import { toMinutes } from "./time";

type ScheduleEntry = ScheduleResponse["schedule"][number];

const getNowMinutes = (now: Date = new Date()) => {
  return now.getHours() * 60 + now.getMinutes();
};

export const getActiveSchedule = (
  schedules: ScheduleEntry[],
  now: Date = new Date(),
): ScheduleEntry | null => {
  const nowMinutes = getNowMinutes(now);

  return (
    schedules.find(({ departure, arrival }) => {
      const start = toMinutes(departure);
      const end = toMinutes(arrival);

      // Normal trip
      if (end >= start) {
        return nowMinutes >= start && nowMinutes < end;
      }

      // Trip crosses midnight, e.g. 23:55 → 00:15
      return nowMinutes >= start || nowMinutes < end;
    }) ?? null
  );
};

export const getNextSchedule = (
  schedules: ScheduleEntry[],
  now: Date = new Date(),
): ScheduleEntry | null => {
  const nowMinutes = getNowMinutes(now);

  return (
    schedules.find(({ departure }) => {
      return toMinutes(departure) > nowMinutes;
    }) ?? null
  );
};

export const getScheduleProgress = (
  schedule: ScheduleEntry,
  now: Date = new Date(),
): number => {
  const nowMinutes = getNowMinutes(now);

  const start = toMinutes(schedule.departure);
  let end = toMinutes(schedule.arrival);
  let current = nowMinutes;

  // Crosses midnight
  if (end < start) {
    end += 24 * 60;

    if (current < start) {
      current += 24 * 60;
    }
  }

  if (current <= start) return 0;
  if (current >= end) return 100;

  return ((current - start) / (end - start)) * 100;
};
