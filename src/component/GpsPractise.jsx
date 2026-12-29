import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  bus205Stops,
  morningRoutePoints,
  eveningRoutePoints,
} from "../data/bus205Stops";
import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
  Polyline,
  Marker,
  Popup,
} from "react-leaflet";

import SmoothMarker from "./SmoothMarker";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Numbered stop markers based on live stop status
const createStopIcon = (number, status = "pending") => {
  let background = "#2563eb";
  let animationClass = "";

  if (status === "active" || status === "reached") {
    background = "#f59e0b";
    animationClass = "stop-reached-blink";
  } else if (status === "done" || status === "crossed") {
    background = "#087a50";
  }

  return L.divIcon({
    className: "bus-stop-icon",
    html: `
      <div class="stop-marker ${animationClass}" style="
        background:${background};
        color:white;
        width:30px;
        height:30px;
        border-radius:50%;
        display:flex;
        align-items:center;
        justify-content:center;
        font-weight:bold;
        border:3px solid white;
        box-shadow:0 2px 7px #555;
      ">${number}</div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

// OSRM road route
async function getOSRMRoute(stops) {
  const coordinates = stops.map((stop) => `${stop.lng},${stop.lat}`).join(";");

  const url =
    `https://router.project-osrm.org/route/v1/driving/${coordinates}` +
    "?overview=full&geometries=geojson";

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`OSRM HTTP error: ${response.status}`);
  }

  const data = await response.json();

  if (data.code !== "Ok" || !data.routes?.length) {
    throw new Error(data.message || "OSRM route not found");
  }

  // OSRM: [longitude, latitude]
  // Leaflet: [latitude, longitude]
  return data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
}

// Fit complete fixed route on map
function FitRouteBounds({ route }) {
  const map = useMap();

  useEffect(() => {
    if (route.length > 1) {
      map.fitBounds(route, {
        padding: [40, 40],
      });
    }
  }, [route, map]);

  return null;
}

// Follow live bus
// Follow live bus and detect manual map movement
function ChangeMapView({
  position,
  recenterSignal,
  isFollowing,
  setIsFollowing,
}) {
  const map = useMap();

  useMapEvents({
    dragstart: () => {
      setIsFollowing(false);
    },
  });

  useEffect(() => {
    if (position && isFollowing) {
      map.panTo(position, {
        animate: true,
        duration: 0.5,
      });
    }
  }, [position, isFollowing, map]);

  useEffect(() => {
    if (position && recenterSignal > 0) {
      setIsFollowing(true);
      map.panTo(position, {
        animate: true,
        duration: 0.5,
      });
    }
  }, [recenterSignal]);

  return null;
  p;
}
const GpsPractise = ({
  position,
  gpsPoints = [],
  onRouteLoaded,
  recenterSignal,
  stopStatuses = [],
  tripDirection = "morning",
}) => {
  const [fixedRoute, setFixedRoute] = useState([]);
  const [directRoute, setDirectRoute] = useState([]);
  const [routeStatus, setRouteStatus] = useState("Loading route...");
  const [isFollowing, setIsFollowing] = useState(true);
  // Existing GPS trail
  const routePath = gpsPoints
    .filter(
      (point) =>
        Number.isFinite(point.latitude) && Number.isFinite(point.longitude),
    )
    .map((point) => [point.latitude, point.longitude]);

  // Load main route and direct route

  // Load direction-specific OSRM route
  useEffect(() => {
    let cancelled = false;

    async function loadRoutes() {
      try {
        setRouteStatus(
          tripDirection === "morning"
            ? "Loading Morning Bus 205 route..."
            : "Loading Evening Bus 205 route...",
        );

        const activeRoutePoints =
          tripDirection === "evening" ? eveningRoutePoints : morningRoutePoints;

        const mainRoute = await getOSRMRoute(activeRoutePoints);

        // Existing shortcut is morning-specific.
        const shortcutRoute =
          tripDirection === "morning"
            ? await getOSRMRoute([bus205Stops[0], bus205Stops[8]])
            : [];

        if (cancelled) return;

        setFixedRoute(mainRoute);
        setDirectRoute(shortcutRoute);

        onRouteLoaded?.(mainRoute);

        setRouteStatus(
          tripDirection === "morning"
            ? "Morning Bus 205 route loaded successfully"
            : "Evening Bus 205 route loaded successfully",
        );
      } catch (error) {
        console.error("Bus 205 OSRM error:", error);

        if (!cancelled) {
          setRouteStatus("Unable to load Bus 205 route");
          setFixedRoute([]);
          setDirectRoute([]);
          onRouteLoaded?.([]);
        }
      }
    }

    loadRoutes();

    return () => {
      cancelled = true;
    };
  }, [tripDirection, onRouteLoaded]);

  return (
    <div>
      <h3>Bus 205 - Live Tracking</h3>

      <p>{routeStatus}</p>

      <style>
        {`
    @keyframes stopBlink {
      0%, 100% {
        transform: scale(1);
        box-shadow: 0 2px 7px #555;
      }
      50% {
        transform: scale(1.2);
        box-shadow: 0 0 0 8px rgba(245, 158, 11, 0.25);
      }
    }

    .stop-reached-blink {
      animation: stopBlink 1s infinite;
    }
  `}
      </style>

      <MapContainer
        center={[bus205Stops[0].lat, bus205Stops[0].lng]}
        zoom={14}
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

        {/* Main Bus 205 road route */}
        {fixedRoute.length > 1 && (
          <Polyline
            positions={fixedRoute}
            pathOptions={{
              color: "#2563eb",
              weight: 6,
              opacity: 0.9,
            }}
          />
        )}

        {/* Direct connection: 1 to 9 */}
        {directRoute.length > 1 && (
          <Polyline
            positions={directRoute}
            pathOptions={{
              color: "#f59e0b",
              weight: 5,
              opacity: 0.9,
              dashArray: "10 10",
            }}
          />
        )}

        {/* All 11 bus stops with live status */}
        {bus205Stops.map((stop, index) => {
          const status = stopStatuses[index] || "pending";

          return (
            <Marker
              key={stop.id}
              position={[stop.lat, stop.lng]}
              icon={createStopIcon(stop.id, status)}
            >
              <Popup>
                <strong>
                  Stop {stop.id}: {stop.name}
                </strong>
                <br />
                Status: {status}
              </Popup>
            </Marker>
          );
        })}

        {/* Existing live GPS trail */}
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

        {/* Existing live bus marker */}
        {position && <SmoothMarker position={position} routePath={routePath} />}

        {/* Fit complete fixed route */}
        <FitRouteBounds route={fixedRoute} />

        {/* Follow live bus */}
        <ChangeMapView
          position={position}
          recenterSignal={recenterSignal}
          isFollowing={isFollowing}
          setIsFollowing={setIsFollowing}
        />
      </MapContainer>
    </div>
  );
};

export default GpsPractise;
