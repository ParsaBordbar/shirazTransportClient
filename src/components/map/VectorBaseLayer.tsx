import { useEffect } from "react";
import { useMap } from "react-leaflet";
import type { Layer } from "leaflet";
import type { VectorStyleId } from "../themes/theme.types";

const rtlTextPluginUrl = () =>
  new URL(
    import.meta.env.BASE_URL.replace(/\/?$/, "/") + "map/mapbox-gl-rtl-text.js",
    window.location.origin,
  ).toString();

interface VectorBaseLayerProps {
  styleId: VectorStyleId;
}

/**
 * Renders a bundled MapLibre style as the Leaflet basemap. Everything the map
 * needs to look the way it does — the style, the sprite, the label shaping —
 * ships with the app; only raw OpenStreetMap vector data is fetched.
 *
 * MapLibre (~250 kB gzipped) is loaded on demand so the raster themes never
 * pay for it.
 */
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
          // MapLibre resolves its worker relative to its own module URL, which
          // does not survive bundling; Vite builds the worker as its own asset
          // and hands back the URL.
          import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url").then(
            (m) => m.default,
          ),
          import("maplibre-gl/dist/maplibre-gl.css"),
        ]);

      if (cancelled) return;

      if (maplibregl.getWorkerUrl() !== workerUrl) {
        maplibregl.setWorkerUrl(workerUrl);
      }

      // Persian labels need bidi shaping. The plugin (mapbox-gl-rtl-text,
      // BSD) is served from /public rather than a CDN. `lazy` defers loading
      // it until the first RTL label.
      if (maplibregl.getRTLTextPluginStatus() === "unavailable") {
        maplibregl.setRTLTextPlugin(rtlTextPluginUrl(), true).catch(() => {});
      }

      // The plugin mounts its canvas in Leaflet's tile pane, so the theme's
      // CSS filter applies to it exactly as it did to raster tiles.
      layer = maplibreGL({
        style: getVectorStyle(styleId),
        interactive: false,
      });

      layer.addTo(map);
    })();

    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [map, styleId]);

  return null;
}
