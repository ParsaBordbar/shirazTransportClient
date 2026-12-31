import { memo, useEffect, useMemo, useRef } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

import type { BusStop, BusTripLeg, BusTripPlan } from "../../types/bus";
import { BUS_LEG_COLORS } from "../../constants/busLegColors";
import { createTransferIcon } from "../../constants/mapIcons";
import useGetBusRouteDetails from "../../hooks/useGetBusRouteDetails";
import useGetBusRouteGeojsons from "../../hooks/useGetBusRouteGeojsons";
import useGetRoadRoutePaths from "../../hooks/useGetRoadRoutePaths";
import { resolveTripGeometry, type LatLon } from "../../utils/busRouteGeometry";

const PANE = "bus-stops";

const point = (stop: BusStop): LatLon | null =>
  stop.lat != null && stop.lon != null ? [stop.lat, stop.lon] : null;

const points = (stops: BusStop[]) =>
  stops.map(point).filter((p): p is LatLon => p !== null);

const sameSpot = (a: BusStop, b: BusStop) => {
  if (a.lat != null && a.lon != null && b.lat != null && b.lon != null) {
    return Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lon - b.lon) < 1e-5;
  }

  return a.id === b.id;
};

const transferTooltip = (
  fromLeg: BusTripLeg,
  toLeg: BusTripLeg,
  fromColor: string,
  toColor: string,
) => {
  const root = document.createElement("div");
  root.className = "transfer-tooltip__content";

  const title = document.createElement("span");
  title.className = "transfer-tooltip__title";

  const fromDot = document.createElement("span");
  fromDot.className = "transfer-tooltip__dot";
  fromDot.style.backgroundColor = fromColor;

  const toDot = document.createElement("span");
  toDot.className = "transfer-tooltip__dot";
  toDot.style.backgroundColor = toColor;

  title.append(fromDot, "تعویض خط", toDot);

  const detail = document.createElement("span");
  detail.className = "transfer-tooltip__detail";
  detail.textContent = `${fromLeg.route.name} ← ${toLeg.route.name}`;

  root.append(title, detail);
  return root;
};

function BusTripLayer({ plan }: { plan: BusTripPlan }) {
  const map = useMap();
  const fittedPlanRef = useRef<BusTripPlan | null>(null);
  const fittedReadyRef = useRef(false);
  const routeIds = useMemo(
    () => [...new Set(plan.legs.map((leg) => leg.route.id))],
    [plan],
  );
  const { data: routeGeojsons, fetchBusRouteGeojsons } =
    useGetBusRouteGeojsons();
  const { data: routeDetails, fetchBusRouteDetails } = useGetBusRouteDetails();
  const { data: roadPaths, fetchRoadRoutePaths } = useGetRoadRoutePaths();

  useEffect(() => {
    fetchBusRouteGeojsons(routeIds);
    fetchBusRouteDetails(routeIds);
  }, [routeIds, fetchBusRouteGeojsons, fetchBusRouteDetails]);

  const routeDataReady = routeIds.every(
    (id) =>
      Object.prototype.hasOwnProperty.call(routeGeojsons, id) &&
      Object.prototype.hasOwnProperty.call(routeDetails, id),
  );

  const baseResolvedLegs = useMemo(
    () => resolveTripGeometry(plan, routeDetails, routeGeojsons),
    [plan, routeDetails, routeGeojsons],
  );

  const resolvedLegs = useMemo(
    () =>
      baseResolvedLegs.map((resolved) => {
        if (!resolved.needsRoadRoute || !resolved.roadRouteKey) return resolved;

        const roadPath = roadPaths[resolved.roadRouteKey];
        return roadPath ? { ...resolved, path: roadPath } : resolved;
      }),
    [baseResolvedLegs, roadPaths],
  );

  useEffect(() => {
    if (!routeDataReady) return;

    const requests = baseResolvedLegs
      .filter((resolved) => resolved.needsRoadRoute && resolved.roadRouteKey)
      .map((resolved) => ({
        key: resolved.roadRouteKey as string,
        points: resolved.roadWaypoints,
      }));

    if (requests.length === 0) return;

    fetchRoadRoutePaths(requests);
  }, [routeDataReady, baseResolvedLegs, fetchRoadRoutePaths]);

  useEffect(() => {
    const pane = map.getPane(PANE) ?? map.createPane(PANE);
    pane.style.zIndex = "390";

    const renderer = L.canvas({ pane: PANE, padding: 0.5, tolerance: 6 });
    const walkRenderer = L.svg({ pane: PANE });
    const group = L.layerGroup().addTo(map);
    const all: LatLon[] = [];

    const drawLine = (path: LatLon[], options: L.PolylineOptions) => {
      all.push(...path);
      if (path.length < 2) return;

      L.polyline(path, {
        renderer,
        pane: PANE,
        lineCap: "round",
        lineJoin: "round",
        ...options,
      }).addTo(group);
    };

    const line = (stops: BusStop[], options: L.PolylineOptions) =>
      drawLine(points(stops), options);

    const dot = (
      stop: BusStop,
      color: string,
      radius: number,
      labelText = stop.name,
      tooltipClassName?: string,
    ) => {
      const at = point(stop);
      if (!at) return;

      all.push(at);

      const label = document.createElement("span");
      label.textContent = labelText;

      let marker = L.circleMarker(at, {
        renderer,
        pane: PANE,
        radius,
        color: "#ffffff",
        weight: 2.5,
        fillColor: color,
        fillOpacity: 1,
      });

      marker = tooltipClassName
        ? marker.bindTooltip(label, {
            className: tooltipClassName,
            direction: "top",
            offset: [0, -8],
          })
        : marker.bindTooltip(label);

      marker.addTo(group);
    };

    const transferMarker = (
      at: [number, number],
      fromColor: string,
      toColor: string,
      fromLeg: BusTripLeg,
      toLeg: BusTripLeg,
    ) => {
      all.push(at);

      L.marker(at, {
        icon: createTransferIcon(fromColor, toColor),
        zIndexOffset: 1000,
      })
        .bindTooltip(transferTooltip(fromLeg, toLeg, fromColor, toColor), {
          className: "station-tooltip transfer-tooltip",
          direction: "top",
          offset: [0, -16],
        })
        .addTo(group);
    };

    const walk: L.PolylineOptions = {
      renderer: walkRenderer,
      color: "#64748b",
      weight: 3,
      opacity: 0.9,
      dashArray: "2 10",
      lineCap: "round",
      className: "bus-walk-line",
    };

    let previous = plan.start;

    resolvedLegs.forEach(({ leg, stops, path }, i) => {
      const color = BUS_LEG_COLORS[i % BUS_LEG_COLORS.length];
      const previousEntry = i > 0 ? resolvedLegs[i - 1] : null;
      const previousLeg = previousEntry?.leg ?? null;
      const previousColor = previousEntry
        ? BUS_LEG_COLORS[(i - 1) % BUS_LEG_COLORS.length]
        : null;
      const board = stops[0];
      const alight = stops[stops.length - 1];

      if (!board || !alight) return;

      const legPath = path ?? points(stops);

      if (!sameSpot(previous, board)) line([previous, board], walk);
      drawLine(legPath, { color: "#ffffff", weight: 9, opacity: 0.82 });
      drawLine(legPath, { color, weight: 5, opacity: 1 });
      stops.forEach((stop) => dot(stop, color, 4));

      if (previousEntry && previousLeg && previousColor) {
        const previousStops = previousEntry.stops;
        const previousAlight = previousStops[previousStops.length - 1];

        if (previousAlight && sameSpot(previousAlight, board)) {
          const at = point(board) ?? point(previousAlight);
          if (at) {
            transferMarker(at, previousColor, color, previousLeg, leg);
          }
        } else if (previousAlight) {
          const from = point(previousAlight);
          const to = point(board);

          dot(
            previousAlight,
            previousColor,
            6,
            `پیاده شدن از ${previousLeg.route.name}`,
          );
          dot(board, color, 6, `سوار شدن به ${leg.route.name}`);

          if (from && to) {
            transferMarker(
              [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2],
              previousColor,
              color,
              previousLeg,
              leg,
            );
          }
        }
      }

      previous = alight;
    });

    if (!sameSpot(previous, plan.end)) line([previous, plan.end], walk);
    dot(
      plan.start,
      "#16a34a",
      8,
      plan.start.name,
      "glass station-tooltip station-tooltip--start",
    );
    dot(
      plan.end,
      "#dc2626",
      8,
      plan.end.name,
      "glass station-tooltip station-tooltip--end",
    );

    const needsFit =
      all.length > 0 &&
      (fittedPlanRef.current !== plan ||
        (routeDataReady && !fittedReadyRef.current));

    if (needsFit) {
      fittedPlanRef.current = plan;
      fittedReadyRef.current = routeDataReady;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      map.flyToBounds(L.latLngBounds(all), {
        padding: [60, 60],
        maxZoom: 16,
        animate: !prefersReducedMotion,
        duration: 0.8,
      });
    }

    return () => {
      group.remove();
      renderer.remove();
      walkRenderer.remove();
    };
  }, [map, plan, routeGeojsons, routeDetails, routeDataReady, resolvedLegs]);

  return null;
}

export default memo(BusTripLayer);
