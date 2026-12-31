import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusTripResponse } from "../types/bus";

const useGetBusTrip = () => {
  const [data, setData] = useState<BusTripResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusTrip = useCallback(
    async (from: string, to: string) => {
      const signal = nextSignal();

      setData(null);
      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<BusTripResponse>("/bus/trip", {
          params: { from, to },
          signal,
        });

        if (!isCurrent(signal)) return;

        setData(res.data);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  const clearBusTrip = useCallback(() => {
    nextSignal();
    setData(null);
    setLoading(false);
    setError(null);
  }, [nextSignal]);

  return { data, fetchBusTrip, clearBusTrip, loading, error };
};

export default useGetBusTrip;
