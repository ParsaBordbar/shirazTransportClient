import Masonry from "@mui/lab/Masonry";
import BusStopCard from "./BusStopCard";
import type { BusStop } from "../../types/type";

export default function BusStopsGrid({ stops }: { stops: BusStop[] }) {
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
      {stops.map((stop) => (
        <BusStopCard key={stop.id} stop={stop} />
      ))}
    </Masonry>
  );
}
