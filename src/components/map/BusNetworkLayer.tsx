import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import type { GeoJSONFeatureCollection } from "../../types/type";

const BUS_COLOR = "#F97316";
const PANE = "busNetworkPane";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c,
  );

interface BusNetworkLayerProps {
  data: GeoJSONFeatureCollection;
}

const propStrings = (props: Record<string, unknown>, key: string): string[] =>
  Array.isArray(props[key]) ? (props[key] as string[]) : [];

/**
 * The whole bus network as ONE leaflet layer on a canvas renderer: ~100
 * route polylines + ~425 stop dots share a single <canvas>, so it stays
 * cheap next to the metro markers. Its pane sits under the trip overlays,
 * and stop tooltips carry the name plus the routes calling there.
 */
export default function BusNetworkLayer({ data }: BusNetworkLayerProps) {
  const map = useMap();

  useEffect(() => {
    if (!map.getPane(PANE)) {
      const pane = map.createPane(PANE);
      // Below the default overlay (400) and marker (600) panes, above tiles.
      pane.style.zIndex = "380";
    }

    const renderer = L.canvas({ padding: 0.5 });

    const layer = L.geoJSON(data as unknown as GeoJSON.FeatureCollection, {
      pane: PANE,
      style: (feature) => {
        const props = (feature?.properties ?? {}) as Record<string, unknown>;

        return {
          renderer,
          color: (props.stroke as string) ?? BUS_COLOR,
          weight: (props["stroke-width"] as number) ?? 3,
          opacity: 0.7,
          lineCap: "round",
          lineJoin: "round",
        };
      },
      pointToLayer: (feature, latlng) =>
        L.circleMarker(latlng, {
          renderer,
          pane: PANE,
          radius: 5,
          color: "rgba(255, 255, 255, 0.9)",
          weight: 1.5,
          fillColor:
            (feature.properties?.["marker-color"] as string) ?? BUS_COLOR,
          fillOpacity: 0.95,
        }),
      onEachFeature: (feature, el) => {
        const props = (feature.properties ?? {}) as Record<string, unknown>;

        if (props.kind !== "bus_stop") return;

        const routes = propStrings(props, "routes");
        const name = escapeHtml(String(props.name ?? ""));

        el.bindTooltip(
          `<div dir="rtl" style="font-weight:700">${name}</div>` +
            (routes.length
              ? `<div dir="rtl" style="opacity:.75;margin-top:2px">خطوط: ${routes.map(escapeHtml).join("، ")}</div>`
              : ""),
          { direction: "top", offset: L.point(0, -6), opacity: 1 },
        );
      },
    });

    layer.addTo(map);

    return () => {
      layer.remove();
    };
  }, [map, data]);

  return null;
}
