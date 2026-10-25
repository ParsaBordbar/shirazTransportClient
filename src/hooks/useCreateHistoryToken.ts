import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { setCookie } from "../utils/cookie";
import { useAbortable } from "./useAbortable";
import type { HistoryToken } from "../types/history";

export const HISTORY_TOKEN_COOKIE = "history_token";

const useCreateHistoryToken = () => {
  const [data, setData] = useState<HistoryToken | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const createHistoryToken = useCallback(async () => {
    const signal = nextSignal();

    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.post<HistoryToken>(
        "/history/token",
        undefined,
        { signal },
      );

      if (!isCurrent(signal)) return null;

      setCookie(
        HISTORY_TOKEN_COOKIE,
        res.data.token,
        res.data.idle_expiry_days,
      );
      setData(res.data);
      return res.data;
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return null;

      setError(getErrorMessage(err));
      return null;
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { createHistoryToken, data, loading, error };
};

export default useCreateHistoryToken;
