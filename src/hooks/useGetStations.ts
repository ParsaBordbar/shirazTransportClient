import { useState } from "react";
import apiClient from "../lib/apiClient";
import type { Station } from "../types/type";

const useGetStations = () => {
  const [data, setData] = useState<Station[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStations = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.get("/stations/all?line=line1");

      console.log(res);
      if (!res.status) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const results = await res.data;

      setData(results);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return { fetchStations, data, loading, error };
};

export default useGetStations;
