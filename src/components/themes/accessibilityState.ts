import { createContext, useContext } from "react";

export const COLOR_VISION_MODES = [
  "none",
  "protan",
  "deutan",
  "tritan",
] as const;

// export const TEXT_SCALES = ["normal", "large", "xlarge", "xxlarge"] as const;
export const TEXT_SCALES = ["normal", "large"] as const;

export const LIMIT_HISTORY = ["all", "5", "10", "15"] as const;

export const CONTRAST_MODES = ["normal", "high", "soft"] as const;

export const ONE_HAND_MODES = ["off", "right", "left"] as const;

export type ColorVision = (typeof COLOR_VISION_MODES)[number];
export type TextScale = (typeof TEXT_SCALES)[number];
export type Contrast = (typeof CONTRAST_MODES)[number];
export type OneHand = (typeof ONE_HAND_MODES)[number];
export type LimitHistory = (typeof LIMIT_HISTORY)[number];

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
  // xlarge: { label: "خیلی بزرگ", description: "۱۳۰٪" },
  // xxlarge: { label: "بسیار بزرگ", description: "۱۵۰٪" },
};

export const LIMIT_HISTORY_META: Record<
  LimitHistory,
  { label: string; description: string }
> = {
  all: { label: "نمایش همه", description: "همه سفرهای گذشته" },
  "5": { label: "۵ سفر", description: "نمایش ۵ سفر اخیر" },
  "10": { label: "۱۰ سفر", description: "نمایش ۱۰ سفر اخیر" },
  "15": { label: "۱۵ سفر", description: "نمایش ۱۵ سفر اخیر" },
};

export const CONTRAST_META: Record<
  Contrast,
  { label: string; description: string }
> = {
  normal: { label: "عادی", description: "نمایش پیش‌فرض" },
  high: { label: "کنتراست بالا", description: "لبه‌ها و متن واضح‌تر" },
  soft: { label: "راحتی چشم", description: "نور گرم و ملایم" },
};

export const ONE_HAND_META: Record<
  OneHand,
  { label: string; description: string }
> = {
  off: { label: "خاموش", description: "چیدمان معمولی" },
  right: { label: "دست راست", description: "کنترل‌ها پایین و سمت راست" },
  left: { label: "دست چپ", description: "کنترل‌ها پایین و سمت چپ" },
};

export interface AccessibilityState {
  colorVision: ColorVision;
  textScale: TextScale;
  boldText: boolean;
  contrast: Contrast;
  oneHand: OneHand;
  braille: boolean;
  limitHistory: LimitHistory;
}

export const DEFAULTS: AccessibilityState = {
  colorVision: "none",
  textScale: "normal",
  boldText: false,
  contrast: "normal",
  oneHand: "off",
  braille: false,
  limitHistory: "all",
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

    const parsed = JSON.parse(raw) as Partial<AccessibilityState> & {
      highContrast?: boolean;
    };

    return {
      colorVision: oneOf(
        COLOR_VISION_MODES,
        parsed.colorVision,
        DEFAULTS.colorVision,
      ),
      textScale: oneOf(TEXT_SCALES, parsed.textScale, DEFAULTS.textScale),
      boldText: Boolean(parsed.boldText),
      contrast: oneOf(
        CONTRAST_MODES,
        parsed.contrast ?? (parsed.highContrast ? "high" : undefined),
        DEFAULTS.contrast,
      ),
      oneHand: oneOf(ONE_HAND_MODES, parsed.oneHand, DEFAULTS.oneHand),
      braille: Boolean(parsed.braille),
      limitHistory: oneOf(
        LIMIT_HISTORY,
        parsed.limitHistory,
        DEFAULTS.limitHistory,
      ),
    };
  } catch {
    return DEFAULTS;
  }
};

type AccessibilityContextType = AccessibilityState & {
  setColorVision: (mode: ColorVision) => void;
  setTextScale: (scale: TextScale) => void;
  setBoldText: (enabled: boolean) => void;
  setContrast: (mode: Contrast) => void;
  setOneHand: (mode: OneHand) => void;
  setBraille: (enabled: boolean) => void;
  setLimitHistory: (value: LimitHistory) => void;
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
