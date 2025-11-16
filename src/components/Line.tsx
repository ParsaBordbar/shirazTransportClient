import type { LinePropsT } from "../types/type";

export const StationLine = ({ x1, y1, x2, y2 }: LinePropsT) => {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="white"
      strokeWidth={4}
    />
  );
};
