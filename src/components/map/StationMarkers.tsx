import { memo, useCallback, useMemo, useState } from "react";
import { Marker, Tooltip, useMap } from "react-leaflet";
import { Typography } from "@mui/material";
import type { DivIcon, LatLngExpression } from "leaflet";
import { getIcons } from "../../constants/mapIcons";
import { useAccessibility } from "../themes/accessibilityState";
import { lineLabel, stationToLatLng } from "../../utils/station";
import StationActions from "./StationActions";
import type { Station } from "../../types/type";
import ModalTheme from "../Modal";
import { RefreshCw } from "lucide-react";

interface StationMarkersProps {
  stations: Station[];
  startId: string | null;
  endId: string | null;
  isOverMd: boolean;
  onSetStart: (id: string) => void;
  onSetEnd: (id: string) => void;
  defaultIcon?: DivIcon;
  showLine?: boolean;
}

interface StationMarkerProps {
  station: Station;
  position: LatLngExpression;
  isStart: boolean;
  isEnd: boolean;
  permanentTooltip: boolean;
  showLine: boolean;
  icon: DivIcon;
  onSetStart: (id: string) => void;
  onSetEnd: (id: string) => void;
  onAfterAction: () => void;
}

/**
 * Split out per-station and memoised: selecting a station used to re-render
 * every marker on the line, which meant Leaflet reconciling the whole layer.
 */
const StationMarker = memo(function StationMarker({
  station,
  position,
  isStart,
  isEnd,
  permanentTooltip,
  showLine,
  icon,
  onSetStart,
  onSetEnd,
  onAfterAction,
}: StationMarkerProps) {
  const [open, setOpen] = useState(false);

  const handleSetStart = useCallback(() => {
    onSetStart(station.id);
    setOpen(false);
    onAfterAction();
  }, [onSetStart, station.id, onAfterAction]);

  const handleSetEnd = useCallback(() => {
    onSetEnd(station.id);
    setOpen(false);
    onAfterAction();
  }, [onSetEnd, station.id, onAfterAction]);

  const lines = station.interchange
    ? [station.line_id, ...(station.interchange_with ?? [])]
    : [station.line_id];

  return (
    <Marker
      position={position}
      icon={icon}
      eventHandlers={{ click: () => setOpen(true) }}
    >
      <Tooltip
        key={permanentTooltip ? "permanent" : "hover"}
        className={`station-tooltip border-none! flex items-center !rounded-xl gap-1 ${permanentTooltip ? "station-tooltip--permanent" : ""
          }`}
        permanent={permanentTooltip}
        direction="top"
        offset={[0, -8]}
      >
        <Typography className="sm:text-sm! flex items-center gap-0.5 dark:text-white text-xs! !font-semibold">
          {station.name}
          {station.interchange && <RefreshCw className="size-4" />}
        </Typography>
        {(showLine || station.interchange) && (
          <Typography className="station-tooltip__line dark:text-white text-xs!">
            {lines.map(lineLabel).join(" · ")}
          </Typography>
        )}
        {isStart && (
          <Typography className="sm:text-sm! dark:text-white text-xs!">
            مبدا
          </Typography>
        )}
        {isEnd && (
          <Typography className="sm:text-sm! dark:text-white text-xs!">
            مقصد
          </Typography>
        )}
      </Tooltip>

      <ModalTheme.Glass
        style={{ padding: "20px" }}
        open={open}
        onClose={() => setOpen(false)}
        hideScroll
      >
        {open && (
          <StationActions
            station={station}
            isStart={isStart}
            isEnd={isEnd}
            onSetStart={handleSetStart}
            onSetEnd={handleSetEnd}
          />
        )}
      </ModalTheme.Glass>
    </Marker>
  );
});

function StationMarkers({
  stations,
  startId,
  endId,
  isOverMd,
  onSetStart,
  onSetEnd,
  defaultIcon,
  showLine = false,
}: StationMarkersProps) {
  const { colorVision } = useAccessibility();

  const icons = getIcons(colorVision !== "none");

  const map = useMap();

  const closePopup = useCallback(() => map.closePopup(), [map]);

  // Coordinates are parsed once per station list rather than on every render.
  const positions = useMemo(() => stations.map(stationToLatLng), [stations]);

  return (
    <>
      {stations.map((station, i) => (
        <StationMarker
          key={station.id}
          station={station}
          position={positions[i]}
          isStart={station.id === startId}
          isEnd={station.id === endId}
          permanentTooltip={!isOverMd}
          showLine={showLine}
          icon={
            station.id === startId
              ? icons.start
              : station.id === endId
                ? icons.end
                : (defaultIcon ?? icons.default)
          }
          onSetStart={onSetStart}
          onSetEnd={onSetEnd}
          onAfterAction={closePopup}
        />
      ))}
    </>
  );
}

export default memo(StationMarkers);
