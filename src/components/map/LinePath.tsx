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

  const path = useMemo(
    () =>
      stations.length > 0
        ? smoothPath(
            [...stations]
              .sort((a, b) => a.order - b.order)
              .map(stationToLatLng),
          )
        : [],
    [stations],
  );

  if (path.length === 0) return null;

  const weight = contrast === "high" ? WEIGHTS.highContrast : WEIGHTS.normal;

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
