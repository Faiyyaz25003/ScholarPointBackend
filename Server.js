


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

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Validate required environment variables
if (!process.env.MONGO_URI) {
  console.error("ERROR: MONGO_URI is missing in environment variables.");
  process.exit(1);
}

// CORS Configuration
const allowedOrigins = [
  "https://scholarpoint.vercel.app",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without origin (Postman, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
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

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start Server
const startServer = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB Connected Successfully!");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`ScholarPoint Server running on port ${PORT}`);
      console.log("Environment:", process.env.NODE_ENV || "development");
    });

  } catch (error) {
    console.error("MongoDB Connection Failed!");
    console.error(error);

    process.exit(1);
  }
};

// Handle unexpected errors
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

startServer();



// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import mongoose from "mongoose";

// import adminRoutes from "./Routes/AdminRoutes.js";
// import studentRoutes from "./Routes/StudentRoutes.js";
// import paymentRoutes from "./Routes/PaymentRoutes.js";
// import eventRoutes from "./Routes/EventRoutes.js";
// import attendanceRoutes from "./Routes/AttendanceRoutes.js";
// import mathTestRoutes from "./Routes/MathTestRoutes.js";
// import timetableRoutes from "./Routes/TimetableRoutes.js";


// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Middleware
// app.use(cors({
//   origin: process.env.FRONTEND_URL || "http://localhost:3000",
//   credentials: true,
// }));

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Admin Routes
// app.use("/api/admin", adminRoutes);
// app.use("/api/students", studentRoutes);
// app.use("/api/payments", paymentRoutes);
// app.use("/api/events", eventRoutes);
// app.use("/api/attendance", attendanceRoutes);
// app.use("/api/maths-tests", mathTestRoutes);
// app.use("/api/timetable", timetableRoutes);


// // Default Route
// app.get("/", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "ScholarPoint Server Running Successfully!",
//   });
// });

// // Health Check
// app.get("/api/health", (req, res) => {
//   res.status(200).json({
//     success: true,
//     server: "Online",
//     database:
//       mongoose.connection.readyState === 1
//         ? "Connected"
//         : "Disconnected",
//   });
// });

// // MongoDB Connection and Server Start
// const startServer = async () => {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);

//     console.log("MongoDB Connected Successfully");

//     app.listen(PORT, () => {
//       console.log(`ScholarPoint Server running on port ${PORT}`);
//     });

//   } catch (error) {
//     console.error("MongoDB Connection Error:", error.message);
//     process.exit(1);
//   }
// };

// startServer();
