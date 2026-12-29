import { memo } from "react";
import { Bus, TrainFront, X } from "lucide-react";
import { Box, Typography } from "@mui/material";
import { toPersianDigits } from "../../utils/toPersianDigits";
import type {
  NearbyBusStopResult,
  NearbyStationResult,
  Station,
} from "../../types/type";

interface NearbyStationsCardProps {
  metro: NearbyStationResult[];
  bus: NearbyBusStopResult[];
  loading: boolean;
  onClose: () => void;
  onLocateStation: (station: Station) => void;
}

const walkText = (meters: number, minutes: number) =>
  `${toPersianDigits(meters)} متر · ${toPersianDigits(minutes)} دقیقه پیاده`;

function NearbyStationsCard({
  metro,
  bus,
  loading,
  onClose,
  onLocateStation,
}: NearbyStationsCardProps) {
  if (!loading && metro.length === 0 && bus.length === 0) return null;

  return (
    <Box
      component="div"
      dir="rtl"
      className="glass w-full rounded-2xl p-3"
      aria-label="نزدیک‌ترین ایستگاه‌ها"
    >
      <div className="flex items-center justify-between gap-2">
        <Typography className="text-sm font-bold text-black dark:text-white">
          نزدیک‌ترین ایستگاه‌ها
        </Typography>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن فهرست ایستگاه‌های نزدیک"
          className="cursor-pointer rounded-full glass-surface border-none! p-1"
        >
          <X className="size-3.5 text-black dark:text-white" />
        </button>
      </div>

      <Typography className="!mt-0.5 text-xs text-black/50 dark:text-white/60">
        {loading ? "در حال یافتن…" : "بر اساس موقعیت فعلی شما"}
      </Typography>

      <div className="mt-2 flex flex-col gap-1">
        {metro.map(({ station, distance_meters, walking_minutes }) => (
          <button
            key={station.id}
            type="button"
            onClick={() => onLocateStation(station)}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-right transition-all hover:!bg-black/5 dark:hover:!bg-white/10 border-none! w-full"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <TrainFront className="size-4 shrink-0 text-black dark:text-white" />
              <span className="truncate text-xs font-semibold text-black dark:text-white">
                {station.name}
              </span>
            </span>
            <span className="shrink-0 text-[0.7rem] text-black/50 dark:text-white/60">
              {walkText(distance_meters, walking_minutes)}
            </span>
          </button>
        ))}

        {bus.map(({ stop, distance_meters, walking_minutes }) => (
          <div
            key={stop.id}
            className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <Bus className="size-4 shrink-0 text-black dark:text-white" />
              <span className="truncate text-xs font-semibold text-black dark:text-white">
                {stop.name}
              </span>
            </span>
            <span className="shrink-0 text-[0.7rem] text-black/50 dark:text-white/60">
              {walkText(distance_meters, walking_minutes)}
            </span>
          </div>
        ))}
      </div>
    </Box>
  );
}

export default memo(NearbyStationsCard);
