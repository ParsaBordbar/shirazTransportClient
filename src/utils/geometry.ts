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

export const smoothPath = (
  path: L.LatLngExpression[],
  samplesPerSegment = 12,
  alpha = 0.5,
): Point[] => {
  const points: Point[] = path.map(toPoint);

  if (points.length < 3) return points;

  const mirror = (a: Point, b: Point): Point => [
    2 * a[0] - b[0],
    2 * a[1] - b[1],
  ];

  const last = points.length - 1;

  const padded: Point[] = [
    mirror(points[0], points[1]),
    ...points,
    mirror(points[last], points[last - 1]),
  ];

  const out: Point[] = [];

  for (let i = 0; i < padded.length - 3; i++) {
    const [p0, p1, p2, p3] = [
      padded[i],
      padded[i + 1],
      padded[i + 2],
      padded[i + 3],
    ];

    const knot = (t: number, a: Point, b: Point) =>
      t + Math.pow(distance(a, b), alpha);

    const t0 = 0;
    const t1 = knot(t0, p0, p1);
    const t2 = knot(t1, p1, p2);
    const t3 = knot(t2, p2, p3);

    if (t1 === t0 || t2 === t1 || t3 === t2) {
      out.push(p1);
      continue;
    }

    const lerp = (a: Point, b: Point, ta: number, tb: number, t: number) => {
      const w = (tb - t) / (tb - ta);

      return [w * a[0] + (1 - w) * b[0], w * a[1] + (1 - w) * b[1]] as Point;
    };

    for (let j = 0; j < samplesPerSegment; j++) {
      const t = t1 + ((t2 - t1) * j) / samplesPerSegment;

      const a1 = lerp(p0, p1, t0, t1, t);
      const a2 = lerp(p1, p2, t1, t2, t);
      const a3 = lerp(p2, p3, t2, t3, t);

      const b1 = lerp(a1, a2, t0, t2, t);
      const b2 = lerp(a2, a3, t1, t3, t);

      out.push(lerp(b1, b2, t1, t2, t));
    }
  }

  out.push(points[points.length - 1]);

  return out;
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
