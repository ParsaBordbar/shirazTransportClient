import { DivIcon } from "leaflet";

const createIcon = (
  url: string,
  role: string,
  size: [number, number],
  anchor: [number, number],
) =>
  new DivIcon({
    className: "img-marker-wrapper",
    html: `<img class="img-marker img-marker--${role}" src="${url}" alt="" style="--anchor-x:${anchor[0]}px;--anchor-y:${anchor[1]}px" />`,
    iconSize: size,
    iconAnchor: anchor,
  });

const stationDot = new DivIcon({
  className: "station-dot-wrapper",
  html: `<span class="station-dot"></span>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

export const createLineDot = (color: string) =>
  new DivIcon({
    className: "station-dot-wrapper",
    html: `<span class="station-dot" style="--dot-color:${color}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });

export const createTransferIcon = (fromColor?: string, toColor?: string) => {
  const colors =
    fromColor && toColor
      ? ` style="--transfer-from:${fromColor};--transfer-to:${toColor}"`
      : "";

  return new DivIcon({
    className: "transfer-marker-wrapper",
    html: `<span class="transfer-marker" aria-hidden="true"${colors}>
             <span class="transfer-marker__halo"></span>
             <span class="transfer-marker__badge">
               <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                 <path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                 <path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
               </svg>
             </span>
           </span>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
};

export const transferIcon = createTransferIcon();

export const icons = {
  default: stationDot,
  start: createIcon("/svgs/green-mark.svg", "start", [40, 40], [12, 40]),
  end: createIcon("/svgs/red-mark.svg", "end", [40, 40], [12, 40]),
  bus: createIcon("/svgs/bus.svg", "bus", [40, 40], [20, 20]),
};

export type IconRole = "default" | "start" | "end" | "bus";

export type IconStyle = "hud" | "neon" | "blip" | "relief";

const glyphs: Record<IconRole, string> = {
  default: `<span class="hud-marker__glyph">M</span>`,

  start: `<svg viewBox="0 0 24 24" class="hud-marker__svg" aria-hidden="true">
            <path d="M12 4l7 12h-5v4h-4v-4H5z" fill="currentColor"/>
          </svg>`,

  end: `<svg viewBox="0 0 24 24" class="hud-marker__svg" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="currentColor"/>
          <path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="currentColor"
                stroke-width="2" stroke-linecap="round"/>
        </svg>`,

  bus: `<svg viewBox="0 0 24 24" class="hud-marker__svg" aria-hidden="true">
          <rect x="4" y="4" width="16" height="13" rx="3" fill="currentColor"/>
          <path d="M7 20h3M14 20h3" stroke="currentColor" stroke-width="2"
                stroke-linecap="round"/>
        </svg>`,
};

const createThemedIcon = (role: IconRole, style: IconStyle) =>
  new DivIcon({
    className: "hud-marker-wrapper",
    html: `<div class="hud-marker hud-marker--${style} hud-marker--${role}">
             <span class="hud-marker__plate"></span>
             <span class="hud-marker__ticks"></span>
             ${glyphs[role]}
           </div>`,
    iconSize: [40, 40],
    iconAnchor: role === "bus" ? [20, 20] : [20, 34],
  });

const buildSet = (style: IconStyle): Record<IconRole, DivIcon> => ({
  default: createThemedIcon("default", style),
  start: createThemedIcon("start", style),
  end: createThemedIcon("end", style),
  bus: createThemedIcon("bus", style),
});

export const hudIcons = buildSet("hud");
export const neonIcons = buildSet("neon");
export const blipIcons = buildSet("blip");
export const reliefIcons = buildSet("relief");

export const getIcons = (colorVisionAid = false) => {
  // if (theme === "watchdogs") return hudIcons;
  // if (theme === "cyberpunk") return neonIcons;
  // if (theme === "gta") return blipIcons;
  // if (theme === "persepolis") return reliefIcons;

  return colorVisionAid ? blipIcons : icons;
};
