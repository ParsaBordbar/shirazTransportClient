import { ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { Bus, SquareM } from "lucide-react";
import type { TransportMode } from "../../types/type";

interface TransportModeTabsProps {
  mode: TransportMode;
  onChange: (mode: TransportMode) => void;
}

/** Metro / bus segmented control for the stations page. */
export default function TransportModeTabs({
  mode,
  onChange,
}: TransportModeTabsProps) {
  return (
    <ToggleButtonGroup
      exclusive
      value={mode}
      onChange={(_, next: TransportMode | null) => {
        if (next) onChange(next);
      }}
      aria-label="نوع ایستگاه"
      sx={{
        mb: { xs: 3, sm: 4 },
        gap: 1,
        "& .MuiToggleButtonGroup-grouped": {
          borderRadius: 3,
          border: "none",
          px: { xs: 2.5, sm: 3.5 },
          py: { xs: 1, sm: 1.25 },
          backgroundColor: "var(--surface-bg)",
          backdropFilter: "blur(24px)",
          color: "text.primary",
          transition: "background-color 150ms ease",
          "&.Mui-selected": {
            backgroundColor: "var(--chip-bg)",
            color: "text.primary",
          },
          "&:hover": {
            backgroundColor: "var(--surface-bg-hover)",
          },
        },
      }}
    >
      <ToggleButton value="metro" aria-label="ایستگاه‌های مترو">
        <SquareM className="ml-1.5" size={18} />
        <Typography
          component="span"
          sx={{
            fontSize: { xs: "0.8rem", sm: "0.9rem" },
            fontWeight: 600,
            userSelect: "none",
          }}
        >
          مترو
        </Typography>
      </ToggleButton>
      <ToggleButton value="bus" aria-label="ایستگاه‌های اتوبوس">
        <Bus className="ml-1.5" size={18} />
        <Typography
          component="span"
          sx={{
            fontSize: { xs: "0.8rem", sm: "0.9rem" },
            fontWeight: 600,
            userSelect: "none",
          }}
        >
          اتوبوس
        </Typography>
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
