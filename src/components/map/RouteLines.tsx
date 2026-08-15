import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";
import type { LatLngExpression } from "leaflet";
import type { ScheduleResponse } from "../../types/type";

interface RouteLinesProps {
  routes: LatLngExpression[][];
  scheduleData: ScheduleResponse | null;
  isReversed: boolean;
}

export default function RouteLines({
  routes,
  scheduleData,
  isReversed,
}: RouteLinesProps) {
  return (
    <>
      {routes.map((coords, i) => (
        <PathLine
          key={i}
          coords={coords}
          color={i === 0 ? "blue" : "green"}
          weight={i === 0 ? 4 : 6}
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
