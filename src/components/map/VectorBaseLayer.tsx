import { useEffect } from "react";
import { useMap } from "react-leaflet";
import type { Layer } from "leaflet";
import type { VectorStyleId } from "../themes/theme.types";

const rtlTextPluginUrl = () =>
  new URL(
    import.meta.env.BASE_URL.replace(/\/?$/, "/") + "map/mapbox-gl-rtl-text.js",
    window.location.origin,
  ).toString();

/* ---------- road tuning ---------- */
/* ---------- road tuning ---------- */
const ROAD_COLOR = "#6b6b6b"; // goes through your duotone filter, tune by eye
const CASING_COLOR = "#2a2a2a"; // outline, only used when HIDE_ROAD_OUTLINES = false
const HIDE_ROAD_OUTLINES = true;

// width multiplier per road class
const FACTORS: Record<string, number> = {
  road_minor: 0.1,
  road_service: 0.1,
  road_secondary: 0.8,
  road_primary: 0.8,
  road_trunk: 0.1,
  road_primary_trunk: 0.8,
  road_motorway: 0.8,
  road_ramp: 0.1,
  road_path: 0.1,
};

const factorFor = (id: string) => {
  const key = id.replace(/_(case|fill)$/, "");
  return FACTORS[key] ?? 1;
};

const widthExpr = (k: number) => [
  "interpolate",
  ["exponential", 1.5],
  ["zoom"],
  11,
  0.8 * k,
  14,
  4 * k,
  16,
  9 * k,
  18,
  26 * k,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function styleRoads(mgl: any) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mgl.getStyle().layers.forEach((layer: any) => {
    const { id, type } = layer;
    if (type !== "line" || !id.startsWith("road_")) return;

    const k = factorFor(id);

    if (id.endsWith("_case")) {
      if (HIDE_ROAD_OUTLINES) {
        mgl.setPaintProperty(id, "line-opacity", 0);
      } else {
        mgl.setPaintProperty(id, "line-color", CASING_COLOR);
        mgl.setPaintProperty(id, "line-opacity", 1);
        mgl.setPaintProperty(id, "line-width", widthExpr(k * 1.35));
        mgl.setLayoutProperty(id, "line-cap", "round");
        mgl.setLayoutProperty(id, "line-join", "round");
      }
      return;
    }

    mgl.setPaintProperty(id, "line-color", ROAD_COLOR);
    mgl.setPaintProperty(id, "line-opacity", 1);
    mgl.setPaintProperty(id, "line-width", widthExpr(k));
    mgl.setLayoutProperty(id, "line-cap", "round");
    mgl.setLayoutProperty(id, "line-join", "round");
  });

  // Optional extras, uncomment as needed:
  // mgl.setPaintProperty("background", "background-color", "#0b0b0b");
  // mgl.setPaintProperty("building", "fill-color", "#1a1a1a");
  // mgl.setPaintProperty("building_outline", "line-opacity", 0);
  // mgl.setPaintProperty("water", "fill-color", "#101820");
  // mgl.setPaintProperty("roadname_minor", "text-color", "#bbbbbb");
  // mgl.setPaintProperty("roadname_minor", "text-halo-width", 1.5);
  // mgl.setLayoutProperty("rail_dash", "visibility", "none");
}

interface VectorBaseLayerProps {
  styleId: VectorStyleId;
}

export default function VectorBaseLayer({ styleId }: VectorBaseLayerProps) {
  const map = useMap();

  useEffect(() => {
    let layer: Layer | null = null;
    let cancelled = false;

    (async () => {
      const [maplibregl, { maplibreGL }, { getVectorStyle }, workerUrl] =
        await Promise.all([
          import("maplibre-gl"),
          import("@maplibre/maplibre-gl-leaflet"),
          import("../../map/vectorStyles"),
          import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url").then(
            (m) => m.default,
          ),
          import("maplibre-gl/dist/maplibre-gl.css"),
        ]);

      if (cancelled) return;

      if (maplibregl.getWorkerUrl() !== workerUrl) {
        maplibregl.setWorkerUrl(workerUrl);
      }

      if (maplibregl.getRTLTextPluginStatus() === "unavailable") {
        maplibregl.setRTLTextPlugin(rtlTextPluginUrl(), true).catch(() => {});
      }

      const glLayer = maplibreGL({
        style: getVectorStyle(styleId),
        interactive: false,
      });
      layer = glLayer;
      glLayer.addTo(map);

      const mgl = glLayer.getMaplibreMap();
      if (mgl.isStyleLoaded()) styleRoads(mgl);
      else mgl.once("load", () => styleRoads(mgl));
    })();

    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [map, styleId]);

  return null;
}
