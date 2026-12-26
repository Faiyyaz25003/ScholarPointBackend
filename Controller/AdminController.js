
import Admin from "../Model/Admin.js"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import crypto from "crypto";

// ================= HTML ESCAPE =================

const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
};

// ================= NODEMAILER CONFIG =================

const createTransporter = () => {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS?.replace(/\s/g, "");

  if (!emailUser || !emailPass) {
    throw new Error(
      "EMAIL_USER or EMAIL_PASS is missing in .env file"
    );
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
};

// ================= GENERATE PASSWORD =================

const generatePassword = () => {
  const randomNumber = crypto.randomInt(
    1000000000,
    10000000000
  );

  return `Scholarpoint@${randomNumber}`;
};

// ================= SEND ADMIN EMAIL =================

const sendAdminEmail = async ({
  name,
  email,
  password,
}) => {
  const transporter = createTransporter();

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePassword = escapeHtml(password);

  const loginUrl =
    process.env.ADMIN_LOGIN_URL ||
    "http://localhost:3000/admin/login";

  await transporter.sendMail({
    from: `"ScholarPoint Admin" <${process.env.EMAIL_USER}>`,
    to: email,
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

        <p>Hello <strong>${safeName}</strong>,</p>

        <p>
          Your Admin account has been successfully created.
        </p>

        <h3>Admin Login Credentials</h3>

        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>

        <p><strong>Password:</strong></p>

        <div style="
          background: #f3f4f6;
          padding: 15px;
          border-radius: 5px;
          font-size: 17px;
          font-weight: bold;
          word-break: break-all;
        ">
          ${safePassword}
        </div>

        <p style="margin-top: 20px;">
          Use these credentials to log in to your Admin account.
        </p>

        <a href="${escapeHtml(loginUrl)}"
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
};

// ================= REGISTER ADMIN =================

export const registerAdmin = async (req, res) => {
  let createdAdmin = null;

  try {
    const { name, email, registrationKey } = req.body;

    // Required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof registrationKey !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !registrationKey
    ) {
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

    // Check email configuration
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(500).json({
        success: false,
        message: "Email configuration is missing in server environment",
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
    await sendAdminEmail({
      name: name.trim(),
      email: normalizedEmail,
      password: generatedPassword,
    });

    console.log(
      "Admin registration email sent:",
      normalizedEmail
    );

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

    // Delete account if email sending fails
    if (createdAdmin) {
      try {
        await Admin.findByIdAndDelete(createdAdmin._id);

        console.log("Admin account cleanup completed");
      } catch (deleteError) {
        console.error(
          "Admin cleanup failed:",
          deleteError
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Admin registration failed. Please check server email configuration.",
    });
  }
};

// ================= ADMIN LOGIN =================


export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    const normalizedEmail = email.trim().toLowerCase();

    console.log("Admin login attempt:", normalizedEmail);

    // Find admin and include password if schema uses select:false
    const admin = await Admin.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!admin) {
      console.log("Admin not found in database");

      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!admin.password) {
      console.log("Admin password field is missing");
      return res.status(500).json({
        success: false,
        message: "Admin password is not configured",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      console.log("Password does not match");

      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id.toString(),
        role: admin.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    console.log("Admin login successful:", normalizedEmail);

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
