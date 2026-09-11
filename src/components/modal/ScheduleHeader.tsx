import { Box } from "@mui/material";
import type { TripResponse } from "../../types/type";
import TripStepsList from "../map/TripStepsList";

interface ScheduleHeaderProps {
  trip?: TripResponse | null;
}

export default function ScheduleHeader({
  trip,
}: ScheduleHeaderProps) {
  return (
    <Box
      component={"div"}
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 0.75,
        width: "100%",
      }}
      className="glass-surface p-4 rounded-2xl "
    >
      {trip && trip.transfers > 0 && (
        <Box
          sx={{
            width: "100%",
            mt: {
              xs: 1.25,
              sm: 1.5,
            },
          }}
        >
          <TripStepsList steps={trip.steps} />
        </Box>
      )}
    </Box>
  );
}