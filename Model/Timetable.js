// Model/Timetable.js
import mongoose from "mongoose";

const timetableSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true,
      enum: ["KG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"],
      trim: true,
    },
    day: {
      type: String,
      required: true,
      enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    },
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    teacher: { type: String, trim: true, default: "", maxlength: 100 },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    room: { type: String, trim: true, default: "", maxlength: 50 },
    notes: { type: String, trim: true, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

timetableSchema.index({ className: 1, day: 1, startTime: 1 });

export default mongoose.models.Timetable ||
  mongoose.model("Timetable", timetableSchema);