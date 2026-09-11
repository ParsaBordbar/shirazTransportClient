import { Box, duration, Typography } from "@mui/material";
import type { TripResponse } from "../../types/type";
import TripStepsList from "../map/TripStepsList";

interface ScheduleHeaderProps {
  startStation: string;
  destinationStation: string;
  trip?: TripResponse | null;
  duration: number
}

export default function ScheduleHeader({
  startStation,
  destinationStation,
  trip,
  duration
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
      {trip && trip.transfers > 0 ? (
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
      ) :
        <Box
          sx={{
            width: "100%",
            backgroundColor: "action.hover",
            display: "flex",
            alignItems: "center",
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 0.5,
            px: { xs: 1.5, sm: 2 },
            py: { xs: 1.25, sm: 1.5 },
            borderRadius: 3,
            transition: "all 0.2s ease",
          }}
        >
          <Typography
            sx={{
              fontSize: {
                xs: "0.8rem",
                sm: "0.9rem",
              },
              fontWeight: 500,
              color: "text.primary",
              lineHeight: 1.8,
            }}
          >
            {destinationStation} → {startStation}
          </Typography>
          <Typography
            sx={{
              mt: 0.25,
              fontSize: { xs: "0.7rem", sm: "0.75rem" },
              fontWeight: 500,
              color: "text.secondary",
              direction: "rtl",
            }}
          >
            {duration} دقیقه
          </Typography>
        </Box>
      }
    </Box>
  );
}