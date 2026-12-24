import express from "express";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
const app = express();

// CORS = Cross-Origin Resource Sharing
// CORS ek browser security mechanism hai jo decide karta hai ki ek origin se chalne
//  wali website ko doosre origin ke server
//   se response access karne ki permission hai ya nahi.

//  socket.ic connection code 12 to 31 line
const allowedOrigins = [
  "http://localhost:5173",
  "https://localhost",
  "https://college-bus-tracking-app-two.vercel.app",
  "https://college-bus-tracking-iivbp2f7t-mayur-431e.vercel.app",
  "https://college-bus-tracking-app-git-main-mayur-431e.vercel.app/"
];
const corsOptions = {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
};

app.use(cors(corsOptions));

const server = http.createServer(app);

const io = new Server(server, {
    cors: corsOptions,
});

io.on("connection", (socket) => {
  console.log("user connected", socket.id);

  socket.on("bus-location", (data) => {
    console.log("received bus location:", data);
    io.emit('bus-location',data)
  });
  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id);
  });
});
//   sockect.io

app.use(express.json());
app.post("/location", (req, res) => {
  const { busId, latitude, longitude, accuracy, timestamp } = req.body;

  // Validate location data
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid location data"
    });
  }

  const locationData = {
    busId: busId || 101,
    latitude,
    longitude,
    accuracy: accuracy ?? null,
    timestamp: timestamp || Date.now()
  };

  console.log("Native GPS received:", locationData);

  // Send location to all connected passengers
  io.emit("bus-location", locationData);

  res.status(200).json({
    success: true,
    message: "Location received successfully"
  });
});

console.log("Running file:", import.meta.url);

// Route parameter
app.get("/", (req, res) => {
  console.log("Home route called");
  res.send("HOME WORKING");
});

// app.get('/about', (req, res) => {
//     console.log("About route called");
//     res.send("ABOUT WORKING");
// });

// app.get('/student/:id',(req,res)=>{
//     res.send(`student id is ${req.params.id}`)
// })

// query  paramenter
// app.get('/bus/:id/Driver/:name',(req,res)=>{
//     res.send(`bus  is ${req.params.id}driver${req.params.name}`)
// })

// app.get('/bus',(req,res)=>{
//     res.send(`bus id ${req.query.number} driver name is${req.query.name}`)
// })

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});