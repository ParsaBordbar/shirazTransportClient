import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import type { MapMode } from "./ModeSwitch";

// Covers the metro network and its surroundings.
const SHIRAZ_BOUNDS = L.latLngBounds([29.5, 52.28], [29.9, 52.74]);

// Bus stops span roughly 29.56–29.85 N and 52.32–52.67 E. Keep a generous
// margin around all of them so the whole bus network fits together with
// plenty of surrounding area to explore.
const BUS_BOUNDS = L.latLngBounds([29.38, 52.24], [29.85, 52.83]);

const PHONE_WIDTH = 768;
const MAX_ZOOM = 15;

// Bus covers a wider area, so it may zoom out further than metro to fit all
// of its stations on screen. Both modes share the same maximum zoom-in level.
const limitsFor = (width: number, mode: MapMode) => {
  const phone = width < PHONE_WIDTH;
  const padding: [number, number] = phone ? [16, 16] : [40, 40];
  const minZoom = mode === "bus" ? (phone ? 13 : 13) : phone ? 12 : 13;

  return { minZoom, maxZoom: MAX_ZOOM, padding };
};

export default function BoundaryRestrictor({ mode }: { mode: MapMode }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const bounds = mode === "bus" ? BUS_BOUNDS : SHIRAZ_BOUNDS;

    const apply = () => {
      const { minZoom, maxZoom, padding } = limitsFor(map.getSize().x, mode);

      map.setMinZoom(minZoom);
      map.setMaxZoom(maxZoom);
      map.setMaxBounds(bounds);
      map.fitBounds(bounds, { padding });
    };

    apply();

    const handleDrag = () => map.panInsideBounds(bounds, { animate: false });

    map.on("drag", handleDrag);
    map.on("resize", apply);

    return () => {
      map.off("drag", handleDrag);
      map.off("resize", apply);
    };
  }, [map, mode]);

  return null;
}
