import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AccessibilityContext,
  readStored,
  STORAGE_KEY,
  type AccessibilityState,
  type ColorVision,
  type Contrast,
  type LimitHistory,
  type OneHand,
  type TextScale,
} from "./accessibilityState";

export function AccessibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<AccessibilityState>(readStored);

  useEffect(() => {
    const root = document.documentElement;

    root.dataset.colorVision = state.colorVision;
    root.dataset.textScale = state.textScale;
    root.dataset.boldText = state.boldText ? "on" : "off";
    root.dataset.contrast = state.contrast;
    root.dataset.oneHand = state.oneHand;
    root.dataset.braille = state.braille ? "on" : "off";

    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const update = useCallback(
    <K extends keyof AccessibilityState>(
      key: K,
      value: AccessibilityState[K],
    ) => setState((prev) => ({ ...prev, [key]: value })),
    [],
  );

  const setColorVision = useCallback(
    (mode: ColorVision) => update("colorVision", mode),
    [update],
  );

  const setTextScale = useCallback(
    (scale: TextScale) => update("textScale", scale),
    [update],
  );

  const setBoldText = useCallback(
    (enabled: boolean) => update("boldText", enabled),
    [update],
  );

  const setContrast = useCallback(
    (mode: Contrast) => update("contrast", mode),
    [update],
  );

  const setOneHand = useCallback(
    (mode: OneHand) => update("oneHand", mode),
    [update],
  );

  const setBraille = useCallback(
    (enabled: boolean) => update("braille", enabled),
    [update],
  );

  const setLimitHistory = useCallback(
    (value: LimitHistory) => update("limitHistory", value),
    [update],
  );

  const value = useMemo(
    () => ({
      ...state,
      setColorVision,
      setTextScale,
      setBoldText,
      setContrast,
      setOneHand,
      setBraille,
      setLimitHistory,
    }),
    [
      state,
      setColorVision,
      setTextScale,
      setBoldText,
      setContrast,
      setOneHand,
      setBraille,
      setLimitHistory,
    ],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}
