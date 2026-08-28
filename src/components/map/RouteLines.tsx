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

interface RouteLinesProps {
  routes: LatLngExpression[][];
  scheduleData: ScheduleResponse | null;
  isReversed: boolean;
}

function RouteLines({ routes, scheduleData, isReversed }: RouteLinesProps) {
  const { highContrast } = useAccessibility();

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
