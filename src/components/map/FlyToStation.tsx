import { memo, useEffect } from "react";
import { useMap } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

interface FlyToStationProps {
  position: LatLngExpression | null;
  zoom?: number;
}

function FlyToStation({ position, zoom = 16 }: FlyToStationProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || !position) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    map.flyTo(position, zoom, {
      animate: !prefersReducedMotion,
      duration: 1.2,
    });
  }, [map, position, zoom]);

  return null;
}

export default memo(FlyToStation);
