import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusRouteDetail } from "../types/bus";

const useGetBusRoute = () => {
  const [data, setData] = useState<BusRouteDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusRoute = useCallback(
    async (routeId: string) => {
      const signal = nextSignal();

      setData(null);
      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<BusRouteDetail>(
          `/bus/routes/${encodeURIComponent(routeId)}`,
          { signal },
        );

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

  return { data, fetchBusRoute, loading, error };
};

export default useGetBusRoute;
