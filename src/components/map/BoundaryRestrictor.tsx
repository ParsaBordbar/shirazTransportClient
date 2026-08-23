import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

const SHIRAZ_BOUNDS = L.latLngBounds([29.5, 52.4], [29.75, 52.7]);

export default function BoundaryRestrictor() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    map.setMinZoom(12.42);
    map.setMaxZoom(18);
    map.setMaxBounds(SHIRAZ_BOUNDS);
    map.fitBounds(SHIRAZ_BOUNDS, { padding: [50, 50] });

    const handleDrag = () =>
      map.panInsideBounds(SHIRAZ_BOUNDS, { animate: false });
    map.on("drag", handleDrag);

    return () => {
      map.off("drag", handleDrag);
    };
  }, [map]);

  return null;
}
