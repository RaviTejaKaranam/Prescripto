import userModel from "../models/userModel.js";
import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import Stripe from "stripe";
//API to register a new user
const registerUser = async (req, res) => {
  try {
    const { name, password, email } = req.body;
    //Check for missing fields
    if (!name.trim() || !password || !email.trim()) {
      return res.json({
        success: false,
        message: "Missing required fields",
      });
    }
    //Validate the email id
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Invalid email id, Please try again.",
      });
    }
    //Check if user already exists
    let isExistingUser = await userModel.findOne({ email });
    if (isExistingUser) {
      return res.json({
        success: false,
        message: "Email id already registered, Please login",
      });
    }
    //Check for password length
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }
    //Generate Salt
    const salt = await bcrypt.genSalt(10);
    //Hash the password
    const hashedPassword = await bcrypt.hash(password, salt);
    //Save the user in the db
    const userData = {
      email,
      name,
      password: hashedPassword,
    };

    const newUser = new userModel(userData);
    const user = await newUser.save();
    // Get _id after saving the user, to generate the token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    return res.json({
      success: true,
      token,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: error.message,
    });
  }
};

// API to log in user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: "User does not exist, Please register.",
      });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });
      return res.json({
        success: true,
        token,
      });
    } else {
      return res.json({
        success: false,
        message: "Invalid Credentials",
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

//API to get user data
const getUserProfile = async (req, res) => {
  try {
    const { userId } = req;
    const userData = await userModel.findById(userId).select("-password");

    return res.json({
      success: true,
      userData,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to update user profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, address, dob, gender } = req.body;
    const { userId } = req;
    const imageFile = req.file;

    if (!name || !phone || !address || !dob || !gender) {
      return res.json({
        success: false,
        message: "Data Missing",
      });
    }
    await userModel.findByIdAndUpdate(userId, {
      name,
      phone,
      address: JSON.parse(address),
      dob,
      gender,
    });

    if (imageFile) {
      //Upload to Cloudinary and store the URL
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });
      const imageUrl = imageUpload.secure_url;
      await userModel.findByIdAndUpdate(userId, { image: imageUrl });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully!",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to book appointment
const bookAppointment = async (req, res) => {
  try {
    const { userId } = req;
    const { docId, slotDate, slotTime } = req.body;

    // Fetch doctor info (without password) to check availability and fees
    const docData = await doctorModel.findById(docId).select("-password");
    if (!docData || !docData.available) {
      return res.json({
        success: false,
        message: "Doctor is not available",
      });
    }

    // Clone slots_booked to avoid direct mutation
    let slotsBooked = { ...docData.slots_booked };

    // Checking for slot availability
    /* {
        "10_4_2025" : ["10:00AM", "2:30PM"]
        "11_4_2025" : ["10:00AM"]
        This is how the slots booked data will be stored in the db
        The dates as "keys" and the slots booked are stored in an array - "value"
    } */
    if (slotsBooked[slotDate]) {
      /*
        If that date has at least one slot booked slotsBooked[slotDate] will return "true"
        We check if the "value" array has the slotTime also, which means that slot is 
        already in the db. We return that slot is not available
      */
      if (slotsBooked[slotDate].includes(slotTime)) {
        return res.json({
          success: false,
          message: "Slot is not available",
        });
      } else {
        /*
          If that date has at least one slot booked and the "value" array does not include the slotTime that is now selected, we add the slot time to the array, and make
          an appointment  
        */
        slotsBooked[slotDate].push(slotTime);
      }
    } else {
      /*
        If there are no slots booked for that particular date, we need to add a new key to the slotsBooked object - that is the date that was selected, as there were no previous appointments we assign it an empty array and push the selected time slot.
      */
      slotsBooked[slotDate] = [slotTime]; // push slotTime
    }

    // Prepare appointment data with references only
    const appointmentData = {
      userId,
      docId,
      amount: docData.fees,
      slotTime,
      slotDate,
      date: Date.now(),
    };

    // Save appointment
    const newAppointment = new appointmentModel(appointmentData);
    await newAppointment.save();

    // Save the new appointment slots in the doctor document
    await doctorModel.findByIdAndUpdate(docId, { slots_booked: slotsBooked });

    return res.json({
      success: true,
      message: "Appointment Booked Successfully",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

//API to get user appointments
const listAppointments = async (req, res) => {
  try {
    const { userId } = req;

    const appointments = await appointmentModel
      .find({ userId })
      .populate({
        path: "docId", // doctor reference
        select: "name speciality address image", // only fetch needed fields
      })
      .sort({ date: -1 }); // latest first

    res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//API to Cancel Appointment
const cancelAppointment = async (req, res) => {
  try {
    const { userId } = req;
    const { appointmentId } = req.body;
    const appointmentData = await appointmentModel.findById(appointmentId);
    if (appointmentData.userId.toString() !== userId) {
      return res.json({
        success: false,
        message: "Unauthorized cancellation",
      });
    }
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

//API to make payment for appointment using stripe

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createCheckoutSession = async (req, res) => {
  try {
    const {
      appointmentId,
      docName,
      image,
      formattedSlotDate,
      slotTime,
      amount,
    } = req.body;
    const { userId } = req;

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment || appointment.cancelled) {
      return res.json({
        success: false,
        message: "Cannot make a payment for a cancelled appointment",
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: process.env.CURRENCY,
            product_data: {
              name: "Doctor Appointment",
              description: `Appointment with doctor ${docName} on ${formattedSlotDate} at ${slotTime}`,
            },
            unit_amount: amount * 100, // cents
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL}/payment-status?payment=success&sessionId={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-status?payment=fail`,
      metadata: {
        appointmentId,
        userId,
        docName,
        image,
        formattedSlotDate,
        slotTime,
        amount,
      },
    });

    res.json({
      success: true,
      sessionId: session.id,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

// Showing appointment details and updating payment

const getAppointmentDetails = async (req, res) => {
  try {
    const sessionId = req.body.paymentSessionId;
    const paymentStatus = req.body.paymentStatus;
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "paid") {
      const appointmentId = session.metadata.appointmentId;

      await appointmentModel.findByIdAndUpdate(appointmentId, {
        payment: true,
      });
    }
    return res.json({ success: true, session, metadata: session.metadata });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message,
    });
  }
};

export {
  registerUser,
  loginUser,
  getUserProfile,
  updateProfile,
  bookAppointment,
  listAppointments,
  cancelAppointment,
  createCheckoutSession,
  getAppointmentDetails,
};
