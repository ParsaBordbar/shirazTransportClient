import L from "leaflet";
import type { Point } from "../types/type";

const toPoint = (p: L.LatLngExpression): Point => {
  if (Array.isArray(p)) {
    return [p[0], p[1]];
  }
  return [p.lat, p.lng];
};

const distance = (a: Point, b: Point): number => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return Math.sqrt(dx * dx + dy * dy);
};

export const getPointAtProgress = (
  path: L.LatLngExpression[],
  progress: number,
): Point | null => {
  if (path.length < 2) return null;

  const t = Math.max(0, Math.min(1, progress));

  const points: Point[] = path.map(toPoint);

  const segmentLengths: number[] = [];
  let totalLength = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const len = distance(points[i], points[i + 1]);
    segmentLengths.push(len);
    totalLength += len;
  }

  const targetLength = totalLength * t;
  let traveled = 0;

  for (let i = 0; i < segmentLengths.length; i++) {
    const segment = segmentLengths[i];

    if (traveled + segment >= targetLength) {
      const remaining = targetLength - traveled;
      const ratio = remaining / segment;

      const [lat1, lng1] = points[i];
      const [lat2, lng2] = points[i + 1];

      return [lat1 + (lat2 - lat1) * ratio, lng1 + (lng2 - lng1) * ratio];
    }

    traveled += segment;
  }

  return points[points.length - 1];
};
