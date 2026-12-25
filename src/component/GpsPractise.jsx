
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  useMap,
  Polyline,
} from "react-leaflet";

import SmoothMarker from "./SmoothMarker";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Map ko bus ki current location par follow karwana
function ChangeMapView({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.panTo(position);
    }
  }, [position, map]);

  return null;
}

const GpsPractise = ({ position, gpsPoints = [] }) => {
  const defaultPosition = [22.7196, 75.8577];

  // GPS coordinates ko Leaflet format [latitude, longitude] mein convert karo
  const routePath = gpsPoints
    .filter(
      (point) =>
        Number.isFinite(point.latitude) &&
        Number.isFinite(point.longitude)
    )
    .map((point) => [
      point.latitude,
      point.longitude,
    ]);

  return (
    <div>
      <h3>Driver Current Location</h3>

      <MapContainer
        center={defaultPosition}
        zoom={15}
        style={{
          height: "550px",
          width: "100%",
          borderRadius: "30px",
          border: "2px solid white",
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Live GPS route line */}
        {routePath.length > 1 && (
          <Polyline
            positions={routePath}
            pathOptions={{
              color: "#16a34a",
              weight: 7,
              opacity: 0.9,
            }}
          />
        )}
{console.log("Total route coordinates:", routePath.length)}
        {/* Live bus marker */}
        {position && (
          <SmoothMarker
            position={position}
            routePath={routePath}
          />
        )}

        {/* Automatically follow bus */}
        <ChangeMapView position={position} />
      </MapContainer>
    </div>
  );
};

export default GpsPractise;
