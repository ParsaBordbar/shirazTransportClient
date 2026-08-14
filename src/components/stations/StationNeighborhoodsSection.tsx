import { Stack, Typography, Divider, Chip } from "@mui/material";
import { MapPin } from "lucide-react";

const SECTION_LABEL_SX = {
  userSelect: "none" as const,
  letterSpacing: "0.02em",
  textTransform: "uppercase" as const,
  opacity: 0.6,
  fontSize: "0.7rem",
};

export default function StationNeighborhoodsSection({
  neighborhoods,
}: {
  neighborhoods: string[];
}) {
  if (!neighborhoods || neighborhoods.length === 0) return null;

  return (
    <>
      <Divider sx={{ my: 2, borderColor: "rgba(255,255,255,0.3)" }} />
      <Stack gap={1}>
        <Stack direction="row" gap={1} alignItems="center">
          <MapPin className="text-black dark:text-white" size={18} />
          <Typography variant="caption" fontWeight={700} sx={SECTION_LABEL_SX}>
            محله‌های اطراف
          </Typography>
        </Stack>

        <Stack direction="row" flexWrap="wrap" gap={1}>
          {neighborhoods.map((n, i) => (
            <Chip
              key={i}
              label={n}
              size="small"
              sx={{ bgcolor: "rgba(255,255,255,0.2)" }}
              className="!text-black dark:!text-white"
            />
          ))}
        </Stack>
      </Stack>
    </>
  );
}
