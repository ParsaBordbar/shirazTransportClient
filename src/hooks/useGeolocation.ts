import { useCallback, useState } from "react";
import type { UserLocation } from "../types/type";

export type GeolocationStatus = "idle" | "locating" | "ready" | "error";

const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 10_000,
  maximumAge: 30_000,
};

const messageFor = (err: GeolocationPositionError): string => {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "دسترسی به موقعیت داده نشد؛ از تنظیمات مرورگر اجازه دهید.";
    case err.POSITION_UNAVAILABLE:
      return "موقعیت شما در دسترس نیست.";
    case err.TIMEOUT:
      return "یافتن موقعیت بیش از حد طول کشید؛ دوباره تلاش کنید.";
    default:
      return "خطا در یافتن موقعیت.";
  }
};

// One-shot geolocation: resolves with the position or null after surfacing a
// Persian error. The app is an HTTPS PWA, so the API is available; it just
// needs the user's permission.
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

    setStatus("locating");
    setError(null);

    return new Promise((resolve) => {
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
          setError(messageFor(err));
          setStatus("error");
          resolve(null);
        },
        GEO_OPTIONS,
      );
    });
  }, []);

  return { status, location, error, locate };
};
