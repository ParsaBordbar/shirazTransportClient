import { Box, Typography } from "@mui/material";

export default function StationsPageHeader() {
  return (
    <Box className="text-black dark:text-white" mb={5} textAlign="center">
      <Typography variant="h4" fontWeight={800}>
        ایستگاه‌های مترو شیراز
      </Typography>
      <Typography mt={1}>جستجو، مسیرها و محله‌های اطراف هر ایستگاه</Typography>
    </Box>
  );
}
