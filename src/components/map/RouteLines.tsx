import { memo } from "react";
import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";
import type { LatLngExpression } from "leaflet";
import type { ScheduleResponse } from "../../types/type";
import { useAccessibility } from "../themes/accessibilityState";

const WEIGHTS = {
  normal: [4, 6],
  highContrast: [7, 10],
} as const;

const SEGMENT_DASH = "2 14";

interface RouteLinesProps {
  routes: LatLngExpression[][];
  scheduleData: ScheduleResponse | null;
  isReversed: boolean;
}

function RouteLines({ routes, scheduleData, isReversed }: RouteLinesProps) {
  const { contrast, colorVision } = useAccessibility();

  const weights = contrast === "high" ? WEIGHTS.highContrast : WEIGHTS.normal;

  const patterned = colorVision !== "none";

  return (
    <>
      {routes.map((coords, i) => (
        <PathLine
          key={i === 0 ? "full" : "segment"}
          coords={coords}
          color={i === 0 ? "var(--route-full)" : "var(--route-segment)"}
          weight={i === 0 ? weights[0] : weights[1]}
          dashArray={patterned && i !== 0 ? SEGMENT_DASH : undefined}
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
