import { memo, useCallback, useMemo, useState } from "react";
import {
  Box,
  ListSubheader,
  Menu,
  MenuItem,
  MenuList,
  Typography,
  useTheme,
} from "@mui/material";
import type { SelectorProps, Station } from "../types/type";
import { ChevronDown, Search } from "lucide-react";
import {
  isStationOpen,
  lineLabel,
  UNDER_CONSTRUCTION_LABEL,
} from "../utils/station";
import ModalTheme from "./Modal";
import { useIsMobile } from "../hooks/useIsMobile";

const menuItemSx = {
  justifyContent: "flex-end",
  textAlign: "right",
  fontWeight: 600,
  gap: 1,
  fontSize: { xs: "0.875rem", md: "1rem" },
  color: "inherit",
  "&:hover": {
    backgroundColor: "var(--surface-bg-hover)",
  },
  borderRadius: "12px",
} as const;

// Persian/Arabic normalization so ي/ی, ك/ک, diacritics and ZWNJ don't break matches
const normalize = (value: string) =>
  value
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[\u064B-\u065F\u0670\u200c\u200e\u200f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}

// Defined outside StationSelector so it isn't remounted (and doesn't lose focus) on each keystroke
function SearchField({ value, onChange, autoFocus }: SearchFieldProps) {
  return (
    <div className="flex items-center glass rounded-xl flex-row-reverse w-full p-2">
      <Search
        size={16}
        className="pointer-events-none dark:text-white text-black"
      />
      <input
        dir="rtl"
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
        onKeyDown={(e) => {
          if (e.key !== "Escape") e.stopPropagation();
        }}
        placeholder="جستجوی ایستگاه..."
        className="border-none! outline-none! w-full px-1 text-right text-xs sm:text-sm font-semibold text-black dark:text-white placeholder:text-black/40 dark:placeholder:text-white/50"
      />
    </div>
  );
}

const StationSelector = memo(function StationSelector({
  label,
  onChange,
  selected,
  selectedLabel,
  stations,
}: SelectorProps) {
  const theme = useTheme();
  const isMobile = useIsMobile();
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined);
  const [query, setQuery] = useState("");
  const open = Boolean(anchorEl);
  const value = selectedLabel || `ایستگاه ${label}`;
  const title = `انتخاب ایستگاه ${label ?? ""}`.trim();

  const multiLine = useMemo(
    () => new Set(stations.map((s) => s.line_id)).size > 1,
    [stations],
  );

  const indexed = useMemo(
    () =>
      stations.map((station) => ({ station, key: normalize(station.name) })),
    [stations],
  );

  const filteredStations = useMemo(() => {
    const q = normalize(query);
    if (!q) return stations;
    return indexed
      .filter((item) => item.key.includes(q))
      .map((item) => item.station);
  }, [indexed, stations, query]);

  const handleOpen = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setQuery("");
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

  const renderOptions = () =>
    filteredStations.length === 0 ? (
      <MenuItem disabled sx={{ ...menuItemSx, justifyContent: "center" }}>
        ایستگاهی یافت نشد
      </MenuItem>
    ) : (
      filteredStations.map((option: Station) => {
        const open = isStationOpen(option);
        return (
          <MenuItem
            key={option.id}
            // Under-construction stations stay listed so riders can see them,
            // but cannot be picked as an origin or destination.
            disabled={!open}
            onClick={open ? () => handleSelect(option.id) : undefined}
            selected={option.id === selected}
            sx={menuItemSx}
          >
            {!open && (
              <span className="text-xs whitespace-nowrap rounded-md px-1.5 py-0.5 bg-amber-400/20 text-amber-700 dark:text-amber-300">
                {UNDER_CONSTRUCTION_LABEL}
              </span>
            )}
            {multiLine && (
              <span className="text-sm opacity-60 whitespace-nowrap">
                {option.interchange
                  ? [option.line_id, ...(option.interchange_with ?? [])]
                      .map(lineLabel)
                      .join(" · ")
                  : lineLabel(option.line_id)}
              </span>
            )}
            {option.name}
          </MenuItem>
        );
      })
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

      {isMobile ? (
        <ModalTheme.Glass
          style={{
            padding: "20px",
            maxHeight: "60%",
          }}
          size="sm"
          open={open}
          onClose={handleClose}
          hideScroll
          showCloseButton={false}
        >
          <div>
            <MenuList
              sx={{
                py: 0,
                px: 1,
                pb: 1,
                mt: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              {renderOptions()}
            </MenuList>
            <Box
              component={"div"}
              className="sticky bottom-0 z-10 rounded-2xl p-3 flex flex-col gap-3"
              style={{ background: theme.palette.background.default }}
            >
              <Typography className="text-base font-bold text-right text-black dark:text-white">
                {title}
              </Typography>
              <SearchField value={query} onChange={setQuery} />
            </Box>
          </div>
        </ModalTheme.Glass>
      ) : (
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          autoFocus={false}
          disableAutoFocusItem
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
          slotProps={{
            paper: {
              className: "border-none! hide-scrollbar",
              sx: {
                mt: 2,
                maxHeight: 280,
                width: menuWidth,
                backgroundImage: "none",
                borderRadius: "16px",
              },
            },
            list: {
              sx: { p: 0 },
            },
          }}
        >
          <ListSubheader
            disableGutters
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 1,
              p: 1,
              lineHeight: "normal",
              background: theme.palette.background.default,
              borderRadius: "16px",
            }}
          >
            <SearchField value={query} onChange={setQuery} autoFocus />
          </ListSubheader>
          <MenuList
            sx={{
              py: 0,
              px: 1,
              pb: 1,
              mt: 1,
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >
            {renderOptions()}
          </MenuList>
        </Menu>
      )}
    </div>
  );
});

const Selector = { Stations: StationSelector };

export default Selector;
