import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { SelectorProps, Station } from "../types/type";
import { ChevronDown } from "lucide-react";

const StationSelector = memo(function StationSelector({
  label,
  onChange,
  selected,
  stations,
}: SelectorProps) {
  const [open, setOpen] = useState(false);
  const value = selected ? selected : `ایستگاه ${label}`;
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSelect = useCallback(
    (value: string) => {
      onChange?.(value);
      setOpen(false);
    },
    [onChange],
  );

  const toggleOpen = useCallback(() => setOpen((p) => !p), []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    if (open) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  return (
    <div ref={containerRef} className="w-full relative">
      {label && (
        <p className="hidden md:inline-block capitalize font-semibold text-black dark:text-white w-full !text-right">
          {label}
        </p>
      )}

      <div
        className="glass glass-hover md:mt-1.5 px-3 py-2 rounded-xl flex flex-row-reverse items-center justify-between cursor-pointer select-none transition-all w-full"
        onClick={toggleOpen}
      >
        <span className="font-semibold text-xs sm:text-sm text-black/40 dark:text-white">
          {value}
        </span>

        <ChevronDown
          className={`size-4 md:size-5 transition-all dark:text-white text-black/40 ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </div>

      {open && (
        <div
          className="glass absolute hide-scrollbar left-0 mt-4 w-full z-50
                       rounded-xl max-h-60 overflow-y-auto animate-fadeIn"
        >
          {stations.map((option: Station) => (
            <div
              key={option.id}
              onClick={() => handleSelect(option.name)}
              className="
                  px-3 py-2 cursor-pointer md:text-base sm:text-sm text-xs text-right font-semibold
                  text-black dark:text-white
                  hover:bg-white/50 dark:hover:bg-[var(--surface-bg-hover)]
                  transition-colors
                "
            >
              {option.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

const Selector = { Stations: StationSelector };

export default Selector;
