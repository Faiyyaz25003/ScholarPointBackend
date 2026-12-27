
import express from "express";

import {
    createEvent,
    getEvents,
    getEventById,
    updateEvent,
    deleteEvent,
} from "../Controller/EventController.js";

const router = express.Router();

// GET all events
router.get("/", getEvents);

// GET single event
router.get("/:id", getEventById);

// CREATE event
router.post("/", createEvent);

// UPDATE event
router.put("/:id", updateEvent);

// DELETE event
router.delete("/:id", deleteEvent);

export default router;
