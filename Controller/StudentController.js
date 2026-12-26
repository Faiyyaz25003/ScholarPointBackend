
import Student from "../Model/Student.js";

// CREATE STUDENT
export const addStudent = async (req, res) => {
  try {
    const {
      name,
      phone,
      parentName,
      parentPhone,
      fee,
      feeType,
      alternatePhone,
      pincode,
    } = req.body;

    // Required field validation
    if (
      !name?.trim() ||
      !phone ||
      !parentName?.trim() ||
      !parentPhone ||
      fee === undefined ||
      fee === "" ||
      !feeType
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    // Phone validation
    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student mobile number.",
      });
    }

    if (!/^[0-9]{10}$/.test(parentPhone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid parent mobile number.",
      });
    }

    if (alternatePhone && !/^[0-9]{10}$/.test(alternatePhone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alternate mobile number.",
      });
    }

    if (pincode && !/^[0-9]{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pincode.",
      });
    }

    const feeAmount = Number(fee);

    if (!Number.isFinite(feeAmount) || feeAmount < 1) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid fee amount.",
      });
    }

    const isYearly = feeType === "Yearly Fees";

    const student = await Student.create({
      ...req.body,
      name: name.trim(),
      phone,
      parentName: parentName.trim(),
      parentPhone,
      fee: feeAmount,
      monthlyFee: isYearly ? 0 : feeAmount,
      yearlyFee: isYearly ? feeAmount : 0,
      discount: Number(req.body.discount || 0),
      paid: false,
      active: true,
      status: "Active",
    });

    return res.status(201).json({
      success: true,
      message: "Student added successfully!",
      student,
    });
  } catch (error) {
    console.error("Add Student Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to add student.",
    });
  }
};


// GET ALL STUDENTS
export const getStudents = async (req, res) => {
  try {
    const { search, cls, status, academicYear } = req.query;

    const filter = {};

    if (cls) filter.cls = cls;
    if (status) filter.status = status;
    if (academicYear) filter.academicYear = academicYear;

    if (search) {
      const searchRegex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { phone: searchRegex },
        { parentName: searchRegex },
        { parentPhone: searchRegex },
      ];
    }

    const students = await Student.find(filter).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      total: students.length,
      students,
    });
  } catch (error) {
    console.error("Get Students Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch students.",
    });
  }
};


// GET SINGLE STUDENT
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID.",
    });
  }
};


// UPDATE STUDENT
export const updateStudent = async (req, res) => {
  try {
    const updates = { ...req.body };

    // Do not allow clients to overwrite database identity/timestamps.
    delete updates._id;
    delete updates.id;
    delete updates.createdAt;
    delete updates.updatedAt;

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    if (updates.fee !== undefined) {
      updates.fee = Number(updates.fee);

      if (!Number.isFinite(updates.fee) || updates.fee < 1) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid fee amount.",
        });
      }

      const feeType = updates.feeType;

      if (feeType === "Monthly Fees") {
        updates.monthlyFee = updates.fee;
        updates.yearlyFee = 0;
      } else if (feeType === "Yearly Fees") {
        updates.yearlyFee = updates.fee;
        updates.monthlyFee = 0;
      }
    }

    if (updates.discount !== undefined) {
      updates.discount = Number(updates.discount);

      if (!Number.isFinite(updates.discount) || updates.discount < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid discount amount.",
        });
      }
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student updated successfully!",
      student,
    });
  } catch (error) {
    console.error("Update Student Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update student.",
    });
  }
};


// DELETE STUDENT
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Student deleted successfully!",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID.",
    });
  }
};
