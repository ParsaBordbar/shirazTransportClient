import { Marker, Tooltip } from "react-leaflet";
import { Typography } from "@mui/material";
import { icons } from "../../constants/mapIcons";
import type { Station } from "../../types/type";

interface StationMarkersProps {
  stations: Station[];
  startIndex: number | null;
  endIndex: number | null;
  isOverMd: boolean;
  onStationClick: (index: number) => void;
}

export default function StationMarkers({
  stations,
  startIndex,
  endIndex,
  isOverMd,
  onStationClick,
}: StationMarkersProps) {
  return (
    <>
      {stations.map((station, i) => (
        <Marker
          key={i}
          position={[
            parseFloat(String(station.lat)),
            parseFloat(String(station.lon)),
          ]}
          icon={
            i === startIndex
              ? icons.start
              : i === endIndex
                ? icons.end
                : icons.default
          }
          eventHandlers={{ click: () => onStationClick(i) }}
        >
          <Tooltip
            className="flex items-center !rounded-xl !bg-white/20 dark:!text-white !backdrop-blur-xl gap-1"
            permanent={!isOverMd}
          >
            <Typography className="!text-sm !font-semibold">
              {station.name}
            </Typography>
            {i === startIndex && (
              <Typography className="!text-sm">مبدا</Typography>
            )}
            {i === endIndex && (
              <Typography className="!text-sm">مقصد</Typography>
            )}
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}
