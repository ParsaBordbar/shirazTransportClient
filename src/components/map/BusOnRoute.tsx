import { useEffect, useState } from "react";
import { Marker } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import { icons } from "../../constants/mapIcons";
import {
  getActiveSchedule,
  getNextSchedule,
  getScheduleProgress,
} from "../../utils/schedule";
import { getPointAtProgress } from "../../utils/geometry";

interface BusOnRouteProps {
  path: LatLngExpression[];
  schedule: { departure: string; arrival: string }[];
  isReversed: boolean;
}

export default function BusOnRoute({
  path,
  schedule,
  isReversed,
}: BusOnRouteProps) {
  const [position, setPosition] = useState<LatLngExpression | null>(null);

  useEffect(() => {
    if (path.length < 2 || schedule.length === 0) return;

    const updatePosition = () => {
      const activeSchedule = getActiveSchedule(schedule);
      const nextSchedule = getNextSchedule(schedule);
      const correctPath = isReversed ? [...path].reverse() : path;

      if (!activeSchedule) {
        setPosition(
          nextSchedule ? correctPath[0] : correctPath[correctPath.length - 1],
        );
        return;
      }

      const progress = getScheduleProgress(activeSchedule);
      const point = getPointAtProgress(correctPath, progress / 100);
      if (point) setPosition(point);
    };

    updatePosition();

    const now = new Date();
    const msUntilNextMinute =
      (60 - now.getSeconds()) * 1000 - now.getMilliseconds();

    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      updatePosition();
      interval = setInterval(updatePosition, 60_000);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [path, schedule, isReversed]);

  if (!position) return null;
  return <Marker position={position} icon={icons.bus} />;
}
