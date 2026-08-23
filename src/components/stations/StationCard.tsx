import { Button, Card, CardContent, Stack, Typography } from "@mui/material";
import { MapPin, SquareM } from "lucide-react";
import { useNavigate } from "react-router-dom";
import StationPathsSection from "./StationPathsSection";
import StationNeighborhoodsSection from "./StationNeighborhoodsSection";
import type { Station } from "../../types/type";

export default function StationCard({ station }: { station: Station }) {
  const navigate = useNavigate();

  return (
    <Card
      sx={{
        borderRadius: 4,
        transition: "0.3s",
        "&:hover": {
          transform: "translateY(-6px)",
          backgroundColor: "var(--surface-bg-hover)",
        },
        userSelect: "none",
      }}
      className="!text-black dark:!text-white"
    >
      <CardContent>
        <Stack direction="row" gap={1} alignItems="center">
          <SquareM className="text-black dark:text-white" strokeWidth={2.5} />
          <Typography variant="h6" fontWeight={700} sx={{ userSelect: "none" }}>
            {station.name}
          </Typography>
        </Stack>

        <Button
          onClick={() =>
            navigate(`/?station=${encodeURIComponent(station.id)}`)
          }
          startIcon={<MapPin size={16} />}
          size="small"
          sx={{
            mt: 1.5,
            minHeight: 40,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 700,
            color: "text.primary",
            backgroundColor: "var(--chip-bg)",
            "& .MuiButton-startIcon": { ml: 0.5, mr: -0.25 },
            "&:hover": { backgroundColor: "var(--surface-bg-hover)" },
          }}
        >
          نمایش روی نقشه
        </Button>

        <StationPathsSection paths={station.street_access} />
        <StationNeighborhoodsSection neighborhoods={station.neighborhoods} />
      </CardContent>
    </Card>
  );
}
