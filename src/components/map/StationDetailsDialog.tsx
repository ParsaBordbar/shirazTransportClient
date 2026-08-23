import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { memo } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Accessibility, Repeat, SquareM } from "lucide-react";

import StationPathsSection from "../stations/StationPathsSection";
import StationNeighborhoodsSection from "../stations/StationNeighborhoodsSection";

import type { Station, WheelchairAccess } from "../../types/type";
import { SECTION_LABEL_SX } from "../../constants/sectionStyles";

const WHEELCHAIR_LABEL: Record<WheelchairAccess, string> = {
  yes: "دسترسی کامل با ویلچر",
  limited: "دسترسی محدود با ویلچر",
  no: "بدون دسترسی با ویلچر",
};

const lineLabel = (lineId: string) => {
  const digits = lineId.replace(/\D/g, "");

  if (!digits) return lineId;

  const persian = digits.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  return `خط ${persian}`;
};

// Static, so it lives at module scope instead of being rebuilt (and handed to
// MUI as a new object) on every render.
const DIALOG_SLOT_PROPS = {
  backdrop: {
    sx: {
      backgroundColor: "rgba(5,12,24,0.45)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
    },
  },
  paper: {
    sx: {
      m: { xs: 1.5, sm: 3 },
      width: { xs: "calc(100% - 24px)", sm: "auto" },
      borderRadius: { xs: 4, sm: 5 },
      background: "var(--dialog-bg)",
      boxShadow: "var(--surface-shadow)",
    },
  },
} as const;

interface StationDetailsDialogProps {
  station: Station | null;
  onClose: () => void;
}

function StationDetailsDialog({ station, onClose }: StationDetailsDialogProps) {
  return (
    <Dialog
      open={station !== null}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      dir="rtl"
      slotProps={DIALOG_SLOT_PROPS}
    >
      {station && (
        <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: { xs: 2, sm: 2.5 } }}>
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            gap={1}
          >
            <Stack direction="row" gap={1} alignItems="center">
              <SquareM
                className="text-black dark:text-white"
                strokeWidth={2.5}
              />

              <Box>
                <Typography variant="h6" fontWeight={700}>
                  {station.name}
                </Typography>

                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {station.name_en}
                </Typography>
              </Box>
            </Stack>

            <IconButton
              onClick={onClose}
              aria-label="بستن"
              size="small"
              sx={{ color: "text.secondary" }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>

          <Stack direction="row" flexWrap="wrap" gap={1} mt={2}>
            <Chip
              size="small"
              label={lineLabel(station.line_id)}
              sx={{ bgcolor: "var(--chip-bg)" }}
            />

            <Chip
              size="small"
              label={`ایستگاه ${station.order}`}
              sx={{ bgcolor: "var(--chip-bg)" }}
            />

            <Chip
              size="small"
              icon={<Accessibility size={15} />}
              label={WHEELCHAIR_LABEL[station.wheelchair] ?? station.wheelchair}
              sx={{ bgcolor: "var(--chip-bg)" }}
            />
          </Stack>

          {station.interchange && (
            <Stack direction="row" gap={1} alignItems="center" mt={2}>
              <Repeat className="text-black dark:text-white" size={18} />

              <Typography variant="body2">
                {station.interchange_with?.length
                  ? `تعویض خط با ${station.interchange_with.map(lineLabel).join("، ")}`
                  : "ایستگاه تعویض خط"}
              </Typography>
            </Stack>
          )}

          {station.landmarks?.length > 0 && (
            <Stack gap={1} mt={2}>
              <Typography
                variant="caption"
                fontWeight={700}
                sx={SECTION_LABEL_SX}
              >
                نقاط شاخص
              </Typography>

              <Stack direction="row" flexWrap="wrap" gap={1}>
                {station.landmarks.map((landmark) => (
                  <Chip
                    key={landmark}
                    size="small"
                    label={landmark}
                    sx={{ bgcolor: "var(--chip-bg)" }}
                  />
                ))}
              </Stack>
            </Stack>
          )}

          <StationPathsSection paths={station.street_access} />

          <StationNeighborhoodsSection neighborhoods={station.neighborhoods} />
        </DialogContent>
      )}
    </Dialog>
  );
}

export default memo(StationDetailsDialog);
