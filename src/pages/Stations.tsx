import { useEffect, useState } from "react";
import { Box, Container } from "@mui/material";
import { useSearchParams } from "react-router-dom";

import ShirazBackground from "../components/ShirazBackground";
import StationSearchBar from "../components/stations/StationSearchBar";
import StationsPageHeader from "../components/stations/StationsPageHeader";
import StationsGrid from "../components/stations/StationsGrid";
import StationsEmptyState from "../components/stations/StationsEmptyState";

import useGetStations from "../hooks/useGetStations";
import useSearchStations from "../hooks/useSearchStations";

export default function StationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") ?? "";

  const [search, setSearch] = useState(query);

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
  }, []);

  // Sync input with URL
  useEffect(() => {
    setSearch(query);
  }, [query]);

  // Search
  useEffect(() => {
    if (!query.trim()) {
      return;
    }

    fetchSearchStation(query);
  }, [query]);

  const handleSearchChange = (value: string) => {
    setSearch(value);

    const trimmedValue = value.trim();

    if (trimmedValue) {
      setSearchParams({ q: trimmedValue });
    } else {
      setSearchParams({});
    }
  };

  const isSearching = Boolean(query.trim());

  const displayedStations = isSearching
    ? searchResults
    : stations;

  const loading = isSearching
    ? searchLoading
    : stationsLoading;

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

        {displayedStations.length > 0 ? (
          <StationsGrid stations={displayedStations} />
        ) : !loading ? (
          <StationsEmptyState />
        ) : null}
      </Container>
    </Box>
  );
}