import { useState, useEffect } from "react";
import { ApiStation } from "../data/apiStations";
import type { SelectorProps, Station } from "../types/type";
import { ChevronDown } from "lucide-react";

const Selector = {
  Stations: ({ label, onChange, initialSelect, selected }: SelectorProps) => {
    const [open, setOpen] = useState(false);
    const [internalSelected, setInternalSelected] = useState(
      initialSelect ?? ""
    );
    const value = selected !== undefined ? selected : internalSelected;

    const handleSelect = (value: string) => {
      if (selected === undefined) {
        setInternalSelected(value);
      }
      onChange?.(value);
      setOpen(false);
    };

    return (
      <div className="w-full relative">
        <p className="text-base capitalize font-semibold text-black text-right">
          {label}
        </p>

        <div
          className="bg-white/20 backdrop-blur-xl mt-1.5 px-3 py-2 rounded-xl border border-white/30  text-white flex flex-row-reverse items-center justify-between cursor-pointer select-none transition-all w-full
          "
          onClick={() => setOpen((p) => !p)}
        >
          <span className="font-semibold text-sm text-black/40">
            {value || "ایستگاه را انتخاب کنید"}
          </span>

          <ChevronDown
            className={`w-5 h-5 text-black/40 transition-all ${
              open ? "rotate-180" : "rotate-0"
            }`}
          />
        </div>

        {open && (
          <div
            className="absolute left-0 mt-2 w-full z-50 bg-white/80 backdrop-blur-xl 
                       border border-white/40 rounded-xl shadow-xl max-h-60 overflow-y-auto animate-fadeIn"
          >
            {ApiStation.map((option: Station, idx: number) => (
              <div
                key={idx}
                onClick={() => handleSelect(option.title)}
                className="
                  px-3 py-2 cursor-pointer text-black font-semibold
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
