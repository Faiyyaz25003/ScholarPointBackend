
import Admin from "../Model/Admin.js"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import crypto from "crypto";

// ================= NODEMAILER CONFIG =================

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS?.replace(/\s/g, ""),
  },
});

// ================= GENERATE PASSWORD =================

const generatePassword = () => {
  return `A@${crypto.randomBytes(12).toString("base64url")}9`;
};

// ================= REGISTER ADMIN =================

export const registerAdmin = async (req, res) => {
  let createdAdmin = null;

  try {
    const { name, email, registrationKey } = req.body;

    // Required fields
    if (!name || !email || !registrationKey) {
      return res.status(400).json({
        success: false,
        message: "Name, email and registration key are required",
      });
    }

    // Validate email
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // Validate registration key
    if (
      !process.env.ADMIN_REGISTER_KEY ||
      registrationKey !== process.env.ADMIN_REGISTER_KEY
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid registration key",
      });
    }

    // Check existing admin
    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Admin already exists",
      });
    }

    // Generate automatic password
    const generatedPassword = generatePassword();

    // Hash password
    const hashedPassword = await bcrypt.hash(
      generatedPassword,
      12
    );

    // Create admin
    createdAdmin = await Admin.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "admin",
    });

    // Send email
    await transporter.sendMail({
      from: `"ScholarPoint Admin" <${process.env.EMAIL_USER}>`,

      to: normalizedEmail,

      subject: "Your ScholarPoint Admin Login Credentials",

      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: auto;
          padding: 25px;
          border: 1px solid #ddd;
          border-radius: 10px;
        ">

          <h2 style="color: #0f4c5c;">
            Welcome to ScholarPoint!
          </h2>

          <p>Hello <strong>${name}</strong>,</p>

          <p>
            Your Admin account has been successfully created.
          </p>

          <h3>Admin Login Credentials</h3>

          <p><strong>Name:</strong> ${name}</p>

          <p><strong>Email:</strong> ${normalizedEmail}</p>

          <p><strong>Password:</strong></p>

          <div style="
            background: #f3f4f6;
            padding: 15px;
            border-radius: 5px;
            font-size: 17px;
            font-weight: bold;
            word-break: break-all;
          ">
            ${generatedPassword}
          </div>

          <p style="margin-top: 20px;">
            Use these credentials to log in to your Admin account.
          </p>

          <a href="${process.env.ADMIN_LOGIN_URL || "http://localhost:3000/admin/login"}"
             style="
               display: inline-block;
               background: #0f4c5c;
               color: white;
               padding: 12px 22px;
               text-decoration: none;
               border-radius: 5px;
             ">
            Admin Login
          </a>

          <p style="color: #dc2626; margin-top: 20px;">
            Please change your password after your first login.
          </p>

          <hr />

          <p style="color: #777; font-size: 12px;">
            Regards,<br/>
            ScholarPoint Management Team
          </p>

        </div>
      `,
    });

    console.log("Admin registration email sent:", normalizedEmail);

    return res.status(201).json({
      success: true,
      message: "Admin registered successfully. Password sent to email.",

      emailSent: true,

      admin: {
        id: createdAdmin._id,
        name: createdAdmin.name,
        email: createdAdmin.email,
        role: createdAdmin.role,
      },
    });

  } catch (error) {
    console.error("Admin Registration Error:", error);

    // Delete created account if email fails
    if (createdAdmin) {
      try {
        await Admin.findByIdAndDelete(createdAdmin._id);
      } catch (deleteError) {
        console.error("Admin cleanup failed:", deleteError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please check email configuration.",
    });
  }
};

// ================= ADMIN LOGIN =================

export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: admin._id,
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful",

      token,

      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });

  } catch (error) {
    console.error("Admin Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

// ================= GET ADMIN PROFILE =================

export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(
      req.admin.id
    ).select("-password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }

    return res.status(200).json({
      success: true,
      admin,
    });

  } catch (error) {
    console.error("Admin Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch admin profile",
    });
  }
};
