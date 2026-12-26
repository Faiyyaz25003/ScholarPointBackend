import express from "express";
import {
  addPayment,
  getPayments,
  getPaymentById,
  deletePayment,
} from "../Controller/PaymentController.js";

const router = express.Router();

router.post("/", addPayment);
router.get("/", getPayments);
router.get("/:id", getPaymentById);
router.delete("/:id", deletePayment);

export default router;
