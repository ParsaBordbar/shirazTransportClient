import { useEffect } from "react";
import { useMap } from "react-leaflet";

const FULL_SIZE_ZOOM = 14;
const MIN_SCALE = 0.55;
const STEP = 0.15;
const COMPACT_BELOW = 12.5;

const scaleFor = (zoom: number) =>
  Math.min(1, Math.max(MIN_SCALE, 1 - (FULL_SIZE_ZOOM - zoom) * STEP));

export default function MarkerScale() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const apply = () => {
      const zoom = map.getZoom();

      container.style.setProperty("--marker-scale", String(scaleFor(zoom)));
      container.classList.toggle("markers-compact", zoom < COMPACT_BELOW);
    };

    apply();
    map.on("zoomend", apply);

    return () => {
      map.off("zoomend", apply);
      container.style.removeProperty("--marker-scale");
      container.classList.remove("markers-compact");
    };
  }, [map]);

  return null;
}
