// Stable per-route colors for the bus network: one of a fixed palette,
// picked by a hash of the route id so a route keeps its color across
// sessions, layers and reloads. Hues are spread to stay distinguishable on
// both light and dark map tiles, and never touch the metro line colors.
const ROUTE_COLORS = [
  "#e11d48",
  "#f97316",
  "#f59e0b",
  "#eab308",
  "#84cc16",
  "#10b981",
  "#14b8a6",
  "#06b6d4",
  "#0ea5e9",
  "#3b82f6",
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
] as const;

const hash = (value: string): number =>
  [...value].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

export const busRouteColor = (routeId: string): string =>
  ROUTE_COLORS[hash(routeId) % ROUTE_COLORS.length];
