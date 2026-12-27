import express from "express";

import {
    getAttendance,
    saveAttendance,
    getAttendanceHistory,
    deleteAttendance,
} from "../Controller/AttendanceController.js";

const router = express.Router();

// History route
router.get("/history", getAttendanceHistory);

// Date-wise attendance
router.get("/", getAttendance);

// Save attendance
router.post("/", saveAttendance);

// Delete attendance
router.delete("/", deleteAttendance);

export default router;