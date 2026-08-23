import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { getErrorMessage, isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type { ScheduleResponse } from "../types/type";

const useGetSchedule = () => {
  const [data, setData] = useState<ScheduleResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchSchedule = useCallback(
    async (
      startStation: string,
      destinationStation: string,
      holiday: boolean,
    ) => {
      const signal = nextSignal();

      setLoading(true);
      setError(null);

      try {
        const res = await apiClient.get<ScheduleResponse>(
          "/schedules/calculate",
          {
            params: {
              origin: startStation,
              dest: destinationStation,
              holiday,
            },
            signal,
          },
        );

        if (!isCurrent(signal)) return;

        setData(res.data);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        // Clearing the previous schedule matters: without it a failed lookup
        // leaves the old route's departure times on screen, labelled as the
        // newly selected route.
        setData(null);
        setError(getErrorMessage(err));
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  return { data, fetchSchedule, loading, error };
};

export default useGetSchedule;
