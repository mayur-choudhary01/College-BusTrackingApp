
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  useMap,
  Polyline,
} from "react-leaflet";

import SmoothMarker from "./SmoothMarker";

// Leaflet marker icon fix
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Map ko GPS position ke according move karna
function ChangeMapView({ position }) {
  const map = useMap();

  useEffect(() => {
    if (!position) return;

    map.setView(position, 13);
  }, [position, map]);

  return null;
}

const GpsPractise = ({ position }) => {
  const defaultPosition = [22.7196, 75.8577];

  // Bus ke travelled GPS points
  const [routePath, setRoutePath] = useState([]);

  // Jab bhi new GPS position aaye, route mein add karo
  useEffect(() => {
    if (
      !position ||
      !Number.isFinite(position[0]) ||
      !Number.isFinite(position[1])
    ) {
      return;
    }

    setRoutePath((previousPath) => {
      const lastPoint = previousPath[previousPath.length - 1];

      // Duplicate GPS point add mat karo
      if (
        lastPoint &&
        lastPoint[0] === position[0] &&
        lastPoint[1] === position[1]
      ) {
        return previousPath;
      }

      return [...previousPath, position];
    });
  }, [position]);

  return (
    <div>
      <h3>Driver Current Location</h3>

      <MapContainer
        center={defaultPosition}
        zoom={13}
        style={{
          height: "500px",
          width: "100%",
          borderRadius: "30px",
          border: "2px solid white",
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* Bus travelled route */}
        {routePath.length > 1 && (
          <Polyline
            positions={routePath}
            pathOptions={{
              color: "#16a34a",
              weight: 5,
              opacity: 0.85,
            }}
          />
        )}

        {/* Bus current marker */}
        {position && <SmoothMarker position={position} />}

        <ChangeMapView position={position} />
      </MapContainer>
    </div>
  );
};

export default GpsPractise;
