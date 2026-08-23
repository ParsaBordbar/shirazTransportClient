import { memo, useCallback, useMemo } from "react";
import { Marker, Popup, Tooltip, useMap } from "react-leaflet";
import { Typography } from "@mui/material";
import { getIcons } from "../../constants/mapIcons";
import { useThemeApp } from "../themes/themeState";
import { useAccessibility } from "../themes/accessibilityState";
import { stationToLatLng } from "../../utils/station";
import StationActions from "./StationActions";
import type { Station } from "../../types/type";
import type { LatLngExpression } from "leaflet";

interface StationMarkersProps {
  stations: Station[];
  startIndex: number | null;
  endIndex: number | null;
  isOverMd: boolean;
  onSetStart: (index: number) => void;
  onSetEnd: (index: number) => void;
  onShowDetails: (station: Station) => void;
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
  onShowDetails: (station: Station) => void;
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
  onShowDetails,
  onAfterAction,
}: StationMarkerProps) {
  const handleSetStart = useCallback(() => {
    onSetStart(index);
    onAfterAction();
  }, [onSetStart, index, onAfterAction]);

  const handleSetEnd = useCallback(() => {
    onSetEnd(index);
    onAfterAction();
  }, [onSetEnd, index, onAfterAction]);

  const handleShowDetails = useCallback(() => {
    onShowDetails(station);
    onAfterAction();
  }, [onShowDetails, station, onAfterAction]);

  return (
    <Marker position={position} icon={icon}>
      <Tooltip
        className="station-tooltip flex items-center !rounded-xl gap-1"
        permanent={permanentTooltip}
      >
        <Typography className="!text-sm !font-semibold">
          {station.name}
        </Typography>
        {isStart && <Typography className="!text-sm">مبدا</Typography>}
        {isEnd && <Typography className="!text-sm">مقصد</Typography>}
      </Tooltip>

      <Popup closeButton={false} autoPan className="station-popup">
        <StationActions
          station={station}
          isStart={isStart}
          isEnd={isEnd}
          onSetStart={handleSetStart}
          onSetEnd={handleSetEnd}
          onShowDetails={handleShowDetails}
        />
      </Popup>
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
  onShowDetails,
}: StationMarkersProps) {
  const { theme } = useThemeApp();
  const { colorVision } = useAccessibility();

  const icons = getIcons(theme, colorVision !== "none");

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
          onShowDetails={onShowDetails}
          onAfterAction={closePopup}
        />
      ))}
    </>
  );
}

export default memo(StationMarkers);
