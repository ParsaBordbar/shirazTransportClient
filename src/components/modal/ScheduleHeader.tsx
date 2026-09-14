import { Box, Typography, Chip, Stack } from "@mui/material";
import type { TripResponse } from "../../types/type";
import TripStepsList from "../map/TripStepsList";
import { ArrowLeft, ArrowLeftRight, Clock, MapPin } from "lucide-react";
import { toPersianDigits } from "../../utils/toPersianDigits";

interface ScheduleHeaderProps {
  startStation: string;
  destinationStation: string;
  trip?: TripResponse | null;
  duration: number;
}

export default function ScheduleHeader({
  startStation,
  destinationStation,
  trip,
  duration,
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
      {trip ? (
        <Box
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "0.8rem", sm: "0.9rem" },
              fontWeight: 500,
              color: "text.primary",
              lineHeight: 1.8,
            }}
          >
            {destinationStation} → {startStation}
          </Typography>

          <Stack
            direction="row"
            flexWrap="wrap"
            justifyContent={"center"}
            gap={1}
          >
            <Chip size="small" label={`مدت سفر: ${trip.total_minutes} دقیقه`} />
            <Chip size="small" label={`ایستگاه‌ها: ${trip.total_stops}`} />
            <Chip size="small" label={`تعویض خط: ${trip.transfers}`} />
            <Chip
              size="small"
              label={`سوار بودن: ${trip.ride_minutes} دقیقه`}
            />
            {trip.transfers > 0 && (
              <Chip
                size="small"
                label={`زمان تعویض: ${trip.transfer_minutes} دقیقه`}
              />
            )}
          </Stack>

          {trip.transfers > 0 && (
            <Box
              sx={{
                width: "100%",
                mt: { xs: 1.25, sm: 1.5 },
              }}
            >
              <TripStepsList steps={trip.steps} />
            </Box>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            width: "100%",
            backgroundColor: "action.hover",
            display: "flex",
            alignItems: "center",
            flexDirection: "column",
            justifyContent: "center",
            gap: 0.5,
            px: { xs: 1.5, sm: 2 },
            py: { xs: 1.25, sm: 1.5 },
            borderRadius: 3,
            transition: "all 0.2s ease",
          }}
        >
          <Box
            component={"div"}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.75,
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: "0.8rem", sm: "0.9rem" },
                fontWeight: 500,
                color: "text.primary",
                lineHeight: 1.8,
              }}
            >
              {destinationStation}
            </Typography>
            <ArrowLeft size={16} color="black" />
            <Typography
              sx={{
                fontSize: { xs: "0.8rem", sm: "0.9rem" },
                fontWeight: 500,
                color: "text.primary",
                lineHeight: 1.8,
              }}
            >
              {startStation}
            </Typography>
          </Box>
          <Typography
            sx={{
              mt: 0.25,
              fontSize: { xs: "0.7rem", sm: "0.75rem" },
              fontWeight: 500,
              color: "text.secondary",
              direction: "rtl",
            }}
          >
            {toPersianDigits(duration)} دقیقه
          </Typography>
        </Box>
      )}
    </Box>
  );
}
