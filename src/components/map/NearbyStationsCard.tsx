import { memo } from "react";
import { Bus, Loader2, MapPinOff, TrainFront, X } from "lucide-react";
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
  /** Geolocation failure (permission, insecure origin, timeout). */
  geoError?: string | null;
  /** Nearby endpoints failure (network / API down). */
  nearbyError?: string | null;
  onClose: () => void;
  onLocateStation: (station: Station) => void;
  /** Re-run the whole locate + nearby flow. */
  onRetry?: () => void;
}

const walkText = (meters: number, minutes: number) =>
  `${toPersianDigits(meters)} متر · ${toPersianDigits(minutes)} دقیقه پیاده`;

/**
 * "What is near me" — always rendered while the nearby session is active, so
 * every state is visible: locating, geolocation failure (with the macOS
 * hint), API failure (with retry), an honest empty, or the ranked list.
 * role="status" announces each change to screen readers.
 */
function NearbyStationsCard({
  metro,
  bus,
  loading,
  geoError,
  nearbyError,
  onClose,
  onLocateStation,
  onRetry,
}: NearbyStationsCardProps) {
  const notice = geoError ?? nearbyError;
  const empty =
    !loading && !notice && metro.length === 0 && bus.length === 0;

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

      {notice ? (
        <div
          role="status"
          className="mt-2 flex items-start justify-between gap-2 rounded-xl bg-red-500/10 px-2 py-2"
        >
          <p className="text-xs leading-relaxed font-semibold text-red-700 dark:text-red-300">
            {notice}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="shrink-0 cursor-pointer rounded-full border-none! bg-red-500/20 px-2.5 py-1 text-xs font-bold text-red-700 transition-all dark:text-red-300 hover:bg-red-500/30 active:scale-95"
            >
              تلاش دوباره
            </button>
          )}
        </div>
      ) : loading ? (
        <div className="mt-2 flex items-center gap-1.5 px-2 py-2">
          <Loader2 className="size-3.5 animate-spin text-black/60 dark:text-white/60" />
          <Typography className="text-xs text-black/60 dark:text-white/60">
            در حال یافتن ایستگاه‌های نزدیک…
          </Typography>
        </div>
      ) : empty ? (
        <div className="mt-2 flex items-center gap-1.5 px-2 py-2">
          <MapPinOff className="size-4 text-black/50 dark:text-white/60" />
          <Typography className="text-xs text-black/60 dark:text-white/60">
            هیچ ایستگاهی در نزدیکی شما پیدا نشد.
          </Typography>
        </div>
      ) : (
        <>
          <Typography className="!mt-0.5 text-xs text-black/50 dark:text-white/60">
            بر اساس موقعیت فعلی شما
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
        </>
      )}
    </Box>
  );
}

export default memo(NearbyStationsCard);
