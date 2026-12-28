import mongoose from "mongoose";
import MathTest from "../Model/MathTest.js";
import MathTestMark from "../Model/MathTestMark.js";
const valid = (id) => mongoose.Types.ObjectId.isValid(id);

export const createMathTest = async (req, res) => {
  try {
    const { name, subject, cls, max, date } = req.body,
      maximum = Number(max);
    if (
      !String(name || "").trim() ||
      !String(subject || "").trim() ||
      !String(cls || "").trim() ||
      !Number.isFinite(maximum) ||
      maximum <= 0
    )
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Test name, subject, class and valid maximum marks are required.",
        });
    const test = await MathTest.create({
      name: name.trim(),
      subject: subject.trim(),
      cls: cls.trim(),
      max: maximum,
      date: date ? new Date(date) : null,
      createdBy: req.admin?._id || null,
    });
    res
      .status(201)
      .json({ success: true, message: "Test created successfully.", test });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
export const getMathTests = async (req, res) => {
  try {
    const filter = {};
    if (req.query.cls) filter.cls = req.query.cls;
    if (req.query.subject) filter.subject = req.query.subject;
    const tests = await MathTest.find(filter).sort({ date: -1, createdAt: -1 });
    res.json({ success: true, count: tests.length, tests });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
export const getMathTestById = async (req, res) => {
  try {
    if (!valid(req.params.testId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test ID." });
    const test = await MathTest.findById(req.params.testId);
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Test not found." });
    res.json({ success: true, test });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
export const updateMathTest = async (req, res) => {
  try {
    const { testId } = req.params;
    if (!valid(testId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test ID." });
    const updates = {};
    for (const k of ["name", "subject", "cls"])
      if (req.body[k] !== undefined) {
        if (!String(req.body[k]).trim())
          return res
            .status(400)
            .json({ success: false, message: k + " cannot be empty." });
        updates[k] = String(req.body[k]).trim();
      }
    if (req.body.max !== undefined) {
      const n = Number(req.body.max);
      if (!Number.isFinite(n) || n <= 0)
        return res
          .status(400)
          .json({
            success: false,
            message: "Maximum marks must be greater than zero.",
          });
      updates.max = n;
    }
    if (req.body.date !== undefined) {
      const d = req.body.date ? new Date(req.body.date) : null;
      if (d && Number.isNaN(d.getTime()))
        return res
          .status(400)
          .json({ success: false, message: "Invalid test date." });
      updates.date = d;
    }
    const current = await MathTest.findById(testId);
    if (!current)
      return res
        .status(404)
        .json({ success: false, message: "Test not found." });
    const nextMax = updates.max ?? current.max;
    const highest = await MathTestMark.findOne({ test: testId }).sort({
      marks: -1,
    });
    if (highest && highest.marks > nextMax)
      return res
        .status(400)
        .json({
          success: false,
          message: `Maximum marks cannot be lower than an existing score (${highest.marks}).`,
        });
    Object.assign(current, updates);
    await current.save();
    res.json({
      success: true,
      message: "Test updated successfully.",
      test: current,
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
export const deleteMathTest = async (req, res) => {
  try {
    const { testId } = req.params;
    if (!valid(testId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test ID." });
    const test = await MathTest.findByIdAndDelete(testId);
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Test not found." });
    await MathTestMark.deleteMany({ test: testId });
    res.json({
      success: true,
      message: "Test and its marks deleted successfully.",
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
