import { useState } from "react";
import apiClient from "../lib/apiClient";
import type { Station } from "../types/type";

const useGetInterChangeStations = () => {
  const [data, setData] = useState<Station[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInterChangeStations = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await apiClient.get("/interchanges");

      console.log(res);
      if (!res.status) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const results = await res.data;
      console.log(results);
      setData(results);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return { fetchInterChangeStations, data, loading, error };
};

export default useGetInterChangeStations;
