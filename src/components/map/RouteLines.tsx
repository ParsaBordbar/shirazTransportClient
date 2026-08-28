import { memo } from "react";
import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";
import type { LatLngExpression } from "leaflet";
import type { ScheduleResponse } from "../../types/type";
import { useAccessibility } from "../themes/accessibilityState";
import { useThemeApp, type Theme } from "../themes/ThemeContext";

const COLOR_SAFE_LINE = { full: "#56b4e9", segment: "#e69f00" };

const WEIGHTS = {
  normal: [4, 6],
  highContrast: [7, 10],
} as const;

const LINE_COLORS: Record<Theme, { full: string; segment: string }> = {
  light: { full: "blue", segment: "green" },
  persepolis: { full: "#1f4e8c", segment: "#2a9d8f" },
  gta: { full: "#2f6f9f", segment: "#e8a33d" },
  dark: { full: "#3fb59a", segment: "#6ee7c8" },
  cyberpunk: { full: "#4d78c8", segment: "#7aa2f7" },
  watchdogs: { full: "#ffffff", segment: "#79c0f5" },
};

interface RouteLinesProps {
  routes: LatLngExpression[][];
  scheduleData: ScheduleResponse | null;
  isReversed: boolean;
}

function RouteLines({ routes, scheduleData, isReversed }: RouteLinesProps) {
  const { theme } = useThemeApp();
  const { colorVision, highContrast } = useAccessibility();

  const colors =
    colorVision === "none"
      ? (LINE_COLORS[theme] ?? LINE_COLORS.light)
      : COLOR_SAFE_LINE;

  // Hoisted to module constants so the weight pair keeps a stable identity and
  // PathLine's effect does not tear down and re-add the polyline each render.
  const weights = highContrast ? WEIGHTS.highContrast : WEIGHTS.normal;

  return (
    <>
      {routes.map((coords, i) => (
        <PathLine
          key={i === 0 ? "full" : "segment"}
          coords={coords}
          color={i === 0 ? "var(--route-full)" : "var(--route-segment)"}
          weight={i === 0 ? weights[0] : weights[1]}
        />
      ))}
      {routes[1] &&
        routes[1].length > 1 &&
        scheduleData &&
        scheduleData.schedule.length > 0 && (
          <BusOnRoute
            path={routes[1]}
            schedule={scheduleData.schedule}
            isReversed={isReversed}
          />
        )}
    </>
  );
}

export default memo(RouteLines);
