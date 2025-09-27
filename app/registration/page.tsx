"use client";

import { baseUrl } from "@/utils/constant";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function RegistrationPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isOtpStage, setIsOtpStage] = useState(false);
  const [otp, setOtp] = useState("");
  const [csrfToken, setCsrfToken] = useState("");

  // 🧠 Added State Variables
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [address, setAddress] = useState("");
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");
  const [username, setUsername] = useState("");

  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [thanas, setThanas] = useState([]);

  const [selectedDivisionId, setSelectedDivisionId] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedThanaId, setSelectedThanaId] = useState("");

  const router = useRouter();

  // ✅ Get CSRF from cookie or fetch it
  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/csrf-token`, {
          credentials: "include",
        });
        const data = await res.json();
        console.log("✅ CSRF token from server:", data.csrfToken);

        // Check if cookie is present
        const cookies = document.cookie;
        console.log("🍪 Cookies after /api/csrf-token fetch:", cookies);

        setCsrfToken(data.csrfToken);
      } catch (err) {
        console.error("❌ Failed to fetch CSRF token:", err);
        toast.error("Could not initialize login session. Please refresh.");
      }
    };

    fetchCsrfToken();
  }, []);

  // 🌍 Get location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toString());
          setLongitude(position.coords.longitude.toString());
        },
        (error) => {
          console.error("Error fetching location", error);
        }
      );
    }
  }, []);

  const handleVerifyClick = () => {
    if (!isOtpStage) {
      if (!phoneNo) {
        toast.error("Please enter your mobile number");
        return;
      }

      if (!csrfToken) {
        toast.warning("CSRF token not ready. Please try again in a moment.");
        return;
      }

      // Normally you'd call the backend to send OTP here
      toast.success("OTP sent successfully");
      setIsOtpStage(true);
    } else {
      if (!username || !password || !confirmPassword || !fullName) {
        toast.error("Please fill out all required fields");
        return;
      }

      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      const payload = {
        full_name: fullName,
        username,
        email,
        password,
        phone_no: phoneNo,
        address,
        longitude,
        latitude,
        otp,
        divisionId: Number(selectedDivisionId),
        districtId: Number(selectedDistrictId),
        thanaId: Number(selectedThanaId),
      };

      fetch(`${baseUrl}/api/users`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            toast.success("Registration complete!");
            console.log("Server response:", data);
            setTimeout(() => {
              router.push("/login");
            });
          } else {
            toast.error(data.message || "Registration failed");
          }
        })
        .catch((err) => {
          toast.error("Something went wrong during registration");
          console.error("Registration failed:", err);
        });
    }
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [divisionRes, districtRes, thanaRes] = await Promise.all([
          fetch(`${baseUrl}/api/division`),
          fetch(`${baseUrl}/api/district`),
          fetch(`${baseUrl}/api/thana`),
        ]);

        const divisionsData = await divisionRes.json();
        const districtsData = await districtRes.json();
        const thanasData = await thanaRes.json();

        setDivisions(
          Array.isArray(divisionsData.data) ? divisionsData.data : []
        );
        setDistricts(
          Array.isArray(districtsData.data) ? districtsData.data : []
        );
        setThanas(Array.isArray(thanasData.data) ? thanasData.data : []);
      } catch (error) {
        toast.error("Failed to load location data");
        console.error("Dropdown data fetch error:", error);
      }
    };

    fetchDropdownData();
  }, []);

  return (
    <div className="flex min-h-screen justify-center py-10 sm:pb-8 sm:pt-16 sm:items-center transition-colors duration-300 dark:bg-gray-900">
      <div className="w-full space-y-6 sm:max-w-md md:max-w-lg max-w-xl">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            Welcome!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400 sm:text-sm">
            Registration to have the best Products in Construction World
          </p>
        </div>

        {/* Registration Box */}
        <motion.div
          className="rounded-lg border border-gray-200 bg-white p-10 shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {" "}
          <h2 className="mb-6 pb-4 text-left text-xl font-semibold text-gray-700 dark:text-gray-100">
            Registration
          </h2>
          {/* Full Name */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="name"
            >
              Enter Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>
          {/* Mobile Number */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="mobile"
            >
              Enter Mobile Number
            </label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              placeholder="Enter your mobile number"
              value={phoneNo}
              onChange={(e) => setPhoneNo(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>
          {/* Email */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="email"
            >
              Enter Email Address (Optional)
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>
          {/* Address */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="address"
            >
              Enter Address
            </label>
            <textarea
              id="address"
              name="address"
              placeholder="Enter your address here"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>
          {/* Username */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="username"
            >
              Enter Username <span className="text-red-500">*</span>
            </label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>
          {/* Password */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="password"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3"
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
            </div>
          </div>
          {/* Confirm Password */}
          <div className="mb-6">
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="confirmPassword"
            >
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-3"
              >
                {showConfirmPassword ? (
                  <FiEyeOff size={20} />
                ) : (
                  <FiEye size={20} />
                )}
              </button>
            </div>
          </div>
          {/* OTP Input */}
          {isOtpStage && (
            <div className="mb-6">
              <label
                className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
                htmlFor="otp"
              >
                Enter OTP
              </label>
              <input
                id="otp"
                name="otp"
                placeholder="Enter your OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
              />
            </div>
          )}
          {/* Division Dropdown */}
          <div>
            <label
              htmlFor="division"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Select Division
            </label>
            <select
              id="division"
              name="division"
              value={selectedDivisionId}
              onChange={(e) => {
                setSelectedDivisionId(e.target.value);
                setSelectedDistrictId(""); // Reset dependent selections
                setSelectedThanaId("");
              }}
              className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md"
            >
              <option value="">-- Select Division --</option>
              {divisions.map((div: any) => (
                <option key={div.id} value={div.id}>
                  {div.name}
                </option>
              ))}
            </select>
          </div>
          {/* District Dropdown */}
          <div>
            <label
              htmlFor="district"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Select District
            </label>
            <select
              id="district"
              name="district"
              value={selectedDistrictId}
              onChange={(e) => {
                setSelectedDistrictId(e.target.value);
                setSelectedThanaId("");
              }}
              className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md"
              disabled={!selectedDivisionId}
            >
              <option value="">-- Select District --</option>
              {districts
                .filter(
                  (d: any) => d.division.id.toString() === selectedDivisionId
                )
                .map((dist: any) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.name}
                  </option>
                ))}
            </select>
          </div>
          {/* Thana Dropdown */}
          <div>
            <label
              htmlFor="thana"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Select Thana
            </label>
            <select
              id="thana"
              name="thana"
              value={selectedThanaId}
              onChange={(e) => setSelectedThanaId(e.target.value)}
              className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md"
              disabled={!selectedDistrictId}
            >
              <option value="">-- Select Thana --</option>
              {thanas
                .filter(
                  (t: any) => t.district.id.toString() === selectedDistrictId
                )
                .map((thana: any) => (
                  <option key={thana.id} value={thana.id}>
                    {thana.name}
                  </option>
                ))}
            </select>
          </div>
          {/* Action Section */}
          <div
            className={`mt-6 flex flex-wrap ${isOtpStage ? "flex-row justify-between items-center gap-4" : "flex-col items-start space-y-4"}`}
          >
            <button
              onClick={handleVerifyClick}
              className="rounded-md bg-[#FA8C01] px-6 py-2 text-white hover:bg-[#e67c00]"
            >
              {isOtpStage ? "Register" : "Verify Mobile Number"}
            </button>

            <div className="flex items-center space-x-2">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Already have an account?
              </p>
              <Link href="/login">
                <span className="cursor-pointer text-md font-bold text-[#FA8C01] hover:underline">
                  Log In
                </span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
