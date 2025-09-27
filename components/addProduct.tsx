"use client";
import { useState } from "react";
import {
  FaEye,
  FaTrashAlt,
  FaMapMarkerAlt,
  FaBoxOpen,
  FaShieldAlt,
  FaClipboardCheck,
  FaCheck,
} from "react-icons/fa";
import NextLink from "next/link";
import Image from "next/image";
import {
  BsCartFill,
  BsCheckCircleFill,
  BsClipboard2Fill,
  BsClipboardXFill,
  BsSearch,
  BsSliders,
} from "react-icons/bs";
import { HiOutlineDownload } from "react-icons/hi";
import Cart from "@/components/cart";

const stepIcons = [
  <FaMapMarkerAlt key="map" className="text-gray-400 text-2xl" />,
  <FaBoxOpen key="box" className="text-gray-400 text-2xl" />,
  <FaShieldAlt key="shield" className="text-gray-400 text-2xl" />,
  <FaClipboardCheck key="clipboard" className="text-gray-400 text-2xl" />,
];

const stepLabels = [
  "Step 1: Location\nSelection",
  "Step 2: Product\nDetails",
  "Step 3: Verify\nOTP",
  "Step 4: Complete",
];

const totalSteps = 4;

export default function AddProducts() {
  const [step, setStep] = useState(1);

  // Handlers for progress bar steps
  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">Add Product</h3>

      {/* Progress Bar */}
      <div className="mb-12 relative">
        {/* Tick Marks and Connecting Dashes (Above the Line) */}
        <div className="relative flex justify-between items-center mb-4">
          {Array(4)
            .fill(0)
            .map((_, index) => (
              <div
                key={index}
                className="relative flex flex-col items-center w-1/4"
              >
                {/* Gray dash between ticks */}
                {index !== 0 && (
                  <div
                    className="absolute sm:py-1 -left-10 top-1/2 transform -translate-x-3 -translate-y-1/2 h-1 bg-gray-300 z-0"
                    style={{ width: "100px" }} // shorter length to avoid touching ticks
                  ></div>
                )}

                {/* Tick Circle */}
                <div
                  className={`z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center
            ${
              step === index + 1
                ? "bg-[#19710C] border-[#19710C]"
                : "bg-white border-gray-400"
            }
          `}
                >
                  {step === index + 1 ? (
                    <FaCheck className="text-white text-sm" />
                  ) : (
                    <FaCheck className="text-gray-400 text-sm" />
                  )}
                </div>
              </div>
            ))}
        </div>

        {/* Main Linear Progress Bar with green fill */}
        <div className="relative w-full h-1 sm:h-2 bg-gray-300 rounded-full">
          <div
            className="absolute top-0 left-0 h-1 sm:h-2 bg-[#19710C] rounded-full transition-all duration-500"
            style={{
              width: `${((step - 1) / (totalSteps - 1)) * 100}%`,
            }}
          ></div>
        </div>

        {/* Step Icons and Labels */}
        <div className="flex justify-between mt-4 text-center">
          {stepIcons.map((iconElement, idx) => (
            <div
              key={idx}
              className={`flex flex-col items-center text-xs w-1/4 ${
                step === idx + 1 ? "text-[#19710C]" : "text-gray-400"
              }`}
            >
              {iconElement}
              <span
                className={`whitespace-pre mt-1 font-semibold ${
                  step === idx + 1 ? "text-[#19710C]" : "text-gray-400"
                } hidden sm:block`}
              >
                {stepLabels[idx]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-8">
          <div>
            <label
              htmlFor="division" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Select Division
            </label>
            <select
              id="division" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              defaultValue=""
            >
              <option disabled value="">
                Choose Division
              </option>
              <option value="Chittagong">Chittagong</option>
              <option value="Dhaka">Dhaka</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="district" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Select District
            </label>
            <select
              id="district" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              defaultValue=""
            >
              <option disabled value="">
                Choose District
              </option>
              <option value="Comilla">Comilla</option>
              <option value="Gazipur">Gazipur</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="thana" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Select Thana
            </label>
            <select
              id="thana" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              defaultValue=""
            >
              <option disabled value="">
                Choose Thana
              </option>
              <option value="Badda">Badda</option>
              <option value="Tongi">Tongi</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="company-name" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Company Name
            </label>
            <input
              id="company-name" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              placeholder="Enter company name"
              type="text"
            />
          </div>

          <div>
            <label
              htmlFor="address" // Added htmlFor to associate with textarea
              className="block text-sm font-medium mb-1"
            >
              Address
            </label>
            <textarea
              id="address" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              placeholder="Enter address"
              rows={3}
            />
          </div>

          <button
            className="mt-4 px-8 py-2 bg-[#FA8C01] text-white"
            onClick={nextStep}
          >
            Next
          </button>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-8">
          <div>
            <label
              htmlFor="category" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Add Category
            </label>
            <select
              id="category" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              defaultValue=""
            >
              <option value="" disabled>
                Select Category
              </option>
              <option value="Mobile">Mobile</option>
              <option value="Electronics">Electronics</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="product-name" // Set htmlFor to match the input id
              className="block text-sm font-medium mb-1"
            >
              Product Name
            </label>
            <input
              type="text"
              id="product-name" // Added id here to link with the label
              placeholder="Enter product name"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="price" // Set htmlFor to match the input id
              className="block text-sm font-medium mb-1"
            >
              Price
            </label>
            <input
              type="number"
              id="price" // Added id here to link with the label
              placeholder="Enter price"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="product-details" // Added htmlFor to associate with textarea
              className="block text-sm font-medium mb-1"
            >
              Product Details
            </label>
            <textarea
              id="product-details" // Added id here to link with the label
              placeholder="Enter product details"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              rows={3}
            />
          </div>

          <div>
            <label
              htmlFor="image" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Choose Image
            </label>
            <input
              type="file"
              id="image" // Added id here to link with the label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <button
            className="mt-4 px-8 py-2 bg-[#FA8C01] text-white"
            onClick={nextStep}
          >
            Next
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-8">
          <div>
            <label
              htmlFor="otp" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Enter OTP
            </label>
            <input
              type="text"
              id="otp" // Added id here to link with the label
              placeholder="Enter OTP"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <button
            className="mt-4 px-8 py-2 bg-[#FA8C01] text-white"
            onClick={nextStep}
          >
            Verify Now
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-8">
          <div>
            <label
              htmlFor="division" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Select Division
            </label>
            <select
              id="division" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              defaultValue="Dhaka"
            >
              <option value="">Choose Division</option>
              <option value="Dhaka">Dhaka</option>
              <option value="Chittagong">Chittagong</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="district" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Select District
            </label>
            <select
              id="district" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              defaultValue="Gazipur"
            >
              <option value="">Choose District</option>
              <option value="Gazipur">Gazipur</option>
              <option value="Comilla">Comilla</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="thana" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Select Thana
            </label>
            <select
              id="thana" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              defaultValue="Tongi"
            >
              <option value="">Choose Thana</option>
              <option value="Tongi">Tongi</option>
              <option value="Badda">Badda</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="company-name" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Company Name
            </label>
            <input
              id="company-name" // Added id to associate with label
              type="text"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              value="ABC Corporation"
            />
          </div>

          <div>
            <label
              htmlFor="address" // Added htmlFor to associate with textarea
              className="block text-sm font-medium mb-1"
            >
              Address
            </label>
            <textarea
              id="address" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              rows={3}
              disabled
              defaultValue="123 Main Street, Dhaka"
            />
          </div>

          <div>
            <label
              htmlFor="category" // Added htmlFor to associate with select
              className="block text-sm font-medium mb-1"
            >
              Add Category
            </label>
            <select
              id="category" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              defaultValue="Mobile"
            >
              <option value="">Select Category</option>
              <option value="Mobile">Mobile</option>
              <option value="Electronics">Electronics</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="product-name" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Product Name
            </label>
            <input
              id="product-name" // Added id to associate with label
              type="text"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              value="Super Widget"
            />
          </div>

          <div>
            <label
              htmlFor="price" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Price
            </label>
            <input
              id="price" // Added id to associate with label
              type="number"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
              value={499}
            />
          </div>

          <div>
            <label
              htmlFor="product-details" // Added htmlFor to associate with textarea
              className="block text-sm font-medium mb-1"
            >
              Product Details
            </label>
            <textarea
              id="product-details" // Added id to associate with label
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              rows={3}
              disabled
              defaultValue="This is a high-quality Super Widget for professional use."
            />
          </div>

          <div>
            <label
              htmlFor="image" // Added htmlFor to associate with input
              className="block text-sm font-medium mb-1"
            >
              Choose Image
            </label>
            <input
              id="image" // Added id to associate with label
              type="file"
              className="w-full sm:w-2/3 px-4 py-4 border text-gray-400 dark:bg-gray-700 dark:text-white"
              disabled
            />
          </div>

          <button
            className="mt-4 px-8 py-2 bg-[#FA8C01] text-white"
            onClick={() => setStep(1)}
          >
            Save Product
          </button>
        </div>
      )}
    </div>
  );
}
