import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  useMap,
} from "react-leaflet";
import L, { Icon, type LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import useGetStations from "../hooks/useGetStations";
import Loading from "../components/Loading";
import Selector from "../components/Selector";
import { ApiStation } from "../data/apiStations";
import { TrainFront, Clock, Navigation2, ArrowLeftRight } from "lucide-react";
import ModalTheme from "../components/Modal";
import type { ScheduleResponse, Station } from "../types/type";
import useGetSchedule from "../hooks/useGetSchedule";
import { Typography, useMediaQuery, useTheme } from "@mui/material";
import Tooltips from "../components/Tooltips";

const defaultIcon = new Icon({
  iconUrl: "/svgs/blue-mark.svg",
  iconSize: [40, 40],
  iconAnchor: [12, 40],
});

const startIcon = new Icon({
  iconUrl: "/svgs/green-mark.svg",
  iconSize: [40, 40],
  iconAnchor: [12, 40],
});

const endIcon = new Icon({
  iconUrl: "/svgs/red-mark.svg",
  iconSize: [40, 40],
  iconAnchor: [12, 40],
});

function getNextDepartures(schedule: { departure: string }[]) {
  const now = new Date();
  const format = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const d = new Date();
    d.setHours(h, m, 0, 0);
    return d;
  };
  const upcoming = schedule
    .map((item) => ({ ...item, time: format(item.departure) }))
    .filter((item) => item.time > now);

  const next = upcoming[0] || null;
  const next2 = upcoming[1] || null;

  return { next, next2 };
}

function PathLine({
  coords,
  color = "red",
  weight = 8,
}: {
  coords: LatLngExpression[];
  color?: string;
  weight?: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || coords.length === 0) return;

    const path = L.polyline(coords, {
      color,
      weight,
      opacity: 1,
      lineJoin: "round",
      lineCap: "round",
    }).addTo(map);

    return () => {
      map.removeLayer(path);
    };
  }, [coords, map, color, weight]);

  return null;
}

function BoundaryRestrictor() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // Shiraz boundaries
    const shirazBounds = L.latLngBounds([29.5, 52.4], [29.75, 52.7]);

    map.setMinZoom(12.42);
    map.setMaxZoom(18);

    map.setMaxBounds(shirazBounds);

    map.on("drag", function () {
      map.panInsideBounds(shirazBounds, { animate: false });
    });

    map.fitBounds(shirazBounds, { padding: [50, 50] });

    return () => {
      map.off("drag");
    };
  }, [map]);

  return null;
}

export default function MetroMap() {
  const shirazPos: LatLngExpression = [29.5918, 52.5837];
  const { data: stations, fetchStations, error, loading } = useGetStations();
  const {
    data: scheduleData,
    fetchSchedule,
    loading: scheduleLoading,
  } = useGetSchedule();
  const [routes, setRoutes] = useState<LatLngExpression[][]>([]);
  const [startIndex, setStartIndex] = useState<number | null>(null);
  const [endIndex, setEndIndex] = useState<number | null>(null);

  const theme = useTheme();
  const isOverMd = useMediaQuery(theme.breakpoints.up("md"));

  useEffect(() => {
    fetchStations();
  }, []);

  useEffect(() => {
    if (startIndex == null || endIndex == null) return;
    fetchSchedule(
      ApiStation[startIndex].title,
      ApiStation[endIndex].title,
      false,
    );
  }, [startIndex, endIndex]);

  const DistanceInfo = useMemo(() => {
    if (!scheduleData || startIndex == null || endIndex == null) return;
    if (scheduleLoading)
      return (
        <div className=" w-full rounded-xl h-12 bg-white/10 backdrop-blur-xl">
          <Loading.Spinner />
        </div>
      );

    const { next, next2 } = getNextDepartures(scheduleData.schedule);

    return (
      <>
        <ul className="p-3 flex flex-col sm:flex-row justify-between items-center mx-auto gap-4 w-full rounded-xl bg-white/10 backdrop-blur-xl">
          <li className="flex flex-col items-center sm:flex-row gap-1.5">
            <p className="font-semibold text-black">
              {next ? `حرکت : ${next.departure}` : "امروز حرکت دیگری نیست"}
            </p>
            <Clock color="black" />
          </li>

          <li className="flex flex-col items-center sm:flex-row gap-1.5">
            <p className="font-semibold text-black">
              زمان سفر: {scheduleData.tripDuration} دقیقه
            </p>
            <TrainFront color="black" />
          </li>

          <li className="flex flex-col items-center sm:flex-row gap-1.5">
            <p className="font-semibold text-black">
              {next2 ? `حرکت بعدی : ${next2.departure}` : ""}
            </p>
            <Clock color="black" />
          </li>
        </ul>
        {scheduleData && startIndex !== null && endIndex !== null && (
          <RouteReview data={scheduleData} />
        )}
      </>
    );
  }, [scheduleData, startIndex, endIndex, scheduleLoading]);

  useEffect(() => {
    if (stations.length != 0) {
      const fullRoute = stations.map(
        (s) => [parseFloat(s.lat), parseFloat(s.lon)] as LatLngExpression,
      );
      setRoutes([fullRoute]);
    }
  }, [stations]);

  useEffect(() => {
    if (
      startIndex !== null &&
      endIndex !== null &&
      startIndex !== endIndex &&
      stations.length > 0
    ) {
      const from = Math.min(startIndex, endIndex);
      const to = Math.max(startIndex, endIndex);

      const segment = stations
        .slice(from, to + 1)
        .map((s) => [parseFloat(s.lat), parseFloat(s.lon)] as LatLngExpression);

      setRoutes((prev) => [prev[0], segment]);
    }
  }, [startIndex, endIndex, stations]);

  const StationSelectBar = useMemo(() => {
    return (
      <StationPicker
        startIndex={startIndex}
        endIndex={endIndex}
        onStartChange={setStartIndex}
        onEndChange={setEndIndex}
      />
    );
  }, [startIndex, endIndex]);

  if (loading) return <Loading.Spinner />;
  if (error) return <p className="text-red text-center">Error: {error}</p>;

  return (
    <>
      <div className="absolute flex flex-col gap-2 top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] sm:w-8/12 md:w-6/12 lg:w-5/12">
        <div className="flex w-full mx-auto items-center gap-4">
          {DistanceInfo}
        </div>
        {StationSelectBar}
      </div>

      <div className="w-full -z-10 absolute h-screen">
        <MapContainer
          center={shirazPos}
          zoom={13}
          className="h-full w-full"
          minZoom={11}
          maxZoom={18}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <BoundaryRestrictor />

          {stations.map((station, i) => (
            <Marker
              key={i}
              position={[parseFloat(station.lat), parseFloat(station.lon)]}
              icon={
                i === startIndex
                  ? startIcon
                  : i === endIndex
                    ? endIcon
                    : defaultIcon
              }
              eventHandlers={{
                click: () => {
                  if (startIndex === null) {
                    setStartIndex(i);
                  } else if (i !== startIndex && endIndex === null) {
                    setEndIndex(i);
                  } else {
                    setStartIndex(i);
                    setEndIndex(null);
                    setRoutes((prev) => [prev[0]]);
                  }
                },
              }}
            >
              <Tooltip
                className="flex items-center gap-1"
                permanent={isOverMd ? false : true}
              >
                <Typography className="!text-sm !font-semibold">
                  {ApiStation[i].title}
                </Typography>
                {i === startIndex && (
                  <Typography className="!text-sm">مبدا</Typography>
                )}
                {i === endIndex && (
                  <Typography className="!text-sm">مقصد</Typography>
                )}
              </Tooltip>
            </Marker>
          ))}

          {routes.map((coords, i) => (
            <PathLine
              key={i}
              coords={coords}
              color={i === 0 ? "blue" : "green"}
              weight={i === 0 ? 4 : 6}
            />
          ))}
        </MapContainer>
      </div>
    </>
  );
}

const StationPicker = ({
  startIndex,
  endIndex,
  onStartChange,
  onEndChange,
}: {
  startIndex: number | null;
  endIndex: number | null;
  onStartChange: (index: number | null) => void;
  onEndChange: (index: number | null) => void;
}) => {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  useEffect(() => {
    startIndex !== null ? setStart(ApiStation[startIndex].title) : setStart("");
  }, [startIndex]);

  useEffect(() => {
    endIndex !== null ? setEnd(ApiStation[endIndex].title) : setEnd("");
  }, [endIndex]);

  const startStations = ApiStation;
  const endStations = ApiStation.filter((_, i) => i !== startIndex);

  const handleStartSelect = (title: string) => {
    const index = ApiStation.findIndex((s) => s.title === title);
    onStartChange(index);
  };

  const handleEndSelect = (title: string) => {
    const index = ApiStation.findIndex((s) => s.title === title);

    if (index === startIndex) return;

    onEndChange(index);
  };

  const handleSwap = () => {
    if (startIndex === null || endIndex === null) return;

    onStartChange(endIndex);
    onEndChange(startIndex);
  };

  return (
    <div className="w-full bg-white/10 backdrop-blur-xl p-3 rounded-2xl flex flex-col sm:flex-row-reverse items-center gap-4">
      {" "}
      <Selector.Stations
        stations={startStations}
        label="مبدا"
        selected={start}
        onChange={handleStartSelect}
      />
      <Tooltips.Glass title="تعویض مبدا و مقصد">
        <button
          onClick={handleSwap}
          className="rounded-full cursor-pointer bg-white/40 backdrop-blur-xl p-2"
        >
          <ArrowLeftRight className="size-4 !text-black" />
        </button>
      </Tooltips.Glass>
      <Selector.Stations
        stations={endStations}
        label="مقصد"
        selected={end}
        onChange={handleEndSelect}
      />
    </div>
  );
};

const RouteReview = ({ data }: { data: ScheduleResponse }) => {
  return (
    <ModalTheme.ReviewPath data={data}>
      <Navigation2 className="text-black" />
    </ModalTheme.ReviewPath>
  );
};
