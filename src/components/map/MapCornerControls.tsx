import { memo } from "react";
import { Bus, LocateFixed, Loader2, SquareM, X } from "lucide-react";
import Tooltips from "../Tooltips";
import { busRouteColor } from "../../constants/busRouteColors";
import { toPersianDigits } from "../../utils/toPersianDigits";
import type { GeolocationStatus } from "../../hooks/useGeolocation";
import type { MapNetworkLayer } from "../../types/type";

const LOCATE_LABEL = "نزدیک‌ترین ایستگاه‌ها به من";
const LAYER_LABEL = "لایه نقشه";

interface MapLayerToggleProps {
  value: MapNetworkLayer;
  onChange: (layer: MapNetworkLayer) => void;
}

function MapLayerToggle({ value, onChange }: MapLayerToggleProps) {
  const segments: Array<{
    layer: MapNetworkLayer;
    label: string;
    icon: React.ReactNode;
  }> = [
    { layer: "metro", label: "مترو", icon: <SquareM className="size-3.5" /> },
    { layer: "bus", label: "اتوبوس", icon: <Bus className="size-3.5" /> },
  ];

  return (
    <div
      role="radiogroup"
      aria-label={LAYER_LABEL}
      dir="rtl"
      className="glass flex items-center gap-0.5 rounded-full p-0.5"
    >
      {segments.map(({ layer, label, icon }) => (
        <button
          key={layer}
          type="button"
          role="radio"
          aria-checked={value === layer}
          aria-label={label}
          onClick={() => onChange(layer)}
          className={`flex cursor-pointer items-center gap-1 rounded-full border-none! px-2.5 py-1.5 text-xs font-semibold transition-all ${
            value === layer
              ? "!bg-black/15 dark:!bg-white/20"
              : "hover:!bg-black/5 dark:hover:!bg-white/10"
          } text-black dark:text-white`}
        >
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}

interface LocateButtonProps {
  status: GeolocationStatus;
  onClick: () => void;
}

function LocateButton({ status, onClick }: LocateButtonProps) {
  const locating = status === "locating";

  return (
    <Tooltips.Glass title={LOCATE_LABEL}>
      <button
        type="button"
        onClick={onClick}
        disabled={locating}
        aria-label={LOCATE_LABEL}
        className="glass flex cursor-pointer items-center gap-1 rounded-full border-none! px-3 py-1.5 text-xs font-semibold text-black transition-all dark:text-white hover:!bg-black/5 dark:hover:!bg-white/10 active:scale-95 disabled:cursor-wait disabled:opacity-70"
      >
        {locating ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <LocateFixed className="size-3.5" />
        )}
        {locating ? "در حال یافتن…" : "موقعیت من"}
      </button>
    </Tooltips.Glass>
  );
}

interface MapCornerControlsProps {
  layer: MapNetworkLayer;
  onLayerChange: (layer: MapNetworkLayer) => void;
  geolocationStatus: GeolocationStatus;
  onLocate: () => void;
  selectedRouteId: string | null;
  onClearRoute: () => void;
}

/**
 * Fixed bottom-right map corner: the network layer switch, the isolated
 * route chip and the locate button. The HUD stays metro-first; these swap
 * the base network layer and answer "what is near me".
 */
function MapCornerControls({
  layer,
  onLayerChange,
  geolocationStatus,
  onLocate,
  selectedRouteId,
  onClearRoute,
}: MapCornerControlsProps) {
  return (
    <div
      className="fixed z-20 flex flex-col items-end gap-2
        bottom-4 right-4
        max-[600px]:bottom-7 max-[600px]:right-3"
    >
      {selectedRouteId && (
        <button
          type="button"
          onClick={onClearRoute}
          aria-label={`نمایش همه خطوط اتوبوس (خط ${selectedRouteId} انتخاب شده)`}
          className="glass flex cursor-pointer items-center gap-1.5 rounded-full border-none! px-3 py-1.5 text-xs font-semibold text-black transition-all dark:text-white hover:!bg-black/5 dark:hover:!bg-white/10 active:scale-95"
        >
          <span
            aria-hidden="true"
            className="size-2.5 rounded-full"
            style={{ background: busRouteColor(selectedRouteId) }}
          />
          {`خط ${toPersianDigits(selectedRouteId)}`}
          <X className="size-3" />
        </button>
      )}
      <LocateButton status={geolocationStatus} onClick={onLocate} />
      <MapLayerToggle value={layer} onChange={onLayerChange} />
    </div>
  );
}

export default memo(MapCornerControls);
