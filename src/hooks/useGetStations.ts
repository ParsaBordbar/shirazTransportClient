import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { Station } from "../types/type";

const LINE = "line1";

/**
 * The station list is static for the lifetime of a session, but both the Map
 * and Stations routes mount this hook. Caching the resolved list (and the
 * in-flight promise) means navigating between them costs no extra request.
 */
let stationsCache: Station[] | null = null;
let stationsRequest: Promise<Station[]> | null = null;

const loadStations = () => {
  if (stationsCache) return Promise.resolve(stationsCache);

  // Deliberately not tied to a caller's AbortSignal: the promise is shared, so
  // one component unmounting must not cancel the request for the others.
  stationsRequest ??= apiClient
    .get<Station[]>(`/stations/all?line=${LINE}`)
    .then((res) => {
      stationsCache = res.data ?? [];
      return stationsCache;
    })
    .catch((err) => {
      stationsRequest = null;
      throw err;
    });

  return stationsRequest;
};

const useGetStations = () => {
  const [data, setData] = useState<Station[]>(() => stationsCache ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchStations = useCallback(async () => {
    if (stationsCache) {
      setData(stationsCache);
      return;
    }

    const signal = nextSignal();

    setLoading(true);
    setError(null);

    try {
      const results = await loadStations();

      if (!isCurrent(signal)) return;

      setData(results);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { fetchStations, data, loading, error };
};

export default useGetStations;
