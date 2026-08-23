import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { StationSearchResponse, StationSearchResult } from "../types/type";

const useSearchStations = () => {
  const [data, setData] = useState<StationSearchResult[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchSearchStation = useCallback(
    async (query: string, line = "line1", limit = 100) => {
      const trimmed = query.trim();

      if (!trimmed) {
        // Cancels an in-flight search so its late result cannot repopulate a
        // list the user has already cleared.
        nextSignal();

        setData([]);
        setCount(0);
        setError(null);
        setLoading(false);
        return;
      }

      const signal = nextSignal();

      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<StationSearchResponse>(
          "/stations/search",
          { params: { q: trimmed, line, limit }, signal },
        );

        if (!isCurrent(signal)) return;

        setData(res.data.results ?? []);
        setCount(res.data.count ?? 0);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setData([]);
        setCount(0);
        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { data, count, fetchSearchStation, loading, error };
};

export default useSearchStations;
