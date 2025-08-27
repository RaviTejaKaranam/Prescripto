import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";

//API to change doctor's availability
const changeAvailability = async (req, res) => {
  try {
    const { docId } = req.body;
    const docData = await doctorModel.findById(docId);
    await doctorModel.findByIdAndUpdate(docId, {
      available: !docData.available,
    });

    res.json({
      success: true,
      message: "Doctor's availability updated",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select(["-password", "-email"]);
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

//API for doctor login
const doctorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const doctor = await doctorModel.findOne({ email });
    if (!doctor) {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }
    const isMatch = await bcrypt.compare(password, doctor.password);
    if (isMatch) {
      const token = await jwt.sign({ id: doctor._id }, process.env.JWT_SECRET);
      return res.json({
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
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get a doctor's appointments
const getDoctorAppointments = async (req, res) => {
  try {
    const { docId } = req;
    const appointments = await appointmentModel
      .find({ docId })
      .populate("userId");
    return res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to mark appointment as completed
const markAppointmentCompleted = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const { docId } = req;
    const appointmentData = await appointmentModel.findById(appointmentId);
    if (appointmentData && appointmentData.docId.toString() === docId) {
      await appointmentModel.findByIdAndUpdate(appointmentId, {
        isCompleted: true,
      });
      return res.json({
        success: true,
        message: "Appointment marked as completed",
      });
    } else {
      return res.json({
        success: false,
        message: "Appointment not found or unauthorized",
      });
    }
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to cancel an appointment
const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const { docId } = req;
    const appointmentData = await appointmentModel.findById(appointmentId);
    if (appointmentData && appointmentData.docId.toString() === docId) {
      await appointmentModel.findByIdAndUpdate(appointmentId, {
        cancelled: true,
      });
      return res.json({
        success: true,
        message: "Appointment cancelled",
      });
    } else {
      return res.json({
        success: false,
        message: "Appointment not found or unauthorized",
      });
    }
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get dashboard data for doctor
const getDoctorDashboardData = async (req, res) => {
  try {
    const { docId } = req;
    const totalAppointments = await appointmentModel
      .find({ docId })
      .populate("userId")
      .populate("docId");
    let earnings = 0;
    totalAppointments.forEach((appointment) => {
      if (
        (appointment.isCompleted || appointment.payment) &&
        !appointment.cancelled
      ) {
        earnings += appointment.amount;
      }
    });
    let pateints = [];
    totalAppointments.forEach((appointment) => {
      if (!pateints.includes(appointment.userId) && !appointment.cancelled) {
        pateints.push(appointment.userId);
      }
    });
    const dashboardData = {
      appointments: totalAppointments.length,
      earnings,
      patients: pateints.length,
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

//API to get doctor profile
const getDoctorProfile = async (req, res) => {
  try {
    const { docId } = req;
    const profileData = await doctorModel.findById(docId).select(["-password"]);
    return res.json({
      success: true,
      profileData,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to update doctor profile
const updateDoctorProfile = async (req, res) => {
  try {
    const { docId } = req;
    const { fees, address, available } = req.body;
    await doctorModel.findByIdAndUpdate(docId, { fees, address, available });
    return res.json({
      success: true,
      message: "Profile updated successfully",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

export {
  changeAvailability,
  doctorList,
  doctorLogin,
  getDoctorAppointments,
  markAppointmentCompleted,
  cancelAppointment,
  getDoctorDashboardData,
  getDoctorProfile,
  updateDoctorProfile,
};
