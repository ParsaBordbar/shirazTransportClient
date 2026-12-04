import { useCallback, useEffect, useState } from "react";
import { Box, Container } from "@mui/material";
import { useSearchParams } from "react-router-dom";

import ShirazBackground from "../components/ShirazBackground";
import StationSearchBar from "../components/stations/StationSearchBar";
import StationsPageHeader from "../components/stations/StationsPageHeader";
import StationsGrid from "../components/stations/StationsGrid";
import StationsEmptyState from "../components/stations/StationsEmptyState";
import { StationsGridSkeleton } from "../components/Skeleton";

import useGetStations from "../hooks/useGetStations";
import useSearchStations from "../hooks/useSearchStations";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

export default function StationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";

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

  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();

    const currentQuery = searchParams.get("q") ?? "";

    if (trimmed === currentQuery) return;

    setSearchParams(trimmed ? { q: trimmed } : {}, { replace: true });
  }, [debouncedSearch, searchParams, setSearchParams]);

  useEffect(() => {
    if (query !== search) {
      setSearch(query);
    }
  }, [query]);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();

    if (!trimmed) return;

    fetchSearchStation(trimmed);
  }, [debouncedSearch, fetchSearchStation]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const isSearching = Boolean(debouncedSearch.trim());

  const displayedStations = isSearching ? searchResults : stations;

  const loading = isSearching ? searchLoading : stationsLoading;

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
        <StationsPageHeader />

        <StationSearchBar
          value={search}
          onChange={handleSearchChange}
          loading={loading}
        />

        {loading && displayedStations.length === 0 ? (
          <StationsGridSkeleton />
        ) : displayedStations.length > 0 ? (
          <StationsGrid stations={displayedStations} />
        ) : (
          <StationsEmptyState />
        )}
      </Container>
    </Box>
  );
}
