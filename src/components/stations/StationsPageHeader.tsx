import { Box, Typography } from "@mui/material";
import type { TransportMode } from "../../types/type";

interface StationsPageHeaderProps {
  mode: TransportMode;
}

const COPY = {
  metro: {
    title: "ایستگاه‌های مترو شیراز",
    subtitle: "جستجو، مسیرها و محله‌های اطراف هر ایستگاه",
  },
  bus: {
    title: "ایستگاه‌های اتوبوس شیراز",
    subtitle: "فهرست ایستگاه‌ها و خطوط عبوری از هر ایستگاه",
  },
} as const;

export default function StationsPageHeader({ mode }: StationsPageHeaderProps) {
  const copy = COPY[mode];

  return (
    <Box className="text-black dark:text-white" mb={5} textAlign="center">
      <Typography variant="h4" fontWeight={800}>
        {copy.title}
      </Typography>
      <Typography mt={1}>{copy.subtitle}</Typography>
    </Box>
  );
}
