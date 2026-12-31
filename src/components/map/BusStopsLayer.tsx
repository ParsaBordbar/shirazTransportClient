import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useMap } from "react-leaflet";
import L from "leaflet";
import Chip from "@mui/material/Chip";

import useGetBusStops from "../../hooks/useGetBusStops";
import useGetBusRoute from "../../hooks/useGetBusRoute";
import useGetBusRouteGeoJson from "../../hooks/useGetBusRouteGeoJson";
import type { BusStop } from "../../types/bus";
import Tooltips from "../Tooltips";

const BUS_LINE_COLOR = "#ea580c";

const PANE = "bus-stops";

const radiusFor = (zoom: number) => (zoom >= 16 ? 6 : zoom >= 14 ? 4 : 3);

const hasCoords = <T extends { lat?: number; lon?: number }>(
  stop: T,
): stop is T & { lat: number; lon: number } =>
  Number.isFinite(stop.lat) && Number.isFinite(stop.lon);

interface SelectedStop {
  key: number;
  stop: BusStop & { lat: number; lon: number };
}

interface BusStopsLayerProps {
  routeId: string | null;
  onSelectRoute: (routeId: string) => void;
  stopColor: string;
}

function BusStopsLayer({
  routeId,
  onSelectRoute,
  stopColor,
}: BusStopsLayerProps) {
  const map = useMap();
  const [selected, setSelected] = useState<SelectedStop | null>(null);
  const { data: allStops, fetchBusStops } = useGetBusStops();
  const {
    data: routeData,
    error: routeError,
    fetchBusRoute,
  } = useGetBusRoute();
  const {
    data: geoData,
    error: geoError,
    fetchBusRouteGeoJson,
  } = useGetBusRouteGeoJson();

  // Ignore data left over from a previously selected route.
  const route = routeId && routeData?.id === routeId ? routeData : null;
  const geojson = routeId ? geoData : null;
  const fittedRef = useRef<string | null>(null);

  useEffect(() => {
    fetchBusStops();
  }, [fetchBusStops]);

  useEffect(() => {
    setSelected(null);
    if (!routeId) return;

    fetchBusRoute(routeId);
    fetchBusRouteGeoJson(routeId);
  }, [routeId, fetchBusRoute, fetchBusRouteGeoJson]);

  useEffect(() => {
    if (!routeId || !routeError) return;

    const content = document.createElement("div");
    content.dir = "rtl";
    content.textContent = routeError;

    L.popup().setLatLng(map.getCenter()).setContent(content).openOn(map);
  }, [map, routeId, routeError]);

  // The tooltip doesn't follow the map, so close it on any outside interaction.
  useEffect(() => {
    if (!selected) return;

    const close = () => setSelected(null);
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!target.closest(".MuiTooltip-popper")) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    map.on("movestart zoomstart", close);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
      map.off("movestart zoomstart", close);
    };
  }, [map, selected]);

  const stops = useMemo<BusStop[]>(() => {
    if (!routeId) return allStops;
    if (!route) return [];

    const byId = new Map(allStops.map((stop) => [stop.id, stop]));

    return route.stops.map((stop) => ({
      id: stop.stop_id,
      name: stop.name,
      lat: stop.lat,
      lon: stop.lon,
      routes: byId.get(stop.stop_id)?.routes ?? [routeId],
    }));
  }, [routeId, route, allStops]);

  useEffect(() => {
    const pane = map.getPane(PANE) ?? map.createPane(PANE);
    pane.style.zIndex = "390";

    // One canvas for lines and dots, so neither blocks taps on the other.
    const renderer = L.canvas({ pane: PANE, padding: 0.5, tolerance: 6 });
    const group = L.layerGroup();
    const bounds = L.latLngBounds([]);

    // Lines first, so the stops are drawn on top of them.
    geojson?.features.forEach(({ geometry, properties }) => {
      const parts =
        geometry.type === "LineString"
          ? [geometry.coordinates]
          : geometry.type === "MultiLineString"
            ? geometry.coordinates
            : [];

      parts.forEach((coords) => {
        const points = coords.map(
          ([lon, lat]) => [lat, lon] as [number, number],
        );
        points.forEach((point) => bounds.extend(point));

        L.polyline(points, {
          renderer,
          pane: PANE,
          interactive: false,
          color: BUS_LINE_COLOR,
          weight: 4,
          opacity: 0.8,
          dashArray: properties.direction === "backward" ? "6 8" : undefined,
        }).addTo(group);
      });
    });

    const markers = stops.filter(hasCoords).map((stop) => {
      bounds.extend([stop.lat, stop.lon]);

      return L.circleMarker([stop.lat, stop.lon], {
        renderer,
        pane: PANE,
        // tapping a stop opens its tooltip instead of picking a map point
        bubblingMouseEvents: false,
        radius: radiusFor(map.getZoom()),
        color: "#ffffff",
        weight: 1.5,
        fillColor: stopColor,
        fillOpacity: 1,
      })
        .on("click", () => setSelected({ key: performance.now(), stop }))
        .addTo(group);
    });

    const update = () => {
      const zoom = map.getZoom();

      markers.forEach((marker) => marker.setRadius(radiusFor(zoom)));
      group.addTo(map);
    };

    update();
    map.on("zoomend", update);

    // Fit the map once per selected route, after its data has arrived.
    if (!routeId) {
      fittedRef.current = null;
    } else if (
      route &&
      (geojson || geoError) &&
      fittedRef.current !== routeId &&
      bounds.isValid()
    ) {
      fittedRef.current = routeId;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      map.flyToBounds(bounds, {
        padding: [60, 60],
        maxZoom: 16,
        animate: !prefersReducedMotion,
        duration: 0.8,
      });
    }

    return () => {
      map.off("zoomend", update);
      group.remove();
      renderer.remove();
    };
  }, [map, stops, geojson, geoError, route, routeId, stopColor]);

  if (!selected) return null;

  const { stop, key } = selected;
  const point = map.latLngToContainerPoint([stop.lat, stop.lon]);

  return createPortal(
    <Tooltips.Glass
      key={key}
      open
      placement="top"
      disableFocusListener
      disableHoverListener
      disableTouchListener
      title={
        <div dir="rtl" style={{ textAlign: "center" }}>
          <strong>{stop.name}</strong>

          {!!stop.routes?.length && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 6,
                marginTop: 8,
              }}
            >
              {stop.routes.map((id) => (
                <Chip
                  key={id}
                  size="small"
                  variant="outlined"
                  label={`خط ${id}`}
                  onClick={() => {
                    setSelected(null);
                    onSelectRoute(id);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      }
    >
      <span
        style={{
          position: "absolute",
          left: point.x,
          top: point.y - radiusFor(map.getZoom()),
          pointerEvents: "none",
        }}
      />
    </Tooltips.Glass>,
    map.getContainer(),
  );
}

export default memo(BusStopsLayer);
