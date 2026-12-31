import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";

// Bump when a response shape changes so old persisted data is discarded.
const CACHE_PREFIX = "api-cache:v1:";
const FRESH_MS = 5 * 60 * 1000;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

interface CacheEntry {
  ts: number;
  data: unknown;
}

const cache = new Map<string, CacheEntry>();
const requests = new Map<string, Promise<unknown>>();

const getCached = (path: string): CacheEntry | null => {
  const memory = cache.get(path);
  if (memory) return memory;

  try {
    const raw = localStorage.getItem(CACHE_PREFIX + path);
    if (!raw) return null;

    const entry = JSON.parse(raw) as CacheEntry;

    if (Date.now() - entry.ts > MAX_AGE_MS) {
      localStorage.removeItem(CACHE_PREFIX + path);
      return null;
    }

    cache.set(path, entry);
    return entry;
  } catch {
    return null;
  }
};

// Deduped, and not tied to one caller's signal because the promise is shared.
const requestData = (path: string) => {
  let pending = requests.get(path);

  if (!pending) {
    pending = apiClient
      .get<unknown>(path)
      .then((res) => {
        const entry: CacheEntry = { ts: Date.now(), data: res.data };
        cache.set(path, entry);

        try {
          localStorage.setItem(CACHE_PREFIX + path, JSON.stringify(entry));
        } catch {
          // storage full or unavailable: memory cache still works
        }

        return res.data;
      })
      .finally(() => requests.delete(path));

    requests.set(path, pending);
  }

  return pending;
};

interface State<T> {
  path: string | null;
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Nothing is requested until `fetch` is called. A `null` path does nothing. */
export default function useCachedResource<T>(path: string | null) {
  const [state, setState] = useState<State<T>>({
    path: null,
    data: null,
    loading: false,
    error: null,
  });

  const { nextSignal, isCurrent } = useAbortable();

  const fetch = useCallback(async () => {
    const signal = nextSignal();
    if (!path) return;

    const cached = getCached(path);
    const stale = (cached?.data as T | undefined) ?? null;

    if (cached && Date.now() - cached.ts < FRESH_MS) {
      setState({ path, data: stale, loading: false, error: null });
      return;
    }

    setState({ path, data: stale, loading: !cached, error: null });

    try {
      const data = (await requestData(path)) as T;

      if (!isCurrent(signal)) return;

      setState({ path, data, loading: false, error: null });
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setState({
        path,
        data: stale,
        loading: false,
        error: cached ? null : getErrorMessage(err),
      });
    }
  }, [path, nextSignal, isCurrent]);

  // Never return the previous path's data after the path changes.
  const current =
    state.path === path
      ? state
      : {
          data: path
            ? ((getCached(path)?.data as T | undefined) ?? null)
            : null,
          loading: false,
          error: null,
        };

  return {
    fetch,
    data: current.data,
    loading: current.loading,
    error: current.error,
  };
}
