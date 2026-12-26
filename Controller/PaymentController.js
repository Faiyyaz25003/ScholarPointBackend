import mongoose from "mongoose";
import Payment from "../Model/Payment.js";
import Student from "../Model/Student.js";

// CREATE PAYMENT
export const addPayment = async (req, res) => {
  try {
    const { studentId, amount, mode, paymentDate, feeType, month, note } = req.body;

    if (!studentId || !mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({
        success: false,
        message: "A valid studentId is required.",
      });
    }

    const paymentAmount = Number(amount);
    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid payment amount greater than zero.",
      });
    }

    const allowedModes = ["Cash", "UPI", "Google Pay", "Bank Transfer"];
    if (!allowedModes.includes(mode)) {
      return res.status(400).json({
        success: false,
        message: "Select a valid payment mode.",
      });
    }

    if (!["Monthly", "Yearly"].includes(feeType)) {
      return res.status(400).json({
        success: false,
        message: "Fee type must be Monthly or Yearly.",
      });
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month || ""))) {
      return res.status(400).json({
        success: false,
        message: "Month must be in YYYY-MM format.",
      });
    }

    const parsedDate = new Date(paymentDate);
    if (!paymentDate || Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "A valid payment date is required.",
      });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const payment = await Payment.create({
      student: studentId,
      amount: paymentAmount,
      mode,
      paymentDate: parsedDate,
      feeType,
      month,
      note: note || "",
    });

    const populatedPayment = await Payment.findById(payment._id).populate(
      "student",
      "name cls phone"
    );

    return res.status(201).json({
      success: true,
      message: "Payment saved successfully.",
      payment: populatedPayment,
    });
  } catch (error) {
    console.error("Add Payment Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to save payment.",
    });
  }
};

// GET PAYMENTS
// Optional query params: studentId, month (YYYY-MM), feeType
export const getPayments = async (req, res) => {
  try {
    const { studentId, month, feeType } = req.query;
    const filter = {};

    if (studentId) {
      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid studentId.",
        });
      }
      filter.student = studentId;
    }

    if (month) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        return res.status(400).json({
          success: false,
          message: "Month must be in YYYY-MM format.",
        });
      }
      filter.month = month;
    }

    if (feeType) {
      if (!["Monthly", "Yearly"].includes(feeType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid feeType.",
        });
      }
      filter.feeType = feeType;
    }

    const payments = await Payment.find(filter)
      .populate("student", "name cls phone")
      .sort({ paymentDate: -1, createdAt: -1 });

    const totalAmount = payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    return res.status(200).json({
      success: true,
      total: payments.length,
      totalAmount,
      payments,
    });
  } catch (error) {
    console.error("Get Payments Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch payments.",
    });
  }
};

// GET ONE PAYMENT
export const getPaymentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(req.params.id).populate(
      "student",
      "name cls phone"
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({ success: true, payment });
  } catch (error) {
    console.error("Get Payment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment.",
    });
  }
};

// DELETE PAYMENT (for correcting an incorrectly recorded entry)
export const deletePayment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findByIdAndDelete(req.params.id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Payment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete payment.",
    });
  }
};
