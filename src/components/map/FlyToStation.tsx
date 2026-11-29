import { memo, useEffect } from "react";
import { useMap } from "react-leaflet";
import type { LatLngExpression } from "leaflet";

interface FlyToStationProps {
  position: LatLngExpression | null;
  zoom?: number;
  minZoom?: number;
  maxZoom?: number;
}

function FlyToStation({
  position,
  zoom,
  minZoom = 13,
  maxZoom = 15,
}: FlyToStationProps) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.setMinZoom(minZoom);
    map.setMaxZoom(maxZoom);
  }, [map, minZoom, maxZoom]);

  useEffect(() => {
    if (!map || !position) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const targetZoom =
      zoom === undefined
        ? undefined
        : Math.min(Math.max(zoom, minZoom), maxZoom);

    map.flyTo(position, targetZoom, {
      animate: !prefersReducedMotion,
      duration: 1.2,
    });
  }, [map, position, zoom, minZoom, maxZoom]);

  return null;
}

export default memo(FlyToStation);
