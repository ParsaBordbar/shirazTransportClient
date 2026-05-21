import { useState } from "react";
import type { SelectorProps, Station } from "../types/type";
import { ChevronDown } from "lucide-react";

const Selector = {
  Stations: ({ label, onChange, selected, stations }: SelectorProps) => {
    const [open, setOpen] = useState(false);
    const value = selected !== undefined ? selected : "";

    const handleSelect = (value: string) => {
      // if (selected === undefined) {
      //   setInternalSelected(value);
      // }
      onChange?.(value);
      setOpen(false);
    };

    return (
      <div className="w-full relative">
        {label && (
          <p className="hidden md:inline-block capitalize font-semibold text-black text-right">
            {label}
          </p>
        )}

        <div
          className="bg-white/20 backdrop-blur-xl md:mt-1.5 px-3 py-2 rounded-xl border border-white/30  text-white flex flex-row-reverse items-center justify-between cursor-pointer select-none transition-all w-full
          "
          onClick={() => setOpen((p) => !p)}
        >
          <span className="font-semibold text-xs sm:text-sm text-black/40">
            {value || `ایستگاه ${label}`}
          </span>

          <ChevronDown
            className={`size-4 md:size-5 text-black/40 transition-all ${
              open ? "rotate-180" : "rotate-0"
            }`}
          />
        </div>

        {open && (
          <div
            className="absolute hide-scrollbar left-0 mt-2 w-full z-50 bg-white/80 backdrop-blur-xl 
                       border border-white/40 rounded-xl shadow-xl max-h-60 overflow-y-auto animate-fadeIn"
          >
            {stations.map((option: Station, idx: number) => (
              <div
                key={idx}
                onClick={() => handleSelect(option.title)}
                className="
                  px-3 py-2 cursor-pointer md:text-base sm:text-sm text-xs text-right text-black font-semibold
                  hover:bg-white/50 hover:text-black transition-colors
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
