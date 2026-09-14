import { useEffect, useRef } from "react";
import { Box, Chip, Stack } from "@mui/material";
import type { ScheduleResponse, TripResponse } from "../../types/type";
import ScheduleHeader from "./ScheduleHeader";
import ScheduleList from "./ScheduleList";
import TripStepsAccordion from "../map/TripStepsAccordion";

interface ReviewPathProps {
  data: ScheduleResponse;
  trip: TripResponse | null;
}

export default function ReviewPath({ data, trip }: ReviewPathProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const parseTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const now = new Date();

    return new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
      0,
      0,
    ).getTime();
  };

  /**
   * Find the first departure after the current time.
   */
  const nextIndex = data.schedule.findIndex(
    (schedule) => parseTime(schedule.departure) > Date.now(),
  );

  useEffect(() => {
    if (trip || nextIndex === -1) return;

    const timer = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;

      const currentItem = container.querySelector<HTMLElement>(
        `[data-idx="${nextIndex}"]`,
      );
      if (!currentItem) return;

      const containerHeight = container.clientHeight;
      const itemTop = currentItem.offsetTop;
      const itemHeight = currentItem.offsetHeight;

      const scrollTop = itemTop - containerHeight / 2 + itemHeight / 2;

      container.scrollTo({
        top: Math.max(0, scrollTop),
        behavior: "smooth",
      });
    }, 150);

    return () => {
      window.clearTimeout(timer);
    };
  }, [trip, nextIndex]);

  const startLabel = trip ? trip.origin_name : data.startStation;
  const destinationLabel = trip
    ? trip.destination_name
    : data.destinationStation;

  return (
    <>
      <Box sx={{ flexShrink: 0 }}>
        <ScheduleHeader
          startStation={startLabel}
          destinationStation={destinationLabel}
          duration={data.tripDuration}
          trip={trip}
        />
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "24px",
          position: "relative",
          height: "100%",
          minHeight: 0,
          mt: 2,
          direction: "rtl",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            position: "relative",
            height: "100%",
            minHeight: 0,
            mt: 2,
          }}
        >
          <Box
            ref={containerRef}
            sx={{
              position: "relative",
              flex: 1,
              minHeight: 0,
              maxHeight: "30rem",
              overflowY: "auto",
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": {
                display: "none",
              },
            }}
          >
            {trip ? (
              <TripStepsAccordion steps={trip.steps} />
            ) : (
              <ScheduleList schedule={data.schedule} nextIndex={nextIndex} />
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
}
