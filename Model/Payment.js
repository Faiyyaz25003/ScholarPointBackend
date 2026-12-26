import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0.01, "Payment amount must be greater than zero."],
    },
    mode: {
      type: String,
      enum: ["Cash", "UPI", "Google Pay", "Bank Transfer"],
      required: true,
    },
    paymentDate: {
      type: Date,
      required: true,
    },
    feeType: {
      type: String,
      enum: ["Monthly", "Yearly"],
      required: true,
    },
    // Month for which the fee is being paid, format YYYY-MM.
    month: {
      type: String,
      required: true,
      match: [/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format."],
      index: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

paymentSchema.index({ student: 1, month: 1, paymentDate: -1 });

const Payment =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

export default Payment;
