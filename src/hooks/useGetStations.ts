import { useState } from "react";
import type { NominatimSubwayEntrance } from "../types/type";
import { ApiStation } from "../data/apiStations";

const useGetStations = () => {
  const [data, setData] = useState<NominatimSubwayEntrance[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStations = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=200&bounded=1&viewbox=52.30,29.85,52.70,29.45&amenity=station`,
        {
          headers: { "Accept-Language": "en" },
        },
      );

      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const results: NominatimSubwayEntrance[] = await res.json();
      const subwayStations = results.filter(
        (s) =>
          s.extratags &&
          ((s.extratags.subway === "yes" &&
            s.extratags.station?.toLowerCase().includes("subway")) ||
            s.extratags.light_rail === "yes"),
      );
      const matchedStations = subwayStations.filter((station) =>
        ApiStation.some(
          (apiStation) =>
            station.name.toLowerCase() === apiStation.name.toLowerCase(),
        ),
      );

      matchedStations.sort((a, b) => {
        const indexA = ApiStation.findIndex(
          (apiStation) =>
            apiStation.name.toLowerCase() === a.name.toLowerCase(),
        );
        const indexB = ApiStation.findIndex(
          (apiStation) =>
            apiStation.name.toLowerCase() === b.name.toLowerCase(),
        );
        return indexA - indexB;
      });

      setData(matchedStations);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return { fetchStations, data, loading, error };
};

export default useGetStations;
