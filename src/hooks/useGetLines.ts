import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { LineInfo } from "../types/type";

let linesCache: LineInfo[] | null = null;
let linesRequest: Promise<LineInfo[]> | null = null;

const loadLines = () => {
  if (linesCache) return Promise.resolve(linesCache);

  linesRequest ??= apiClient
    .get<LineInfo[]>("/lines")
    .then((res) => {
      linesCache = res.data ?? [];
      return linesCache;
    })
    .catch((err) => {
      linesRequest = null;
      throw err;
    });

  return linesRequest;
};

const useGetLines = () => {
  const [data, setData] = useState<LineInfo[]>(() => linesCache ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchLines = useCallback(async () => {
    if (linesCache) {
      setData(linesCache);
      return;
    }

    const signal = nextSignal();

    setLoading(true);
    setError(null);

    try {
      const results = await loadLines();

      if (!isCurrent(signal)) return;

      setData(results);
    } catch (err) {
      if (isAbortError(err) || !isCurrent(signal)) return;

      setError(getErrorMessage(err));
    } finally {
      if (isCurrent(signal)) setLoading(false);
    }
  }, [nextSignal, isCurrent]);

  return { fetchLines, data, loading, error };
};

export default useGetLines;
