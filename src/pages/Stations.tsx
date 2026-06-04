import { useMemo, useState } from "react";
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Divider,
  TextField,
  InputAdornment,
} from "@mui/material";
import DirectionsRailwayIcon from "@mui/icons-material/DirectionsRailway";
import PlaceIcon from "@mui/icons-material/Place";
import RouteIcon from "@mui/icons-material/AltRoute";
import SearchIcon from "@mui/icons-material/Search";
import Masonry from "@mui/lab/Masonry";
import { stations } from "../data/stations";
import type { StationPropsT } from "../types/type";

const StationsPage = () => {
  const [search, setSearch] = useState("");
  const filteredStations = useMemo(() => {
    return stations.filter((station) =>
      station.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search]);

  console.log(filteredStations);
  return (
    <Box
      dir="rtl"
      sx={{
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        position: "relative",
        color: "#fff",
      }}
    >
      <Box
        component="img"
        src="/images/shiraz.jpg"
        alt=""
        sx={{
          position: "fixed",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          zIndex: -1,
        }}
        className="dark:!brightness-30"
      />

      <Container
        maxWidth="lg"
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Box
          mb={5}
          textAlign="center"
          // sx={{ textShadow: "0 0 8px rgba(0,0,0,0.7)" }}
        >
          <Typography variant="h4" fontWeight={800}>
            ایستگاه‌های مترو شیراز
          </Typography>
          <Typography mt={1}>
            جستجو، مسیرها و محله‌های اطراف هر ایستگاه
          </Typography>
        </Box>

        <TextField
          autoFocus
          placeholder="جستجوی ایستگاه..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#fff" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            mb: 4,
            position: "sticky",
            width: "80%",
            "& .MuiOutlinedInput-root": {
              borderRadius: 3,
              backgroundColor: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(24px)",
              color: "#fff",
              "& fieldset": { border: "none" },
              "&:hover fieldset": { border: "none" },
              "&.Mui-focused fieldset": { border: "none" },
              p: 0,
            },
            "& input::placeholder": {
              color: "rgba(255,255,255,0.6)",
              opacity: 1,
            },
          }}
        />

        {filteredStations.length > 0 ? (
          <Masonry
            columns={{ xs: 1, sm: 2, lg: 3 }}
            sx={{
              overflow: "hidden",
            }}
            spacing={3}
          >
            {filteredStations.map((station: StationPropsT, index) => (
              <Card
                key={index}
                sx={{
                  borderRadius: 4,
                  background: "rgba(255,255,255,0.15)",
                  backdropFilter: "blur(24px)",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.25)",
                  transition: "0.3s",
                  color: "#fff",
                  "&:hover": {
                    transform: "translateY(-6px)",
                    // boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
                  },
                  userSelect: "none",
                }}
              >
                <CardContent>
                  {/* Title */}
                  <Stack direction="row" spacing={1} alignItems="center">
                    <DirectionsRailwayIcon sx={{ color: "#fff" }} />
                    <Typography
                      variant="h6"
                      fontWeight={700}
                      sx={{
                        userSelect: "none",
                      }}
                    >
                      {station.name}
                    </Typography>
                  </Stack>

                  <Divider
                    sx={{ my: 2, borderColor: "rgba(255,255,255,0.3)" }}
                  />

                  {/* Paths */}
                  <Stack spacing={1}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <RouteIcon sx={{ color: "#fff" }} fontSize="small" />
                      <Typography
                        fontWeight={600}
                        sx={{
                          userSelect: "none",
                        }}
                      >
                        مسیرها
                      </Typography>
                    </Stack>

                    {station.paths.map((path, i) => (
                      <Typography
                        key={i}
                        variant="body2"
                        sx={{
                          userSelect: "none",
                        }}
                      >
                        • {path}
                      </Typography>
                    ))}
                  </Stack>

                  {/* Neighborhoods */}
                  {station.neighborhoods && (
                    <>
                      <Divider
                        sx={{ my: 2, borderColor: "rgba(255,255,255,0.3)" }}
                      />

                      <Stack spacing={1}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <PlaceIcon sx={{ color: "#fff" }} fontSize="small" />
                          <Typography
                            fontWeight={600}
                            sx={{
                              userSelect: "none",
                            }}
                          >
                            محله‌های اطراف
                          </Typography>
                        </Stack>

                        <Stack direction="row" flexWrap="wrap" gap={1}>
                          {station.neighborhoods.map((n, i) => (
                            <Chip
                              key={i}
                              label={n}
                              size="small"
                              sx={{
                                color: "#fff",
                                bgcolor: "rgba(255,255,255,0.2)",
                              }}
                            />
                          ))}
                        </Stack>
                      </Stack>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </Masonry>
        ) : (
          <Typography
            textAlign="center"
            mt={6}
            sx={{
              userSelect: "none",
            }}
          >
            ایستگاهی پیدا نشد 😕
          </Typography>
        )}
      </Container>
    </Box>
  );
};

export default StationsPage;
