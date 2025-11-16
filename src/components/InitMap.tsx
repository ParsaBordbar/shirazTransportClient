import { lines } from "../data/lines"
import { stations } from "../data/stations"
import type { LinePropsT, StationPropsT } from "../types/type"
import { StationLine } from "./Line"
import { Station } from "./Station"
import { Train } from "./Train"


export const InitMap = () => {
    return(
         <svg className="flex" width="full" height="500">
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
                isStart={station.isStart ?? false}
                isDestination={station.isDestination ?? false}
                x={station.x}
                y={station.y}
                name={station.name}
                />
        ))}
          <Train from={stations[0]} to={stations[1]} />
          <Train from={stations[9]} to={stations[11]} />
      </svg>
    )
}