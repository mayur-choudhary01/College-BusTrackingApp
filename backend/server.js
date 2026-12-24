import express from "express";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";

// 1. Express app create karo
const app = express();

// 2. Allowed origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://localhost",
  "https://college-bus-tracking-app-two.vercel.app",
];

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  if (allowedOrigins.includes(origin)) {
    return true;
  }

  try {
    const url = new URL(origin);

    return (
      url.protocol === "https:" &&
      url.hostname.startsWith("college-bus-tracking-") &&
      url.hostname.endsWith(".vercel.app")
    );
  } catch {
    return false;
  }
};

// 3. CORS options
const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      console.log("Blocked CORS Origin:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST"],
};

// 4. Express CORS
app.use(cors(corsOptions));

// 5. HTTP server
const server = http.createServer(app);

// 6. Socket.IO
const io = new Server(server, {
  cors: corsOptions,
});

// Iske baad tumhara existing Socket.IO connection code,
// Express routes aur server.listen() aayenge.