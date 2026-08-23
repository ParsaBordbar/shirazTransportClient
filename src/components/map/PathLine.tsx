import { memo, useEffect } from "react";
import { useMap } from "react-leaflet";
import L, { type LatLngExpression } from "leaflet";

interface PathLineProps {
  coords: LatLngExpression[];
  color?: string;
  weight?: number;
}

function PathLine({ coords, color = "red", weight = 8 }: PathLineProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || coords.length === 0) return;

    const polyline = L.polyline(coords, {
      color,
      weight,
      opacity: 1,
      lineJoin: "round",
      lineCap: "round",
    }).addTo(map);

    return () => {
      map.removeLayer(polyline);
    };
  }, [coords, map, color, weight]);

  return null;
}

export default memo(PathLine);
