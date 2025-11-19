//TODO: Fix Subgraph subgraph route
import { lines } from "../data/lines";
import { stations } from "../data/stations";

export const getStationsNames = () => {
  return stations.map((station) => station.name);
};

export const getStationIndexByName = (name: string) => {
  return stations.findIndex((station) => station.name === name);
};

export const getSubgraph = ({
  from,
  to,
}: {
  from: string | null;
  to: string | null;
}) => {
  if (!from || !to) return { stations, lines };

  const startIndex = stations.findIndex((s) => s.name === from);
  const destIndex = stations.findIndex((s) => s.name === to);

  if (startIndex === -1 || destIndex === -1) {
    return { stations, lines };
  }

  const minIdx = Math.min(startIndex, destIndex);
  const maxIdx = Math.max(startIndex, destIndex);

  const subStations = stations.slice(minIdx, maxIdx + 1);

  const subLines = lines.filter((line) => {
    return (
      subStations.some((s) => s.x === line.x1 && s.y === line.y1) &&
      subStations.some((s) => s.x === line.x2 && s.y === line.y2)
    );
  });

  return { stations: subStations, lines: subLines };
};
