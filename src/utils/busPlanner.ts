import type {
  BusConnection,
  BusRouteDetail,
  BusStop,
  BusTripLeg,
  BusTripPlan,
} from "../types/bus";

const WALK_LIMIT = 250; // metres between any two stops
const STATION_WALK_LIMIT = 400; // metres between stops of one metro station
const MAX_LEGS = 3;
const MAX_CHAINS = 12;
const POINT_WALK_LIMIT = 600; // metres from a tapped point to a stop
const TRANSFER_PENALTY = 3; // counted as this many extra stops

/** stopId -> (neighbour stopId -> metres, or null when unknown) */
export type WalkLinks = Map<string, Map<string, number | null>>;

const samePlace = (a: BusStop, b: BusStop) =>
  a.id === b.id ||
  (a.lat != null &&
    a.lon != null &&
    b.lat != null &&
    b.lon != null &&
    Math.abs(a.lat - b.lat) < 1e-5 &&
    Math.abs(a.lon - b.lon) < 1e-5);

export const distanceMeters = (a: BusStop, b: BusStop): number | null => {
  if (a.lat == null || a.lon == null || b.lat == null || b.lon == null)
    return null;

  const rad = Math.PI / 180;
  const x = (b.lon - a.lon) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;

  return Math.round(Math.hypot(x, y) * 6371000);
};

export const buildWalkLinks = (
  stops: BusStop[],
  connections: BusConnection[],
): WalkLinks => {
  const links: WalkLinks = new Map(stops.map((s) => [s.id, new Map()]));

  const add = (a: string, b: string, meters: number | null) => {
    links.get(a)?.set(b, meters);
    links.get(b)?.set(a, meters);
  };

  stops.forEach((a, i) => {
    for (let j = i + 1; j < stops.length; j++) {
      const meters = distanceMeters(a, stops[j]);
      if (meters !== null && meters <= WALK_LIMIT)
        add(a.id, stops[j].id, meters);
    }
  });

  connections.forEach(({ stops: near }) => {
    near.forEach((a) =>
      near.forEach((b) => {
        if (a.id >= b.id) return;

        const meters = distanceMeters(a, b);

        if (meters !== null) {
          if (meters <= STATION_WALK_LIMIT) add(a.id, b.id, meters);
          return;
        }

        // No coordinates: only trust two stops that are both tied to the station.
        const close = [a, b].every(
          (s) => s.link === "verified" && (s.distance_meters ?? 0) <= 200,
        );
        if (close) add(a.id, b.id, null);
      }),
    );
  });

  return links;
};

/** Connects tapped points to the stops around them, without changing `base`. */
export const linkPoints = (
  base: WalkLinks,
  stops: BusStop[],
  points: BusStop[],
): WalkLinks => {
  const links: WalkLinks = new Map(base);

  points.forEach((point) => {
    const sorted = stops
      .map((stop) => ({ id: stop.id, meters: distanceMeters(point, stop) }))
      .filter((s): s is { id: string; meters: number } => s.meters !== null)
      .sort((a, b) => a.meters - b.meters);

    const close = sorted.filter((s) => s.meters <= POINT_WALK_LIMIT);
    // Nothing within reach: fall back to the closest few stops.
    const chosen = close.length ? close.slice(0, 12) : sorted.slice(0, 3);

    links.set(point.id, new Map(chosen.map((s) => [s.id, s.meters])));
    chosen.forEach((s) =>
      links.set(s.id, new Map(links.get(s.id)).set(point.id, s.meters)),
    );
  });

  return links;
};

const around = (id: string, links: WalkLinks) => [
  id,
  ...(links.get(id)?.keys() ?? []),
];

/** Route id chains with the fewest buses that can connect the two stops. */
export const findRouteChains = (
  stops: BusStop[],
  links: WalkLinks,
  startId: string,
  endId: string,
): string[][] => {
  const byId = new Map(stops.map((s) => [s.id, s]));
  const routesAt = (id: string) => byId.get(id)?.routes ?? [];
  const routesAround = (id: string) =>
    new Set(around(id, links).flatMap(routesAt));

  const next = new Map<string, Set<string>>();

  stops.forEach((stop) => {
    const reachable = routesAround(stop.id);

    stop.routes.forEach((from) => {
      const set = next.get(from) ?? new Set<string>();
      reachable.forEach((to) => to !== from && set.add(to));
      next.set(from, set);
    });
  });

  const first = [...routesAround(startId)];
  const last = routesAround(endId);
  // Routes with the shortest walk from the start come first.
  const walkTo = (route: string) =>
    Math.min(
      ...around(startId, links)
        .filter((id) => routesAt(id).includes(route))
        .map((id) => (id === startId ? 0 : (links.get(startId)?.get(id) ?? 0))),
    );
  first.sort((a, b) => walkTo(a) - walkTo(b));

  let chains = first.map((id) => [id]);

  for (let legs = 1; legs <= MAX_LEGS; legs++) {
    const found = chains.filter((chain) => last.has(chain[chain.length - 1]));
    if (found.length) return found.slice(0, MAX_CHAINS);

    chains = chains.flatMap((chain) =>
      [...(next.get(chain[chain.length - 1]) ?? [])]
        .filter((id) => !chain.includes(id))
        .map((id) => [...chain, id]),
    );
  }

  return [];
};

interface Partial {
  cost: number;
  legs: BusTripLeg[];
}

export const planTrip = (
  chains: string[][],
  details: BusRouteDetail[],
  stops: BusStop[],
  links: WalkLinks,
  startId: string,
  endId: string,
): BusTripPlan | null => {
  const byId = new Map(stops.map((s) => [s.id, s]));
  const routes = new Map(details.map((r) => [r.id, r]));
  const start = byId.get(startId);
  const end = byId.get(endId);
  if (!start || !end) return null;

  // 200 m on foot counts about the same as one stop on the bus.
  const walkCost = (a: string, b: string) => {
    if (a === b) return 0;
    const meters = links.get(a)?.get(b);
    if (meters === undefined) return Infinity;
    return meters === null ? 1 : meters / 200;
  };

  let best: Partial | null = null;

  chains.forEach((chain) => {
    // cheapest way to be standing at each stop after the legs ridden so far
    let frontier = new Map<string, Partial>([[startId, { cost: 0, legs: [] }]]);

    chain.forEach((routeId, leg) => {
      const route = routes.get(routeId);
      const reached = new Map<string, Partial>();
      if (!route) {
        frontier = reached;
        return;
      }

      const ordered = [...route.stops].sort((a, b) => a.order - b.order);
      const list: BusStop[] = ordered.map((s) => ({
        id: s.stop_id,
        name: s.name,
        lat: s.lat,
        lon: s.lon,
        routes: byId.get(s.stop_id)?.routes ?? [routeId],
      }));

      frontier.forEach((partial, at) => {
        list.forEach((board, i) => {
          const base =
            partial.cost + walkCost(at, board.id) + leg * TRANSFER_PENALTY;
          if (!Number.isFinite(base)) return;

          list.forEach((alight, j) => {
            // A route that lists the same physical stop twice (loops) must not
            // produce a leg that only goes around and comes back to where it
            // started — especially right around a line change.
            if (i === j || samePlace(board, alight)) return;

            const cost = base + Math.abs(j - i);
            if (cost >= (reached.get(alight.id)?.cost ?? Infinity)) return;

            const ride =
              j > i ? list.slice(i, j + 1) : list.slice(j, i + 1).reverse();

            reached.set(alight.id, {
              cost,
              legs: [
                ...partial.legs,
                { route, toward: j > i ? route.to : route.from, stops: ride },
              ],
            });
          });
        });
      });

      frontier = reached;
    });

    frontier.forEach((partial, at) => {
      const cost = partial.cost + walkCost(at, endId);
      if (Number.isFinite(cost) && cost < (best?.cost ?? Infinity)) {
        best = { cost, legs: partial.legs };
      }
    });
  });

  const result = best as Partial | null;
  return result ? { start, end, legs: result.legs } : null;
};

/** The operational metro station within 500 m of a stop, if any. */
export const metroNear = (connections: BusConnection[], stopId: string) =>
  connections.find(
    ({ station, stops }) =>
      station.status === "operational" &&
      stops.some((s) => s.id === stopId && (s.distance_meters ?? 0) <= 500),
  )?.station;
