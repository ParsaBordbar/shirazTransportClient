import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { HistoryEntry, HistoryResponse } from "../types/history";
import { getCookie, HISTORY_TOKEN_HEADER } from "../utils/cookie";
import { HISTORY_TOKEN_COOKIE } from "./useCreateHistoryToken ";

const useGetHistory = () => {
  const [data, setData] = useState<HistoryEntry[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchHistory = useCallback(
    async (limit?: number) => {
      const signal = nextSignal();
      const token = getCookie(HISTORY_TOKEN_COOKIE);
      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<HistoryResponse>("/history", {
          params: limit ? { limit } : undefined,
          signal,
          headers: token ? { [HISTORY_TOKEN_HEADER]: token } : undefined,
        });

        if (!isCurrent(signal)) return;

        setData(res.data?.entries ?? []);
        setCount(res.data?.count ?? 0);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { fetchHistory, data, count, loading, error };
};

export default useGetHistory;
