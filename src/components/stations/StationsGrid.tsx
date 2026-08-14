import Masonry from "@mui/lab/Masonry";
import StationCard from "./StationCard";
import type {
  Station,
  StationSearchResult,
} from "../../types/type";

interface StationsGridProps {
  stations: Station[] | StationSearchResult[];
}

export default function StationsGrid({
  stations,
}: StationsGridProps) {
  return (
    <Masonry
      columns={{
        xs: 1,
        sm: 1,
        md: 2,
        lg: 3,
      }}
      spacing={{
        xs: 1.5,
        sm: 2,
        md: 2.5,
        lg: 3,
      }}
      sx={{
        width: "100%",
        maxWidth: 1200,
        mx: "auto",
      }}
    >
      {stations.map((item) => {
        const station =
          "station" in item
            ? item.station
            : item;

        return (
          <StationCard
            key={station.id}
            station={station}
          />
        );
      })}
    </Masonry>
  );
}