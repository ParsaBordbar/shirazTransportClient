import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { LineId, Station } from "../types/type";

const DEFAULT_LINE: LineId = "line1";

// Bump when the Station shape changes so old persisted data is discarded.
const CACHE_VERSION = 1;
const STORAGE_PREFIX = `stations:v${CACHE_VERSION}:`;

// Younger than this: use the cache and skip the network entirely.
const FRESH_MS = 5 * 60 * 1000;
// Older than this: persisted data is discarded.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  ts: number;
  data: Station[];
}

const stationsCache = new Map<LineId, CacheEntry>();
const stationsRequest = new Map<LineId, Promise<Station[]>>();

const readStorage = (line: LineId): CacheEntry | null => {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + line);
    if (!raw) return null;

    const entry = JSON.parse(raw) as CacheEntry;

    if (
      !entry ||
      typeof entry.ts !== "number" ||
      !Array.isArray(entry.data) ||
      Date.now() - entry.ts > MAX_AGE_MS
    ) {
      localStorage.removeItem(STORAGE_PREFIX + line);
      return null;
    }

    return entry;
  } catch {
    return null;
  }
};

const writeStorage = (line: LineId, entry: CacheEntry) => {
  try {
    localStorage.setItem(STORAGE_PREFIX + line, JSON.stringify(entry));
  } catch {
    // storage full or unavailable: memory cache still works
  }
};

const getCached = (line: LineId): CacheEntry | null => {
  const inMemory = stationsCache.get(line);
  if (inMemory) return inMemory;

  const persisted = readStorage(line);
  if (persisted) stationsCache.set(line, persisted);

  return persisted;
};

// Always hits the network (deduped per line) and updates both caches.
// Deliberately not tied to a caller's AbortSignal: the promise is shared, so
// one component unmounting must not cancel the request for the others.
const requestStations = (line: LineId) => {
  let request = stationsRequest.get(line);

  if (!request) {
    request = apiClient
      .get<Station[]>("/stations/all", { params: { line } })
      .then((res) => {
        const stations = res.data ?? [];
        const entry: CacheEntry = { ts: Date.now(), data: stations };

        stationsCache.set(line, entry);
        writeStorage(line, entry);

        return stations;
      })
      .finally(() => {
        stationsRequest.delete(line);
      });

    stationsRequest.set(line, request);
  }

  return request;
};

const isSame = (a: Station[], b: Station[]) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

const useGetStations = (line: LineId = DEFAULT_LINE) => {
  const [data, setData] = useState<Station[]>(
    () => getCached(line)?.data ?? [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchStations = useCallback(async () => {
    const signal = nextSignal();
    const cached = getCached(line);

    if (cached) {
      // Show cached data immediately, no loading state.
      setData((prev) => (isSame(prev, cached.data) ? prev : cached.data));
      setError(null);

      if (Date.now() - cached.ts < FRESH_MS) return;

      // Stale: revalidate in the background and keep the cache on failure.
      try {
        const fresh = await requestStations(line);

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
      const results = await requestStations(line);

      if (!isCurrent(signal)) return;

      setData(results);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [line, nextSignal, isCurrent]);

  return { fetchStations, data, loading, error };
};

export default useGetStations;
