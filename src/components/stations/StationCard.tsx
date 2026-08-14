import { Card, CardContent, Stack, Typography } from "@mui/material";
import { SquareM } from "lucide-react";
import StationPathsSection from "./StationPathsSection";
import StationNeighborhoodsSection from "./StationNeighborhoodsSection";
import type { Station } from "../../types/type";

export default function StationCard({ station }: { station: Station }) {

  return (
    <Card
      sx={{
        borderRadius: 4,
        backgroundColor: "rgba(255,255,255,0.1)",
        backdropFilter: "blur(24px)",
        boxShadow: "0 4px 8px rgba(0,0,0,0.25)",
        transition: "0.3s",
        "&:hover": {
          transform: "translateY(-6px)",
        },
        userSelect: "none",
      }
      }
      className="!text-black dark:!text-white"
    >
      <CardContent>
        <Stack direction="row" gap={1} alignItems="center">
          <SquareM className="text-black dark:text-white" strokeWidth={2.5} />
          <Typography variant="h6" fontWeight={700} sx={{ userSelect: "none" }}>
            {station.name}
          </Typography>
        </Stack>

        <StationPathsSection paths={station.street_access} />
        <StationNeighborhoodsSection neighborhoods={station.neighborhoods} />
      </CardContent>
    </Card>
  );
}