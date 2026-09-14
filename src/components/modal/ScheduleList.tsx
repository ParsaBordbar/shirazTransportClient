import { useEffect, useRef } from "react";
import { Box } from "@mui/material";

import type { ScheduleResponse } from "../../types/type";
import ScheduleItem from "./ScheduleItem";

interface ScheduleListProps {
  schedule: ScheduleResponse["schedule"];
  nextIndex: number;
}

export default function ScheduleList({
  schedule,
  nextIndex,
}: ScheduleListProps) {
  const currentItemRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (nextIndex === -1 || !currentItemRef.current) return;

    currentItemRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [nextIndex]);

  return (
    <Box
      component="ul"
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: {
          xs: 1.25,
          sm: 1.5,
        },
        m: 0,
        p: 0,
        listStyle: "none",
      }}
    >
      {schedule.map((item, index) => (
        <ScheduleItem
          key={`${item.departure}-${index}`}
          ref={index === nextIndex ? currentItemRef : undefined}
          index={index}
          departure={item.departure}
          arrival={item.arrival}
          isPast={nextIndex !== -1 && index < nextIndex}
          isCurrent={index === nextIndex}
        />
      ))}
    </Box>
  );
}
