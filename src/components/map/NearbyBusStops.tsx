import { memo } from "react";
import { CircleMarker, Tooltip } from "react-leaflet";
import type { BusStop } from "../../types/type";

const STOP_COLOR = "#F97316";

interface NearbyBusStopsProps {
  stops: BusStop[];
}

/**
 * The bus stops nearest to the user, drawn as plain dots while the nearby
 * view is active (the full network is hidden then). Unlocated stops cannot
 * appear — they have no coordinates.
 */
function NearbyBusStops({ stops }: NearbyBusStopsProps) {
  return (
    <>
      {stops.map((stop) => {
        if (typeof stop.lat !== "number" || typeof stop.lon !== "number") {
          return null;
        }

        return (
          <CircleMarker
            key={stop.id}
            center={[stop.lat, stop.lon]}
            radius={6}
            pathOptions={{
              color: "rgba(255, 255, 255, 0.9)",
              weight: 2,
              fillColor: STOP_COLOR,
              fillOpacity: 0.95,
            }}
          >
            <Tooltip direction="top" offset={[0, -6]}>
              <div dir="rtl">
                <strong>{stop.name}</strong>
                {stop.routes && stop.routes.length > 0 && (
                  <div style={{ opacity: 0.75, marginTop: 2 }}>
                    خطوط: {stop.routes.join("، ")}
                  </div>
                )}
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </>
  );
}

export default memo(NearbyBusStops);
