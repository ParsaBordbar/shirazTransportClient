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
