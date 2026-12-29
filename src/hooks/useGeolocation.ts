import { useCallback, useState } from "react";
import type { UserLocation } from "../types/type";

export type GeolocationStatus = "idle" | "locating" | "ready" | "error";

// enableHighAccuracy wants GPS; desktop Safari has been seen timing out
// waiting for it (no GPS there), so a timeout retries without it.
const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15_000,
  maximumAge: 30_000,
};
const GEO_OPTIONS_LOW_ACCURACY: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 20_000,
  maximumAge: 30_000,
};

const messageFor = (err: GeolocationPositionError): string => {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "دسترسی به موقعیت داده نشد. روی مک، از «تنظیمات سیستم ← حریم خصوصی و امنیت ← خدمات مکانی» مرورگر را روشن کنید و برای این سایت اجازه دهید.";
    case err.POSITION_UNAVAILABLE:
      return "موقعیت شما در دسترس نیست؛ ممکن است خدمات مکانی مک روشن نباشد.";
    case err.TIMEOUT:
      return "یافتن موقعیت بیش از حد طول کشید؛ دوباره تلاش کنید.";
    default:
      return "خطا در یافتن موقعیت.";
  }
};

export const useGeolocation = () => {
  const [status, setStatus] = useState<GeolocationStatus>("idle");
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const locate = useCallback((): Promise<UserLocation | null> => {
    if (!("geolocation" in navigator)) {
      setError("مرورگر شما موقعیت مکانی را پشتیبانی نمی‌کند.");
      setStatus("error");
      return Promise.resolve(null);
    }

    // Opening the dev server over the LAN (http://192.168.x.x) is not a
    // secure context: the browsers deny geolocation there with the same
    // "permission denied" error as a real refusal — say so plainly.
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setError(
        "موقعیت‌یابی فقط روی HTTPS یا localhost کار می‌کند؛ آدرس امن را باز کنید.",
      );
      setStatus("error");
      return Promise.resolve(null);
    }

    setStatus("locating");
    setError(null);

    return new Promise((resolve) => {
      let retried = false;

      const run = (options: PositionOptions) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const loc: UserLocation = {
              lat: pos.coords.latitude,
              lon: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            };

            setLocation(loc);
            setStatus("ready");
            resolve(loc);
          },
          (err) => {
            if (err.code === err.TIMEOUT && !retried) {
              retried = true;
              run(GEO_OPTIONS_LOW_ACCURACY);
              return;
            }

            setError(messageFor(err));
            setStatus("error");
            resolve(null);
          },
          options,
        );
      };

      run(GEO_OPTIONS);
    });
  }, []);

  return { status, location, error, locate };
};
