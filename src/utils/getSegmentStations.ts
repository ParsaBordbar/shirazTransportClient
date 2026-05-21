import { ApiStation } from "../data/apiStations";

const getSegmentStations = (startIndex: number, endIndex: number) => {
  const from = Math.min(startIndex, endIndex);
  const to = Math.max(startIndex, endIndex);

  return ApiStation.slice(from, to + 1);
};

export default getSegmentStations;
