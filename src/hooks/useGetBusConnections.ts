import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusConnection } from "../types/bus";

const useGetBusConnections = () => {
  const [data, setData] = useState<BusConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusConnections = useCallback(async () => {
    const signal = nextSignal();

    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.get<BusConnection[]>("/bus/connections", {
        signal,
      });

      if (!isCurrent(signal)) return;

      setData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { data, fetchBusConnections, loading, error };
};

export default useGetBusConnections;
