import type { StationPropsT } from "../types/type";

export const Station = ({
  x,
  y,
  name,
  isStart,
  isDestination,
  url,
}: StationPropsT) => {
  return (
    <a href={url}>
      <g>
        <circle
          cx={x}
          cy={y}
          r={12}
          fill={isStart ? "#7AA2F7" : isDestination ? "#07AF57" : "white"}
          stroke="black"
          strokeWidth={2}
        />
        <text
          className="z-20"
          x={x - 32}
          y={y - 24}
          fill="white"
          fontSize="14"
          fontFamily="sans-serif"
        >
          {name}
        </text>
      </g>
    </a>
  );
};
