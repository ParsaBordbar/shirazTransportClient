import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusStopsResponse, BusStop } from "../types/type";

const useSearchBusStops = () => {
  const [data, setData] = useState<BusStop[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchSearchBusStop = useCallback(
    async (query: string, limit = 100) => {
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
        const res = await apiClient.get<BusStopsResponse>("/bus/stops/search", {
          params: { q: trimmed, limit },
          signal,
        });

        if (!isCurrent(signal)) return;

        setData(res.data?.stops ?? []);
        setCount(res.data?.count ?? 0);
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

  return { data, count, fetchSearchBusStop, loading, error };
};

export default useSearchBusStops;
