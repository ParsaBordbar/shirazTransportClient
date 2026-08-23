import { memo, useEffect, useMemo, useState } from "react";
import { Marker } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import { getIcons } from "../../constants/mapIcons";
import { useThemeApp } from "../themes/themeState";
import { useAccessibility } from "../themes/accessibilityState";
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

function BusOnRoute({ path, schedule, isReversed }: BusOnRouteProps) {
  const [position, setPosition] = useState<LatLngExpression | null>(null);

  const { theme } = useThemeApp();
  const { colorVision } = useAccessibility();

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

  const icon = useMemo(
    () => getIcons(theme, colorVision !== "none").bus,
    [theme, colorVision],
  );

  if (!position) return null;

  return <Marker position={position} icon={icon} />;
}

export default memo(BusOnRoute);
