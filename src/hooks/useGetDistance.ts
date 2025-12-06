import { useState } from "react";
import type { RouteResponse } from "../types/type";

const useGetDistance = () => {
  const [data, setData] = useState<RouteResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDistance = async (
    startLoc: { lat: number; lon: number },
    endLoc: { lat: number; lon: number },
  ) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${startLoc.lat},${startLoc.lon};${endLoc.lat},${endLoc.lon}?overview=false`,
      );
      const result = await res.json();
      setData(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return { data, fetchDistance, loading, error };
};

export default useGetDistance;
