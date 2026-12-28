import { useCallback, useEffect, useState } from "react";
import { Box, Container } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import StationSearchBar from "../components/stations/StationSearchBar";
import StationsPageHeader from "../components/stations/StationsPageHeader";
import StationsGrid from "../components/stations/StationsGrid";
import BusStopsGrid from "../components/stations/BusStopsGrid";
import StationsEmptyState from "../components/stations/StationsEmptyState";
import TransportModeTabs from "../components/stations/TransportModeTabs";
import { StationsGridSkeleton } from "../components/Skeleton";
import useGetStations from "../hooks/useGetStations";
import useSearchStations from "../hooks/useSearchStations";
import useGetBusStops from "../hooks/useGetBusStops";
import useSearchBusStops from "../hooks/useSearchBusStops";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import type { TransportMode } from "../types/type";

const SEARCH_PLACEHOLDER = {
  metro: "جستجوی ایستگاه، مسیر و محله‌های اطراف...",
  bus: "جستجوی ایستگاه اتوبوس...",
} as const;

export default function StationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";
  // The URL is the single source of truth for the mode too, so a bus link
  // (?mode=bus) lands straight on the bus list.
  const mode: TransportMode =
    searchParams.get("mode") === "bus" ? "bus" : "metro";

  const [search, setSearch] = useState(query);

  const debouncedSearch = useDebouncedValue(search, 300);

  const {
    data: stations = [],
    loading: stationsLoading,
    fetchStations,
  } = useGetStations();

  const {
    data: searchResults = [],
    loading: searchLoading,
    fetchSearchStation,
  } = useSearchStations();

  const {
    data: busStops = [],
    loading: busStopsLoading,
    fetchBusStops,
  } = useGetBusStops();

  const {
    data: busSearchResults = [],
    loading: busSearchLoading,
    fetchSearchBusStop,
  } = useSearchBusStops();

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  // Bus data is bigger and metro stays the default, so it is only fetched
  // once the tab is actually opened (cached afterwards, like stations).
  useEffect(() => {
    if (mode === "bus") fetchBusStops();
  }, [mode, fetchBusStops]);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();

    const currentQuery = searchParams.get("q") ?? "";

    if (trimmed === currentQuery) return;

    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);

        if (trimmed) params.set("q", trimmed);
        else params.delete("q");

        return params;
      },
      { replace: true },
    );
  }, [debouncedSearch, searchParams, setSearchParams]);

  useEffect(() => {
    if (query !== search) {
      setSearch(query);
    }
  }, [query]);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();

    if (!trimmed) return;

    if (mode === "bus") fetchSearchBusStop(trimmed);
    else fetchSearchStation(trimmed);
  }, [debouncedSearch, mode, fetchSearchStation, fetchSearchBusStop]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const handleModeChange = useCallback(
    (next: TransportMode) => {
      if (next === mode) return;

      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);

          if (next === "bus") params.set("mode", "bus");
          else params.delete("mode");

          return params;
        },
        { replace: true },
      );
    },
    [mode, setSearchParams],
  );

  const isSearching = Boolean(debouncedSearch.trim());

  const metroList = isSearching ? searchResults : stations;
  const busList = isSearching ? busSearchResults : busStops;

  const displayed = mode === "bus" ? busList : metroList;

  const loading =
    mode === "bus"
      ? isSearching
        ? busSearchLoading
        : busStopsLoading
      : isSearching
        ? searchLoading
        : stationsLoading;

  return (
    <Box
      component="div"
      dir="rtl"
      sx={{
        minHeight: "100vh",
        position: "relative",
        color: "text.primary",
        py: {
          xs: 3,
          sm: 4,
          md: 6,
        },
        px: {
          xs: 2,
          sm: 3,
          md: 4,
        },
        background:
          "linear-gradient(90deg, var(--accent) 0%, var(--app-bg) 100%)",
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
          px: {
            xs: 0,
            sm: 1,
            md: 2,
          },
        }}
      >
        <StationsPageHeader mode={mode} />

        <TransportModeTabs mode={mode} onChange={handleModeChange} />

        <StationSearchBar
          value={search}
          onChange={handleSearchChange}
          loading={loading}
          placeholder={SEARCH_PLACEHOLDER[mode]}
        />

        {loading && displayed.length === 0 ? (
          <StationsGridSkeleton />
        ) : displayed.length > 0 ? (
          mode === "bus" ? (
            <BusStopsGrid stops={busList} />
          ) : (
            <StationsGrid stations={metroList} />
          )
        ) : (
          <StationsEmptyState />
        )}
      </Container>
    </Box>
  );
}
