
import express from "express";

import {
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from "../Controller/StudentController.js";

const router = express.Router();

// Add new student
router.post("/", addStudent);

// Get all students
router.get("/", getStudents);

// Get single student
router.get("/:id", getStudentById);

// Update student
router.put("/:id", updateStudent);

// Delete student
router.delete("/:id", deleteStudent);

export default router;
