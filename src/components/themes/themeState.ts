import { createContext, useContext } from "react";

export const THEMES = [
  "light",
  // "persepolis",
  "dark",
  // "gta",
  // "cyberpunk",
  // "watchdogs",
] as const;

export type Theme = (typeof THEMES)[number];

export interface ThemeMeta {
  label: string;
  description: string;
  isDark: boolean;
  mapFilter: string | null;
  swatch: [string, string];
}

export const THEME_META: Record<Theme, ThemeMeta> = {
  light: {
    label: "روشن",
    description: "پس‌زمینه روشن",
    isDark: false,
    mapFilter: null,
    swatch: ["#f8fafc", "#6366f1"],
  },

  // persepolis: {
  //   label: "تخت‌جمشید",
  //   description: "سنگ‌آهک و لاجورد",
  //   isDark: false,
  //   mapFilter: "map-persepolis",
  //   swatch: ["#e6d8b8", "#1f4e8c"],
  // },

  // gta: {
  //   label: "جی‌تی‌ای",
  //   description: "نقشه‌ی لس سانتوس",
  //   isDark: false,
  //   mapFilter: "map-gta",
  //   swatch: ["#a0b76f", "#e8a33d"],
  // },

  dark: {
    label: "تاریک",
    description: "آبی نیمه‌شب",
    isDark: true,
    mapFilter: "map-duotone-dark",
    swatch: ["#0a1628", "#7aa2f7"],
  },

  // cyberpunk: {
  //   label: "سایبرپانک",
  //   description: "خیابان‌های طلایی",
  //   isDark: true,
  //   mapFilter: "map-duotone-cyberpunk",
  //   swatch: ["#0a1628", "#d6b352"],
  // },

  // watchdogs: {
  //   label: "واچ‌داگز",
  //   description: "شهر خاکستری، نشانگرهای آبی",
  //   isDark: true,
  //   mapFilter: "map-duotone-watchdogs",
  //   swatch: ["#1a1d1f", "#3f8fd0"],
  // },
};

export const isTheme = (value: string | null): value is Theme =>
  value !== null && (THEMES as readonly string[]).includes(value);

type ThemeContextType = {
  theme: Theme;
  meta: ThemeMeta;
  isDark: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);

export function useThemeApp() {
  const ctx = useContext(ThemeContext);

  if (!ctx) {
    throw new Error("useThemeApp must be used inside <ThemeProviderMode>");
  }

  return ctx;
}
