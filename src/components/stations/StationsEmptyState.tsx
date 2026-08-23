import { Typography } from "@mui/material";

export default function StationsEmptyState() {
  return (
    <Typography
      textAlign="center"
      mt={6}
      sx={{
        userSelect: "none",
        color: "text.primary",
        borderRadius: 3,
        backgroundColor: "var(--surface-bg)",
        border: "1px solid var(--surface-border)",
        backdropFilter: "blur(24px)",
        px: 2,
        py: 1,
      }}
    >
      ایستگاهی پیدا نشد 😕
    </Typography>
  );
}
