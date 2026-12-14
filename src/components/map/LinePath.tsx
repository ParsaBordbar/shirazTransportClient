
import { memo, useMemo } from "react";
import PathLine from "./PathLine";
import { useAccessibility } from "../themes/accessibilityState";
import { smoothPath } from "../../utils/geometry";
import { stationToLatLng } from "../../utils/station";
import type { Station } from "../../types/type";

const WEIGHTS = {
  normal: 10,
  highContrast: 7,
} as const;

const LINE_DASH = "12 10";

interface LinePathProps {
  stations: Station[];
  color: string;
  halo?: boolean;
  patternWhenColorBlind?: boolean;
}

function LinePath({
  stations,
  color,
  halo = false,
  patternWhenColorBlind = false,
}: LinePathProps) {
  const { contrast, colorVision } = useAccessibility();

  // Include operational, under-construction, and planned stations.
  // Never filter stations based on their status.
  const path = useMemo(() => {
    const sortedStations = [...stations].sort(
      (a, b) => a.order - b.order,
    );

    if (sortedStations.length < 2) return [];

    return smoothPath(
      sortedStations.map(stationToLatLng),
    );
  }, [stations]);

  if (path.length < 2) return null;

  const weight =
    contrast === "high"
      ? WEIGHTS.highContrast
      : WEIGHTS.normal;

  return (
    <>
      {halo && (
        <PathLine
          coords={path}
          color={color}
          weight={weight + 8}
          opacity={0.28}
        />
      )}

      <PathLine
        coords={path}
        color={color}
        weight={halo ? weight + 1 : weight}
        dashArray={
          patternWhenColorBlind && colorVision !== "none"
            ? LINE_DASH
            : undefined
        }
      />
    </>
  );
}

export default memo(LinePath);
