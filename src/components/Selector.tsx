import { useState, useRef, useEffect } from "react";
import type { SelectorProps, Station } from "../types/type";
import { ChevronDown } from "lucide-react";

const Selector = {
  Stations: ({ label, onChange, selected, stations }: SelectorProps) => {
    const [open, setOpen] = useState(false);
    const value = selected !== undefined ? selected : "";
    const containerRef = useRef<HTMLDivElement>(null);

    const handleSelect = (value: string) => {
      onChange?.(value);
      setOpen(false);
    };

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
      return () =>
        document.removeEventListener("mousedown", handleOutsideClick);
    }, [open]);

    return (
      <div ref={containerRef} className="w-full relative">
        {label && (
          <p className="hidden md:inline-block capitalize font-semibold text-black dark:text-[#9E9EA7] w-full !text-right">
            {label}
          </p>
        )}

        <div
          className="backdrop-blur-2xl md:mt-1.5 px-3 py-2 rounded-xl flex flex-row-reverse items-center justify-between cursor-pointer select-none transition-all w-full
            bg-white/10 dark:bg-white/5
          "
          onClick={() => setOpen((p) => !p)}
        >
          <span className="font-semibold text-xs sm:text-sm text-black/40 dark:text-[#9E9EA7]">
            {value || `ایستگاه ${label}`}
          </span>

          <ChevronDown
            className={`size-4 md:size-5 transition-all dark:text-[#9E9EA7] text-black/40 ${
              open ? "rotate-180" : "rotate-0"
            }`}
          />
        </div>

        {open && (
          <div
            className="absolute hide-scrollbar left-0 mt-2 w-full z-50 backdrop-blur-xl 
                       rounded-xl shadow-xl max-h-60 overflow-y-auto animate-fadeIn
                       bg-white/80 dark:bg-neutral-900/90
                       border border-white/40 dark:border-white/10"
          >
            {stations.map((option: Station, idx: number) => (
              <div
                key={idx}
                onClick={() => handleSelect(option.title)}
                className="
                  px-3 py-2 cursor-pointer md:text-base sm:text-sm text-xs text-right font-semibold
                  text-black dark:text-[#9E9EA7]
                  hover:bg-white/50 dark:hover:bg-white/10
                  transition-colors
                "
              >
                {option.title}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  },
};

export default Selector;
