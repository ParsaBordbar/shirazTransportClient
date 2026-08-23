import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { Station } from "../types/type";

const useGetInterChangeStations = () => {
  const [data, setData] = useState<Station[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchInterChangeStations = useCallback(async () => {
    const signal = nextSignal();

    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.get<Station[]>("/interchanges", { signal });

      if (!isCurrent(signal)) return;

      setData(res.data ?? []);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { fetchInterChangeStations, data, loading, error };
};

export default useGetInterChangeStations;
