import { memo } from "react";
import { Marker } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";

import { transferIcon } from "../../constants/mapIcons";
import { stationToLatLng } from "../../utils/station";

import { useAccessibility } from "../themes/accessibilityState";
import { THEMES, useThemeApp } from "../themes/ThemeContext";

import type { ScheduleResponse } from "../../types/type";
import type { RouteLeg, Transfer } from "../../hooks/useMetroRoute";

const WEIGHTS = {
  normal: 10,
  highContrast: 12,
} as const;

interface RouteLinesProps {
  legs: RouteLeg[];
  busPath: LatLngExpression[] | null;
  scheduleData: ScheduleResponse | null;
  transfer: Transfer | null;
}

function RouteLines({
  legs,
  busPath,
  scheduleData,
  transfer,
}: RouteLinesProps) {
  const { contrast } = useAccessibility();
  const { theme } = useThemeApp();

  const routeColors = THEMES[theme].colors.route;

  const weight = contrast === "high" ? WEIGHTS.highContrast : WEIGHTS.normal;

  const getLineColor = () => {
    return routeColors.segment;
  };

  return (
    <>
      {/* Highlight every station-to-station segment individually */}
      {legs.map((leg, legIndex) => {
        const color = getLineColor();

        return leg.coords
          .slice(1)
          .map((to, segmentIndex) => (
            <PathLine
              key={`route-${leg.lineId}-${legIndex}-${segmentIndex}`}
              coords={[leg.coords[segmentIndex], to]}
              color={color}
              weight={weight}
              opacity={1}
            />
          ));
      })}

      {/* Bus animation */}
      {busPath &&
        busPath.length > 1 &&
        scheduleData &&
        scheduleData.schedule.length > 0 && (
          <BusOnRoute path={busPath} schedule={scheduleData.schedule} />
        )}

      {/* Transfer station */}
      {transfer && (
        <Marker
          position={stationToLatLng(transfer.station)}
          icon={transferIcon}
          zIndexOffset={1000}
          interactive={false}
        />
      )}
    </>
  );
}

export default memo(RouteLines);
