import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

const SHIRAZ_BOUNDS = L.latLngBounds([29.5, 52.4], [29.75, 52.7]);

const PHONE_WIDTH = 768;

const limitsFor = (width: number) =>
  width < PHONE_WIDTH
    ? { minZoom: 11, padding: [16, 16] as [number, number] }
    : { minZoom: 12.42, padding: [50, 50] as [number, number] };

export default function BoundaryRestrictor() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const apply = () => {
      const { minZoom, padding } = limitsFor(map.getSize().x);

      map.setMinZoom(minZoom);
      map.setMaxZoom(18);
      map.setMaxBounds(SHIRAZ_BOUNDS);
      map.fitBounds(SHIRAZ_BOUNDS, { padding });
    };

    apply();

    const handleDrag = () =>
      map.panInsideBounds(SHIRAZ_BOUNDS, { animate: false });

    map.on("drag", handleDrag);
    map.on("resize", apply);

    return () => {
      map.off("drag", handleDrag);
      map.off("resize", apply);
    };
  }, [map]);

  return null;
}
