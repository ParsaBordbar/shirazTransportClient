import { useState } from "react";
import type { ScheduleResponse } from "../types/type";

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
      const res = await fetch(
        `https://api.shiraz-metro.workers.dev/api/v1/schedules/calculate?startStation=${startStation}&destinationStation=${destinationStation}&holiday=${holiday ? "yes" : "no"}&line=line1`,
      );
      const result = await res.json();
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
