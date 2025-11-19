export type StationPropsT = {
  x: number;
  y: number;
  name: string;
  isStart?: boolean;
  isDestination?: boolean;
  url?: string;
};

export type LinePropsT = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type selectorPropsT = {
  title: string;
  options: string[];
  onChange?: (value: string) => void;
  bg?: string;
};

export interface sugraphT {
  from: string;
  to: string;
}
