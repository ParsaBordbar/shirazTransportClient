import { useCallback, useState } from "react";

import { roadRouteKey, type LatLon } from "../utils/busRouteGeometry";
import { isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";

export interface RoadRouteRequest {
  key: string;
  points: LatLon[];
}

// Fallback road routing for trip legs whose bus route has no usable OSM
// geometry (some operator-only routes only publish stop Points).
const OSRM_URL = "https://router.project-osrm.org/route/v1/driving";
const cache = new Map<string, LatLon[]>();

interface OsrmResponse {
  code?: string;
  routes?: {
    geometry?: {
      coordinates?: [number, number][];
    };
  }[];
}

const fetchRoadPath = async (
  points: LatLon[],
  signal: AbortSignal,
): Promise<LatLon[] | null> => {
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");

  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = window.setTimeout(abort, 10000);

  signal.addEventListener("abort", abort, { once: true });

  try {
    const coordinates = points
      .map(([lat, lon]) => `${lon.toFixed(6)},${lat.toFixed(6)}`)
      .join(";");
    const url = `${OSRM_URL}/${coordinates}?overview=full&geometries=geojson&steps=false&alternatives=false`;
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) return null;

    const data = (await response.json()) as OsrmResponse;
    if (data.code && data.code !== "Ok") return null;

    const coords = data.routes?.[0]?.geometry?.coordinates;

    if (!Array.isArray(coords)) return null;

    const path = coords
      .filter(
        (coord): coord is [number, number] =>
          Array.isArray(coord) &&
          Number.isFinite(coord[0]) &&
          Number.isFinite(coord[1]),
      )
      .map(([lon, lat]) => [lat, lon] as LatLon);

    return path.length >= 2 ? path : null;
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
};

const useGetRoadRoutePaths = () => {
  const [data, setData] = useState<Record<string, LatLon[]>>({});
  const { nextSignal, isCurrent } = useAbortable();

  const fetchRoadRoutePaths = useCallback(
    async (requests: RoadRouteRequest[]) => {
      const unique = new Map<string, RoadRouteRequest>();

      requests.forEach((request) => {
        if (request.points.length >= 2 && !unique.has(request.key)) {
          unique.set(request.key, request);
        }
      });

      const initial: Record<string, LatLon[]> = {};
      const missing: RoadRouteRequest[] = [];

      unique.forEach((request, key) => {
        const cacheKey = roadRouteKey(request.points);
        const cached = cache.get(cacheKey);

        if (cached) {
          initial[key] = cached;
        } else {
          missing.push(request);
        }
      });

      if (missing.length === 0) {
        setData(initial);
        return;
      }

      const signal = nextSignal();
      setData(initial);

      const results = await Promise.all(
        missing.map(async (request) => {
          const cacheKey = roadRouteKey(request.points);

          try {
            const path = await fetchRoadPath(request.points, signal);
            if (!path) return [request.key, null] as const;

            cache.set(cacheKey, path);
            return [request.key, path] as const;
          } catch (err) {
            if (isAbortError(err)) throw err;
            return [request.key, null] as const;
          }
        }),
      ).catch((err) => {
        if (!isAbortError(err)) throw err;
        return [];
      });

      if (!isCurrent(signal)) return;

      setData((prev) => {
        const next = { ...prev };
        results.forEach(([key, path]) => {
          if (path) next[key] = path;
        });
        return next;
      });
    },
    [nextSignal, isCurrent],
  );

  return { data: data, fetchRoadRoutePaths };
};

export default useGetRoadRoutePaths;
