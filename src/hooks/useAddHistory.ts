import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { AddHistoryBody, AddHistoryResponse } from "../types/history";
import {
  getCookie,
  HISTORY_TOKEN_COOKIE,
  HISTORY_TOKEN_HEADER,
} from "../utils/cookie";

const useAddHistory = () => {
  const [data, setData] = useState<AddHistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const addHistory = useCallback(
    async (body: AddHistoryBody) => {
      const signal = nextSignal();
      const token = getCookie(HISTORY_TOKEN_COOKIE);

      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.post<AddHistoryResponse>("/history", body, {
          signal,
          headers: token ? { [HISTORY_TOKEN_HEADER]: token } : undefined,
        });

        if (!isCurrent(signal)) return null;

        setData(res.data);
        return res.data;
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return null;

        setError(getErrorMessage(err));
        return null;
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { addHistory, data, loading, error };
};

export default useAddHistory;
