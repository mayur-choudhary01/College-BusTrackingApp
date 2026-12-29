import { useState, useEffect, useRef } from "react";
import GpsPractise from "../component/GpsPractise";
import socket from "../socket";
import "./passengerPage.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  bus205Stops,
  morningStops,
  eveningStops,
} from "../data/bus205Stops";
function getDistanceInMeters(point1, point2) {
  const R = 6371000;

  const toRad = (value) => (value * Math.PI) / 180;

  const lat1 = toRad(point1.latitude);
  const lat2 = toRad(point2.latitude);

  const deltaLat = toRad(point2.latitude - point1.latitude);
  const deltaLng = toRad(point2.longitude - point1.longitude);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
// Find nearest point in the OSRM road route
function findNearestRouteIndex(position, route) {
  if (!position || !route?.length) return -1;

  let nearestIndex = -1;
  let minDistance = Infinity;

  route.forEach(([lat, lng], index) => {
    const distance = getDistanceInMeters(
      {
        latitude: position.latitude ?? position[0],
        longitude: position.longitude ?? position[1],
      },
      {
        latitude: lat,
        longitude: lng,
      },
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestIndex = index;
    }
  });

  return nearestIndex;
}

// Distance along OSRM route between two route indexes
function getRouteDistance(route, startIndex, endIndex) {
  if (!route?.length || startIndex < 0 || endIndex < 0) {
    return null;
  }

  const start = Math.min(startIndex, endIndex);
  const end = Math.max(startIndex, endIndex);

  let distance = 0;

  for (let i = start; i < end; i++) {
    distance += getDistanceInMeters(
      {
        latitude: route[i][0],
        longitude: route[i][1],
      },
      {
        latitude: route[i + 1][0],
        longitude: route[i + 1][1],
      },
    );
  }

  return distance;
}

// Calculate average speed from recent accepted GPS points
function calculateBusSpeed(points) {
  if (!points || points.length < 2) return null;

  const recentPoints = points.slice(-6);
  let totalDistance = 0;
  let totalTime = 0;

  for (let i = 1; i < recentPoints.length; i++) {
    const previous = recentPoints[i - 1];
    const current = recentPoints[i];

    const timeDifference = (current.timestamp - previous.timestamp) / 1000;

    if (timeDifference <= 0 || timeDifference > 120) continue;

    totalDistance += getDistanceInMeters(previous, current);
    totalTime += timeDifference;
  }

  if (totalTime === 0) return null;

  const speedKmh = (totalDistance / totalTime) * 3.6;

  // Ignore unrealistic GPS speed spikes
  if (!Number.isFinite(speedKmh) || speedKmh > 100) return null;

  return speedKmh;
}

function PassengerPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const studentSetup = JSON.parse(
    localStorage.getItem("studentSetup") || "null",
  );
  const [tripDirection, setTripDirection] = useState("morning");
// Abhi testing ke liye evening.
// Baad mein ye direction Driver App/backend se aayegi.

const activeStops =
  tripDirection === "evening" ? eveningStops : morningStops;
  const [screen, setScreen] = useState(
    searchParams.get("tracking") === "true" ? "map" : "welcome",
  );

  const [busLocation, setBusLocation] = useState(null);
  const [position, setPosition] = useState(null);
  const [fixedRoute, setFixedRoute] = useState([]);

  const [searchRoute, setSearchRoute] = useState("Route 12B");
  const [alertOn, setAlertOn] = useState(true);
  const [showStops, setShowStops] = useState(false);
  const [skipToday, setSkipToday] = useState(false);
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);
  const [showBusInfo, setShowBusInfo] = useState(false);
  const [stopStatuses, setStopStatuses] = useState(
    bus205Stops.map(() => "pending"),
  );
  const [gpsPoints, setGpsPoints] = useState([]);

  const lastAcceptedGpsRef = useRef(null);
  const pendingGpsRef = useRef(null);
  // Temporary values - actual calculation next step mein
  // Live bus speed
  const busSpeed = calculateBusSpeed(gpsPoints);

  // Bus current position in OSRM route
  const busRouteIndex = findNearestRouteIndex(position, fixedRoute);

// Student ka selected boarding stop (original ID ke basis par)
const boardingStop = bus205Stops.find(
  (stop) =>
    String(stop.id) === String(studentSetup?.boardingStop) ||
    stop.name === studentSetup?.boardingStop
);

// Current direction mein boarding stop ka index
const boardingSequenceIndex = boardingStop
  ? activeStops.findIndex((stop) => stop.id === boardingStop.id)
  : -1;

// Current direction ke stop statuses
const activeStopStatuses = activeStops.map((stop) => {
  const canonicalIndex = bus205Stops.findIndex(
    (item) => item.id === stop.id
  );

  return stopStatuses[canonicalIndex] || "pending";
});

// Last crossed stop in current direction
const lastCrossedStopIndex =
  activeStopStatuses.lastIndexOf("done");

// Currently active stop
const activeStopIndex =
  activeStopStatuses.findIndex((status) => status === "active");

// Next stop after active/crossed stop
const nextStopIndex =
  activeStopIndex !== -1
    ? activeStopIndex + 1
    : lastCrossedStopIndex + 1;

const nextStopName =
  nextStopIndex < activeStops.length
    ? activeStops[nextStopIndex].name
    : "No upcoming stops";

// Check whether student's boarding stop is already crossed
const boardingStopStatus =
  boardingSequenceIndex >= 0
    ? activeStopStatuses[boardingSequenceIndex]
    : null;

const boardingStopPassed =
  boardingSequenceIndex >= 0 &&
  (
    boardingStopStatus === "done" ||
    boardingSequenceIndex < nextStopIndex
  );

// Remaining stops until student's boarding stop
const stopsRemaining =
  boardingSequenceIndex >= 0 && !boardingStopPassed
    ? activeStops
        .slice(nextStopIndex, boardingSequenceIndex + 1)
        .filter((stop) => {
          const index = bus205Stops.findIndex(
            (item) => item.id === stop.id
          );

          return stopStatuses[index] !== "done";
        }).length
    : null;

// Target stop's route position
const targetRouteIndex =
  boardingStop && !boardingStopPassed
    ? findNearestRouteIndex(
        [boardingStop.lat, boardingStop.lng],
        fixedRoute
      )
    : -1;

// Remaining road distance (only if target is ahead)
const remainingDistance =
  busRouteIndex >= 0 &&
  targetRouteIndex >= 0 &&
  busRouteIndex <= targetRouteIndex
    ? getRouteDistance(fixedRoute, busRouteIndex, targetRouteIndex)
    : null;

// ETA in minutes
const etaMinutes =
  remainingDistance !== null &&
  busSpeed !== null &&
  busSpeed >= 5
    ? Math.ceil(
        remainingDistance / ((busSpeed * 1000) / 60)
      )
    : null; 
  // Route progress based on OSRM route distance
  const totalRouteDistance = getRouteDistance(
    fixedRoute,
    0,
    fixedRoute.length - 1,
  );

  const coveredRouteDistance =
    busRouteIndex >= 0 ? getRouteDistance(fixedRoute, 0, busRouteIndex) : null;

  const progressPercent =
    totalRouteDistance > 0 && coveredRouteDistance !== null
      ? Math.min(
          100,
          Math.max(0, (coveredRouteDistance / totalRouteDistance) * 100),
        )
      : 0;
  // Only accepted GPS points are used for drawing the route


  useEffect(() => {
    const handleConnect = () => {
      console.log("Passenger connected:", socket.id);
    };

    const handleBusLocation = (data) => {
      console.log("Passenger received:", data);

      // 1. Coordinates validation
      if (!Number.isFinite(data.latitude) || !Number.isFinite(data.longitude)) {
        return;
      }

      // 2. Live marker ke liye raw GPS
      setPosition([data.latitude, data.longitude]);
      setBusLocation(data);
      setLastUpdatedAt(Date.now());

      // 3. GPS accuracy validation
      const accuracy = data.accuracy;

      if (!Number.isFinite(accuracy) || accuracy > 25) {
        console.log("GPS rejected:", accuracy);
        return;
      }

      // 5. GPS point creation
      const gpsPoint = {
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy,
        timestamp: Number.isFinite(data.timestamp)
          ? data.timestamp
          : Date.now(),
      };

      const lastPoint = lastAcceptedGpsRef.current;

      // First GPS coordinate
      if (!lastPoint) {
        lastAcceptedGpsRef.current = gpsPoint;
        setGpsPoints([gpsPoint]);

        console.log("First route point added:", gpsPoint);
        return;
      }

      // Calculate distance from last accepted point
      const distance = getDistanceInMeters(lastPoint, gpsPoint);

      console.log("GPS distance:", distance.toFixed(2), "meters");

      // GPS accuracy ke according minimum movement threshold
      const movementThreshold = Math.max(
        10,
        Math.min(18, ((lastPoint.accuracy + gpsPoint.accuracy) / 2) * 0.75),
      );

      console.log("Movement threshold:", movementThreshold.toFixed(2));

      if (distance < movementThreshold) {
        console.log("GPS drift ignored");
        return;
      }

      // Accept new GPS coordinate
      lastAcceptedGpsRef.current = gpsPoint;

      setGpsPoints((previous) => [...previous, gpsPoint]);

      console.log("Route point added:", gpsPoint);
    };

    socket.on("connect", handleConnect);
    socket.on("bus-location", handleBusLocation);
const handleTripState = (data) => {
  if (data.busId !== 101) return;

  if (data.active && data.tripDirection) {
    setTripDirection(data.tripDirection);
    console.log("Current trip direction:", data.tripDirection);
  } else {
    console.log("Bus trip is currently stopped");
  }
};

socket.on("trip-state", handleTripState);
    return () => {
      socket.off("connect", handleConnect);
      socket.off("bus-location", handleBusLocation);
    };
  }, []);

 const stopsList = activeStops.map((stop) => {
  const canonicalIndex = bus205Stops.findIndex(
    (item) => item.id === stop.id
  );

  return {
    ...stop,
    status: stopStatuses[canonicalIndex],
  };
});

  const handleShare = () => {
    const text = busLocation
      ? `Bus ${searchRoute} live location: https://www.google.com/maps?q=${busLocation.latitude},${busLocation.longitude}`
      : `Track ${searchRoute} live on RouteMitra!`;

    if (navigator.share) {
      navigator.share({ title: "RouteMitra Live Bus", text });
    } else {
      navigator.clipboard.writeText(text);
      alert("Location link copy ho gaya!");
    }
  };
  useEffect(() => {
    const handleStopReached = (event) => {
      if (event.busId !== 101) return;

      console.log("Stop reached:", event);

      setStopStatuses((prev) =>
        prev.map((status, index) =>
          index === event.stopIndex ? "active" : status,
        ),
      );
    };

    const handleStopCrossed = (event) => {
      if (event.busId !== 101) return;

      console.log("Stop crossed:", event);

      setStopStatuses((prev) =>
        prev.map((status, index) =>
          index === event.stopIndex ? "done" : status,
        ),
      );
    };

    socket.on("stop-reached", handleStopReached);
    socket.on("stop-crossed", handleStopCrossed);

    return () => {
      socket.off("stop-reached", handleStopReached);
      socket.off("stop-crossed", handleStopCrossed);
    };
  }, []);

  // Yahan se apna existing return (...) aur complete UI same rakho.

  // ==========================================
  // SCREEN 1: RouteMitra Splash / Welcome
  // ==========================================
  if (screen === "welcome") {
    return (
      <div className="rm-app-shell">
        <div className="rm-welcome">
          {/* Top Live Badge */}
          <div className="rm-top-badge">
            <span className="rm-pulse-dot"></span>
            <span>LIVE COLLEGE BUS TRACKING</span>
          </div>

          {/* Animated Vector Map & Route Area */}
          <div className="rm-map-graphic-area">
            {/* Subtle Topographic & Grid Background lines */}
            <div className="rm-topo-grid"></div>

            <svg
              viewBox="0 0 360 440"
              className="rm-route-canvas"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* --- 1. Background Topographic Lines & Secondary Roads --- */}
              <g
                opacity="0.14"
                stroke="#a8cbbd"
                fill="none"
                strokeLinecap="round"
              >
                <path
                  d="M-10 260 C70 240, 120 310, 175 280 C230 250, 290 310, 380 270"
                  strokeWidth="1.5"
                />
                <path
                  d="M-10 80 C60 110, 90 40, 160 65 C220 85, 280 20, 370 50"
                  strokeWidth="1.5"
                />
                {/* Faded cross roads */}
                <path
                  d="M180 -10 C175 100, 140 160, 155 240 C170 320, 120 380, 140 460"
                  strokeWidth="10"
                  strokeOpacity="0.45"
                />
                <path
                  d="M-10 190 C80 185, 130 220, 210 200 C290 180, 330 210, 380 195"
                  strokeWidth="8"
                  strokeOpacity="0.45"
                />
                <path
                  d="M270 -10 C250 70, 290 130, 260 220 C240 280, 300 350, 320 450"
                  strokeWidth="6"
                  strokeOpacity="0.35"
                />
              </g>

              {/* --- 2. Subtle Compass (Top Right) --- */}
              <g
                transform="translate(318, 42)"
                opacity="0.22"
                stroke="#fdf6e7"
                fill="none"
              >
                <circle r="18" strokeWidth="1" />
                <path
                  d="M0 -22 L4 -4 L22 0 L4 4 L0 22 L-4 4 L-22 0 L-4 -4 Z"
                  fill="#fdf6e7"
                  fillOpacity="0.2"
                  strokeWidth="1"
                />
              </g>

              {/* --- 3. Decorative Dot Grids --- */}
              <g fill="#dfb034" opacity="0.22">
                {/* Top left grid */}
                <circle cx="34" cy="52" r="1.8" />
                <circle cx="46" cy="52" r="1.8" />
                <circle cx="58" cy="52" r="1.8" />
                <circle cx="34" cy="64" r="1.8" />
                <circle cx="46" cy="64" r="1.8" />
                <circle cx="58" cy="64" r="1.8" />
                <circle cx="34" cy="76" r="1.8" />
                <circle cx="46" cy="76" r="1.8" />
                <circle cx="58" cy="76" r="1.8" />
                {/* Bottom right grid */}
                <circle cx="290" cy="336" r="2" />
                <circle cx="304" cy="336" r="2" />
                <circle cx="318" cy="336" r="2" />
                <circle cx="290" cy="350" r="2" />
                <circle cx="304" cy="350" r="2" />
                <circle cx="318" cy="350" r="2" />
                <circle cx="290" cy="364" r="2" />
                <circle cx="304" cy="364" r="2" />
                <circle cx="318" cy="364" r="2" />
              </g>

              {/* --- 4. Main Dark Road Bed + Glowing Dotted Route --- */}
              <path
                d="M95 335 C95 255, 265 275, 245 185 C225 95, 105 145, 255 110"
                fill="none"
                stroke="#08241c"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <path
                d="M95 335 C95 255, 265 275, 245 185 C225 95, 105 145, 255 110"
                fill="none"
                stroke="#dfb034"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray="2 13"
                className="rm-animated-dash"
              />

              {/* --- 5. Trees (Left & Right side of road) --- */}
              {/* Tree Pair near Destination */}
              <g transform="translate(215, 132)">
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="12"
                  stroke="#08241c"
                  strokeWidth="2.5"
                />
                <ellipse cx="0" cy="-4" rx="7" ry="10" fill="#dfb034" />
              </g>
              <g transform="translate(198, 140)" opacity="0.55">
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="10"
                  stroke="#08241c"
                  strokeWidth="2"
                />
                <circle cx="0" cy="-3" r="6" fill="#2b6b57" />
              </g>

              {/* Tree Pair near Bottom Curve */}
              <g transform="translate(242, 268)">
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="13"
                  stroke="#08241c"
                  strokeWidth="2.5"
                />
                <ellipse cx="0" cy="-5" rx="7.5" ry="11" fill="#dfb034" />
              </g>
              <g transform="translate(226, 276)" opacity="0.6">
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="10"
                  stroke="#08241c"
                  strokeWidth="2"
                />
                <circle cx="0" cy="-3" r="6.5" fill="#2b6b57" />
              </g>

              {/* --- 6. Road Turn Sign Board (Left) --- */}
              <g transform="translate(76, 175)">
                <line
                  x1="0"
                  y1="10"
                  x2="0"
                  y2="28"
                  stroke="#8aa89c"
                  strokeWidth="2.5"
                />
                <rect
                  x="-8"
                  y="-8"
                  width="16"
                  height="16"
                  rx="2"
                  fill="#dfb034"
                  transform="rotate(45)"
                />
                <path
                  d="M-2 3 L-2 -2 Q-2 -4 1 -4 L3 -4"
                  stroke="#0d3b2e"
                  strokeWidth="1.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>

              {/* --- 7. Small Map Pins --- */}
              {/* Grey Pin (Left) */}
              <g transform="translate(52, 212)" opacity="0.55">
                <path
                  d="M0 -14 C-6 -14 -8 -8 0 0 C8 -8 6 -14 0 -14 Z"
                  fill="#8aa89c"
                />
                <circle cx="0" cy="-8" r="2.5" fill="#0d3b2e" />
              </g>
              {/* Gold Pin (Top center) */}
              <g transform="translate(178, 128)">
                <path
                  d="M0 -16 C-7 -16 -9 -9 0 0 C9 -9 7 -16 0 -16 Z"
                  fill="#dfb034"
                />
                <circle cx="0" cy="-9" r="3" fill="#0d3b2e" />
              </g>

              {/* --- 8. Twinkling Sparkle Stars --- */}
              <g className="rm-sparkle" fill="#fdf6e7">
                <path d="M108 110 L110 117 L117 119 L110 121 L108 128 L106 121 L99 119 L106 117 Z" />
                <path d="M282 246 L283.5 251 L288 252.5 L283.5 254 L282 259 L280.5 254 L276 252.5 L280.5 251 Z" />
                <path
                  d="M132 330 L133.5 334.5 L138 336 L133.5 337.5 L132 342 L130.5 337.5 L126 336 L130.5 334.5 Z"
                  fill="#dfb034"
                />
              </g>

              {/* --- 9. Starting Point Node --- */}
              <g transform="translate(95, 335)" className="rm-start-node">
                <circle
                  r="22"
                  fill="none"
                  stroke="#dfb034"
                  strokeWidth="2"
                  className="rm-radar-pulse"
                />
                <circle r="14" fill="rgba(223, 176, 52, 0.25)" />
                <circle r="8" fill="#dfb034" stroke="#fdf6e7" strokeWidth="3" />
              </g>

              {/* --- 10. Animated College Bus --- */}
              <g className="rm-bus-mover">
                <g transform="translate(-14, -10)">
                  <rect
                    x="0"
                    y="2"
                    width="28"
                    height="15"
                    rx="3"
                    fill="#dfb034"
                    stroke="#0a2e22"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="2"
                    y="4"
                    width="6"
                    height="5"
                    rx="1"
                    fill="#0a2e22"
                  />
                  <rect
                    x="10"
                    y="4"
                    width="4"
                    height="5"
                    rx="1"
                    fill="#0a2e22"
                  />
                  <rect
                    x="16"
                    y="4"
                    width="4"
                    height="5"
                    rx="1"
                    fill="#0a2e22"
                  />
                  <rect
                    x="22"
                    y="4"
                    width="4"
                    height="5"
                    rx="1"
                    fill="#0a2e22"
                  />
                  <circle cx="6" cy="18" r="3.5" fill="#111" />
                  <circle cx="22" cy="18" r="3.5" fill="#111" />
                  <circle cx="26" cy="10" r="1.5" fill="#fff" />
                  <path
                    d="M28 8 L40 3 L40 17 L28 12 Z"
                    fill="rgba(253, 246, 231, 0.4)"
                  />
                </g>
              </g>

              {/* --- 11. Destination College Pin --- */}
              <g transform="translate(255, 105)" className="rm-dest-node">
                <circle
                  r="26"
                  fill="none"
                  stroke="#fdf6e7"
                  strokeWidth="1.5"
                  className="rm-pin-pulse"
                />
                <path
                  d="M0 -34 C-15 -34 -19 -19 0 2 C19 -19 15 -34 0 -34 Z"
                  fill="#fdf6e7"
                  stroke="#dfb034"
                  strokeWidth="2.5"
                />
                <g transform="translate(-8, -25) scale(0.75)" fill="#0d3b2e">
                  <path d="M10 0 L20 6 L20 20 L0 20 L0 6 Z" />
                  <rect x="4" y="8" width="4" height="5" fill="#fdf6e7" />
                  <rect x="12" y="8" width="4" height="5" fill="#fdf6e7" />
                  <polygon points="10,0 2,4 18,4" fill="#dfb034" />
                  <rect x="8" y="15" width="4" height="5" fill="#dfb034" />
                </g>
              </g>
            </svg>
          </div>

          {/* Brand & Content Area */}
          <div className="rm-brand-container">
            <h1 className="rm-brand-title">
              Route<span>Mitra</span>
            </h1>
            <p className="rm-brand-tagline">
              Never miss your college bus again.
            </p>

            <div className="rm-features-row">
              <span>• Live GPS Tracking</span>
              <span>• ETA Alerts</span>
              <span>• Driver Contact</span>
            </div>
          </div>

          {/* Bottom Button & Footer */}
          <div className="rm-footer-area">
            <button className="rm-start-btn" onClick={() => navigate("/setup")}>
              {" "}
              <span>Start Tracking</span>
              <span className="rm-btn-arrow">→</span>
            </button>
            <p className="rm-footer-text">
              Safe Journey • College Transportation System
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: RouteMitra Live Map Screen
  // ==========================================
  return (
    <div className="rm-app-shell">
      <div className="rm-map-screen">
        {/* Untouched GpsPractise Map Component */}
        <div className="rm-map-container">
          <GpsPractise
  position={position}
  gpsPoints={gpsPoints}
  recenterSignal={recenterSignal}
  onRouteLoaded={setFixedRoute}
  stopStatuses={stopStatuses}
  tripDirection={tripDirection}
/>{" "}
        </div>

        {/* Floating Top Search Pill */}
        <div className="rm-topbar">
          <span className="rm-search-icon">🔍</span>
          <input
            type="text"
            value={searchRoute}
            onChange={(e) => setSearchRoute(e.target.value)}
            placeholder="Route search karein"
          />
          <span className={`rm-live-badge ${busLocation ? "live" : ""}`}>
            ● {busLocation ? "Live" : "Waiting"}
          </span>
          <button
            className="rm-info-btn"
            title="Bus Information"
            onClick={() => setShowBusInfo((prev) => !prev)}
          >
            ⓘ
          </button>
        </div>

        {showBusInfo && (
          <div className="rm-bus-popup" onClick={() => setShowBusInfo(false)}>
            <div
              className="rm-bus-popup-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rm-popup-header">
                <h3>Bus Information</h3>

                <button onClick={() => setShowBusInfo(false)}>✕</button>
              </div>

              <div className="rm-popup-status">
                <span
                  className={busLocation ? "live-status" : "waiting-status"}
                >
                  {busLocation ? "● LIVE" : "● WAITING"}
                </span>
              </div>

              {busLocation ? (
                <>
                  <p>
                    <strong>Latitude:</strong>{" "}
                    {busLocation.latitude?.toFixed(6)}
                  </p>

                  <p>
                    <strong>Longitude:</strong>{" "}
                    {busLocation.longitude?.toFixed(6)}
                  </p>

                  <p>
                    <strong>GPS Accuracy:</strong>{" "}
                    {busLocation.accuracy != null
                      ? `${Math.round(busLocation.accuracy)} meters`
                      : "Not available"}
                  </p>

                  <p>
                    <strong>Last Updated:</strong>{" "}
                    {lastUpdatedAt
                      ? new Date(lastUpdatedAt).toLocaleTimeString()
                      : "Waiting..."}
                  </p>
                </>
              ) : (
                <p>Waiting for bus location...</p>
              )}
            </div>
          </div>
        )}

        {/* Right Side Floating Action Buttons */}
        <div className="rm-side-actions">
          <button
            className="rm-side-btn"
            title="Recenter on Bus"
            onClick={() => {
              setRecenterSignal((prev) => prev + 1);
            }}
          >
            ⌖
          </button>
          <button
            className="rm-side-btn"
            title="Share Live Location"
            onClick={handleShare}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
          <a
            href="tel:112"
            className="rm-side-btn rm-sos-btn"
            title="Emergency SOS"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 18v-6a5 5 0 1 1 10 0v6" />
              <path d="M5 21h14" />
              <path d="M12 2v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          </a>
        </div>

        <div className={`rm-bottom-sheet ${isSheetExpanded ? "expanded" : ""}`}>
          {/* Sliding Handle */}
          <div
            className="rm-sheet-handle-area"
            onClick={() => setIsSheetExpanded((prev) => !prev)}
          >
            <div className="rm-sheet-handle"></div>
          </div>

          {/* Live ETA, Speed and Next Stop */}
          <div className="rm-eta-row">
            <div className="rm-eta-left">
              <h2>{etaMinutes !== null ? `${etaMinutes} min` : "-- min"}</h2>
              <p>To Your Stop</p>

              <small>
                Speed:{" "}
                {busSpeed !== null
                  ? `${busSpeed.toFixed(1)} km/h`
                  : "Calculating..."}
              </small>
            </div>

            <div className="rm-eta-right">
              <strong>
                {stopsRemaining !== null
                  ? `${stopsRemaining} stop door`
                  : "-- stop door"}
              </strong>
              <p>Next: {nextStopName}</p>
            </div>
          </div>

          {/* Live Route Progress */}
          <div className="rm-progress-track">
            <div
              className="rm-progress-fill"
              style={{
                width: `${progressPercent ?? 0}%`,
                transition: "width 0.5s ease",
              }}
            ></div>
          </div>

          <div className="rm-progress-labels">
            <span>Depot</span>
            <span>Aapka stop</span>
            <span>Campus</span>
          </div>

          {/* Arrival Alert */}
          <div
            className="rm-alert-box"
            onClick={() => setAlertOn((prev) => !prev)}
          >
            <span className="rm-alert-text">🔔 5 min pehle batao</span>

            <div className={`rm-toggle ${alertOn ? "on" : ""}`}>
              <div className="rm-toggle-knob"></div>
            </div>
          </div>

          {/* Passenger Actions */}
          <div className="rm-actions-grid">
            <a href="tel:+919876543210" className="rm-action-btn">
              Call
            </a>

            <button
              className="rm-action-btn"
              onClick={() => setShowStops(true)}
            >
              Route
            </button>

            <button
              className="rm-action-btn"
              onClick={() => {
                window.location.href = "tel:112";
              }}
            >
              SOS
            </button>
          </div>
        </div>

        {/* All Stops Drawer Overlay */}
        {showStops && (
          <div
            className="rm-modal-backdrop"
            onClick={() => setShowStops(false)}
          >
            <div
              className="rm-stops-drawer"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rm-drawer-header">
                <h3>{searchRoute} — Sabhi Stops</h3>
                <button onClick={() => setShowStops(false)}>✕</button>
              </div>
              <div className="rm-stops-list">
                {stopsList.map((stop, idx) => (
                  <div key={idx} className={`rm-stop-item ${stop.status}`}>
                    <div className="rm-stop-dot"></div>
                    <div className="rm-stop-info">
                      <strong>{stop.name}</strong>
                      <span>
                        {stop.status === "done"
                          ? "Stop Crossed"
                          : stop.status === "active"
                            ? "Bus Reached"
                            : "Upcoming"}
                      </span>{" "}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export default PassengerPage;
