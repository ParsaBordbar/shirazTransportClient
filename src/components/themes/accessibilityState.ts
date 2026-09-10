import { createContext, useContext } from "react";

export const COLOR_VISION_MODES = [
  "none",
  "protan",
  "deutan",
  "tritan",
] as const;

export const TEXT_SCALES = ["normal", "large", "xlarge", "xxlarge"] as const;

export type ColorVision = (typeof COLOR_VISION_MODES)[number];
export type TextScale = (typeof TEXT_SCALES)[number];

export const COLOR_VISION_META: Record<
  ColorVision,
  { label: string; description: string }
> = {
  none: { label: "خاموش", description: "رنگ‌های پیش‌فرض" },
  protan: { label: "پروتان", description: "ضعف در دیدن قرمز" },
  deutan: { label: "دوتان", description: "ضعف در دیدن سبز" },
  tritan: { label: "تریتان", description: "ضعف در دیدن آبی" },
};

export const TEXT_SCALE_META: Record<
  TextScale,
  { label: string; description: string }
> = {
  normal: { label: "عادی", description: "۱۰۰٪" },
  large: { label: "بزرگ", description: "۱۱۵٪" },
  xlarge: { label: "خیلی بزرگ", description: "۱۳۰٪" },
  xxlarge: { label: "بسیار بزرگ", description: "۱۵۰٪" },
};

export interface AccessibilityState {
  colorVision: ColorVision;
  textScale: TextScale;
  boldText: boolean;
  highContrast: boolean;
  braille: boolean;
}

export const DEFAULTS: AccessibilityState = {
  colorVision: "none",
  textScale: "normal",
  boldText: false,
  highContrast: false,
  braille: false,
};

export const STORAGE_KEY = "accessibility";

const oneOf = <T extends readonly string[]>(
  values: T,
  value: unknown,
  fallback: T[number],
): T[number] =>
  values.includes(value as T[number]) ? (value as T[number]) : fallback;

export const readStored = (): AccessibilityState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return DEFAULTS;

    const parsed = JSON.parse(raw) as Partial<AccessibilityState>;

    return {
      colorVision: oneOf(
        COLOR_VISION_MODES,
        parsed.colorVision,
        DEFAULTS.colorVision,
      ),
      textScale: oneOf(TEXT_SCALES, parsed.textScale, DEFAULTS.textScale),
      boldText: Boolean(parsed.boldText),
      highContrast: Boolean(parsed.highContrast),
      braille: Boolean(parsed.braille),
    };
  } catch {
    return DEFAULTS;
  }
};

type AccessibilityContextType = AccessibilityState & {
  setColorVision: (mode: ColorVision) => void;
  setTextScale: (scale: TextScale) => void;
  setBoldText: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setBraille: (enabled: boolean) => void;
};

export const AccessibilityContext = createContext<
  AccessibilityContextType | undefined
>(undefined);

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);

  if (!ctx) {
    throw new Error(
      "useAccessibility must be used inside <AccessibilityProvider>",
    );
  }

  return ctx;
}
