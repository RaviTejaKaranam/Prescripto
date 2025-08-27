import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";

const PaymentStatus = () => {
  const [searchParams] = useSearchParams();
  const paymentStatus = searchParams.get("payment");
  const paymentSessionId = searchParams.get("sessionId");

  const { backendUrl, token } = useContext(AppContext);

  const [appointment, setAppointment] = useState(null);

  const getAppointmentDetails = async () => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/get-appointment",
        { paymentStatus, paymentSessionId },
        { headers: { token } }
      );
      if (data.success) {
        setAppointment(data.metadata);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (paymentSessionId) {
      getAppointmentDetails();
    }
  }, [paymentSessionId]);

  if (!appointment) {
    return <p>Loading appointment details...</p>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">
        Payment {paymentStatus === "success" ? "Successful ✅" : "Failed ❌"}
      </h2>

      <div className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b border-gray-200">
        <div>
          <img
            className="w-32 bg-indigo-50"
            src={appointment.image}
            alt="doctor"
          />
        </div>
        <div className="flex-1 text-sm text-zinc-600">
          <p className="text-neutral-800 font-semibold">
            {appointment.docName}
          </p>
          <p className="text-sm mt-1">
            <span className="text-sm text-neutral-700 font-medium">
              Date & Time:
            </span>{" "}
            {appointment.formattedSlotDate} | {appointment.slotTime}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatus;
