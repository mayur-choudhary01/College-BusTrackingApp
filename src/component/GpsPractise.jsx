
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import { useEffect, useRef, useState } from "react";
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

  // OSRM se matched road coordinates
  const [routePath, setRoutePath] = useState([]);

  // Last successfully submitted GPS timestamp
  const lastProcessedTimestamp = useRef(0);

  // Prevent older API responses replacing newer paths
  const requestId = useRef(0);

  useEffect(() => {
    if (!gpsPoints || gpsPoints.length < 5) return;

    // Find new GPS readings
    const newPoints = gpsPoints
      .filter(
        (point) =>
          Number.isFinite(point.latitude) &&
          Number.isFinite(point.longitude) &&
          Number.isFinite(point.timestamp) &&
          point.timestamp > lastProcessedTimestamp.current
      )
      .sort((a, b) => a.timestamp - b.timestamp);

    // Wait for 5 new GPS readings
    if (newPoints.length < 5) return;

    // Keep last 2 old points for route continuity
    const previousPoints = gpsPoints
      .filter(
        (point) =>
          point.timestamp <= lastProcessedTimestamp.current
      )
      .slice(-2);

    const batch = [...previousPoints, ...newPoints];

    // OSRM timestamps must be increasing in seconds
    const validBatch = [];
    let previousTimestamp = -1;

    for (const point of batch) {
      const timestamp = Math.floor(point.timestamp / 1000);

      if (timestamp <= previousTimestamp) continue;

      validBatch.push({ ...point, timestamp });
      previousTimestamp = timestamp;
    }

    if (validBatch.length < 5) return;

    // Mark these points as submitted
    lastProcessedTimestamp.current =
      newPoints[newPoints.length - 1].timestamp;

    const currentRequest = ++requestId.current;

    async function matchGPSRoute() {
      try {
        const coordinates = validBatch
          .map(
            (point) =>
              `${point.longitude},${point.latitude}`
          )
          .join(";");

        const timestamps = validBatch
          .map((point) => point.timestamp)
          .join(";");

        const radiuses = validBatch
          .map((point) =>
            point.accuracy != null
              ? Math.max(5, Math.min(point.accuracy, 100))
              : 25
          )
          .join(";");

        const url =
          `https://router.project-osrm.org/match/v1/driving/${coordinates}` +
          `?timestamps=${timestamps}` +
          `&radiuses=${radiuses}` +
          `&geometries=geojson` +
          `&overview=full` +
          `&steps=false`;

        console.log("Sending GPS points to OSRM:", validBatch.length);

        const response = await fetch(url);
        const result = await response.json();

        // Ignore old responses
        if (currentRequest !== requestId.current) return;

        if (
          result.code !== "Ok" ||
          !result.matchings?.length
        ) {
          console.warn("OSRM Match failed:", result.code);
          return;
        }

        // Convert GeoJSON [longitude, latitude]
        // into Leaflet [latitude, longitude]
        const matchedCoordinates =
          result.matchings[0].geometry.coordinates.map(
            ([longitude, latitude]) => [latitude, longitude]
          );

        if (matchedCoordinates.length < 2) return;

        console.log(
          "OSRM matched road coordinates:",
          matchedCoordinates.length
        );

        // Append the new matched road segment
        setRoutePath((previousPath) => {
          if (previousPath.length === 0) {
            return matchedCoordinates;
          }

          return [
            ...previousPath,
            ...matchedCoordinates.slice(1),
          ];
        });
      } catch (error) {
        console.error("OSRM request error:", error);
      }
    }

    matchGPSRoute();
  }, [gpsPoints]);

  return (
    <div>
      <h3>Driver Current Location</h3>

      <MapContainer
        center={defaultPosition}
        zoom={15}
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

        {/* OSRM road-matched route */}
        {routePath.length > 1 && (
          <Polyline
            positions={routePath}
            pathOptions={{
              color: "#16a34a",
              weight: 6,
              opacity: 0.9,
            }}
          />
        )}

        {/* Bus marker */}
        {position && (
          <SmoothMarker
            position={position}
            routePath={routePath}
          />
        )}

        <ChangeMapView position={position} />
      </MapContainer>
    </div>
  );
};

export default GpsPractise;
