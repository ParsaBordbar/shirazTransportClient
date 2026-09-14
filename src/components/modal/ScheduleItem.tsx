import { forwardRef } from "react";
import { Box, Typography } from "@mui/material";

interface ScheduleItemProps {
  departure: string;
  arrival: string;
  isPast: boolean;
  isCurrent: boolean;
  index: number;
}

const ScheduleItem = forwardRef<HTMLLIElement, ScheduleItemProps>(
  function ScheduleItem({ departure, arrival, isPast, isCurrent, index }, ref) {
    return (
      <Box
        component="li"
        ref={ref}
        data-idx={index}
        sx={{
          position: "relative",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: {
              xs: 1.5,
              sm: 2,
            },
            py: {
              xs: 1.25,
              sm: 1.5,
            },
            borderRadius: 3,
            backgroundColor: isCurrent
              ? "rgba(34,197,94,0.5)"
              : isPast
                ? "rgba(239,68,68,0.5)"
                : "action.hover",
            transition: "all 0.2s ease",
            ...(isCurrent && {
              boxShadow: "0 6px 24px rgba(34,197,94,0.12)",
            }),
          }}
        >
          <Box
            sx={{
              flexShrink: 0,
              width: {
                xs: 9,
                sm: 10,
              },
              height: {
                xs: 9,
                sm: 10,
              },
              borderRadius: "50%",
              backgroundColor: isCurrent
                ? "#22c55e"
                : isPast
                  ? "#ef4444"
                  : "text.disabled",
              boxShadow: isCurrent ? "0 0 0 4px rgba(34,197,94,0.12)" : "none",
            }}
          />

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Typography
              sx={{
                mt: 0.25,
                fontSize: {
                  xs: "0.9rem",
                  sm: "0.95rem",
                },
                fontWeight: 700,
                color: "text.primary",
                direction: "rtl",
              }}
            >
              {arrival}

              <Box
                component="span"
                sx={{
                  mx: 0.75,
                  color: "text.disabled",
                }}
              >
                →
              </Box>

              {departure}
            </Typography>
          </Box>

          {isCurrent && (
            <Typography
              sx={{
                flexShrink: 0,
                px: 1,
                py: 0.5,
                borderRadius: 2,
                fontSize: {
                  xs: "0.65rem",
                  sm: "0.7rem",
                },
                fontWeight: 700,
                color: "success.main",
                backgroundColor: "rgba(34,197,94,0.12)",
              }}
            >
              بعدی
            </Typography>
          )}
        </Box>
      </Box>
    );
  },
);

export default ScheduleItem;
