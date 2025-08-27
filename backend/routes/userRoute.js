import express from "express";
import { Router } from "express";
import {
  bookAppointment,
  cancelAppointment,
  createCheckoutSession,
  getUserProfile,
  listAppointments,
  loginUser,
  registerUser,
  updateProfile,
  getAppointmentDetails,
} from "../controllers/userController.js";
import authUser from "../middlewares/authUser.js";
import upload from "../middlewares/multer.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.get("/get-profile", authUser, getUserProfile);
userRouter.post(
  "/update-profile",
  authUser,
  upload.single("image"),
  updateProfile
);
userRouter.post("/book-appointment", authUser, bookAppointment);
userRouter.get("/appointments", authUser, listAppointments);
userRouter.post("/cancel-appointment", authUser, cancelAppointment);
userRouter.post("/create-checkout-session", authUser, createCheckoutSession);
userRouter.post("/get-appointment", authUser, getAppointmentDetails);

export default userRouter;
