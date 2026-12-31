import { memo, useMemo } from "react";
import { Marker, Tooltip } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";

import { createTransferIcon } from "../../constants/mapIcons";
import { lineLabel, stationToLatLng } from "../../utils/station";

import { useAccessibility } from "../themes/accessibilityState";
import { THEMES, useThemeApp } from "../themes/ThemeContext";

import type { LineId, ScheduleResponse } from "../../types/type";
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

  const lineColor = (lineId: LineId) => {
    const leg = legs.find((item) => item.lineId === lineId);
    if (leg?.color) return leg.color;

    if (lineId === "line1") return routeColors.full;
    if (lineId === "line2") return routeColors.line2;
    return routeColors.segment;
  };

  const transferColors = useMemo(() => {
    if (!transfer) return null;

    return {
      from: lineColor(transfer.fromLine),
      to: lineColor(transfer.toLine),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transfer, legs, routeColors]);

  const transferMarkerIcon = useMemo(
    () =>
      transferColors
        ? createTransferIcon(transferColors.from, transferColors.to)
        : null,
    [transferColors],
  );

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
      {transfer && transferMarkerIcon && transferColors && (
        <Marker
          position={stationToLatLng(transfer.station)}
          icon={transferMarkerIcon}
          zIndexOffset={1000}
        >
          <Tooltip
            className="station-tooltip transfer-tooltip"
            direction="top"
            offset={[0, -16]}
          >
            <div className="transfer-tooltip__content">
              <span className="transfer-tooltip__title">
                <span
                  className="transfer-tooltip__dot"
                  style={{ backgroundColor: transferColors.from }}
                />
                تعویض خط
                <span
                  className="transfer-tooltip__dot"
                  style={{ backgroundColor: transferColors.to }}
                />
              </span>
              <span className="transfer-tooltip__detail">
                {`${lineLabel(transfer.fromLine)} ← ${lineLabel(transfer.toLine)}`}
              </span>
            </div>
          </Tooltip>
        </Marker>
      )}
    </>
  );
}

export default memo(RouteLines);
