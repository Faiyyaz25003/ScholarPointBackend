import express from "express";

import {
  getTimetables,
  getTimetableById,
  createTimetable,
  updateTimetable,
  deleteTimetable,
} from "../Controller/TimetableController.js";

const router = express.Router();

router.get("/", getTimetables);
router.get("/:id", getTimetableById);
router.post("/", createTimetable);
router.put("/:id", updateTimetable);
router.delete("/:id", deleteTimetable);

export default router;