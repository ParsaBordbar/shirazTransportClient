import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { LineId, Station } from "../types/type";

const DEFAULT_LINE: LineId = "line1";

const stationsCache = new Map<LineId, Station[]>();
const stationsRequest = new Map<LineId, Promise<Station[]>>();

const loadStations = (line: LineId) => {
  const cached = stationsCache.get(line);
  if (cached) return Promise.resolve(cached);

  // Deliberately not tied to a caller's AbortSignal: the promise is shared, so
  // one component unmounting must not cancel the request for the others.
  let request = stationsRequest.get(line);

  if (!request) {
    request = apiClient
      .get<Station[]>("/stations/all", { params: { line } })
      .then((res) => {
        const stations = res.data ?? [];
        stationsCache.set(line, stations);
        return stations;
      })
      .catch((err) => {
        stationsRequest.delete(line);
        throw err;
      });

    stationsRequest.set(line, request);
  }

  return request;
};

const useGetStations = (line: LineId = DEFAULT_LINE) => {
  const [data, setData] = useState<Station[]>(
    () => stationsCache.get(line) ?? [],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchStations = useCallback(async () => {
    const cached = stationsCache.get(line);

    if (cached) {
      setData(cached);
      return;
    }

    const signal = nextSignal();

    setLoading(true);
    setError(null);

    try {
      const results = await loadStations(line);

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
