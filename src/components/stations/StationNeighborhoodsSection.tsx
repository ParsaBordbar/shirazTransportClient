import { Stack, Typography, Divider, Chip } from "@mui/material";
import { MapPin } from "lucide-react";
import { SECTION_LABEL_SX } from "../../constants/sectionStyles";

export default function StationNeighborhoodsSection({
  neighborhoods,
}: {
  neighborhoods: string[];
}) {
  if (!neighborhoods || neighborhoods.length === 0) return null;

  return (
    <>
      <Divider sx={{ my: 2, borderColor: "var(--surface-border)" }} />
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
              sx={{ bgcolor: "var(--chip-bg)", userSelect: "none" }}
              className="!text-black dark:!text-white"
            />
          ))}
        </Stack>
      </Stack>
    </>
  );
}
