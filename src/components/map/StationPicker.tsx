import { memo, useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftRight } from "lucide-react";
import Selector from "../Selector";
import Tooltips from "../Tooltips";
import type { Station } from "../../types/type";
import { Box } from "@mui/material";
import ResetStationsButton from "../stations/ResetStationsButton";
import { VoiceStatusStripMemo, VoiceTripButtonMemo } from "./VoiceTripInput";
import { useVoiceInput } from "../../voice/voiceEngine";
import { matchTrip, type VoiceTripMatch } from "../../voice/stationMatcher";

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
  const {
    status: voiceStatus,
    transcript: voiceTranscript,
    error: voiceError,
    progress: voiceProgress,
    supported: voiceSupported,
    modelReady,
    prepare,
    listen,
    finish,
    cancel,
    reset,
  } = useVoiceInput();
  const [voiceMessage, setVoiceMessage] = useState<string | null>(null);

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

  // Voice input: apply a spoken trip. Mirrors the selectors' guards — the
  // same station can't be both ends, and a role equal to the current other
  // end is ignored (the user re-stated an existing selection).
  const applyVoiceTrip = useCallback(
    (match: VoiceTripMatch) => {
      const origin =
        match.origin && match.origin.id !== endId ? match.origin : null;
      const destination =
        match.destination &&
        match.destination.id !== startId &&
        match.destination.id !== origin?.id
          ? match.destination
          : null;

      if (!origin && !destination) {
        if (match.origin || match.destination) {
          setVoiceMessage("ایستگاه گفته‌شده با انتخاب فعلی یکسان است.");
        } else {
          setVoiceMessage(
            match.heardSomething
              ? "هیچ ایستگاهی شناسایی نشد؛ کامل‌تر بگویید، مثلاً: «از میدان آزادی به دانشگاه»"
              : "چیزی شنیده نشد؛ دوباره تلاش کنید.",
          );
        }
        return;
      }

      if (origin) onStartChange(origin.id);
      if (destination) onEndChange(destination.id);

      const parts: string[] = [];
      if (origin) parts.push(`مبدا: ${origin.name}`);
      if (destination) parts.push(`مقصد: ${destination.name}`);
      setVoiceMessage(`شناسایی شد — ${parts.join("، ")}`);

      const finalStart = origin?.id ?? startId;
      const finalEnd = destination?.id ?? endId;
      if (finalStart && finalEnd && finalStart !== finalEnd) {
        navigate(tripPath(finalStart, finalEnd), { replace: true });
      }
    },
    [startId, endId, onStartChange, onEndChange, navigate],
  );

  const handleVoiceClick = useCallback(async () => {
    setVoiceMessage(null);

    if (voiceStatus === "listening") {
      const transcript = await finish();
      applyVoiceTrip(
        matchTrip(transcript, stations, { hasStart: startId !== null }),
      );
      reset();
      return;
    }
    if (voiceStatus !== "idle") return;

    // First use: fetch + load the model, then ask for a second tap — the mic
    // must open inside the tap's user gesture (iOS) and the download takes a
    // while, so it can't be part of this click.
    if (!modelReady) {
      try {
        await prepare();
        setVoiceMessage(
          "مدل صوتی آماده شد. دوباره دکمهٔ میکروفون را بزنید و بگویید: «از … به …»",
        );
      } catch {
        // The engine surfaced the error; the strip shows it.
      }
      return;
    }

    await listen();
  }, [
    voiceStatus,
    modelReady,
    startId,
    stations,
    finish,
    reset,
    prepare,
    listen,
    applyVoiceTrip,
  ]);

  const handleVoiceCancel = useCallback(() => {
    cancel();
    setVoiceMessage(null);
  }, [cancel]);

  const startStations = useMemo(
    () => stations.filter((station) => station.id !== endId),
    [stations, endId],
  );

  const endStations = useMemo(
    () => stations.filter((station) => station.id !== startId),
    [stations, startId],
  );

  return (
    <div className="w-full flex flex-col gap-2">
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
          <VoiceTripButtonMemo
            status={voiceStatus}
            supported={voiceSupported}
            onClick={handleVoiceClick}
          />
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
      <VoiceStatusStripMemo
        state={{
          status: voiceStatus,
          progress: voiceProgress,
          transcript: voiceTranscript,
          error: voiceError,
        }}
        message={voiceMessage}
        onCancel={handleVoiceCancel}
      />
    </div>
  );
}

export default memo(StationPicker);
