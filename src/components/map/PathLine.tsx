import { memo, useEffect, useMemo } from "react";
import { useMap } from "react-leaflet";
import L, { type LatLngExpression } from "leaflet";

interface PathLineProps {
  coords: LatLngExpression[];
  color?: string;
  weight?: number;
  opacity?: number;
  dashArray?: string;
}

function PathLine({
  coords,
  color = "red",
  weight = 8,
  opacity = 1,
  dashArray,
}: PathLineProps) {
  const map = useMap();
  const resolvedColor = useMemo(() => {
    const variable = color.match(/^var\((--[^,)]+)(?:,[^)]+)?\)$/)?.[1];

    if (!variable || typeof document === "undefined") {
      return color;
    }

    return getComputedStyle(document.documentElement)
      .getPropertyValue(variable)
      .trim();
  }, [color]);

  useEffect(() => {
    if (!map || coords.length === 0) return;

    const polyline = L.polyline(coords, {
      color: resolvedColor,
      weight,
      opacity,
      lineJoin: "round",
      lineCap: "round",
      dashArray,
    }).addTo(map);

    return () => {
      map.removeLayer(polyline);
    };
  }, [coords, map, resolvedColor, weight, opacity, dashArray]);

  return null;
}

export default memo(PathLine);
