import { memo, useEffect } from "react";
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

  useEffect(() => {
    if (!map || coords.length === 0) return;

    const polyline = L.polyline(coords, {
      color,
      weight,
      opacity,
      lineJoin: "round",
      lineCap: "round",
      dashArray,
    }).addTo(map);

    return () => {
      map.removeLayer(polyline);
    };
  }, [coords, map, color, weight, opacity, dashArray]);

  return null;
}

export default memo(PathLine);
