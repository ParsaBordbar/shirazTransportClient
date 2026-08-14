import { useState } from "react";
import type { ScheduleResponse } from "../types/type";
import apiClient from "../lib/apiClient";

const useGetSchedule = () => {
  const [data, setData] = useState<ScheduleResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSchedule = async (
    startStation: string,
    destinationStation: string,
    holiday: boolean,
  ) => {
    setLoading(true);
    try {
      const res = await apiClient.get(
        `/schedules/calculate?origin=${startStation}&dest=${destinationStation}&holiday=${holiday}`,
      );
      const result = await res.data;
      console.log(result);
      setData(result);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return { data, fetchSchedule, loading, error };
};

export default useGetSchedule;
