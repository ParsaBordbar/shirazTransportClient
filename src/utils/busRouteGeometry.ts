import type {
  BusRouteDetail,
  BusRouteGeoJson,
  BusRouteStop,
  BusStop,
  BusTripLeg,
  BusTripPlan,
} from "../types/bus";

export type LatLon = [number, number];

interface PathInfo {
  path: LatLon[];
  cumulative: number[];
}

interface RouteStopPosition {
  stop: BusRouteStop;
  point: LatLon;
  s: number;
}

interface RouteContext {
  detail: BusRouteDetail;
  sortedStops: BusRouteStop[];
  info: PathInfo | null;
  positions: Map<number, RouteStopPosition>;
}

interface ResolvedEntry {
  routeStop: BusRouteStop;
  point: LatLon | null;
  s: number | null;
}

interface Alignment {
  direction: 1 | -1;
  indices: number[];
  skipped: number;
}

export interface ResolvedTripLeg {
  leg: BusTripLeg;
  stops: BusStop[];
  path: LatLon[] | null;
  needsRoadRoute: boolean;
  roadWaypoints: LatLon[];
  roadRouteKey: string | null;
}

export const roadRouteKey = (points: LatLon[]): string =>
  points.map(([lat, lon]) => `${lat.toFixed(5)},${lon.toFixed(5)}`).join(";");

const METERS_PER_LAT = 110540;
const METERS_PER_LON = 111320 * Math.cos((29.6 * Math.PI) / 180);
const MAX_GEOMETRY_SEGMENT_METERS = 1500;
const ANCHOR_CLUSTER_METERS = 150;
const MAX_ENDPOINT_OFFSET_METERS = 250;

const meters = (a: LatLon, b: LatLon) =>
  Math.hypot((b[1] - a[1]) * METERS_PER_LON, (b[0] - a[0]) * METERS_PER_LAT);

const toLatLon = ([lon, lat]: [number, number]): LatLon => [lat, lon];

const stopPoint = (stop: Pick<BusStop, "lat" | "lon">): LatLon | null =>
  stop.lat != null &&
  stop.lon != null &&
  Number.isFinite(stop.lat) &&
  Number.isFinite(stop.lon)
    ? [stop.lat, stop.lon]
    : null;

const toBusStop = (routeStop: BusRouteStop, point: LatLon): BusStop => ({
  id: routeStop.stop_id,
  name: routeStop.name,
  lat: point[0],
  lon: point[1],
  routes: [],
});

const dedupe = (path: LatLon[]): LatLon[] => {
  const result: LatLon[] = [];

  path.forEach((point) => {
    const last = result[result.length - 1];
    if (!last || meters(last, point) > 0.5) result.push(point);
  });

  return result;
};

// A direction can be split over several LineStrings / MultiLineString parts.
// Join the parts into one continuous road path, flipping parts when needed.
const assembleParts = (parts: LatLon[][]): LatLon[] => {
  const remaining = parts
    .filter((part) => part.length >= 2)
    .map((part) => [...part]);
  if (remaining.length === 0) return [];

  let result = remaining.shift() as LatLon[];

  while (remaining.length > 0) {
    const end = result[result.length - 1];
    let bestIndex = 0;
    let bestReversed = false;
    let bestDistance = Infinity;

    remaining.forEach((part, index) => {
      const startDistance = meters(end, part[0]);
      const endDistance = meters(end, part[part.length - 1]);

      if (startDistance < bestDistance) {
        bestDistance = startDistance;
        bestIndex = index;
        bestReversed = false;
      }

      if (endDistance < bestDistance) {
        bestDistance = endDistance;
        bestIndex = index;
        bestReversed = true;
      }
    });

    const [next] = remaining.splice(bestIndex, 1);
    const oriented = bestReversed ? [...next].reverse() : next;
    const tail =
      meters(result[result.length - 1], oriented[0]) < 0.5
        ? oriented.slice(1)
        : oriented;

    result = result.concat(tail);
  }

  return result;
};

const buildPath = (path: LatLon[]): PathInfo => {
  const cumulative = [0];

  for (let i = 1; i < path.length; i += 1) {
    cumulative.push(cumulative[i - 1] + meters(path[i - 1], path[i]));
  }

  return { path, cumulative };
};

const routePaths = (geojson: BusRouteGeoJson): PathInfo[] => {
  const groups = new Map<string, LatLon[][]>();

  geojson.features.forEach((feature) => {
    const { geometry, properties } = feature;
    const key = properties.direction ?? "route";

    if (geometry.type === "LineString") {
      const group = groups.get(key) ?? [];
      group.push(geometry.coordinates.map(toLatLon));
      groups.set(key, group);
    } else if (geometry.type === "MultiLineString") {
      const group = groups.get(key) ?? [];
      geometry.coordinates.forEach((part) => group.push(part.map(toLatLon)));
      groups.set(key, group);
    }
  });

  return [...groups.values()]
    .map((parts) => buildPath(assembleParts(parts)))
    .filter((info) => info.path.length >= 2);
};

// Project a point onto the closest point of the route polyline (not just its
// vertices: OSM lines often have long straight segments with sparse vertices).
const project = (
  { path, cumulative }: PathInfo,
  at: LatLon,
): { s: number; dist: number } => {
  let bestS = 0;
  let bestDist = Infinity;

  for (let i = 0; i < path.length - 1; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    const px = (at[1] - a[1]) * METERS_PER_LON;
    const py = (at[0] - a[0]) * METERS_PER_LAT;
    const bx = (b[1] - a[1]) * METERS_PER_LON;
    const by = (b[0] - a[0]) * METERS_PER_LAT;
    const lengthSq = bx * bx + by * by;
    const t =
      lengthSq === 0
        ? 0
        : Math.max(0, Math.min(1, (px * bx + py * by) / lengthSq));
    const dx = px - bx * t;
    const dy = py - by * t;
    const dist = Math.hypot(dx, dy);

    if (dist < bestDist) {
      bestDist = dist;
      bestS = cumulative[i] + (cumulative[i + 1] - cumulative[i]) * t;
    }
  }

  return { s: bestS, dist: bestDist };
};

const pointAt = ({ path, cumulative }: PathInfo, s: number): LatLon => {
  const total = cumulative[cumulative.length - 1];
  const target = Math.max(0, Math.min(total, s));

  let lo = 0;
  let hi = cumulative.length - 1;

  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] <= target) lo = mid;
    else hi = mid;
  }

  const span = cumulative[hi] - cumulative[lo];
  const t = span === 0 ? 0 : (target - cumulative[lo]) / span;

  return [
    path[lo][0] + (path[hi][0] - path[lo][0]) * t,
    path[lo][1] + (path[hi][1] - path[lo][1]) * t,
  ];
};

const clipPath = (info: PathInfo, fromS: number, toS: number): LatLon[] => {
  const start = Math.min(fromS, toS);
  const end = Math.max(fromS, toS);
  const result: LatLon[] = [pointAt(info, start)];

  info.path.forEach((point, index) => {
    const s = info.cumulative[index];
    if (s > start + 0.5 && s < end - 0.5) result.push(point);
  });

  result.push(pointAt(info, end));

  const deduped = dedupe(result);
  if (fromS > toS) deduped.reverse();

  return deduped;
};

// Pick the route direction whose road geometry best fits the stop locations.
const choosePath = (
  geojson: BusRouteGeoJson,
  stops: BusRouteStop[],
): PathInfo | null => {
  const paths = routePaths(geojson);
  if (paths.length === 0) return null;

  const located = stops
    .map(stopPoint)
    .filter((point): point is LatLon => point !== null);

  if (located.length === 0) return paths[0];

  let best = paths[0];
  let bestFit = Infinity;

  paths.forEach((info) => {
    const fit = located.reduce(
      (total, point) => total + project(info, point).dist,
      0,
    );

    if (fit < bestFit) {
      bestFit = fit;
      best = info;
    }
  });

  return best;
};

// Position every route stop along the geometry. Located stops keep their real
// coordinates as the projected arc position; unlocated stops are placed on
// the road between the closest located stops around them.
const resolveRouteStops = (
  info: PathInfo,
  stops: BusRouteStop[],
): Map<number, RouteStopPosition> => {
  const sorted = [...stops].sort((a, b) => a.order - b.order);
  const positions = new Map<number, RouteStopPosition>();
  const located: { index: number; point: LatLon; s: number }[] = [];

  sorted.forEach((stop, index) => {
    const point = stopPoint(stop);
    if (!point) return;

    const s = project(info, point).s;
    located.push({ index, point, s });
    positions.set(stop.order, { stop, point, s });
  });

  if (located.length === 0) {
    const total = info.cumulative[info.cumulative.length - 1];
    sorted.forEach((stop, index) => {
      const s = sorted.length > 1 ? (total * index) / (sorted.length - 1) : 0;
      positions.set(stop.order, { stop, point: pointAt(info, s), s });
    });
    return positions;
  }

  sorted.forEach((stop, index) => {
    if (positions.has(stop.order)) return;

    let previous: (typeof located)[number] | null = null;
    let next: (typeof located)[number] | null = null;

    for (const entry of located) {
      if (entry.index < index) previous = entry;
      if (entry.index > index && !next) next = entry;
    }

    let s: number;
    let point: LatLon;

    if (previous && next) {
      const fraction = (index - previous.index) / (next.index - previous.index);
      s = previous.s + (next.s - previous.s) * fraction;
      point = pointAt(info, s);
    } else if (previous) {
      s = previous.s;
      point = previous.point;
    } else if (next) {
      s = next.s;
      point = next.point;
    } else {
      s = 0;
      point = pointAt(info, 0);
    }

    positions.set(stop.order, { stop, point, s });
  });

  return positions;
};

// Match the leg's stops (in travel order) to their occurrences in the route's
// full stop list. Some stop IDs appear more than once on a route.
const alignLegStops = (
  legStops: BusStop[],
  sortedStops: BusRouteStop[],
): Alignment | null => {
  const match = (
    ordered: { stop: BusRouteStop; index: number }[],
    direction: 1 | -1,
  ): Alignment | null => {
    let cursor = -1;
    const indices: number[] = [];

    for (const legStop of legStops) {
      let found = -1;

      for (let i = cursor + 1; i < ordered.length; i += 1) {
        if (ordered[i].stop.stop_id === legStop.id) {
          found = i;
          break;
        }
      }

      if (found < 0) return null;

      cursor = found;
      indices.push(ordered[found].index);
    }

    const first = indices[0];
    const last = indices[indices.length - 1];
    const skipped = Math.abs(last - first) - (indices.length - 1);

    return { direction, indices, skipped };
  };

  const ascending = sortedStops.map((stop, index) => ({ stop, index }));
  const descending = ascending.slice().reverse();
  const forward = match(ascending, 1);
  const backward = match(descending, -1);

  if (!forward && !backward) return null;
  if (!forward) return backward;
  if (!backward) return forward;

  return backward.skipped < forward.skipped ? backward : forward;
};

const stopsPath = (stops: BusStop[]): LatLon[] =>
  stops.map(stopPoint).filter((point): point is LatLon => point !== null);

const buildContext = (
  detail: BusRouteDetail,
  geojson: BusRouteGeoJson | null | undefined,
): RouteContext => {
  const sortedStops = [...detail.stops].sort((a, b) => a.order - b.order);
  const info = geojson ? choosePath(geojson, detail.stops) : null;
  const positions = info
    ? resolveRouteStops(info, sortedStops)
    : new Map<number, RouteStopPosition>();

  return { detail, sortedStops, info, positions };
};

const contextStopPoint = (
  context: RouteContext,
  routeStop: BusRouteStop,
): LatLon | null =>
  stopPoint(routeStop) ?? context.positions.get(routeStop.order)?.point ?? null;

const findOccurrence = (
  context: RouteContext,
  stopId: string,
  target: LatLon,
  accept: (index: number) => boolean,
): number | null => {
  let bestIndex: number | null = null;
  let bestDistance = Infinity;

  context.sortedStops.forEach((stop, index) => {
    if (stop.stop_id !== stopId || !accept(index)) return;

    const point = contextStopPoint(context, stop);
    if (!point) return;

    const distance = meters(point, target);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });

  return bestIndex;
};

// Some stop IDs are reused for stops at conflicting locations on different
// routes. For consecutive legs sharing a stop ID, pick one shared transfer
// point using the route occurrences that agree with each other.
const buildTransferAnchors = (
  plan: BusTripPlan,
  contexts: Map<string, RouteContext>,
): Map<string, LatLon> => {
  const anchors = new Map<string, LatLon>();
  const sharedIds = new Set<string>();

  plan.legs.forEach((leg, index) => {
    if (index === 0) return;

    const previous = plan.legs[index - 1];
    const previousAlight = previous.stops[previous.stops.length - 1];
    const board = leg.stops[0];

    if (previousAlight && board && previousAlight.id === board.id) {
      sharedIds.add(board.id);
    }
  });

  if (sharedIds.size === 0) return anchors;

  const explicitPoints = new Map<string, LatLon>();
  const recordExplicit = (
    stop:
      | { id?: string; stop_id?: string; lat?: number; lon?: number }
      | undefined,
  ) => {
    if (!stop) return;

    const id = stop.id ?? stop.stop_id;
    const point = stopPoint(stop);
    if (id && point && !explicitPoints.has(id)) {
      explicitPoints.set(id, point);
    }
  };

  recordExplicit(plan.start);
  recordExplicit(plan.end);

  plan.legs.forEach((leg) => {
    leg.stops.forEach(recordExplicit);
    contexts
      .get(leg.route.id)
      ?.detail.stops.forEach((stop) => recordExplicit(stop));
  });

  sharedIds.forEach((id) => {
    const explicit = explicitPoints.get(id);
    if (explicit) {
      anchors.set(id, explicit);
      return;
    }

    const clusters: {
      point: LatLon;
      routes: Set<string>;
      totalLat: number;
      totalLon: number;
      count: number;
    }[] = [];

    plan.legs.forEach((leg) => {
      const context = contexts.get(leg.route.id);
      if (!context) return;

      context.sortedStops.forEach((stop) => {
        if (stop.stop_id !== id) return;

        const point = contextStopPoint(context, stop);
        if (!point) return;

        let cluster = clusters.find(
          (item) => meters(item.point, point) <= ANCHOR_CLUSTER_METERS,
        );

        if (!cluster) {
          cluster = {
            point,
            routes: new Set(),
            totalLat: point[0],
            totalLon: point[1],
            count: 1,
          };
          clusters.push(cluster);
        } else {
          cluster.totalLat += point[0];
          cluster.totalLon += point[1];
          cluster.count += 1;
        }

        cluster.routes.add(leg.route.id);
      });
    });

    if (clusters.length === 0) return;

    let best = clusters[0];
    let bestSupport = best.routes.size;

    clusters.slice(1).forEach((cluster) => {
      if (cluster.routes.size > bestSupport) {
        best = cluster;
        bestSupport = cluster.routes.size;
      }
    });

    anchors.set(id, [best.totalLat / best.count, best.totalLon / best.count]);
  });

  return anchors;
};

const fillEntryPoints = (entries: ResolvedEntry[]): ResolvedEntry[] => {
  const located = entries
    .map((entry, index) => ({ index, point: entry.point }))
    .filter(
      (entry): entry is { index: number; point: LatLon } =>
        entry.point !== null,
    );

  if (located.length === 0) return entries;

  return entries.map((entry, index) => {
    if (entry.point) return entry;

    const previous = [...located].reverse().find((item) => item.index < index);
    const next = located.find((item) => item.index > index);

    if (previous && next) {
      const fraction = (index - previous.index) / (next.index - previous.index);
      return {
        ...entry,
        point: [
          previous.point[0] + (next.point[0] - previous.point[0]) * fraction,
          previous.point[1] + (next.point[1] - previous.point[1]) * fraction,
        ],
      };
    }

    const nearest = previous ?? next;
    return nearest ? { ...entry, point: nearest.point } : entry;
  });
};

const isSaneSegment = (path: LatLon[], start: LatLon, end: LatLon): boolean => {
  if (path.length < 2) return false;

  const direct = meters(start, end);
  const dx = (end[1] - start[1]) * METERS_PER_LON;
  const dy = (end[0] - start[0]) * METERS_PER_LAT;
  const chord = Math.hypot(dx, dy);

  let length = 0;
  let maxSegment = 0;
  let maxProgress = 0;
  let backtrack = 0;

  for (let i = 1; i < path.length; i += 1) {
    const segment = meters(path[i - 1], path[i]);
    length += segment;
    if (segment > maxSegment) maxSegment = segment;

    const px = (path[i][1] - start[1]) * METERS_PER_LON;
    const py = (path[i][0] - start[0]) * METERS_PER_LAT;
    const progress = chord === 0 ? 0 : (px * dx + py * dy) / chord;

    if (progress > maxProgress) maxProgress = progress;
    if (maxProgress - progress > backtrack) {
      backtrack = maxProgress - progress;
    }
  }

  if (maxSegment > MAX_GEOMETRY_SEGMENT_METERS) return false;
  if (direct > 20 && length > direct * 2.5 + 150) return false;
  if (backtrack > 250) return false;

  return true;
};

const buildPathFromEntries = (
  context: RouteContext,
  entries: ResolvedEntry[],
): { path: LatLon[]; usedFallback: boolean } => {
  const result: LatLon[] = [];
  let usedFallback = !context.info;
  let fallbackSegments = false;

  for (let i = 1; i < entries.length; i += 1) {
    const from = entries[i - 1];
    const to = entries[i];
    if (!from.point || !to.point) continue;

    let segment: LatLon[];

    if (context.info && from.s != null && to.s != null) {
      const clipped = clipPath(context.info, from.s, to.s);
      const candidate = dedupe(clipped);

      if (
        candidate.length >= 2 &&
        isSaneSegment(candidate, from.point, to.point)
      ) {
        // Follow the road geometry as-is; individual stop coordinates can be
        // tens of metres off the road and would otherwise create spurs.
        segment = candidate;
      } else {
        usedFallback = true;
        fallbackSegments = true;
        segment = dedupe([from.point, to.point]);
      }
    } else {
      usedFallback = true;
      fallbackSegments = true;
      segment = dedupe([from.point, to.point]);
    }

    if (segment.length === 0) continue;

    if (result.length === 0) {
      result.push(...segment);
    } else {
      const last = result[result.length - 1];
      const startIndex = meters(last, segment[0]) <= 0.5 ? 1 : 0;
      result.push(...segment.slice(startIndex));
    }
  }

  // Keep the first/last stop marker attached to the route line even when it
  // sits slightly beside the mapped road. If it is far away, the stop data
  // conflicts with the route geometry and a road-routed fallback is needed.
  const firstStop = entries[0]?.point;
  const lastStop = entries[entries.length - 1]?.point;

  if (result.length >= 2) {
    if (firstStop) {
      const offset = meters(firstStop, result[0]);
      if (offset > MAX_ENDPOINT_OFFSET_METERS) {
        usedFallback = true;
      } else if (offset > 0.5 && !fallbackSegments) {
        result.unshift(firstStop);
      }
    }

    if (lastStop) {
      const offset = meters(lastStop, result[result.length - 1]);
      if (offset > MAX_ENDPOINT_OFFSET_METERS) {
        usedFallback = true;
      } else if (offset > 0.5 && !fallbackSegments) {
        result.push(lastStop);
      }
    }
  }

  return { path: result, usedFallback };
};

const appendWaypoint = (waypoints: LatLon[], at: LatLon | null) => {
  if (!at) return;

  const previous = waypoints[waypoints.length - 1];
  if (!previous || meters(previous, at) > 1) waypoints.push(at);
};

const buildLegRoadWaypoints = (
  leg: BusTripLeg,
  boardAnchor: LatLon | undefined,
  alightAnchor: LatLon | undefined,
): LatLon[] => {
  const lastIndex = leg.stops.length - 1;
  const waypoints: LatLon[] = [];

  leg.stops.forEach((stop, index) => {
    const at =
      index === 0 && boardAnchor
        ? boardAnchor
        : index === lastIndex && alightAnchor
          ? alightAnchor
          : stopPoint(stop);

    appendWaypoint(waypoints, at);
  });

  return waypoints;
};

const buildResolvedRoadWaypoints = (
  entries: ResolvedEntry[],
  boardAnchor: LatLon | undefined,
  alightAnchor: LatLon | undefined,
): LatLon[] => {
  const lastIndex = entries.length - 1;
  const waypoints: LatLon[] = [];

  entries.forEach((entry, index) => {
    let at: LatLon | null;

    if (index === 0 && boardAnchor) {
      at = boardAnchor;
    } else if (index === lastIndex && alightAnchor) {
      at = alightAnchor;
    } else {
      // Prefer real stop coordinates. Missing stops can only be used when
      // they were resolved onto actual route geometry (not linearly guessed).
      at = stopPoint(entry.routeStop) ?? (entry.s != null ? entry.point : null);
    }

    appendWaypoint(waypoints, at);
  });

  return waypoints;
};

const fallbackLeg = (
  leg: BusTripLeg,
  boardAnchor: LatLon | undefined,
  alightAnchor: LatLon | undefined,
): {
  stops: BusStop[];
  path: LatLon[];
  roadWaypoints: LatLon[];
  roadRouteKey: string | null;
} => {
  const lastIndex = leg.stops.length - 1;
  const stops = leg.stops
    .map((stop, index) => {
      if (index === 0 && boardAnchor) {
        return { ...stop, lat: boardAnchor[0], lon: boardAnchor[1] };
      }

      if (index === lastIndex && alightAnchor) {
        return { ...stop, lat: alightAnchor[0], lon: alightAnchor[1] };
      }

      return stop;
    })
    .filter((stop) => stopPoint(stop) !== null);

  const roadWaypoints = buildLegRoadWaypoints(leg, boardAnchor, alightAnchor);

  return {
    stops,
    path: stopsPath(stops),
    roadWaypoints,
    roadRouteKey:
      roadWaypoints.length >= 2 ? roadRouteKey(roadWaypoints) : null,
  };
};

const resolveLeg = (
  leg: BusTripLeg,
  anchors: Map<string, LatLon>,
  contexts: Map<string, RouteContext>,
): ResolvedTripLeg => {
  const boardStop = leg.stops[0];
  const alightStop = leg.stops[leg.stops.length - 1];
  const boardAnchor = boardStop ? anchors.get(boardStop.id) : undefined;
  const alightAnchor = alightStop ? anchors.get(alightStop.id) : undefined;
  const context = contexts.get(leg.route.id);
  const aligned = context
    ? alignLegStops(leg.stops, context.sortedStops)
    : null;

  if (!context || !aligned || !boardStop || !alightStop) {
    return {
      leg,
      ...fallbackLeg(leg, boardAnchor, alightAnchor),
      needsRoadRoute: true,
    };
  }

  const { direction } = aligned;
  let boardIndex = aligned.indices[0];
  let alightIndex = aligned.indices[aligned.indices.length - 1];

  if (boardAnchor) {
    const beforeAlight = findOccurrence(
      context,
      boardStop.id,
      boardAnchor,
      (index) => (direction === 1 ? index < alightIndex : index > alightIndex),
    );
    const chosen =
      beforeAlight ??
      findOccurrence(context, boardStop.id, boardAnchor, () => true);
    if (chosen != null) boardIndex = chosen;
  }

  if (alightAnchor) {
    const afterBoard = findOccurrence(
      context,
      alightStop.id,
      alightAnchor,
      (index) => (direction === 1 ? index > boardIndex : index < boardIndex),
    );
    if (afterBoard != null) alightIndex = afterBoard;
  }

  const invalidRange =
    (direction === 1 && alightIndex < boardIndex) ||
    (direction === -1 && alightIndex > boardIndex);

  if (invalidRange) {
    return {
      leg,
      ...fallbackLeg(leg, boardAnchor, alightAnchor),
      needsRoadRoute: true,
    };
  }

  const entries: ResolvedEntry[] = [];

  for (let index = boardIndex; ; index += direction) {
    const routeStop = context.sortedStops[index];
    if (!routeStop) break;

    const position = context.positions.get(routeStop.order);

    entries.push({
      routeStop,
      point: position?.point ?? stopPoint(routeStop),
      s: position?.s ?? null,
    });

    if (index === alightIndex) break;
  }

  if (entries.length === 0) {
    return {
      leg,
      ...fallbackLeg(leg, boardAnchor, alightAnchor),
      needsRoadRoute: true,
    };
  }

  if (boardAnchor) {
    entries[0] = { ...entries[0], point: boardAnchor };
  }

  if (alightAnchor) {
    entries[entries.length - 1] = {
      ...entries[entries.length - 1],
      point: alightAnchor,
    };
  }

  const resolvedEntries = fillEntryPoints(entries);
  const lastEntryIndex = resolvedEntries.length - 1;
  const displayEntries = resolvedEntries.filter((entry, index) => {
    if (index === 0 || index === lastEntryIndex) return true;

    const id = entry.routeStop.stop_id;
    if (id === boardStop.id || id === alightStop.id) return false;

    // Stops without real coordinates can only be drawn when they were placed
    // on the route's own geometry. A linearly guessed stop would float off the
    // road once the leg is rerouted over the road network.
    return stopPoint(entry.routeStop) !== null || entry.s !== null;
  });

  const stops = displayEntries
    .map((entry) =>
      entry.point ? toBusStop(entry.routeStop, entry.point) : null,
    )
    .filter((stop): stop is BusStop => stop !== null);

  const { path, usedFallback } = buildPathFromEntries(context, resolvedEntries);
  const roadWaypoints = buildResolvedRoadWaypoints(
    resolvedEntries,
    boardAnchor,
    alightAnchor,
  );
  const fallbackPath = stopsPath(stops);

  return {
    leg,
    stops,
    path: path.length >= 2 ? path : fallbackPath,
    needsRoadRoute: usedFallback || path.length < 2,
    roadWaypoints,
    roadRouteKey:
      roadWaypoints.length >= 2 ? roadRouteKey(roadWaypoints) : null,
  };
};

export const resolveTripGeometry = (
  plan: BusTripPlan,
  details: Record<string, BusRouteDetail | null | undefined>,
  geojsons: Record<string, BusRouteGeoJson | null | undefined>,
): ResolvedTripLeg[] => {
  const contexts = new Map<string, RouteContext>();

  plan.legs.forEach((leg) => {
    const routeId = leg.route.id;
    if (contexts.has(routeId)) return;

    const detail = details[routeId];
    if (!detail) return;

    contexts.set(routeId, buildContext(detail, geojsons[routeId]));
  });

  const anchors = buildTransferAnchors(plan, contexts);

  return plan.legs.map((leg) => resolveLeg(leg, anchors, contexts));
};
