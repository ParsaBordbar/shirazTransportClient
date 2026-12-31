import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusRoute, BusRoutesResponse } from "../types/bus";

const useGetBusRoutes = () => {
  const [data, setData] = useState<BusRoute[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusRoutes = useCallback(
    async () => {
      const signal = nextSignal();

      setData([]);
      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<BusRoutesResponse>(
          "/bus/routes",
          { signal },
        );

        if (!isCurrent(signal)) return;

        setData(res.data?.routes ?? []);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { data, fetchBusRoutes, loading, error };
};

export default useGetBusRoutes;
