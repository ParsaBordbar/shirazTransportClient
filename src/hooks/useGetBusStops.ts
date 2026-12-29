import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusStop } from "../types/type";

// Bump when the BusStop shape changes so old persisted data is discarded.
const CACHE_VERSION = 1;
const STORAGE_KEY = `bus-stops:v${CACHE_VERSION}`;

// Younger than this: use the cache and skip the network entirely.
const FRESH_MS = 5 * 60 * 1000;
// Older than this: persisted data is discarded.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  ts: number;
  data: BusStop[];
}

let cache: CacheEntry | null = null;
let request: Promise<BusStop[]> | null = null;

const readStorage = (): CacheEntry | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const entry = JSON.parse(raw) as CacheEntry;

    if (
      !entry ||
      typeof entry.ts !== "number" ||
      !Array.isArray(entry.data) ||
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
    // storage full or unavailable: memory cache still works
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
const requestStops = () => {
  if (!request) {
    request = apiClient
      .get<{ count: number; stops: BusStop[] }>("/bus/stops")
      .then((res) => {
        const stops = res.data?.stops ?? [];
        const entry: CacheEntry = { ts: Date.now(), data: stops };

        cache = entry;
        writeStorage(entry);

        return stops;
      })
      .finally(() => {
        request = null;
      });
  }

  return request;
};

const isSame = (a: BusStop[], b: BusStop[]) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

const useGetBusStops = () => {
  const [data, setData] = useState<BusStop[]>(() => getCached()?.data ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusStops = useCallback(async () => {
    const signal = nextSignal();
    const cached = getCached();

    if (cached) {
      // Show cached data immediately, no loading state.
      setData((prev) => (isSame(prev, cached.data) ? prev : cached.data));
      setError(null);

      if (Date.now() - cached.ts < FRESH_MS) return;

      // Stale: revalidate in the background and keep the cache on failure.
      try {
        const fresh = await requestStops();

        if (!isCurrent(signal)) return;

        setData((prev) => (isSame(prev, fresh) ? prev : fresh));
      } catch {
        // keep showing stale data
      }

      return;
    }

    setLoading(true);
    setError(null);

    try {
      const stops = await requestStops();

      if (!isCurrent(signal)) return;

      setData(stops);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { fetchBusStops, data, loading, error };
};

export default useGetBusStops;
