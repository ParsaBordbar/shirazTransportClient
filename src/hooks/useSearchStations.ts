import { useState } from "react";
import type { StationSearchResult } from "../types/type";
import apiClient from "../lib/apiClient";

const useSearchStations = () => {
  const [data, setData] = useState<StationSearchResult[]>([]);
  const [count, setCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSearchStation = async (
    query: string,
    line = "line1",
    limit = 100,
  ) => {
    if (!query.trim()) {
      setData([]);
      setCount(0);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.get("/stations/search", {
        params: {
          q: query.trim(),
          line,
          limit,
        },
      });

      const { results, count } = res.data;
      console.log(results);
      setData(results ?? []);
      setCount(count ?? 0);
    } catch (err: any) {
      setData([]);
      setCount(0);
      setError(err?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return {
    data,
    count,
    fetchSearchStation,
    loading,
    error,
  };
};

export default useSearchStations;
