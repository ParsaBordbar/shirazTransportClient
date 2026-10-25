import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import {
  getCookie,
  HISTORY_TOKEN_COOKIE,
  HISTORY_TOKEN_HEADER,
} from "../utils/cookie";

const useDeleteAllHistory = () => {
  const [data, setData] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const deleteAllHistory = useCallback(async (): Promise<boolean> => {
    const signal = nextSignal();
    const token = getCookie(HISTORY_TOKEN_COOKIE);

    setLoading(true);
    setError(null);
    setData(false);

    try {
      const res = await apiClient.delete("/history", {
        signal,
        headers: token ? { [HISTORY_TOKEN_HEADER]: token } : undefined,
      });

      if (!isCurrent(signal)) return false;

      const ok = res.status >= 200 && res.status < 300;
      setData(ok);
      return ok;
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return false;

      setError(getErrorMessage(err));
      return false;
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { deleteAllHistory, data, loading, error };
};

export default useDeleteAllHistory;
