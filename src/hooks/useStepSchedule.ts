import { useEffect, useRef, useState } from "react";
import type { ScheduleResponse } from "../types/type";

const BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/schedules/calculate`;

interface UseStepScheduleResult {
  data: ScheduleResponse | null;
  loading: boolean;
  error: string | null;
}

export function useStepSchedule(
  origin: string,
  dest: string,
  enabled: boolean,
): UseStepScheduleResult {
  const [data, setData] = useState<ScheduleResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!enabled || fetchedRef.current) return;

    fetchedRef.current = true;
    let cancelled = false;

    setLoading(true);
    setError(null);

    fetch(`${BASE_URL}?origin=${origin}&dest=${dest}`, {
      headers: { accept: "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`خطا در دریافت برنامه (${res.status})`);
        return res.json() as Promise<ScheduleResponse>;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) {
          fetchedRef.current = false;
          setError(err instanceof Error ? err.message : "خطا در دریافت برنامه");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, origin, dest]);

  return { data, loading, error };
}
