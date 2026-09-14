import type { ScheduleEntry } from "../types/type";

function parseTime(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  const now = new Date();

  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
    0,
    0,
  ).getTime();
}

export function getNextScheduleIndex(schedule: ScheduleEntry[]): number {
  return schedule.findIndex((entry) => parseTime(entry.departure) > Date.now());
}
