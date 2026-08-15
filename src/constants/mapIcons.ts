import { Icon } from "leaflet";

const createIcon = (
  url: string,
  size: [number, number],
  anchor: [number, number],
) => new Icon({ iconUrl: url, iconSize: size, iconAnchor: anchor });

export const icons = {
  default: createIcon("/svgs/blue-mark.svg", [40, 40], [12, 40]),
  start: createIcon("/svgs/green-mark.svg", [40, 40], [12, 40]),
  end: createIcon("/svgs/red-mark.svg", [40, 40], [12, 40]),
  bus: createIcon("/svgs/bus.svg", [40, 40], [20, 20]),
};
