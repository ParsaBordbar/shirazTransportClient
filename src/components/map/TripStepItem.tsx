import { Box, Typography } from "@mui/material";
import { ArrowLeft, ArrowLeftRight } from "lucide-react";
import type { TripStep } from "../../types/type";
import { toPersianDigits } from "../../utils/toPersianDigits";

interface TripStepItemProps {
  step: TripStep;
  isTransferAfter: boolean;
}

export default function TripStepItem({
  step,
  isTransferAfter,
}: TripStepItemProps) {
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

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "end",
              gap: 0.25,
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: "0.9rem", sm: "0.95rem" },
                fontWeight: 700,
                color: "text.primary",
                direction: "rtl",
                display: "flex",
                alignItems: "center",
                gap: 0.75,
              }}
            >
              {step.from_name_fa}
              <ArrowLeft size={16} opacity={0.6} />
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
              {toPersianDigits(step.minutes)} دقیقه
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
          <ArrowLeftRight size={16} />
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
