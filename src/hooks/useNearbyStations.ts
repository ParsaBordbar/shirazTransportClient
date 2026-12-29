import { useCallback, useState } from "react";
import apiClient from "../lib/apiClient";
import { isAbortError } from "../utils/error";
import { useAbortable } from "./useAbortable";
import type {
  NearbyBusStopsResponse,
  NearbyBusStopResult,
  NearbyStationsResponse,
  NearbyStationResult,
  UserLocation,
} from "../types/type";

// Walking reach for the bus list: stops further out are pointless when the
// point is "what can I catch from here".
const BUS_RADIUS_METERS = 1200;
// The nearby view replaces the full network on the map, so the lists feed
// both the HUD card and the markers — a few more than the card alone needs.
const METRO_LIMIT = 5;
const BUS_LIMIT = 6;

// Metro stations and bus stops nearest to a point, in parallel — both ranked
// nearest-first by the backend with walking minutes at 80 m/min.
const useNearbyStations = () => {
  const [metro, setMetro] = useState<NearbyStationResult[]>([]);
  const [bus, setBus] = useState<NearbyBusStopResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { nextSignal, isCurrent } = useAbortable();

  const fetchNearby = useCallback(
    async (loc: UserLocation) => {
      const signal = nextSignal();

      setLoading(true);
      setError(null);

      try {
        const [metroRes, busRes] = await Promise.all([
          apiClient.get<NearbyStationsResponse>("/stations/nearby", {
            params: { lat: loc.lat, lon: loc.lon, limit: METRO_LIMIT },
            signal,
          }),
          apiClient.get<NearbyBusStopsResponse>("/bus/stops/nearby", {
            params: {
              lat: loc.lat,
              lon: loc.lon,
              radius: BUS_RADIUS_METERS,
              limit: BUS_LIMIT,
            },
            signal,
          }),
        ]);

        if (!isCurrent(signal)) return;

        setMetro(metroRes.data?.stations ?? []);
        setBus(busRes.data?.stops ?? []);
      } catch (err) {
        if (isAbortError(err) || !isCurrent(signal)) return;

        setMetro([]);
        setBus([]);
        setError("یافتن ایستگاه‌های نزدیک ناموفق بود؛ دوباره تلاش کنید.");
      } finally {
        if (isCurrent(signal)) setLoading(false);
      }
    },
    [nextSignal, isCurrent],
  );

  const clear = useCallback(() => {
    nextSignal();
    setMetro([]);
    setBus([]);
    setError(null);
    setLoading(false);
  }, [nextSignal]);

  return { metro, bus, loading, error, fetchNearby, clear };
};

export default useNearbyStations;
