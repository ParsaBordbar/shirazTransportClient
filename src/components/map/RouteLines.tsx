import { memo } from "react";
import { Marker, Tooltip } from "react-leaflet";
import { Repeat } from "lucide-react";
import type { LatLngExpression } from "leaflet";
import PathLine from "./PathLine";
import BusOnRoute from "./BusOnRoute";
import { transferIcon } from "../../constants/mapIcons";
import { lineLabel, stationToLatLng } from "../../utils/station";
import { useAccessibility } from "../themes/accessibilityState";
import type { ScheduleResponse } from "../../types/type";
import type { Transfer } from "../../hooks/useMetroRoute";

const WEIGHTS = {
  normal: 6,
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
  console.log(legs)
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
        >
          {/* <Tooltip
            permanent
            direction="top"
            offset={[0, -16]}
            className="station-tooltip transfer-tooltip"
          >
            <span className="transfer-tooltip__title">
              <Repeat aria-hidden="true" strokeWidth={2.6} />
              تعویض خط در {transfer.station.name}
            </span>
            <span className="transfer-tooltip__detail">
              از {lineLabel(transfer.fromLine)} به {lineLabel(transfer.toLine)}
            </span>
          </Tooltip> */}
        </Marker>
      )}
    </>
  );
}

export default memo(RouteLines);
