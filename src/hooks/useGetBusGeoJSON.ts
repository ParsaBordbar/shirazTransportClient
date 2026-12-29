import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { GeoJSONFeatureCollection } from "../types/type";

// Bump when the GeoJSON shape changes so old persisted data is discarded.
const CACHE_VERSION = 1;
const STORAGE_KEY = `bus-geojson:v${CACHE_VERSION}`;

// Younger than this: use the cache and skip the network entirely.
const FRESH_MS = 60 * 60 * 1000;
// Older than this: persisted data is discarded. The backend serves the
// collection with max-age=3600 + ETag anyway; this is the offline copy.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  ts: number;
  data: GeoJSONFeatureCollection;
}

let cache: CacheEntry | null = null;
let request: Promise<GeoJSONFeatureCollection> | null = null;

const readStorage = (): CacheEntry | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const entry = JSON.parse(raw) as CacheEntry;

    if (
      !entry ||
      typeof entry.ts !== "number" ||
      !entry.data ||
      !Array.isArray(entry.data.features) ||
      Date.now() - entry.ts > MAX_AGE_MS
    ) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return entry;
  } catch {
    return null;
  }
};

const writeStorage = (entry: CacheEntry) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // A few hundred KB; if storage is full the memory cache still works.
  }
};

const getCached = (): CacheEntry | null => {
  if (cache) return cache;

  const persisted = readStorage();
  if (persisted) cache = persisted;

  return persisted;
};

// Always hits the network (deduped) and updates the caches. Deliberately not
// tied to a caller's AbortSignal: the promise is shared, so one component
// unmounting must not cancel the request for the others.
const requestGeoJSON = () => {
  if (!request) {
    request = apiClient
      .get<GeoJSONFeatureCollection>("/bus/geojson")
      .then((res) => {
        const entry: CacheEntry = { ts: Date.now(), data: res.data };

        cache = entry;
        writeStorage(entry);

        return res.data;
      })
      .finally(() => {
        request = null;
      });
  }

  return request;
};

const useGetBusGeoJSON = () => {
  const [data, setData] = useState<GeoJSONFeatureCollection | null>(
    () => getCached()?.data ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusGeoJSON = useCallback(async () => {
    const signal = nextSignal();
    const cached = getCached();

    if (cached) {
      // Show cached data immediately, no loading state.
      setData((prev) => (prev === cached.data ? prev : cached.data));
      setError(null);

      if (Date.now() - cached.ts < FRESH_MS) return;

      // Stale: revalidate in the background and keep the cache on failure.
      try {
        const fresh = await requestGeoJSON();

        if (!isCurrent(signal)) return;

        setData(fresh);
      } catch {
        // keep showing stale data
      }

      return;
    }

    setLoading(true);
    setError(null);

    try {
      const geo = await requestGeoJSON();

      if (!isCurrent(signal)) return;

      setData(geo);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { fetchBusGeoJSON, data, loading, error };
};

export default useGetBusGeoJSON;
