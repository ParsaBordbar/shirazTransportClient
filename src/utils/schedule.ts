import type { ScheduleResponse } from "../types/type";
import { toMinutes } from "./time";

type ScheduleItem = ScheduleResponse["schedule"][number];

const getNowMinutes = (now: Date): number => {
  return now.getHours() * 60 + now.getMinutes();
};

export const getActiveSchedule = (
  schedules: ScheduleResponse[],
  now: Date = new Date(),
): ScheduleResponse | null => {
  const nowMinutes = getNowMinutes(now);

  return (
    schedules.find(({ schedule }) =>
      schedule.some(({ departure, arrival }) => {
        const start = toMinutes(departure);
        const end = toMinutes(arrival);

        return nowMinutes >= start && nowMinutes < end;
      }),
    ) ?? null
  );
};

export const getScheduleProgress = (
  schedule: ScheduleResponse,
  now: Date = new Date(),
): number => {
  const nowMinutes = getNowMinutes(now);

  // Find the currently active journey
  const current = schedule.schedule.find(({ departure, arrival }) => {
    const start = toMinutes(departure);
    const end = toMinutes(arrival);

    return nowMinutes >= start && nowMinutes < end;
  });

  if (!current) {
    // Before first departure
    const first = schedule.schedule[0];

    if (first && nowMinutes < toMinutes(first.departure)) {
      return 0;
    }

    // After the last arrival
    return 100;
  }

  const start = toMinutes(current.departure);
  const end = toMinutes(current.arrival);

  return ((nowMinutes - start) / (end - start)) * 100;
};

export const getNextSchedule = (
  schedules: ScheduleItem[],
  now: Date = new Date(),
): ScheduleItem | null => {
  const nowMinutes = getNowMinutes(now);

  return (
    schedules.find(
      ({ departure }) => toMinutes(departure) > nowMinutes,
    ) ?? null
  );
};