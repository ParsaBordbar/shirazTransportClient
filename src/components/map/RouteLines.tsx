import { memo } from "react";
import { Marker } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";
import { transferIcon } from "../../constants/mapIcons";
import { stationToLatLng } from "../../utils/station";
import { useAccessibility } from "../themes/accessibilityState";
import type { ScheduleResponse } from "../../types/type";
import type { Transfer } from "../../hooks/useMetroRoute";

const WEIGHTS = {
  normal: 10,
  highContrast: 10,
} as const;

const SEGMENT_DASH = "2 14";

interface RouteLinesProps {
  legs: LatLngExpression[][];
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
  const { contrast, colorVision } = useAccessibility();

  const weight = contrast === "high" ? WEIGHTS.highContrast : WEIGHTS.normal;

  const patterned = colorVision !== "none";
  return (
    <>
      {legs.map((coords, i) => (
        <PathLine
          key={`leg-${i}`}
          coords={coords}
          color="var(--route-segment)"
          weight={weight}
          dashArray={patterned ? SEGMENT_DASH : undefined}
        />
      ))}

      {busPath &&
        busPath.length > 1 &&
        scheduleData &&
        scheduleData.schedule.length > 0 && (
          <BusOnRoute path={busPath} schedule={scheduleData.schedule} />
        )}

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
