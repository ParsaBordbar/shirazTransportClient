import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusRouteDetail } from "../types/bus";

type DetailMap = Record<string, BusRouteDetail | null>;

const cache = new Map<string, BusRouteDetail>();

const useGetBusRouteDetails = () => {
  const [data, setData] = useState<DetailMap>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusRouteDetails = useCallback(
    async (routeIds: string[]) => {
      const unique = [...new Set(routeIds)];
      const signal = nextSignal();

      if (unique.length === 0) {
        setData({});
        setLoading(false);
        setError(null);
        return;
      }

      const initial: DetailMap = {};
      unique.forEach((id) => {
        const cached = cache.get(id);
        if (cached) initial[id] = cached;
      });

      const missing = unique.filter((id) => !cache.has(id));
      if (missing.length === 0) {
        setData(initial);
        setLoading(false);
        setError(null);
        return;
      }

      setData(initial);
      setLoading(true);
      setError(null);

      try {
        const results = await Promise.all(
          missing.map(async (id) => {
            try {
              const res = await apiClient.get<BusRouteDetail>(
                `/bus/routes/${encodeURIComponent(id)}`,
                { signal },
              );

              cache.set(id, res.data);
              return [id, res.data] as const;
            } catch (err) {
              if (isAbortError(err)) throw err;
              return [id, null] as const;
            }
          }),
        );

        if (!isCurrent(signal)) return;

        setData((prev) => {
          const next = { ...prev };
          results.forEach(([id, detail]) => {
            next[id] = detail;
          });
          return next;
        });
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;
        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { data, fetchBusRouteDetails, loading, error };
};

export default useGetBusRouteDetails;
