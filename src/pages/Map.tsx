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
import type { ScheduleResponse } from "../types/type";
import useGetSchedule from "../hooks/useGetSchedule";
import { Button, Typography, useMediaQuery, useTheme } from "@mui/material";
import Tooltips from "../components/Tooltips";
import {
  getActiveSchedule,
  getNextSchedule,
  getScheduleProgress,
} from "../utils/schedule";
import { getPointAtProgress } from "../utils/geometry";

const createIcon = (
  url: string,
  size: [number, number],
  anchor: [number, number],
) => new Icon({ iconUrl: url, iconSize: size, iconAnchor: anchor });

const icons = {
  default: createIcon("/svgs/blue-mark.svg", [40, 40], [12, 40]),
  start: createIcon("/svgs/green-mark.svg", [40, 40], [12, 40]),
  end: createIcon("/svgs/red-mark.svg", [40, 40], [12, 40]),
  bus: createIcon("/svgs/bus.svg", [40, 40], [20, 20]),
};

interface BusOnRouteProps {
  path: LatLngExpression[];
  schedule: { departure: string; arrival: string }[];
  isReversed: boolean;
}

function BusOnRoute({ path, schedule, isReversed }: BusOnRouteProps) {
  const [position, setPosition] = useState<LatLngExpression | null>(null);

  useEffect(() => {
    if (!path || path.length < 2 || schedule.length === 0) return;

    const updatePosition = () => {
      const activeSchedule = getActiveSchedule(schedule);
      const nextSchedule = getNextSchedule(schedule);

      const correctPath = isReversed ? [...path].reverse() : path;

      if (!activeSchedule) {
        if (nextSchedule) {
          setPosition(correctPath[0]);
        } else {
          setPosition(correctPath[correctPath.length - 1]);
        }
        return;
      }

      const progress = getScheduleProgress(activeSchedule);

      if (progress !== null && progress >= 0 && progress <= 100) {
        const point = getPointAtProgress(correctPath, progress / 100);
        if (point) {
          setPosition(point);
          console.log("Bus updated:", {
            progress: `${progress.toFixed(1)}%`,
            point,
          });
        }
      } else {
        setPosition(correctPath[0]);
      }
    };
    updatePosition();

    const now = new Date();
    const secondsUntilNextMinute = 60 - now.getSeconds();
    const msUntilNextMinute =
      secondsUntilNextMinute * 1000 - now.getMilliseconds();

    const syncTimeout = setTimeout(() => {
      updatePosition();
      const interval = setInterval(updatePosition, 60000);

      return () => clearInterval(interval);
    }, msUntilNextMinute);

    return () => {
      clearTimeout(syncTimeout);
    };
  }, [path, schedule, isReversed]);

  return position ? <Marker position={position} icon={icons.bus} /> : null;
}

interface PathLineProps {
  coords: LatLngExpression[];
  color?: string;
  weight?: number;
}

function PathLine({ coords, color = "red", weight = 8 }: PathLineProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || coords.length === 0) return;

    const polyline = L.polyline(coords, {
      color,
      weight,
      opacity: 1,
      lineJoin: "round",
      lineCap: "round",
    }).addTo(map);

    return () => {
      map.removeLayer(polyline);
    };
  }, [coords, map, color, weight]);

  return null;
}

function BoundaryRestrictor() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const shirazBounds = L.latLngBounds([29.5, 52.4], [29.75, 52.7]);

    map.setMinZoom(12.42);
    map.setMaxZoom(18);
    map.setMaxBounds(shirazBounds);
    map.fitBounds(shirazBounds, { padding: [50, 50] });

    const handleDrag = () =>
      map.panInsideBounds(shirazBounds, { animate: false });
    map.on("drag", handleDrag);

    return () => {
      map.off("drag", handleDrag);
    };
  }, [map]);

  return null;
}

interface DistanceInfoProps {
  scheduleData: ScheduleResponse | null;
  scheduleLoading: boolean;
  startIndex: number | null;
  endIndex: number | null;
}

function DistanceInfo({
  scheduleData,
  scheduleLoading,
  startIndex,
  endIndex,
}: DistanceInfoProps) {
  if (!scheduleData || startIndex == null || endIndex == null) return null;

  if (scheduleLoading) {
    return (
      <div className="w-full rounded-xl h-12 bg-white/10 backdrop-blur-xl flex items-center justify-center">
        <Loading.Spinner />
      </div>
    );
  }

  const activeSchedule = getActiveSchedule(scheduleData.schedule);
  const nextSchedule = getNextSchedule(scheduleData.schedule);

  return (
    <div className="flex  items-center gap-2 w-full">
      <ul className="p-3 flex justify-between items-center mx-auto gap-4 w-full rounded-xl bg-white/10 backdrop-blur-xl">
        <li className="flex items-center flex-row gap-1.5">
          <p className="font-semibold text-black dark:text-[#9E9EA7] md:text-base text-sm">
            {activeSchedule
              ? `${activeSchedule.departure} → ${activeSchedule.arrival}`
              : nextSchedule
                ? nextSchedule.departure
                : "امروز حرکت دیگری نیست"}
          </p>
          <Clock className="max-md:size-4 dark:text-[#9E9EA7] text-black" />
        </li>

        <li className="flex items-center flex-row gap-1.5">
          <section className="flex items-center gap-1">
            <p className="font-semibold flex flex-row-reverse dark:text-[#9E9EA7] text-black md:text-base text-sm">
              دقیقه
            </p>
            <p className="font-semibold flex flex-row-reverse dark:text-[#9E9EA7] text-black md:text-base text-sm">
              {scheduleData.tripDuration}
            </p>
          </section>
          <TrainFront className="dark:text-[#9E9EA7] text-black max-md:size-4" />
        </li>
      </ul>

      <RouteReview data={scheduleData} />
    </div>
  );
}

interface StationPickerProps {
  startIndex: number | null;
  endIndex: number | null;
  onStartChange: (index: number | null) => void;
  onEndChange: (index: number | null) => void;
}

function StationPicker({
  startIndex,
  endIndex,
  onStartChange,
  onEndChange,
}: StationPickerProps) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  useEffect(() => {
    setStart(startIndex !== null ? ApiStation[startIndex].title : "");
  }, [startIndex]);

  useEffect(() => {
    setEnd(endIndex !== null ? ApiStation[endIndex].title : "");
  }, [endIndex]);

  const handleStartSelect = (title: string) => {
    const index = ApiStation.findIndex((s) => s.title === title);
    onStartChange(index);
  };

  const handleEndSelect = (title: string) => {
    const index = ApiStation.findIndex((s) => s.title === title);
    if (index !== startIndex) {
      onEndChange(index);
    }
  };

  const handleSwap = () => {
    if (startIndex !== null && endIndex !== null) {
      onStartChange(endIndex);
      onEndChange(startIndex);
    }
  };

  const endStations = ApiStation.filter((_, i) => i !== startIndex);

  return (
    <div className="w-full bg-white/10 backdrop-blur-xl p-1 md:p-3 rounded-2xl flex flex-row-reverse items-center gap-1 sm:gap-4">
      <Selector.Stations
        stations={ApiStation}
        label="مبدا"
        selected={start}
        onChange={handleStartSelect}
      />
      <Tooltips.Glass title="تعویض مبدا و مقصد">
        <button
          onClick={handleSwap}
          className="rounded-full cursor-pointer bg-white/20 backdrop-blur-xl p-2"
        >
          <ArrowLeftRight className="size-4 dark:!text-[#9E9EA7] !text-black" />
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
}

function RouteReview({ data }: { data: ScheduleResponse }) {
  return (
    <ModalTheme.ReviewPath data={data}>
      <Tooltips.Glass title="برنامه ی زمانی ایستگاه ها">
        <Navigation2
          className={"dark:text-[#9E9EA7] text-black max-md:size-4"}
        />
      </Tooltips.Glass>
    </ModalTheme.ReviewPath>
  );
}

export default function MetroMap() {
  const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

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
    if (startIndex != null && endIndex != null) {
      fetchSchedule(
        ApiStation[startIndex].title,
        ApiStation[endIndex].title,
        false,
      );
    }
  }, [startIndex, endIndex]);

  useEffect(() => {
    if (stations.length > 0) {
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

  const isReversed = useMemo(() => {
    return startIndex !== null && endIndex !== null && startIndex > endIndex;
  }, [startIndex, endIndex]);

  const handleStationClick = (index: number) => {
    if (startIndex === null) {
      setStartIndex(index);
    } else if (index !== startIndex && endIndex === null) {
      setEndIndex(index);
    } else {
      setStartIndex(index);
      setEndIndex(null);
      setRoutes((prev) => [prev[0]]);
    }
  };

  const distanceInfo = useMemo(
    () => (
      <DistanceInfo
        scheduleData={scheduleData}
        scheduleLoading={scheduleLoading}
        startIndex={startIndex}
        endIndex={endIndex}
      />
    ),
    [scheduleData, scheduleLoading, startIndex, endIndex],
  );

  const stationPicker = useMemo(
    () => (
      <StationPicker
        startIndex={startIndex}
        endIndex={endIndex}
        onStartChange={setStartIndex}
        onEndChange={setEndIndex}
      />
    ),
    [startIndex, endIndex],
  );

  if (loading) return <Loading.Spinner />;
  if (error) return <p className="text-red text-center">Error: {error}</p>;

  return (
    <>
      <div className="absolute flex flex-wrap gap-2 top-4 left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-3xl">
        {distanceInfo}
        {stationPicker}
      </div>

      <div className="w-full -z-10 absolute h-screen">
        <MapContainer
          center={shirazPos}
          zoom={13}
          className="h-full w-full"
          minZoom={11}
          maxZoom={18}
        >
          <TileLayer
            url={
              isDark
                ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            }
            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/">CARTO</a>'
          />
          ;
          <BoundaryRestrictor />
          {stations.map((station, i) => (
            <Marker
              key={i}
              position={[parseFloat(station.lat), parseFloat(station.lon)]}
              icon={
                i === startIndex
                  ? icons.start
                  : i === endIndex
                    ? icons.end
                    : icons.default
              }
              eventHandlers={{ click: () => handleStationClick(i) }}
            >
              <Tooltip
                className="flex items-center !rounded-xl !bg-white/20 dark:!text-[#9E9EA7] !backdrop-blur-xl gap-1"
                permanent={!isOverMd}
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
          {routes[1] &&
            routes[1].length > 1 &&
            scheduleData &&
            scheduleData?.schedule.length > 0 && (
              <BusOnRoute
                path={routes[1]}
                schedule={scheduleData.schedule}
                isReversed={isReversed}
              />
            )}
        </MapContainer>
      </div>
      <Button
        variant="contained"
        onClick={() => (window.location.href = "/stations")}
        sx={{
          whiteSpace: "nowrap",
          boxShadow: "none",
        }}
        className="!rounded-xl !absolute bottom-4 md:!text-base sm:!text-sm !text-xs dark:!text-[#9E9EA7] left-4 !text-black !bg-white/10 !backdrop-blur-xl"
      >
        مشاهده اطلاعات ایستگاه‌ها
      </Button>
    </>
  );
}
