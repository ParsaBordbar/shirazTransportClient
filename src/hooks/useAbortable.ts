import { useCallback, useEffect, useRef } from "react";

export function useAbortable() {
  const controllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const nextSignal = useCallback(() => {
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;

    return controller.signal;
  }, []);

  const isCurrent = useCallback(
    (signal: AbortSignal) => mountedRef.current && !signal.aborted,
    [],
  );

  return { nextSignal, isCurrent };
}
