import { getSubgraph } from "../helper/stations.helper";
import type { sugraphT, LinePropsT, StationPropsT } from "../types/type";
import { StationLine } from "./Line";
import { Station } from "./Station";

export const GraphDrawer = ({ from, to }: sugraphT) => {
  const { stations, lines } = getSubgraph({ from, to });

  return (
    <svg width="100%" height="500">
      {/* Connections */}
      {lines.map((line: LinePropsT, idx: number) => (
        <StationLine
          key={idx}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
        />
      ))}

      {/* Stations */}
      {stations.map((station: StationPropsT, idx: number) => (
        <Station
              key={idx}
              isStart={station.name === from}
              isDestination={station.name === to}
              x={station.x}
              y={station.y}
              name={station.name} />
      ))}

      {/* {from && to && (
        <Train
          from={stations.find((s) => s.name === from)!}
          to={stations.find((s) => s.name === to)!}
        />
      )} */}
    </svg>
  );
};