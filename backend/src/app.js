require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const http = require("http");
const socketIo = require("socket.io");
const routes = require("./routes");

const app = express();
const server = http.createServer(app);

// TEMPORARY FIX: Allow ALL origins during development
const io = socketIo(server, {
  cors: {
    origin: "*",  // Allow all origins
    methods: ["GET", "POST"],
    credentials: true
  }
});

// TEMPORARY: Allow all origins for development
app.use(helmet());
app.use(cors({
  origin: "*",  // Allow ALL origins temporarily
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"]
}));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("combined"));

// API Routes
app.use("/api/v1", routes);

// Health Check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "Namma Suraksha 2.0 API",
    version: "2.0.0",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development"
  });
});

// Serve uploaded files
app.use("/uploads", express.static("uploads"));

// Socket.IO for real-time updates
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  
  socket.on("join-emergency", (emergencyId) => {
    socket.join(`emergency-${emergencyId}`);
    console.log(`Client ${socket.id} joined emergency ${emergencyId}`);
  });
  
  socket.on("emergency-update", (data) => {
    socket.broadcast.emit("emergency-broadcast", data);
  });
  
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log("\n?? Namma Suraksha 2.0 API Server");
  console.log("?? Server running on http://localhost:" + PORT);
  console.log("?? Health Check: http://localhost:" + PORT + "/health");
  console.log("?? CORS: Allowing ALL origins (*) for development");
});

module.exports = app;
