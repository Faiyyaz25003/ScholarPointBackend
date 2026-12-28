import express from "express";
import {
  createMathTest,
  getMathTests,
  getMathTestById,
  updateMathTest,
  deleteMathTest,
} from "../Controller/MathTestController.js";
import {
  getMarksByTest,
  saveStudentMark,
  updateStudentMark,
  deleteStudentMark,
} from "../Controller/MathTestMarkController.js";
const router = express.Router();
router.route("/").post(createMathTest).get(getMathTests);
router
  .route("/:testId")
  .get(getMathTestById)
  .put(updateMathTest)
  .delete(deleteMathTest);
router.get("/:testId/marks", getMarksByTest);
router.post("/:testId/marks", saveStudentMark);
router.put("/:testId/marks/:studentId", updateStudentMark);
router.delete("/:testId/marks/:studentId", deleteStudentMark);
export default router;
