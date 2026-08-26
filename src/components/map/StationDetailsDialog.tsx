import {
  Box,
  Chip,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { memo } from "react";
import CloseIcon from "@mui/icons-material/Close";
import { Repeat, SquareM } from "lucide-react";

import StationPathsSection from "../stations/StationPathsSection";
import StationNeighborhoodsSection from "../stations/StationNeighborhoodsSection";

import type { Station, WheelchairAccess } from "../../types/type";

import { SECTION_LABEL_SX } from "../../constants/sectionStyles";
import ModalTheme from "../Modal";

const WHEELCHAIR_LABEL: Record<WheelchairAccess, string> = {
  yes: "دسترسی کامل با ویلچر",
  limited: "دسترسی محدود با ویلچر",
  no: "بدون دسترسی با ویلچر",
};

const lineLabel = (lineId: string) => {
  const digits = lineId.replace(/\D/g, "");

  if (!digits) {
    return lineId;
  }

  const persian = digits.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  return `خط ${persian}`;
};

interface StationDetailsDialogProps {
  station: Station | null;
  onClose: () => void;
}

function StationDetailsDialog({ station, onClose }: StationDetailsDialogProps) {
  return (
    <ModalTheme.Glass
      style={{ padding: "20px" }}
      open={station !== null}
      onClose={onClose}
      hideScroll={true}
      size="xs"
    >
      {station && (
        <DialogContent
          sx={{
            position: "relative",
            zIndex: 1,
            overflowY: "auto",

            "&::-webkit-scrollbar": {
              width: 6,
            },

            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(128, 128, 128, 0.35)",
              borderRadius: 10,
            },

            "&::-webkit-scrollbar-track": {
              background: "transparent",
            },
          }}
        >
          {/* Header */}
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            gap={1}
          >
            <Stack direction="row" gap={1} alignItems="center" minWidth={0}>
              <SquareM
                className="text-black dark:text-white"
                strokeWidth={2.5}
                size={24}
              />

              <Box minWidth={0}>
                <Typography variant="h6" fontWeight={700} noWrap>
                  {station.name}
                </Typography>
              </Box>
            </Stack>

            <IconButton
              onClick={onClose}
              aria-label="بستن"
              size="small"
              sx={{
                color: "text.secondary",
                flexShrink: 0,
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>

          {/* Station Information */}
          <Stack direction="row" flexWrap="wrap" gap={1} mt={2}>
            <Chip
              size="small"
              label={lineLabel(station.line_id)}
              sx={{
                bgcolor: "var(--chip-bg)",
              }}
            />

            <Chip
              size="small"
              label={`ایستگاه ${station.order}`}
              sx={{
                bgcolor: "var(--chip-bg)",
              }}
            />

            <Chip
              size="small"
              label={WHEELCHAIR_LABEL[station.wheelchair] ?? station.wheelchair}
              sx={{
                bgcolor: "var(--chip-bg)",
              }}
            />
          </Stack>

          {/* Interchange */}
          {station.interchange && (
            <Stack direction="row" gap={1} alignItems="center" mt={2}>
              <Repeat className="text-black dark:text-white" size={18} />

              <Typography variant="body2">
                {station.interchange_with?.length
                  ? `تعویض خط با ${station.interchange_with
                      .map(lineLabel)
                      .join("، ")}`
                  : "ایستگاه تعویض خط"}
              </Typography>
            </Stack>
          )}

          {/* Landmarks */}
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
                    sx={{
                      bgcolor: "var(--chip-bg)",
                    }}
                  />
                ))}
              </Stack>
            </Stack>
          )}

          {/* Street Access */}
          <StationPathsSection paths={station.street_access} />

          {/* Neighborhoods */}
          <StationNeighborhoodsSection neighborhoods={station.neighborhoods} />
        </DialogContent>
      )}
    </ModalTheme.Glass>
  );
}

export default memo(StationDetailsDialog);
