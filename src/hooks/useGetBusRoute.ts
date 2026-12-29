import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { BusRoute } from "../types/type";

// One bus route with its ordered stop list. Fetched when the user isolates a
// route on the map; small payload, no persistence needed.
const useGetBusRoute = () => {
  const [route, setRoute] = useState<BusRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchBusRoute = useCallback(
    async (routeId: string) => {
      const signal = nextSignal();

      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<BusRoute>(
          `/bus/routes/${encodeURIComponent(routeId)}`,
          { signal },
        );

        if (!isCurrent(signal)) return;

        setRoute(res.data);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setRoute(null);
        setError("خطوط اتوبوس در دسترس نیست؛ بعداً تلاش کنید.");
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { route, loading, error, fetchBusRoute };
};

export default useGetBusRoute;
