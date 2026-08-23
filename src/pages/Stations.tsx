import { useCallback, useEffect, useRef, useState } from "react";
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

  // `search` is what the user is typing; `query` is what has been committed to
  // the URL and sent to the API. Keeping them separate means the input never
  // has its own value rewritten mid-edit.
  const [search, setSearch] = useState(query);

  const debouncedSearch = useDebouncedValue(search, 300);

  // Tracks the query this page itself put in the URL, so the sync effect below
  // can tell our own writes apart from an externally driven URL change.
  const committedQuery = useRef(query);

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

  // Load all stations
  useEffect(() => {
    fetchStations();
  }, [fetchStations]);

  // Commit the debounced input to the URL. `replace` keeps a six-character
  // query from leaving six entries in the history stack.
  useEffect(() => {
    const trimmed = debouncedSearch.trim();

    committedQuery.current = trimmed;

    setSearchParams(trimmed ? { q: trimmed } : {}, { replace: true });
  }, [debouncedSearch, setSearchParams]);

  // Adopt a query that changed outside this page (a shared link, browser
  // history). Guarded on committedQuery so it never overwrites the text the
  // user is mid-way through typing.
  useEffect(() => {
    if (query === committedQuery.current) return;

    committedQuery.current = query;
    setSearch(query);
  }, [query]);

  // Search off the debounced value rather than every keystroke.
  useEffect(() => {
    fetchSearchStation(debouncedSearch);
  }, [debouncedSearch, fetchSearchStation]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const isSearching = Boolean(debouncedSearch.trim());

  const displayedStations = isSearching ? searchResults : stations;

  const loading = isSearching ? searchLoading : stationsLoading;

  return (
    <Box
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
      }}
    >
      <ShirazBackground />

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
