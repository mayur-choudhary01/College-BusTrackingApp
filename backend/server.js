
import express from "express";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import bus205Stops from "./data/bus205Stops.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://localhost",
  "https://college-bus-tracking-app-two.vercel.app",
  "https://college-bus-tracking-iivbp2f7t-mayur-431e.vercel.app",
  "https://college-bus-tracking-app-git-main-mayur-431e.vercel.app",
];

const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST"],
};

app.use(cors(corsOptions));
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: corsOptions,
});

// -----------------------------------
// BUS ROUTE CONFIGURATION
// -----------------------------------

// Temporary mapping based on your current GPS logs:
// busId 101 -> Bus 205 official stops.
// Later this mapping will come from MongoDB.

const busRoutes = {
  101: {
    routeId: "205",
    stops: bus205Stops,
  },
};

// Each bus has its own independent tracking state.
const busTrackingStates = new Map();

// -----------------------------------
// DISTANCE CALCULATION
// -----------------------------------

function getDistanceInMeters(point1, point2) {
  const R = 6371000;

  const toRad = (value) => (value * Math.PI) / 180;

  const lat1 = toRad(point1.latitude);
  const lat2 = toRad(point2.latitude);

  const deltaLat = toRad(point2.latitude - point1.latitude);
  const deltaLng = toRad(point2.longitude - point1.longitude);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// -----------------------------------
// GET OR CREATE BUS TRACKING STATE
// -----------------------------------

function getBusTrackingState(busId) {
  if (!busTrackingStates.has(busId)) {
    busTrackingStates.set(busId, {
      currentStopIndex: 0,
      phase: "upcoming",
      nearStopCount: 0,
      lastTimestamp: null,
    });
  }

  return busTrackingStates.get(busId);
}

// -----------------------------------
// LIVE STOP DETECTION ENGINE
// -----------------------------------

function detectBusStop(locationData) {
  const { busId, latitude, longitude, accuracy } = locationData;

  const route = busRoutes[busId];

  // Ignore buses without configured routes.
  if (!route) return;

  // Ignore inaccurate GPS for stop detection.
  if (!Number.isFinite(accuracy) || accuracy > 25) {
    return;
  }

  const state = getBusTrackingState(busId);

  const currentStop = route.stops[state.currentStopIndex];

  // All official stops completed.
  if (!currentStop) return;

  const distance = getDistanceInMeters(
    {
      latitude,
      longitude,
    },
    {
      latitude: currentStop.lat,
      longitude: currentStop.lng,
    }
  );

  console.log(
    `Bus ${busId} | ${currentStop.name} | Distance: ${distance.toFixed(1)}m`
  );

  // -----------------------------------
  // UPCOMING -> REACHED
  // -----------------------------------

  if (state.phase === "upcoming") {
    if (distance <= 40) {
      state.nearStopCount += 1;
    } else {
      state.nearStopCount = 0;
    }

    // Two consecutive accurate readings.
    if (state.nearStopCount >= 2) {
      state.phase = "reached";

      const eventData = {
        busId,
        routeId: route.routeId,
        stopId: currentStop.id,
        stopName: currentStop.name,
        stopIndex: state.currentStopIndex,
        status: "reached",
        distance: Number(distance.toFixed(1)),
        timestamp: Date.now(),
      };

      console.log("STOP REACHED:", currentStop.name);

      io.emit("stop-reached", eventData);
    }
  }

  // -----------------------------------
  // REACHED -> CROSSED
  // -----------------------------------

  else if (state.phase === "reached" && distance >= 60) {
    const eventData = {
      busId,
      routeId: route.routeId,
      stopId: currentStop.id,
      stopName: currentStop.name,
      stopIndex: state.currentStopIndex,
      status: "crossed",
      distance: Number(distance.toFixed(1)),
      timestamp: Date.now(),
    };

    console.log("STOP CROSSED:", currentStop.name);

    io.emit("stop-crossed", eventData);

    // Move to next official stop.
    state.currentStopIndex += 1;
    state.phase = "upcoming";
    state.nearStopCount = 0;

    const nextStop = route.stops[state.currentStopIndex];

    if (nextStop) {
      console.log("NEXT STOP:", nextStop.name);
    } else {
      console.log("ALL ROUTE STOPS COMPLETED:", busId);
    }
  }
}

// -----------------------------------
// COMMON LOCATION PROCESSOR
// -----------------------------------

function processBusLocation(data) {
  const { busId, latitude, longitude, accuracy, timestamp } = data;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    console.log("Invalid GPS location received");
    return;
  }

  const locationData = {
    busId: busId ?? 101,
    latitude,
    longitude,
    accuracy: accuracy ?? null,
    timestamp: timestamp ?? Date.now(),
  };

  // Send live GPS to passenger apps.
  io.emit("bus-location", locationData);

  // Stop detection runs on the backend.
  const route = busRoutes[locationData.busId];

  if (route) {
    const state = getBusTrackingState(locationData.busId);

    // Prevent the same GPS reading from being processed twice.
    if (
      state.lastTimestamp !== null &&
      locationData.timestamp <= state.lastTimestamp
    ) {
      return;
    }

    state.lastTimestamp = locationData.timestamp;

    detectBusStop(locationData);
  }
}

// -----------------------------------
// SOCKET.IO CONNECTION
// -----------------------------------

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("bus-location", (data) => {
    console.log("Socket GPS received:", data);
    processBusLocation(data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// -----------------------------------
// NATIVE ANDROID GPS API
// -----------------------------------

app.post("/location", (req, res) => {
  processBusLocation(req.body);

  res.status(200).json({
    success: true,
    message: "Location processed",
  });
});

// -----------------------------------
// HOME ROUTE
// -----------------------------------

app.get("/", (req, res) => {
  res.send("RouteMitra Backend Working");
});

console.log("Running file:", import.meta.url);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
