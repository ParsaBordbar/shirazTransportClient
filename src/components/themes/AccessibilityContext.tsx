import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AccessibilityContext,
  readStored,
  STORAGE_KEY,
  type AccessibilityState,
  type ColorVision,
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
    root.dataset.contrast = state.highContrast ? "high" : "normal";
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

  const setHighContrast = useCallback(
    (enabled: boolean) => update("highContrast", enabled),
    [update],
  );

  const setBraille = useCallback(
    (enabled: boolean) => update("braille", enabled),
    [update],
  );

  // Memoised so the map layers (which read colorVision/highContrast) only
  // re-render when a setting actually changes.
  const value = useMemo(
    () => ({
      ...state,
      setColorVision,
      setTextScale,
      setHighContrast,
      setBraille,
    }),
    [state, setColorVision, setTextScale, setHighContrast, setBraille],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}
