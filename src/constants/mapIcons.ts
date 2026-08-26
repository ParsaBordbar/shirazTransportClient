import { DivIcon, Icon } from "leaflet";
import type { Theme } from "../components/themes/themeState";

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

export const getIcons = (theme: Theme, colorVisionAid = false) => {
  // if (theme === "watchdogs") return hudIcons;
  // if (theme === "cyberpunk") return neonIcons;
  // if (theme === "gta") return blipIcons;
  // if (theme === "persepolis") return reliefIcons;

  return colorVisionAid ? blipIcons : icons;
};
