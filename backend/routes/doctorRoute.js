import {
  doctorList,
  doctorLogin,
  getDoctorAppointments,
  markAppointmentCompleted,
  cancelAppointment,
  getDoctorDashboardData,
  getDoctorProfile,
  updateDoctorProfile,
} from "../controllers/doctorController.js";
import express from "express";
import authDoctor from "../middlewares/authDoctor.js";

const doctorRouter = express.Router();

doctorRouter.get("/list", doctorList);
doctorRouter.post("/login", doctorLogin);
doctorRouter.get("/appointments", authDoctor, getDoctorAppointments);
doctorRouter.post("/mark-completed", authDoctor, markAppointmentCompleted);
doctorRouter.post("/cancel-appointment", authDoctor, cancelAppointment);
doctorRouter.get("/dashboard", authDoctor, getDoctorDashboardData);
doctorRouter.get("/get-profile", authDoctor, getDoctorProfile);
doctorRouter.post("/update-profile", authDoctor, updateDoctorProfile);

export default doctorRouter;
