import { memo } from "react";
import { Circle, Marker } from "react-leaflet";
import L from "leaflet";
import type { UserLocation } from "../../types/type";

const dotIcon = new L.DivIcon({
  className: "user-location-wrapper",
  html: `<span class="user-location-dot" aria-hidden="true"></span>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function UserLocationMarker({ location }: { location: UserLocation }) {
  return (
    <>
      <Circle
        center={[location.lat, location.lon]}
        radius={Math.max(location.accuracy, 25)}
        interactive={false}
        pathOptions={{
          color: "#3b82f6",
          weight: 1,
          opacity: 0.6,
          fillColor: "#3b82f6",
          fillOpacity: 0.08,
          dashArray: "4 6",
        }}
      />
      <Marker
        position={[location.lat, location.lon]}
        icon={dotIcon}
        interactive={false}
        keyboard={false}
        zIndexOffset={1000}
      />
    </>
  );
}

export default memo(UserLocationMarker);
