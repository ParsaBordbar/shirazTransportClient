import { Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { Bus, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { BusStop } from "../../types/type";

// A bus stop in the stations grid: its ID, the route numbers calling there
// and, when the stop stands at a metro station, a link over to it. Stops
// without coordinates are listed but never sent to the map.
export default function BusStopCard({ stop }: { stop: BusStop }) {
  const navigate = useNavigate();
  const located = typeof stop.lat === "number" && typeof stop.lon === "number";

  return (
    <Card
      sx={{
        borderRadius: 4,
        backgroundColor: "var(--surface-bg)",
      }}
      className="!text-black dark:!text-white"
    >
      <CardContent>
        <Stack direction="row" gap={1} alignItems="center">
          <Bus className="text-black dark:text-white" strokeWidth={2.5} />
          <Typography variant="h6" fontWeight={700} sx={{ userSelect: "none" }}>
            {stop.name}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          gap={1}
          alignItems="center"
          mt={1}
          flexWrap="wrap"
        >
          <Chip size="small" label={stop.id} sx={{ direction: "ltr" }} />
          {!located && (
            <Chip size="small" color="default" label="موقعیت نامشخص" />
          )}
          {stop.metro_station_id && (
            <Chip
              size="small"
              color="primary"
              icon={<MapPin size={14} />}
              label="ایستگاه مترو"
              onClick={() =>
                navigate(
                  `/?station=${encodeURIComponent(stop.metro_station_id!)}`,
                )
              }
              sx={{ cursor: "pointer" }}
            />
          )}
        </Stack>

        {stop.routes && stop.routes.length > 0 && (
          <Stack
            direction="row"
            gap={1}
            alignItems="center"
            mt={1.5}
            flexWrap="wrap"
          >
            {stop.routes.map((route) => (
              <Chip
                key={route}
                size="small"
                label={`خط ${route}`}
                sx={{
                  backgroundColor: "var(--chip-bg)",
                  color: "text.primary",
                  direction: "ltr",
                }}
              />
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}
