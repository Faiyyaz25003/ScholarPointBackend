import Timetable from "../Model/Timetable.js";

const allowedClasses = [
  "KG", "1st", "2nd", "3rd", "4th", "5th",
  "6th", "7th", "8th", "9th", "10th",
];

const allowedDays = [
  "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday",
];

function validatePayload(body) {
  const { className, day, subject, startTime, endTime } = body;

  if (!allowedClasses.includes(className)) return "Invalid class.";
  if (!allowedDays.includes(day)) return "Invalid day.";
  if (!String(subject || "").trim()) return "Subject is required.";

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime || ""))
    return "Invalid start time.";

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime || ""))
    return "Invalid end time.";

  if (startTime >= endTime)
    return "End time must be later than start time.";

  return "";
}

async function hasOverlap(data, excludeId = null) {
  return Timetable.findOne({
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    className: data.className,
    day: data.day,
    startTime: { $lt: data.endTime },
    endTime: { $gt: data.startTime },
  });
}

// GET all timetable entries
export const getTimetables = async (req, res) => {
  try {
    const filter = {};

    if (req.query.className) filter.className = req.query.className;
    if (req.query.day) filter.day = req.query.day;

    const timetables = await Timetable.find(filter).sort({
      className: 1,
      day: 1,
      startTime: 1,
    });

    res.status(200).json({
      success: true,
      count: timetables.length,
      timetables,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch timetable.",
      error: error.message,
    });
  }
};

// GET timetable by ID
export const getTimetableById = async (req, res) => {
  try {
    const timetable = await Timetable.findById(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable entry not found.",
      });
    }

    res.status(200).json({ success: true, timetable });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch timetable entry.",
      error: error.message,
    });
  }
};

// CREATE timetable
export const createTimetable = async (req, res) => {
  try {
    const validationError = validatePayload(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const overlap = await hasOverlap(req.body);

    if (overlap) {
      return res.status(409).json({
        success: false,
        message: `Time overlaps with ${overlap.subject} (${overlap.startTime}-${overlap.endTime}).`,
      });
    }

    const timetable = await Timetable.create({
      className: req.body.className,
      day: req.body.day,
      subject: String(req.body.subject).trim(),
      teacher: String(req.body.teacher || "").trim(),
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      room: String(req.body.room || "").trim(),
      notes: String(req.body.notes || "").trim(),
    });

    res.status(201).json({
      success: true,
      message: "Timetable period created.",
      timetable,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create timetable period.",
      error: error.message,
    });
  }
};

// UPDATE timetable
export const updateTimetable = async (req, res) => {
  try {
    const validationError = validatePayload(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const existing = await Timetable.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Timetable entry not found.",
      });
    }

    const overlap = await hasOverlap(req.body, existing._id);

    if (overlap) {
      return res.status(409).json({
        success: false,
        message: `Time overlaps with ${overlap.subject} (${overlap.startTime}-${overlap.endTime}).`,
      });
    }

    Object.assign(existing, {
      className: req.body.className,
      day: req.body.day,
      subject: String(req.body.subject).trim(),
      teacher: String(req.body.teacher || "").trim(),
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      room: String(req.body.room || "").trim(),
      notes: String(req.body.notes || "").trim(),
    });

    await existing.save();

    res.status(200).json({
      success: true,
      message: "Timetable period updated.",
      timetable: existing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update timetable period.",
      error: error.message,
    });
  }
};

// DELETE timetable
export const deleteTimetable = async (req, res) => {
  try {
    const timetable = await Timetable.findByIdAndDelete(req.params.id);

    if (!timetable) {
      return res.status(404).json({
        success: false,
        message: "Timetable entry not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Timetable period deleted.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete timetable period.",
      error: error.message,
    });
  }
};