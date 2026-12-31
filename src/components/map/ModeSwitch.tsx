import { Button } from "@mui/material";
import { memo } from "react";

export type MapMode = "metro" | "bus";

const OPTIONS: { value: MapMode; label: string }[] = [
  { value: "metro", label: "مترو" },
  { value: "bus", label: "اتوبوس" },
];

interface ModeSwitchProps {
  mode: MapMode;
  onChange: (mode: MapMode) => void;
}

function ModeSwitch({ mode, onChange }: ModeSwitchProps) {
  return (
    <div className="flex shrink-0">
      <div
        dir="rtl"
        role="group"
        aria-label="نوع نقشه"
        className="glass flex items-center gap-0.5 rounded-full p-2"
      >
        {OPTIONS.map(({ value, label }) => (
          <Button
            key={value}
            type="button"
            variant={mode == value ? "contained" : "text"}
            aria-pressed={mode === value}
            onClick={() => onChange(value)}
            className={`rounded-full! px-3! py-1! text-xs! font-medium! sm:px-4! sm:text-sm!`}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default memo(ModeSwitch);
