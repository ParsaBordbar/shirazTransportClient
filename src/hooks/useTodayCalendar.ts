import { useState, useEffect, useCallback, useRef } from "react";
import { API_BASE_URL } from "../lib/apiClient";

export interface TodayCalendarResponse {
  date: string;
  jalali: string;
  weekday: string;
  service: string;
  holiday: boolean;
  closed: boolean;
  source: string;
  weekday_fa: string;
  jalali_month_name: string;
  jalali_month_name_en: string;
  now: string;
  timezone: string;
  first_train: string;
  last_train: string;
  open_now: boolean;
  status: string;
  minutes_until_close: number;
}

const ENDPOINT = `${API_BASE_URL}/calendar/today`;

interface UseTodayCalendarOptions {
  /** Re-fetch every N ms (e.g. 60_000 for 1 min). Omit/0 to disable polling. */
  refetchInterval?: number;
  /** Fetch immediately on mount. Default true. */
  enabled?: boolean;
}

interface UseTodayCalendarResult {
  data: TodayCalendarResponse | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useTodayCalendar(
  options: UseTodayCalendarOptions = {},
): UseTodayCalendarResult {
  const { refetchInterval = 0, enabled = true } = options;

  const [data, setData] = useState<TodayCalendarResponse | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<Error | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(ENDPOINT, {
        method: "GET",
        headers: { accept: "application/json" },
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const json: TodayCalendarResponse = await res.json();
      setData(json);
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError(err as Error);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    fetchData();

    let intervalId: ReturnType<typeof setInterval> | undefined;
    if (refetchInterval > 0) {
      intervalId = setInterval(fetchData, refetchInterval);
    }

    return () => {
      abortRef.current?.abort();
      if (intervalId) clearInterval(intervalId);
    };
  }, [enabled, refetchInterval, fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}
