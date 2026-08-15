import { useEffect, useState } from "react";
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

export default function StationPicker({
    startIndex,
    endIndex,
    onStartChange,
    onEndChange,
    stations,
}: StationPickerProps) {
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");

    useEffect(() => {
        setStart(startIndex !== null ? stations[startIndex].name : "");
    }, [startIndex, stations]);

    useEffect(() => {
        setEnd(endIndex !== null ? stations[endIndex].name : "");
    }, [endIndex, stations]);

    const handleStartSelect = (name: string) => {
        const station = stations.find((s) => s.name === name);
        if (station) onStartChange(station.order - 1);
    };

    const handleEndSelect = (name: string) => {
        const station = stations.find((s) => s.name === name);
        if (station && station.order !== startIndex) {
            onEndChange(station.order - 1);
        }
    };

    const handleSwap = () => {
        if (startIndex !== null && endIndex !== null) {
            onEndChange(startIndex);
            onStartChange(endIndex);
        }
    };

    const startStations = stations.filter((s) => s.order - 1 !== endIndex);
    const endStations = stations.filter((s) => s.order - 1 !== startIndex);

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