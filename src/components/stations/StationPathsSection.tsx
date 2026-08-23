import { Stack, Typography, Divider } from "@mui/material";
import RouteIcon from "@mui/icons-material/AltRoute";
import { SECTION_LABEL_SX } from "../../constants/sectionStyles";

export default function StationPathsSection({ paths }: { paths: string[] }) {
  if (!paths || paths.length === 0) return null;

  return (
    <>
      <Divider sx={{ my: 2, borderColor: "var(--surface-border)" }} />
      <Stack gap={1}>
        <Stack direction="row" gap={1} alignItems="center">
          <RouteIcon className="text-black dark:text-white" fontSize="small" />
          <Typography variant="caption" fontWeight={700} sx={SECTION_LABEL_SX}>
            مسیرها
          </Typography>
        </Stack>

        {paths.map((path, i) => (
          <Typography key={i} variant="body2" sx={{ userSelect: "none" }}>
            • {path}
          </Typography>
        ))}
      </Stack>
    </>
  );
}
