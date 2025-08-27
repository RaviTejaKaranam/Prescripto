import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";

const MyAppointments = () => {
  const { backendUrl, token, getDoctorsData } = useContext(AppContext);
  const [appointments, setAppointments] = useState([]);
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const slotDateFormat = (slotDate) => {
    const dateArray = slotDate.split("_");
    const month = months[parseInt(dateArray[1]) - 1];
    return `${dateArray[0]} ${month} ${dateArray[2]}`;
  };

  const getUserAppointments = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/user/appointments", {
        headers: { token },
      });
      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/cancel-appointment",
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
        getDoctorsData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const makePayment = async (
    appointmentId,
    docName,
    image,
    slotDate,
    slotTime,
    amount
  ) => {
    try {
      const stripe = await loadStripe(
        import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
      );

      const formattedSlotDate = slotDateFormat(slotDate);

      // Call backend to create a checkout session
      const { data } = await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/user/create-checkout-session",
        { appointmentId, docName, image, formattedSlotDate, slotTime, amount },
        { headers: { token } }
      );

      if (data.success) {
        // Redirect user to Stripe checkout
        await stripe.redirectToCheckout({
          sessionId: data.sessionId,
        });
        await getUserAppointments();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      getUserAppointments();
    }
  }, []);
  return (
    <div>
      <p className="pb-3 mt-12 font-medium text-zinc-700 border-b border-gray-200">
        My Appointments
      </p>
      <div>
        {appointments.map((item, index) => (
          <div
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b border-gray-200"
            key={index}
          >
            <div>
              <img className="w-32 bg-indigo-50" src={item.docId.image} />
            </div>
            <div className="flex-1 text-sm text-zinc-600">
              <p className="text-neutral-800 font-semibold">
                {item.docId.name}
              </p>
              <p>{item.docId.speciality}</p>
              <p className="text-zinc-700 font-medium mt-1">Address:</p>
              <p className="text-xs">{item.docId.address.line1}</p>
              <p className="text-xs">{item.docId.address.line2}</p>
              <p className="text-sm mt-1">
                <span className="text-sm text-neutral-700 font-medium">
                  Date & Time:
                </span>{" "}
                {slotDateFormat(item.slotDate)} | {item.slotTime}
              </p>
            </div>
            <div></div>
            <div className="flex flex-col gap-2 justify-end">
              {!item.cancelled && item.payment && !item.isCompleted && (
                <button className="sm:min-w-48 text-sm py-2 border border-gray-200 rounded text-stone-500 bg-indigo-50">
                  Paid
                </button>
              )}
              {!item.cancelled && !item.payment && !item.isCompleted && (
                <button
                  onClick={() => {
                    makePayment(
                      item._id,
                      item.docId.name,
                      item.docId.image,
                      item.slotDate,
                      item.slotTime,
                      item.amount
                    );
                  }}
                  className="text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded border-gray-200 hover:bg-primary hover:text-white transition-all duration-300 cursor-pointer"
                >
                  Pay Online
                </button>
              )}
              {!item.cancelled && !item.isCompleted && (
                <button
                  onClick={() => cancelAppointment(item._id)}
                  className="text-sm text-stone-500 text-center sm:min-w-48 py-2 border rounded border-gray-200 hover:bg-red-600 hover:text-white transition-all duration-300 cursor-pointer"
                >
                  Cancel Appointment
                </button>
              )}
              {item.cancelled && !item.isCompleted && (
                <button className="sm:min-w-32 py-2 text-sm border border-red-500 rounded text-red-500">
                  Cancelled
                </button>
              )}
              {item.isCompleted && (
                <button className="sm:min-w-32 py-2 text-sm border border-green-500 rounded text-green-500">
                  Completed
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyAppointments;
