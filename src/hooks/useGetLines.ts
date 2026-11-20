import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { LineInfo } from "../types/type";

// Bump when the LineInfo shape changes so old persisted data is discarded.
const CACHE_VERSION = 1;
const STORAGE_KEY = `lines:v${CACHE_VERSION}`;

// Younger than this: use the cache and skip the network entirely.
const FRESH_MS = 5 * 60 * 1000;
// Older than this: persisted data is discarded.
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  ts: number;
  data: LineInfo[];
}

let linesCache: CacheEntry | null = null;
let linesRequest: Promise<LineInfo[]> | null = null;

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
  if (linesCache) return linesCache;

  linesCache = readStorage();

  return linesCache;
};

// Always hits the network (deduped) and updates both caches.
// Deliberately not tied to a caller's AbortSignal: the promise is shared, so
// one component unmounting must not cancel the request for the others.
const requestLines = () => {
  linesRequest ??= apiClient
    .get<LineInfo[]>("/lines")
    .then((res) => {
      const lines = res.data ?? [];
      const entry: CacheEntry = { ts: Date.now(), data: lines };

      linesCache = entry;
      writeStorage(entry);

      return lines;
    })
    .finally(() => {
      linesRequest = null;
    });

  return linesRequest;
};

const isSame = (a: LineInfo[], b: LineInfo[]) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

const useGetLines = () => {
  const [data, setData] = useState<LineInfo[]>(() => getCached()?.data ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchLines = useCallback(async () => {
    const signal = nextSignal();
    const cached = getCached();

    if (cached) {
      // Show cached data immediately, no loading state.
      setData((prev) => (isSame(prev, cached.data) ? prev : cached.data));
      setError(null);

      if (Date.now() - cached.ts < FRESH_MS) return;

      // Stale: revalidate in the background and keep the cache on failure.
      try {
        const fresh = await requestLines();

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
      const results = await requestLines();

      if (!isCurrent(signal)) return;

      setData(results);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { fetchLines, data, loading, error };
};

export default useGetLines;
