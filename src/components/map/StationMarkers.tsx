import { memo, useCallback, useMemo, useState } from "react";

import { Marker, Tooltip, useMap } from "react-leaflet";

import { Typography } from "@mui/material";

import type { DivIcon, LatLngExpression } from "leaflet";

import { getIcons } from "../../constants/mapIcons";

import { useAccessibility } from "../themes/accessibilityState";

import {
  isStationOpen,
  lineLabel,
  stationToLatLng,
  UNDER_CONSTRUCTION_LABEL,
} from "../../utils/station";

import StationActions from "./StationActions";

import type { Station } from "../../types/type";

import ModalTheme from "../Modal";

import { ArrowLeftRight } from "lucide-react";

interface StationMarkersProps {
  stations: Station[];
  startId: string | null;
  endId: string | null;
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

const StationMarker = memo(function StationMarker({
  station,
  position,
  isStart,
  isEnd,
  permanentTooltip,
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

  const isOpen = isStationOpen(station);

  const lines = station.interchange
    ? [station.line_id, ...(station.interchange_with ?? [])]
    : [station.line_id];

  const tooltipBorderClass = isStart
    ? "station-tooltip--start"
    : isEnd
      ? "station-tooltip--end"
      : station.interchange
        ? "station-tooltip--interchange"
        : "station-tooltip--default";

  return (
    <Marker
      position={position}
      icon={icon}
      opacity={isOpen ? 1 : 0.45}
      eventHandlers={{
        click: () => setOpen(true),
      }}
    >
      <Tooltip
        key={`${permanentTooltip}-${tooltipBorderClass}`}
        className={`station-tooltip ${permanentTooltip ? "station-tooltip--permanent" : ""} ${tooltipBorderClass}`}
        permanent={permanentTooltip}
        direction="top"
        offset={[0, -8]}
      >
        <Typography className="sm:text-sm! flex items-center gap-0.5 dark:text-white text-xs! !font-semibold">
          {station.name}

          {station.interchange && <ArrowLeftRight className="size-4" />}
        </Typography>

        <Typography className="station-tooltip__line dark:text-white text-xs!">
          {lines.map(lineLabel).join(" · ")}
        </Typography>

        {!isOpen && (
          <Typography className="dark:text-amber-300 text-amber-700 text-xs! !font-semibold">
            {UNDER_CONSTRUCTION_LABEL}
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
            // No origin/destination buttons for a station that isn't open.
            onSetStart={isOpen ? handleSetStart : undefined}
            onSetEnd={isOpen ? handleSetEnd : undefined}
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
  onSetStart,
  onSetEnd,
  defaultIcon,
  showLine = false,
}: StationMarkersProps) {
  const { colorVision } = useAccessibility();

  const icons = getIcons(colorVision !== "none");

  const map = useMap();

  const closePopup = useCallback(() => {
    map.closePopup();
  }, [map]);

  const positions = useMemo(() => stations.map(stationToLatLng), [stations]);

  const hasSelection = Boolean(startId && endId);

  return (
    <>
      {stations.map((station, i) => {
        const isStart = station.id === startId;
        const isEnd = station.id === endId;
        const isInterchange = Boolean(station.interchange);

        /*
         * Before a route is selected:
         *   - Every station tooltip is always visible, on every screen size.
         *
         * After a route is selected (every screen size):
         *   - Start tooltip stays visible.
         *   - End tooltip stays visible.
         *   - Interchange tooltips stay visible.
         *   - Every other station's tooltip becomes hover-only (hidden on mobile).
         */
        const permanentTooltip = hasSelection
          ? isStart || isEnd || isInterchange
          : true;

        return (
          <StationMarker
            key={station.id}
            station={station}
            position={positions[i]}
            isStart={isStart}
            isEnd={isEnd}
            permanentTooltip={permanentTooltip}
            showLine={showLine}
            icon={
              isStart
                ? icons.start
                : isEnd
                  ? icons.end
                  : (defaultIcon ?? icons.default)
            }
            onSetStart={onSetStart}
            onSetEnd={onSetEnd}
            onAfterAction={closePopup}
          />
        );
      })}
    </>
  );
}

export default memo(StationMarkers);
