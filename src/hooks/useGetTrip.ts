import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { TripResponse } from "../types/type";

const useGetTrip = () => {
  const [data, setData] = useState<TripResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchTrip = useCallback(
    async (origin: string, dest: string, holiday: boolean) => {
      const signal = nextSignal();

      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<TripResponse>("/trip", {
          params: { origin, dest, holiday },
          signal,
        });

        if (!isCurrent(signal)) return;

        setData(res.data);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setData(null);
        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  const reset = useCallback(() => {
    nextSignal();
    setData(null);
    setLoading(false);
    setError(null);
  }, [nextSignal]);

  return { data, fetchTrip, reset, loading, error };
};

export default useGetTrip;
