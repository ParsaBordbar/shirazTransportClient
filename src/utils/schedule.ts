import type { ScheduleItem } from "../types/type";
import { toMinutes } from "./time";

export const getActiveSchedule = (
  schedules: ScheduleItem[],
  now: Date = new Date(),
): ScheduleItem | null => {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  console.log(now, nowMinutes);
  return (
    schedules.find(({ departure, arrival }) => {
      const start = toMinutes(departure);
      const end = toMinutes(arrival);
      return nowMinutes >= start && nowMinutes < end;
    }) || null
  );
};

export const getScheduleProgress = (
  schedule: ScheduleItem,
  now: Date = new Date(),
): number => {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const start = toMinutes(schedule.departure);
  const end = toMinutes(schedule.arrival);

  if (nowMinutes <= start) return 0;
  if (nowMinutes >= end) return 100;

  return ((nowMinutes - start) / (end - start)) * 100;
};

export const getNextSchedule = (
  schedules: ScheduleItem[],
  now: Date = new Date(),
): ScheduleItem | null => {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return (
    schedules.find(({ departure }) => toMinutes(departure) > nowMinutes) || null
  );
};
