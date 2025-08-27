import upload from "../middlewares/multer.js";
import validator from "validator";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";
import appointmentModel from "../models/appointmentModel.js";
import jwt from "jsonwebtoken";

//API for adding doctor
const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      speciality,
      degree,
      experience,
      fees,
      about,
      address,
    } = req.body;
    const imageFile = req.file;

    //checking for all the data
    if (
      !name ||
      !email ||
      !password ||
      !speciality ||
      !degree ||
      !experience ||
      !fees ||
      !about ||
      !address
    ) {
      return res.json({
        success: false,
        message: "Missing required fields",
      });
    }

    //Validating email format
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email",
      });
    }
    // Check if email already exists
    const existingDoctor = await doctorModel.findOne({ email });
    if (existingDoctor) {
      return res.json({
        success: false,
        message: "Email is already registered. Please use a different email.",
      });
    }
    //Validating password
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password should be a minimum of 8 characters",
      });
    }
    //Password encryption
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    //Upload image to cloudinary
    const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
      resource_type: "image",
    });

    const imageUrl = imageUpload.secure_url;

    // Parse address (from string to object)
    let parsedAddress;
    try {
      parsedAddress = JSON.parse(address);
    } catch (err) {
      return res.json({
        success: false,
        message: "Invalid address format. Must be a valid JSON object.",
      });
    }

    // Validate line1 and line2 inside address
    if (
      !parsedAddress.line1 ||
      !parsedAddress.line2 ||
      typeof parsedAddress.line1 !== "string" ||
      typeof parsedAddress.line2 !== "string"
    ) {
      return res.json({
        success: false,
        message: "Address must contain both 'line1' and 'line2'",
      });
    }

    const doctorData = {
      name,
      email,
      image: imageUrl,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees,
      address: parsedAddress,
      date: Date.now(),
    };

    const newDoctor = new doctorModel(doctorData);
    await newDoctor.save();

    res.json({
      success: true,
      message: "Doctor added successfully",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

//API for admin login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(
        { email, userType: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
      res.json({
        success: true,
        token,
      });
    } else {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get all doctors list for admin panel
const getAllDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select("-password");
    res.json({
      success: true,
      doctors,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get all appointments list
const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel
      .find({})
      .populate("userId")
      .populate("docId");
    return res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

//API for appointment cancellation
const cancelAppointmentByAdmin = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);
    await appointmentModel.findByIdAndUpdate(appointmentId, {
      cancelled: true,
    });

    //Removing the cancelled slot from doctor's slots_booked

    const { docId, slotDate, slotTime } = appointmentData;
    const docData = await doctorModel.findById(docId);
    let slotsBooked = { ...docData.slots_booked };
    slotsBooked[slotDate] = slotsBooked[slotDate].filter(
      (time) => time !== slotTime
    );
    await doctorModel.findByIdAndUpdate(docId, { slots_booked: slotsBooked });

    return res.json({
      success: true,
      message: "Appointment Cancelled",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get Admin Dashboard Data
const adminDashboardData = async (req, res) => {
  try {
    const totalDoctors = await doctorModel.find({});
    const totalUsers = await userModel.find({});
    const totalAppointments = await appointmentModel
      .find({})
      .populate("userId")
      .populate("docId");

    const dashboardData = {
      doctors: totalDoctors.length,
      users: totalUsers.length,
      appointments: totalAppointments.length,
      latestAppointments: totalAppointments.reverse().slice(0, 5),
    };

    return res.json({
      success: true,
      dashboardData,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};
export {
  addDoctor,
  loginAdmin,
  getAllDoctors,
  appointmentsAdmin,
  cancelAppointmentByAdmin,
  adminDashboardData,
};
