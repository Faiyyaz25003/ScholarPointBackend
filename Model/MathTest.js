import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true, default: "Maths" },
    cls: { type: String, required: true, trim: true },
    max: { type: Number, required: true, min: 1 },
    date: { type: Date, default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true },
);
schema.index({ cls: 1, date: -1 });
export default mongoose.models.MathTest || mongoose.model("MathTest", schema);
