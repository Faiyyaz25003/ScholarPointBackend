
import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    // Personal Details
    name: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: Date,
      default: null,
    },
    gender: {
      type: String,
      enum: ["", "Male", "Female", "Other"],
      default: "",
    },
    bloodGroup: {
      type: String,
      default: "",
    },

    // Academic Details
    cls: {
      type: String,
      required: true,
      enum: [
        "KG", "1st", "2nd", "3rd", "4th", "5th",
        "6th", "7th", "8th", "9th", "10th",
      ],
    },
    school: {
      type: String,
      default: "",
      trim: true,
    },
    board: {
      type: String,
      default: "SSC State Board",
    },
    medium: {
      type: String,
      enum: ["English", "Urdu", "Semi-English"],
      default: "English",
    },
    academicYear: {
      type: String,
      default: "2026-2027",
    },
    previousSchool: {
      type: String,
      default: "",
    },

    // Contact Details
    phone: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/,
    },
    parentName: {
      type: String,
      required: true,
      trim: true,
    },
    fatherName: {
      type: String,
      default: "",
    },
    motherName: {
      type: String,
      default: "",
    },
    parentPhone: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/,
    },
    alternatePhone: {
      type: String,
      default: "",
      match: [/^$|^[0-9]{10}$/, "Invalid alternate phone"],
    },
    email: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },

    // Address Details
    address: {
      type: String,
      default: "",
    },
    area: {
      type: String,
      default: "",
    },
    pincode: {
      type: String,
      default: "",
      match: [/^$|^[0-9]{6}$/, "Invalid pincode"],
    },

    // Fees Details
    fee: {
      type: Number,
      required: true,
      min: 1,
    },
    feeType: {
      type: String,
      enum: ["Monthly Fees", "Yearly Fees"],
      required: true,
    },
    monthlyFee: {
      type: Number,
      default: 0,
    },
    yearlyFee: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentMode: {
      type: String,
      enum: ["Cash", "UPI", "Google Pay", "Bank Transfer"],
      default: "Cash",
    },
    paid: {
      type: Boolean,
      default: false,
    },

    // Admission Details
    admissionDate: {
      type: Date,
      default: null,
    },
    remarks: {
      type: String,
      default: "",
    },

    // Student Status
    active: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Left", "Discontinued"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
