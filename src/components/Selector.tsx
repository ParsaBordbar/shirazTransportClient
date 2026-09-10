import { memo, useCallback, useMemo, useState } from "react";
import { Menu, MenuItem } from "@mui/material";
import type { SelectorProps, Station } from "../types/type";
import { ChevronDown } from "lucide-react";
import { lineLabel } from "../utils/station";

const StationSelector = memo(function StationSelector({
  label,
  onChange,
  selected,
  selectedLabel,
  stations,
}: SelectorProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined);
  const open = Boolean(anchorEl);
  const value = selectedLabel || `ایستگاه ${label}`;

  const multiLine = useMemo(
    () => new Set(stations.map((s) => s.line_id)).size > 1,
    [stations],
  );

  const handleOpen = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setMenuWidth(e.currentTarget.offsetWidth);
    setAnchorEl(e.currentTarget);
  }, []);

  const handleClose = useCallback(() => setAnchorEl(null), []);

  const handleSelect = useCallback(
    (id: string) => {
      onChange?.(id);
      setAnchorEl(null);
    },
    [onChange],
  );

  return (
    <div className="w-full relative">
      {label && (
        <p className="hidden md:inline-block capitalize font-semibold text-black dark:text-white w-full !text-right">
          {label}
        </p>
      )}

      <div
        className="glass-surface border-none! md:mt-1.5 px-3 py-2 rounded-xl flex flex-row-reverse items-center justify-between cursor-pointer select-none transition-all w-full"
        onClick={handleOpen}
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

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            className: "glass-surface border-none! hide-scrollbar",
            sx: {
              mt: 2,
              maxHeight: 240,
              width: menuWidth,
              backgroundImage: "none",
              borderRadius: "16px",
            },
          },
          list: {
            sx: { py: 0 },
          },
        }}
      >
        {stations.map((option: Station) => (
          <MenuItem
            key={option.id}
            onClick={() => handleSelect(option.id)}
            selected={option.id === selected}
            sx={{
              justifyContent: "flex-end",
              textAlign: "right",
              fontWeight: 600,
              gap: 1,
              fontSize: { xs: "0.75rem", sm: "0.875rem", md: "1rem" },
              color: "inherit",
              "&:hover": {
                backgroundColor: "var(--surface-bg-hover)",
              },
            }}
          >
            {multiLine && (
              <span className="text-[0.7em] opacity-60 whitespace-nowrap">
                {option.interchange
                  ? [option.line_id, ...(option.interchange_with ?? [])]
                      .map(lineLabel)
                      .join(" · ")
                  : lineLabel(option.line_id)}
              </span>
            )}
            {option.name}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
});

const Selector = { Stations: StationSelector };

export default Selector;
