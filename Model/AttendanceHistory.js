
import mongoose from "mongoose";

const historyRecordSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "Leave"],
      required: true,
    },
  },
  { _id: false }
);

const attendanceHistorySchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      index: true,
    },
    records: {
      type: [historyRecordSchema],
      default: [],
    },
    totalStudents: {
      type: Number,
      default: 0,
    },
    savedBy: {
      type: String,
      default: "Admin",
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const AttendanceHistory = mongoose.model(
  "AttendanceHistory",
  attendanceHistorySchema
);

export default AttendanceHistory;
