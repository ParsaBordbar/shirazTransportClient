import { memo, useCallback, useMemo } from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import Selector from "../Selector";
import Tooltips from "../Tooltips";
import type { Station } from "../../types/type";
import { Box } from "@mui/material";

interface StationPickerProps {
  startId: string | null;
  endId: string | null;
  onStartChange: (id: string | null) => void;
  onEndChange: (id: string | null) => void;
  stations: Station[];
}

function StationPicker({
  startId,
  endId,
  onStartChange,
  onEndChange,
  stations,
}: StationPickerProps) {
  const byId = useMemo(
    () => new Map(stations.map((station) => [station.id, station])),
    [stations],
  );

  const startName = startId ? (byId.get(startId)?.name ?? "") : "";
  const endName = endId ? (byId.get(endId)?.name ?? "") : "";

  const hasSelection = startId !== null || endId !== null;

  const handleStartSelect = useCallback(
    (id: string) => {
      if (id !== endId) onStartChange(id);
    },
    [endId, onStartChange],
  );

  const handleEndSelect = useCallback(
    (id: string) => {
      if (id !== startId) onEndChange(id);
    },
    [startId, onEndChange],
  );

  const handleSwap = useCallback(() => {
    if (startId !== null && endId !== null) {
      onEndChange(startId);
      onStartChange(endId);
    }
  }, [startId, endId, onStartChange, onEndChange]);

  const handleReset = useCallback(() => {
    if (!hasSelection) return;
    onStartChange(null);
    onEndChange(null);
  }, [hasSelection, onStartChange, onEndChange]);

  const startStations = useMemo(
    () => stations.filter((station) => station.id !== endId),
    [stations, endId],
  );

  const endStations = useMemo(
    () => stations.filter((station) => station.id !== startId),
    [stations, startId],
  );

  return (
    <Box
      component={"div"}
      className="w-full glass p-1 md:p-3 border-none! rounded-2xl flex flex-row-reverse items-center gap-1 sm:gap-4"
    >
      <Selector.Stations
        stations={startStations}
        label="مبدا"
        selected={startId ?? undefined}
        selectedLabel={startName}
        onChange={handleStartSelect}
      />
      <div className="flex flex-col items-center gap-1 sm:gap-2">
        <Tooltips.Glass title="تعویض مبدا و مقصد">
          <button
            onClick={handleSwap}
            className="rounded-full cursor-pointer border-none! glass-surface p-2"
          >
            <ArrowLeftRight className="size-4 dark:!text-white !text-black" />
          </button>
        </Tooltips.Glass>
        <Tooltips.Glass title="پاک کردن انتخاب‌ها">
          <button
            onClick={handleReset}
            aria-disabled={!hasSelection}
            className={`rounded-full border-none! glass-surface p-2 transition-opacity ${
              hasSelection
                ? "cursor-pointer"
                : "cursor-not-allowed opacity-40"
            }`}
          >
            <RotateCcw className="size-4 dark:!text-white !text-black" />
          </button>
        </Tooltips.Glass>
      </div>
      <Selector.Stations
        stations={endStations}
        label="مقصد"
        selected={endId ?? undefined}
        selectedLabel={endName}
        onChange={handleEndSelect}
      />
    </Box>
  );
}

export default memo(StationPicker);