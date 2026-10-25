import { memo, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftRight } from "lucide-react";
import Selector from "../Selector";
import Tooltips from "../Tooltips";
import type { Station } from "../../types/type";
import { Box } from "@mui/material";
import ResetStationsButton from "../stations/ResetStationsButton";

interface StationPickerProps {
  startId: string | null;
  endId: string | null;
  onStartChange: (id: string | null) => void;
  onEndChange: (id: string | null) => void;
  stations: Station[];
}

const tripPath = (startId: string, endId: string) =>
  `/trip/${encodeURIComponent(startId)}/${encodeURIComponent(endId)}`;

function StationPicker({
  startId,
  endId,
  onStartChange,
  onEndChange,
  stations,
}: StationPickerProps) {
  const navigate = useNavigate();

  const byId = useMemo(
    () => new Map(stations.map((station) => [station.id, station])),
    [stations],
  );

  const startName = startId ? (byId.get(startId)?.name ?? "") : "";
  const endName = endId ? (byId.get(endId)?.name ?? "") : "";

  const hasSelection = startId !== null || endId !== null;
  const canSwap = startId !== null && endId !== null;

  const handleStartSelect = useCallback(
    (id: string) => {
      if (id === endId) return;

      onStartChange(id);

      if (endId) navigate(tripPath(id, endId), { replace: true });
    },
    [endId, onStartChange, navigate],
  );

  const handleEndSelect = useCallback(
    (id: string) => {
      if (id === startId) return;

      onEndChange(id);

      if (startId) navigate(tripPath(startId, id), { replace: true });
    },
    [startId, onEndChange, navigate],
  );

  const handleSwap = useCallback(() => {
    if (startId === null || endId === null) return;

    onEndChange(startId);
    onStartChange(endId);

    navigate(tripPath(endId, startId), { replace: true });
  }, [startId, endId, onStartChange, onEndChange, navigate]);

  const handleReset = useCallback(() => {
    if (!hasSelection) return;

    onStartChange(null);
    onEndChange(null);

    navigate("/", { replace: true });
  }, [hasSelection, onStartChange, onEndChange, navigate]);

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
      className="w-full glass p-2 md:p-3 border-none! rounded-2xl flex flex-row-reverse items-center gap-1 sm:gap-4"
    >
      <Selector.Stations
        stations={startStations}
        label="مبدا"
        selected={startId ?? undefined}
        selectedLabel={startName}
        onChange={handleStartSelect}
      />

      <div className="flex items-center gap-1 sm:gap-2">
        <Tooltips.Glass title="تعویض مبدا و مقصد">
          <button
            type="button"
            onClick={handleSwap}
            aria-disabled={!canSwap}
            aria-label="تعویض مبدا و مقصد"
            className={`rounded-full border-none! glass-surface p-2 transition-opacity ${
              canSwap ? "cursor-pointer" : "cursor-not-allowed opacity-40"
            }`}
          >
            <ArrowLeftRight className="size-4 dark:!text-white !text-black" />
          </button>
        </Tooltips.Glass>
        <ResetStationsButton
          hasSelection={hasSelection}
          onReset={handleReset}
        />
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
