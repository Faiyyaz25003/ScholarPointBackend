import mongoose from "mongoose";
import MathTest from "../Model/MathTest.js";
import MathTestMark from "../Model/MathTestMark.js";
import Student from "../Model/Student.js";
const valid = (id) => mongoose.Types.ObjectId.isValid(id);

export const getMarksByTest = async (req, res) => {
  try {
    const { testId } = req.params;
    if (!valid(testId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test ID." });
    const test = await MathTest.findById(testId);
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Test not found." });
    const marks = await MathTestMark.find({ test: testId })
      .populate("student", "name cls phone parentName status active")
      .sort({ marks: -1, createdAt: 1 });
    res.json({ success: true, test, count: marks.length, marks });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
export const saveStudentMark = async (req, res) => {
  try {
    const { testId } = req.params,
      { studentId, marks } = req.body,
      score = Number(marks);
    if (!valid(testId) || !valid(studentId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test or student ID." });
    if (
      marks === "" ||
      marks === undefined ||
      !Number.isFinite(score) ||
      score < 0
    )
      return res
        .status(400)
        .json({
          success: false,
          message: "Enter valid marks (zero or greater).",
        });
    const test = await MathTest.findById(testId);
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Test not found." });
    if (score > test.max)
      return res
        .status(400)
        .json({
          success: false,
          message: `Marks must be between 0 and ${test.max}.`,
        });
    const student = await Student.findById(studentId);
    if (!student)
      return res
        .status(404)
        .json({ success: false, message: "Student not found." });
    if (String(student.cls || "") !== String(test.cls))
      return res
        .status(400)
        .json({
          success: false,
          message: "Student does not belong to the selected test class.",
        });
    const exists = await MathTestMark.findOne({
      test: testId,
      student: studentId,
    });
    if (exists)
      return res
        .status(409)
        .json({
          success: false,
          message: "Marks already exist. Use update endpoint.",
        });
    const mark = await MathTestMark.create({
      test: testId,
      student: studentId,
      marks: score,
    });
    await mark.populate("student", "name cls phone parentName status active");
    res
      .status(201)
      .json({ success: true, message: "Marks saved successfully.", mark });
  } catch (e) {
    if (e.code === 11000)
      return res
        .status(409)
        .json({
          success: false,
          message: "Marks already exist for this student in this test.",
        });
    res.status(500).json({ success: false, message: e.message });
  }
};
export const updateStudentMark = async (req, res) => {
  try {
    const { testId, studentId } = req.params,
      score = Number(req.body.marks);
    if (!valid(testId) || !valid(studentId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test or student ID." });
    if (
      req.body.marks === "" ||
      req.body.marks === undefined ||
      !Number.isFinite(score) ||
      score < 0
    )
      return res
        .status(400)
        .json({ success: false, message: "Enter valid marks." });
    const test = await MathTest.findById(testId);
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Test not found." });
    if (score > test.max)
      return res
        .status(400)
        .json({
          success: false,
          message: `Marks must be between 0 and ${test.max}.`,
        });
    const mark = await MathTestMark.findOneAndUpdate(
      { test: testId, student: studentId },
      { marks: score },
      { new: true, runValidators: true },
    ).populate("student", "name cls phone parentName status active");
    if (!mark)
      return res
        .status(404)
        .json({ success: false, message: "Student marks record not found." });
    res.json({ success: true, message: "Marks updated successfully.", mark });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
export const deleteStudentMark = async (req, res) => {
  try {
    const { testId, studentId } = req.params;
    if (!valid(testId) || !valid(studentId))
      return res
        .status(400)
        .json({ success: false, message: "Invalid test or student ID." });
    const mark = await MathTestMark.findOneAndDelete({
      test: testId,
      student: studentId,
    });
    if (!mark)
      return res
        .status(404)
        .json({ success: false, message: "Student marks record not found." });
    res.json({ success: true, message: "Student marks deleted successfully." });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
