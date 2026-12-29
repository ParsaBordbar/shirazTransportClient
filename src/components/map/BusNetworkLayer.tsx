import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { busRouteColor } from "../../constants/busRouteColors";
import type { BusRoute, GeoJSONFeatureCollection } from "../../types/type";

const PANE = "busNetworkPane";
const DEFAULT_STOP_COLOR = "#F97316";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c,
  );

const propStrings = (props: Record<string, unknown>, key: string): string[] =>
  Array.isArray(props[key]) ? (props[key] as string[]) : [];

interface BusNetworkLayerProps {
  data: GeoJSONFeatureCollection;
  /** Isolated route: only its line + its ordered stops show. */
  selectedRouteId: string | null;
  /** The selected route's own stop list, from /bus/routes/:id. */
  selectedRoute: BusRoute | null;
  onRouteSelect: (routeId: string) => void;
}

/**
 * The bus network on one pane below the trip overlays. Every route keeps its
 * own stable color (hash of the id). Clicking a line isolates it: the other
 * routes hide and the route's own ordered stops replace the network dots,
 * with the view fitted to what is left. Clicking the same route again (or
 * the chip in the corner) restores the whole network.
 */
export default function BusNetworkLayer({
  data,
  selectedRouteId,
  selectedRoute,
  onRouteSelect,
}: BusNetworkLayerProps) {
  const map = useMap();

  // Lines (SVG renderer, so hover + pointer cursor work per route) plus the
  // plain network dots (canvas renderer, ~425 of them) when nothing is
  // selected; a selection keeps only the selected route's lines.
  useEffect(() => {
    if (!map.getPane(PANE)) {
      const pane = map.createPane(PANE);
      // Below the default overlay (400) and marker (600) panes, above tiles.
      pane.style.zIndex = "380";
    }

    const dotRenderer = L.canvas({ padding: 0.5 });

    const features = data.features.filter((feature) => {
      const props = (feature.properties ?? {}) as Record<string, unknown>;

      if (props.kind === "bus_route") {
        return !selectedRouteId || props.route_id === selectedRouteId;
      }

      // Network dots only in the full-network view; a selected route shows
      // its own ordered stops instead (effect below).
      return !selectedRouteId;
    });

    const layer = L.geoJSON(
      {
        type: "FeatureCollection",
        features,
      } as unknown as GeoJSON.FeatureCollection,
      {
        pane: PANE,
        style: (feature) => {
          const props = (feature?.properties ?? {}) as Record<string, unknown>;
          const routeId = String(props.route_id ?? "");

          return {
            color: busRouteColor(routeId),
            weight: selectedRouteId ? 5 : 3,
            opacity: selectedRouteId ? 1 : 0.7,
            lineCap: "round",
            lineJoin: "round",
          };
        },
        pointToLayer: (feature, latlng) =>
          L.circleMarker(latlng, {
            renderer: dotRenderer,
            pane: PANE,
            radius: 5,
            color: "rgba(255, 255, 255, 0.9)",
            weight: 1.5,
            fillColor:
              (feature.properties?.["marker-color"] as string) ??
              DEFAULT_STOP_COLOR,
            fillOpacity: 0.95,
          }),
        onEachFeature: (feature, el) => {
          const props = (feature.properties ?? {}) as Record<string, unknown>;

          if (props.kind === "bus_route") {
            const routeId = String(props.route_id ?? "");
            const from = escapeHtml(String(props.from ?? ""));
            const to = escapeHtml(String(props.to ?? ""));

            el.bindTooltip(
              `<div dir="rtl" style="font-weight:700">خط ${escapeHtml(routeId)}</div>` +
                (from || to
                  ? `<div dir="rtl" style="opacity:.75;margin-top:2px">${from} ↔ ${to}</div>`
                  : ""),
              { direction: "top", opacity: 1 },
            );

            el.on("click", () => onRouteSelect(routeId));
            el.on("mouseover", (ev) => {
              const target = ev.target as L.Path;
              target.getElement()?.setAttribute("cursor", "pointer");
            });
            return;
          }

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
      },
    );

    layer.addTo(map);

    // Isolating a route frames exactly what is left on the map.
    if (selectedRouteId) {
      const bounds = layer.getBounds();
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40] });
    }

    return () => {
      layer.remove();
    };
  }, [map, data, selectedRouteId, onRouteSelect]);

  // The isolated route's ordered stops, in the route's own color.
  useEffect(() => {
    if (!selectedRouteId || !selectedRoute) return;

    const color = busRouteColor(selectedRouteId);
    const renderer = L.canvas({ padding: 0.5 });
    const markers: L.CircleMarker[] = [];

    for (const stop of selectedRoute.stops) {
      if (typeof stop.lat !== "number" || typeof stop.lon !== "number") {
        continue;
      }

      const marker = L.circleMarker([stop.lat, stop.lon], {
        renderer,
        pane: PANE,
        radius: 5,
        color: "rgba(255, 255, 255, 0.9)",
        weight: 1.5,
        fillColor: color,
        fillOpacity: 0.95,
      }).bindTooltip(
        `<div dir="rtl" style="font-weight:700">${escapeHtml(stop.name)}</div>`,
        { direction: "top", offset: L.point(0, -6), opacity: 1 },
      );

      markers.push(marker);
    }

    const group = L.layerGroup(markers).addTo(map);

    return () => {
      group.remove();
    };
  }, [map, selectedRouteId, selectedRoute]);

  return null;
}
