import { AccessTimeRounded } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";

interface ScheduleHeaderProps {
  startStation: string;
  destinationStation: string;
}

export default function ScheduleHeader({
  startStation,
  destinationStation,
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
      <Box
        sx={{
          width: {
            xs: 44,
            sm: 48,
          },

          height: {
            xs: 44,
            sm: 48,
          },

          display: "flex",
          alignItems: "center",
          justifyContent: "center",

          borderRadius: 3,

          backgroundColor: "primary.main",

          "& svg": {
            color: "primary.contrastText",
          },
        }}
      >
        <AccessTimeRounded
          sx={{
            fontSize: {
              xs: 23,
              sm: 26,
            },
          }}
        />
      </Box>

      <Typography
        sx={{
          mt: 0.5,

          fontSize: {
            xs: "1rem",
            sm: "1.15rem",
          },

          fontWeight: 700,

          color: "text.primary",
        }}
      >
        برنامه زمانی ایستگاه‌ها
      </Typography>

      <Typography
        sx={{
          fontSize: {
            xs: "0.8rem",
            sm: "0.9rem",
          },

          fontWeight: 500,

          color: "text.primary",

          maxWidth: "90%",
          lineHeight: 1.8,
        }}
      >
        {startStation} — {destinationStation}
      </Typography>
    </Box>
  );
}
