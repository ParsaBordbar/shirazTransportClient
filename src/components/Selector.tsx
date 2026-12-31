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
import type { BusStop } from "../types/bus";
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
  whiteSpace: "normal",
  fontWeight: 600,
  gap: 1,
  fontSize: { xs: "0.875rem", md: "1rem" },
  color: "inherit",
  "&:hover": {
    backgroundColor: "var(--surface-bg-hover)",
  },
  borderRadius: "12px",
} as const;

// Persian/Arabic normalization so ي/ی, ك/ک, digits, diacritics and ZWNJ don't break matches
const normalize = (value: string) =>
  value
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u064B-\u065F\u0670\u200c\u200e\u200f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

interface SelectorOption {
  id: string;
  label: string;
  meta?: string;
  badge?: string;
  disabled?: boolean;
  searchKeys?: string[];
}

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}

// Defined outside the selectors so it isn't remounted (and doesn't lose focus) on each keystroke
function SearchField({
  value,
  onChange,
  placeholder,
  autoFocus,
}: SearchFieldProps) {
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
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") e.stopPropagation();
        }}
        placeholder={placeholder}
        className="border-none! outline-none! w-full px-1 text-right text-xs sm:text-sm font-semibold text-black dark:text-white placeholder:text-black/40 dark:placeholder:text-white/50"
      />
    </div>
  );
}

interface BaseSelectorProps {
  label?: string;
  valueFallback: string;
  title: string;
  searchPlaceholder: string;
  emptyText: string;
  options: SelectorOption[];
  selected?: string;
  selectedLabel?: string;
  onChange: (id: string) => void;
}

const BaseSelector = memo(function BaseSelector({
  label,
  valueFallback,
  title,
  searchPlaceholder,
  emptyText,
  options,
  selected,
  selectedLabel,
  onChange,
}: BaseSelectorProps) {
  const theme = useTheme();
  const isMobile = useIsMobile();
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined);
  const [query, setQuery] = useState("");
  const open = Boolean(anchorEl);
  const value = selectedLabel || valueFallback;

  const indexed = useMemo(
    () =>
      options.map((option) => ({
        option,
        key: normalize([option.label, ...(option.searchKeys ?? [])].join(" ")),
      })),
    [options],
  );

  const filteredOptions = useMemo(() => {
    const q = normalize(query);
    if (!q) return options;
    return indexed
      .filter((item) => item.key.includes(q))
      .map((item) => item.option);
  }, [indexed, options, query]);

  const handleOpen = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setQuery("");
    setMenuWidth(e.currentTarget.offsetWidth);
    setAnchorEl(e.currentTarget);
  }, []);

  const handleClose = useCallback(() => setAnchorEl(null), []);

  const handleSelect = useCallback(
    (id: string) => {
      onChange(id);
      setAnchorEl(null);
    },
    [onChange],
  );

  const renderOptions = () =>
    filteredOptions.length === 0 ? (
      <MenuItem disabled sx={{ ...menuItemSx, justifyContent: "center" }}>
        {emptyText}
      </MenuItem>
    ) : (
      filteredOptions.map((option) => (
        <MenuItem
          key={option.id}
          // Under-construction stations/unlocated stops stay listed so riders
          // can see them, but cannot be picked.
          disabled={option.disabled}
          onClick={option.disabled ? undefined : () => handleSelect(option.id)}
          selected={option.id === selected}
          sx={menuItemSx}
        >
          {option.badge && (
            <span className="text-xs whitespace-nowrap rounded-md px-1.5 py-0.5 bg-amber-400/20 text-amber-700 dark:text-amber-300">
              {option.badge}
            </span>
          )}
          {option.label}
        </MenuItem>
      ))
    );

  return (
    <div className="w-full relative">
      <div
        className="glass-surface border-none! px-3 py-2 rounded-xl flex flex-row items-center justify-between gap-2 cursor-pointer select-none transition-all w-full"
        onClick={handleOpen}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-semibold text-xs sm:text-sm text-black/60 dark:text-white">
            {value}
          </span>
          {label && (
            <span className="shrink-0 text-[10px] sm:text-[11px] font-medium text-black/40 dark:text-white/60">
              {label}
            </span>
          )}
        </span>

        <ChevronDown
          className={`size-4 shrink-0 transition-all dark:text-white text-black/40 ${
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
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder={searchPlaceholder}
              />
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
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder={searchPlaceholder}
              autoFocus
            />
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

const StationSelector = memo(function StationSelector({
  label,
  onChange,
  selected,
  selectedLabel,
  stations,
}: SelectorProps) {
  const multiLine = useMemo(
    () => new Set(stations.map((s) => s.line_id)).size > 1,
    [stations],
  );

  const options = useMemo<SelectorOption[]>(
    () =>
      stations.map((option: Station) => {
        const open = isStationOpen(option);
        return {
          id: option.id,
          label: option.name,
          badge: open ? undefined : UNDER_CONSTRUCTION_LABEL,
          meta:
            multiLine && option.interchange
              ? [option.line_id, ...(option.interchange_with ?? [])]
                  .map(lineLabel)
                  .join(" · ")
              : multiLine
                ? lineLabel(option.line_id)
                : undefined,
          disabled: !open,
          searchKeys: [option.name],
        };
      }),
    [multiLine, stations],
  );

  return (
    <BaseSelector
      label={label}
      valueFallback="انتخاب کنید"
      title={`انتخاب ایستگاه ${label ?? ""}`.trim()}
      searchPlaceholder="جستجوی ایستگاه..."
      emptyText="ایستگاهی یافت نشد"
      options={options}
      selected={selected}
      selectedLabel={selectedLabel}
      onChange={onChange}
    />
  );
});

interface StopSelectorProps {
  label?: string;
  onChange: (id: string) => void;
  selected?: string;
  selectedLabel?: string;
  stops: BusStop[];
}

const hasCoords = (stop: BusStop) =>
  Number.isFinite(stop.lat) && Number.isFinite(stop.lon);

const StopSelector = memo(function StopSelector({
  label,
  onChange,
  selected,
  selectedLabel,
  stops,
}: StopSelectorProps) {
  const options = useMemo<SelectorOption[]>(
    () =>
      stops.map((stop) => ({
        id: stop.id,
        label: stop.name,
        meta: stop.routes?.length
          ? `خطوط ${stop.routes.join("، ")}`
          : undefined,
        disabled: !hasCoords(stop),
        searchKeys: [
          stop.name,
          ...(stop.aliases ?? []),
          ...(stop.routes ?? []),
        ],
      })),
    [stops],
  );

  return (
    <BaseSelector
      label={label}
      valueFallback="انتخاب کنید"
      title={`انتخاب ایستگاه ${label ?? ""}`.trim()}
      searchPlaceholder="جستجوی ایستگاه اتوبوس..."
      emptyText="ایستگاه اتوبوسی یافت نشد"
      options={options}
      selected={selected}
      selectedLabel={selectedLabel}
      onChange={onChange}
    />
  );
});

interface RouteOption {
  id: string;
  name: string;
  from: string;
  to: string;
}

interface RouteSelectorProps {
  onChange: (id: string) => void;
  selected?: string;
  routes: RouteOption[];
  loading?: boolean;
}

const ALL_STOPS_LABEL = "همه ایستگاه‌ها";

const RouteSelector = memo(function RouteSelector({
  onChange,
  selected = "",
  routes,
  loading,
}: RouteSelectorProps) {
  const options = useMemo<SelectorOption[]>(
    () => [
      { id: "", label: ALL_STOPS_LABEL },
      ...routes.map((route) => ({
        id: route.id,
        label: `${route.name}: ${route.from} - ${route.to}`,
        searchKeys: [route.id],
      })),
    ],
    [routes],
  );

  const selectedLabel = loading
    ? "در حال دریافت خطوط…"
    : options.find((option) => option.id === selected)?.label;

  return (
    <BaseSelector
      valueFallback={ALL_STOPS_LABEL}
      title="انتخاب خط اتوبوس"
      searchPlaceholder="جستجوی خط..."
      emptyText="خطی یافت نشد"
      options={options}
      selected={selected}
      selectedLabel={selectedLabel}
      onChange={onChange}
    />
  );
});

const Selector = {
  Stations: StationSelector,
  Stops: StopSelector,
  Routes: RouteSelector,
};

export default Selector;
