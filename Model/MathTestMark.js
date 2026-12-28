import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MathTest",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    marks: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);
schema.index({ test: 1, student: 1 }, { unique: true });
export default mongoose.models.MathTestMark ||
  mongoose.model("MathTestMark", schema);
