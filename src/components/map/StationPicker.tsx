import { memo, useCallback, useMemo } from "react";
import { ArrowLeftRight } from "lucide-react";
import Selector from "../Selector";
import Tooltips from "../Tooltips";
import type { Station } from "../../types/type";

interface StationPickerProps {
  startIndex: number | null;
  endIndex: number | null;
  onStartChange: (index: number | null) => void;
  onEndChange: (index: number | null) => void;
  stations: Station[];
}

function StationPicker({
  startIndex,
  endIndex,
  onStartChange,
  onEndChange,
  stations,
}: StationPickerProps) {
  // The selected names are pure functions of the indices, so they no longer
  // live in state behind a pair of effects (which cost an extra render per
  // selection and could show a stale name for one frame).
  const start = startIndex !== null ? (stations[startIndex]?.name ?? "") : "";
  const end = endIndex !== null ? (stations[endIndex]?.name ?? "") : "";

  // Name -> index, so selecting is a hash lookup instead of a linear scan.
  const indexByName = useMemo(() => {
    const map = new Map<string, number>();

    stations.forEach((station, index) => map.set(station.name, index));

    return map;
  }, [stations]);

  const handleStartSelect = useCallback(
    (name: string) => {
      const index = indexByName.get(name);

      if (index !== undefined && index !== endIndex) onStartChange(index);
    },
    [indexByName, endIndex, onStartChange],
  );

  const handleEndSelect = useCallback(
    (name: string) => {
      const index = indexByName.get(name);

      if (index !== undefined && index !== startIndex) onEndChange(index);
    },
    [indexByName, startIndex, onEndChange],
  );

  const handleSwap = useCallback(() => {
    if (startIndex !== null && endIndex !== null) {
      onEndChange(startIndex);
      onStartChange(endIndex);
    }
  }, [startIndex, endIndex, onStartChange, onEndChange]);

  const startStations = useMemo(
    () => stations.filter((_, index) => index !== endIndex),
    [stations, endIndex],
  );

  const endStations = useMemo(
    () => stations.filter((_, index) => index !== startIndex),
    [stations, startIndex],
  );

  return (
    <div className="w-full bg-white/10 backdrop-blur-xl p-1 md:p-3 rounded-2xl flex flex-row-reverse items-center gap-1 sm:gap-4">
      <Selector.Stations
        stations={startStations}
        label="مبدا"
        selected={start}
        onChange={handleStartSelect}
      />
      <Tooltips.Glass title="تعویض مبدا و مقصد">
        <button
          onClick={handleSwap}
          className="rounded-full cursor-pointer bg-white/20 backdrop-blur-xl p-2"
        >
          <ArrowLeftRight className="size-4 dark:!text-white !text-black" />
        </button>
      </Tooltips.Glass>
      <Selector.Stations
        stations={endStations}
        label="مقصد"
        selected={end}
        onChange={handleEndSelect}
      />
    </div>
  );
}

export default memo(StationPicker);
