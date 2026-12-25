
import express from "express";

import {
  registerAdmin,
  loginAdmin,
  getAdminProfile,
} from "../Controller/AdminController.js"
import adminAuth from "../Middleware/adminAuth.js"

const router = express.Router();

// Admin Registration
router.post("/register", registerAdmin);

// Admin Login
router.post("/login", loginAdmin);

// Admin Profile
router.get("/profile", adminAuth, getAdminProfile);

export default router;
