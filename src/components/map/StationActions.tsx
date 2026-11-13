import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import { MapPin, Navigation2, Repeat, SquareM } from "lucide-react";

import type { Station, WheelchairAccess } from "../../types/type";
import {
  isStationOpen,
  lineLabel,
  UNDER_CONSTRUCTION_LABEL,
} from "../../utils/station";

import StationPathsSection from "../stations/StationPathsSection";
import StationNeighborhoodsSection from "../stations/StationNeighborhoodsSection";

interface StationActionsProps {
  station: Station;
  isStart: boolean;
  isEnd: boolean;
  onSetStart?: () => void;
  onSetEnd?: () => void;
}

const WHEELCHAIR_LABEL: Record<WheelchairAccess, string> = {
  yes: "دسترسی کامل با ویلچر",
  limited: "دسترسی محدود با ویلچر",
  no: "بدون دسترسی با ویلچر",
  planned: "دسترسی با ویلچر در برنامه",
};

export default function StationActions({
  station,
  isStart,
  isEnd,
  onSetStart,
  onSetEnd,
}: StationActionsProps) {
  return (
    <Box
      dir="rtl"
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        height: "100%",
        gap: 2,
      }}
    >
      <Box
        sx={{
          width: "100%",
        }}
      >
        <Stack direction="row" alignItems="center" gap={1.5}>
          <Box
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              borderRadius: 2.5,

              backgroundColor: "var(--chip-bg)",

              color: "text.primary",
            }}
          >
            <SquareM className="text-black dark:text-white" strokeWidth={2.5} />
          </Box>

          <Box
            sx={{
              minWidth: 0,
              flex: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1.4,
                color: "text.primary",
              }}
            >
              {station.name}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" flexWrap="wrap" gap={0.75} mt={2}>
          {!isStationOpen(station) && (
            <Chip
              size="small"
              color="warning"
              label={UNDER_CONSTRUCTION_LABEL}
            />
          )}
          <Chip
            size="small"
            label={lineLabel(station.line_id)}
            sx={{
              backgroundColor: "var(--chip-bg)",
            }}
          />

          <Chip
            size="small"
            label={`ایستگاه ${station.order}`}
            sx={{
              backgroundColor: "var(--chip-bg)",
            }}
          />

          <Chip
            size="small"
            label={WHEELCHAIR_LABEL[station.wheelchair] ?? station.wheelchair}
            sx={{
              backgroundColor: "var(--chip-bg)",
            }}
          />
        </Stack>

        {station.interchange && (
          <Stack direction="row" alignItems="center" gap={1} mt={1.5}>
            <Repeat size={17} strokeWidth={2.2} />

            <Typography
              sx={{
                fontSize: 13,
                color: "text.secondary",
              }}
            >
              {station.interchange_with?.length
                ? `تعویض خط با ${station.interchange_with
                    .map(lineLabel)
                    .join("، ")}`
                : "ایستگاه تعویض خط"}
            </Typography>
          </Stack>
        )}

        {station.landmarks?.length > 0 && (
          <Box mt={1.5}>
            <Typography
              sx={{
                mb: 0.75,
                fontSize: 11,
                fontWeight: 700,
                color: "text.primary",
              }}
            >
              نقاط شاخص
            </Typography>

            <Stack direction="row" flexWrap="wrap" gap={0.75}>
              {station.landmarks.map((landmark) => (
                <Chip
                  key={landmark}
                  size="small"
                  label={landmark}
                  sx={{
                    backgroundColor: "var(--chip-bg)",
                  }}
                />
              ))}
            </Stack>
          </Box>
        )}

        <StationPathsSection paths={station.street_access} />

        <StationNeighborhoodsSection neighborhoods={station.neighborhoods} />

        {!isStationOpen(station) && (
          <Typography sx={{ mt: 2, fontSize: 13, color: "text.secondary" }}>
            این ایستگاه هنوز افتتاح نشده و نمی‌توان آن را به‌عنوان مبدأ یا مقصد
            انتخاب کرد.
          </Typography>
        )}
      </Box>
      {onSetStart && onSetEnd && (
        <Stack direction="row" spacing={0} className="flex items-center gap-4">
          <Button
            component="button"
            type="button"
            onClick={onSetStart}
            aria-pressed={isStart}
            sx={{
              flex: 1,
              minWidth: 0,

              border: 0,
              cursor: "pointer",

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              gap: 0.75,

              height: 46,
              px: 1,

              borderRadius: 2.5,

              color: "text.primary",

              backgroundColor: isStart ? "var(--chip-bg)" : "transparent",

              transition: "background-color 0.2s ease, transform 0.15s ease",

              "&:hover": {
                backgroundColor: "var(--chip-bg)",
              },

              "&:active": {
                transform: "scale(0.97)",
              },
            }}
          >
            <Navigation2 size={18} strokeWidth={2.3} />

            <Typography
              component="span"
              sx={{
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {isStart ? "مبدأ انتخاب شد" : "انتخاب مبدأ"}
            </Typography>
          </Button>
          <Box
            component="button"
            type="button"
            onClick={onSetEnd}
            aria-pressed={isEnd}
            sx={{
              flex: 1,
              minWidth: 0,

              border: 0,
              cursor: "pointer",

              display: "flex",
              alignItems: "center",
              justifyContent: "center",

              gap: 0.75,

              height: 46,
              px: 1,

              borderRadius: 2.5,

              color: "text.primary",

              backgroundColor: isEnd ? "var(--chip-bg)" : "transparent",

              transition: "background-color 0.2s ease, transform 0.15s ease",

              "&:hover": {
                backgroundColor: "var(--chip-bg)",
              },

              "&:active": {
                transform: "scale(0.97)",
              },
            }}
          >
            <MapPin size={18} strokeWidth={2.3} />

            <Typography
              component="span"
              sx={{
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {isEnd ? "مقصد انتخاب شد" : "انتخاب مقصد"}
            </Typography>
          </Box>
        </Stack>
      )}
    </Box>
  );
}
