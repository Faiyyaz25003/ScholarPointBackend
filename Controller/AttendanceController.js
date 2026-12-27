import mongoose from "mongoose";
import Attendance from "../Model/Attendance.js";

const isValidDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

// ==========================================
// GET ATTENDANCE BY DATE
// GET /api/attendance?date=2026-12-27
// ==========================================

export const getAttendance = async (req, res) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Valid date required. Format: YYYY-MM-DD",
      });
    }

    const attendanceDoc = await Attendance.findOne({ date }).lean();

    const attendance = {};

    if (attendanceDoc) {
      attendanceDoc.records.forEach((record) => {
        attendance[record.student.toString()] = record.status;
      });
    }

    return res.status(200).json({
      success: true,
      message: "Attendance fetched successfully.",
      date,
      attendance,
      totalRecords: Object.keys(attendance).length,
    });
  } catch (error) {
    console.error("Get Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance.",
    });
  }
};

// ==========================================
// SAVE ATTENDANCE
// POST /api/attendance
// ==========================================

export const saveAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Valid date required. Format: YYYY-MM-DD",
      });
    }

    if (
      !records ||
      typeof records !== "object" ||
      Array.isArray(records)
    ) {
      return res.status(400).json({
        success: false,
        message: "Attendance records are required.",
      });
    }

    const formattedRecords = [];

    for (const [studentId, status] of Object.entries(records)) {
      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid student ID: ${studentId}`,
        });
      }

      if (!["Present", "Absent", "Leave"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid attendance status for student ${studentId}.`,
        });
      }

      formattedRecords.push({
        student: studentId,
        status,
      });
    }

    const savedAttendance = await Attendance.findOneAndUpdate(
      { date },
      {
        $set: {
          records: formattedRecords,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    const attendance = {};

    savedAttendance.records.forEach((record) => {
      attendance[record.student.toString()] = record.status;
    });

    return res.status(200).json({
      success: true,
      message: "Attendance saved successfully.",
      date: savedAttendance.date,
      attendance,
      totalRecords: savedAttendance.records.length,
    });
  } catch (error) {
    console.error("Save Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save attendance.",
      error: error.message,
    });
  }
};

// ==========================================
// GET ALL ATTENDANCE HISTORY
// GET /api/attendance/history
// ==========================================

export const getAttendanceHistory = async (req, res) => {
  try {
    const history = await Attendance.find({})
      .sort({ date: -1 })
      .populate(
        "records.student",
        "name studentName fullName cls class standard"
      )
      .lean();

    const formattedHistory = history.map((item) => {
      const counts = {
        Present: 0,
        Absent: 0,
        Leave: 0,
      };

      const records = item.records.map((record) => {
        if (counts[record.status] !== undefined) {
          counts[record.status]++;
        }

        return {
          studentId: record.student?._id?.toString() || "",
          studentName:
            record.student?.name ||
            record.student?.studentName ||
            record.student?.fullName ||
            "Deleted Student",
          studentClass:
            record.student?.cls ||
            record.student?.class ||
            record.student?.standard ||
            "-",
          status: record.status,
        };
      });

      return {
        _id: item._id,
        date: item.date,
        totalRecords: records.length,
        counts,
        records,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Attendance history fetched successfully.",
      history: formattedHistory,
      totalDates: formattedHistory.length,
    });
  } catch (error) {
    console.error("Attendance History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch attendance history.",
      error: error.message,
    });
  }
};

// ==========================================
// DELETE ATTENDANCE BY DATE
// DELETE /api/attendance?date=2026-12-27
// ==========================================

export const deleteAttendance = async (req, res) => {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Valid date required. Format: YYYY-MM-DD",
      });
    }

    const deleted = await Attendance.findOneAndDelete({ date });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Attendance deleted successfully.",
      date,
    });
  } catch (error) {
    console.error("Delete Attendance Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete attendance.",
    });
  }
};