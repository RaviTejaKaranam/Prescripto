import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div className="md:mx-10">
      <div>
        <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
          {/* Company Description goes here - left */}
          <div>
            <img
              src={assets.logo}
              alt="Prescripto Logo"
              className="mb-5 w-40"
            />
            <p className="w-full md:w-2/3 text-gray-600 leading-6">
              Prescripto is your go-to platform for managing medical
              prescriptions and appointments with ease. We connect patients with
              healthcare providers to streamline the process of obtaining and
              managing prescriptions.
            </p>
          </div>
          <div>
            {/* Company Links - Center */}
            <p className="text-xl font-medium mb-5">COMPANY</p>
            <ul className="flex flex-col gap-2 text-gray-600">
              <li>Home</li>
              <li>About us</li>
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
          <div>
            {/* Company Contact Details - Right */}
            <p className="text-xl font-medium mb-5">GET IN TOUCH</p>
            <ul className="flex flex-col gap-2 text-gray-600">
              <li>+0 000-000-0000</li>
              <li>prescripto@example.com</li>
            </ul>
          </div>
        </div>
      </div>
      {/* Copyright Information */}
      <div>
        <p className="py-5 text-sm text-center">
          Copyright text © - All Rights Reserved
        </p>
      </div>
    </div>
  );
};

export default Footer;
