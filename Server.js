
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";

import adminRoutes from "./Routes/AdminRoutes.js";
import studentRoutes from "./Routes/StudentRoutes.js";
import paymentRoutes from "./Routes/PaymentRoutes.js";
import eventRoutes from "./Routes/EventRoutes.js";
import attendanceRoutes from "./Routes/AttendanceRoutes.js";
import mathTestRoutes from "./Routes/MathTestRoutes.js";
import timetableRoutes from "./Routes/TimetableRoutes.js";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Admin Routes
app.use("/api/admin", adminRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/maths-tests", mathTestRoutes);
app.use("/api/timetable", timetableRoutes);


// Default Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ScholarPoint Server Running Successfully!",
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    server: "Online",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected",
  });
});

// MongoDB Connection and Server Start
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully");

    app.listen(PORT, () => {
      console.log(`ScholarPoint Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

startServer();
