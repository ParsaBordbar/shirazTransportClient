import { Box, Typography } from "@mui/material";
import { Repeat } from "lucide-react";
import type { TripStep } from "../../types/type";

interface TripStepItemProps {
  step: TripStep;
  isTransferAfter: boolean;
}

export default function TripStepItem({
  step,
  isTransferAfter,
}: TripStepItemProps) {
  console.log(step);
  return (
    <>
      <Box component="li" sx={{ position: "relative" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: { xs: 1.5, sm: 2 },
            py: { xs: 1.25, sm: 1.5 },
            borderRadius: 3,
            backgroundColor: "action.hover",
            transition: "all 0.2s ease",
          }}
        >
          <Box
            sx={{
              flexShrink: 0,
              width: { xs: 9, sm: 10 },
              height: { xs: 9, sm: 10 },
              borderRadius: "50%",
              backgroundColor: step.line_color,
            }}
          />

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: { xs: "0.9rem", sm: "0.95rem" },
                fontWeight: 700,
                color: "text.primary",
                direction: "rtl",
              }}
            >
              {step.from_name_fa}
              <Box component="span" sx={{ mx: 0.75, color: "text.disabled" }}>
                →
              </Box>
              {step.to_name_fa}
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
              {step.minutes} دقیقه
            </Typography>
          </Box>
        </Box>
      </Box>
      {isTransferAfter && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.75,
            py: 0.75,
            color: "text.secondary",
          }}
        >
          <Repeat size={14} />
          <Typography
            sx={{
              fontSize: { xs: "0.7rem", sm: "0.75rem" },
              fontWeight: 600,
            }}
          >
            تعویض خط
          </Typography>
        </Box>
      )}
    </>
  );
}
