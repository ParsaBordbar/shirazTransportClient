import { memo, useCallback, useMemo, useState } from "react";
import { Marker, Tooltip, useMap } from "react-leaflet";
import { Typography } from "@mui/material";
import { getIcons } from "../../constants/mapIcons";
import { useAccessibility } from "../themes/accessibilityState";
import { stationToLatLng } from "../../utils/station";
import StationActions from "./StationActions";
import type { Station } from "../../types/type";
import type { LatLngExpression } from "leaflet";
import ModalTheme from "../Modal";

interface StationMarkersProps {
  stations: Station[];
  startIndex: number | null;
  endIndex: number | null;
  isOverMd: boolean;
  onSetStart: (index: number) => void;
  onSetEnd: (index: number) => void;
}

interface StationMarkerProps {
  station: Station;
  position: LatLngExpression;
  index: number;
  isStart: boolean;
  isEnd: boolean;
  permanentTooltip: boolean;
  icon: ReturnType<typeof getIcons>[keyof ReturnType<typeof getIcons>];
  onSetStart: (index: number) => void;
  onSetEnd: (index: number) => void;
  onAfterAction: () => void;
}

/**
 * Split out per-station and memoised: selecting a station used to re-render
 * every marker on the line, which meant Leaflet reconciling the whole layer.
 */
const StationMarker = memo(function StationMarker({
  station,
  position,
  index,
  isStart,
  isEnd,
  permanentTooltip,
  icon,
  onSetStart,
  onSetEnd,
  onAfterAction,
}: StationMarkerProps) {
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);

  const handleStationClick = (station: Station) => {
    setSelectedStation(station);
  };

  const handleCloseStation = () => {
    setSelectedStation(null);
  };

  const handleSetStart = useCallback(() => {
    onSetStart(index);
    setSelectedStation(null);
    onAfterAction();
  }, [onSetStart, index, onAfterAction]);

  const handleSetEnd = useCallback(() => {
    onSetEnd(index);
    setSelectedStation(null);
    onAfterAction();
  }, [onSetEnd, index, onAfterAction]);

  return (
    <Marker
      position={position}
      icon={icon}
      eventHandlers={{
        click: () => handleStationClick(station),
      }}
    >
      <Tooltip
        className="station-tooltip border-none! flex items-center !rounded-xl gap-1"
        permanent={permanentTooltip}
      >
        <Typography className="sm:text-sm! dark:text-white text-xs! !font-semibold">
          {station.name}
        </Typography>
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
        open={selectedStation !== null}
        onClose={handleCloseStation}
        hideScroll
      >
        {selectedStation && (
          <StationActions
            station={selectedStation}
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
  startIndex,
  endIndex,
  isOverMd,
  onSetStart,
  onSetEnd,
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
          index={i}
          isStart={i === startIndex}
          isEnd={i === endIndex}
          permanentTooltip={!isOverMd}
          icon={
            i === startIndex
              ? icons.start
              : i === endIndex
                ? icons.end
                : icons.default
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
