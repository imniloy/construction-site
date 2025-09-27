"use client";

import { baseUrl } from "@/utils/constant";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";

export default function InvestorRegistrationPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isOtpStage, setIsOtpStage] = useState(false);
  const [otp, setOtp] = useState("");
  const [csrfToken, setCsrfToken] = useState("");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [address, setAddress] = useState("");
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");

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
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    if (!username) {
      toast.error("Please fill out all required fields");
      return;
    }
    // if (password !== confirmPassword) {
    //   toast.error("Passwords do not match");
    //   return;
    // }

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
    };

    fetch(`${baseUrl}/api/investors`, {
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
          setTimeout(() => {
            router.push("/");
          });
        } else {
          toast.error(data.message || "Registration failed");
        }
      })
      .catch((err) => {
        toast.error("Something went wrong during registration");
        console.error("Registration failed:", err);
      });
  };

  return (
    <div className="min-h-screen dark:bg-gray-900">
      {/* Billboard Section */}
      <div className="relative h-[500px] w-full bg-black overflow-hidden">
        {" "}
        <Image
          src="/investor_billboard.png"
          alt="Register Now"
          layout="fill"
          objectFit="cover"
          className="absolute inset-0"
        />
        <div className="relative z-10 flex flex-col justify-center items-center h-full bg-gradient-to-t from-black to-transparent text-center">
          <h2 className="text-4xl font-semibold text-white py-4">
            Register now to be an Investor{" "}
          </h2>
          <p className="text-xs text-white my-2 px-4 max-w-xl">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Tortor id
            aliquam dignissim risus diam dictum. A lectus in ridiculus viverra
            id ut dui volutpat volutpat. Vulputate sed imperdiet magna ac nunc
            faucibus. Enim eget egestas ipsum
          </p>
          <Link href={"/investor-registration"}>
            <button className="mt-4 px-6 py-2 text-xs font-semibold bg-white hover:bg-[#FA8C01] text-[#FA8C01] hover:text-white transition">
              Register Now
            </button>
          </Link>
        </div>
      </div>

      {/* Registration Form Section */}
      <div className="flex justify-center py-10 sm:pb-8 sm:pt-16 sm:items-center">
        <div className="w-full space-y-6 sm:max-w-md md:max-w-lg max-w-xl px-4">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-[#FA8C01] dark:text-gray-100">
              Register To Be An Investor
            </h1>
          </div>

          {/* Registration Form */}
          <motion.div
            className="rounded-lg border border-gray-200 bg-white p-10 shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <h2 className="mb-6 pb-4 text-left text-xl font-semibold text-gray-700 dark:text-gray-100">
              Registration
            </h2>

            {/* Username */}
            <div className="mb-6">
              <label
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
                htmlFor="username"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
              />
            </div>

            {/* Full Name */}
            <div className="mb-6">
              <label
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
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
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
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
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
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
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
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

            {/* Password
            <div className="mb-6">
              <label
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
                htmlFor="password"
              >
                Password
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

            <div className="mb-6">
              <label
                className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
                htmlFor="confirmPassword"
              >
                Confirm Password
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

            {isOtpStage && (
              <div className="mb-6">
                <label
                  className="mb-2 block font-semibold text-gray-700 dark:text-gray-200"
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
            )} */}

            {/* Actions */}
            <div
              className={`mt-6 flex flex-wrap ${"flex-col items-start space-y-4"}`}
            >
              <button
                onClick={handleVerifyClick}
                className="rounded-md bg-[#FA8C01] px-6 py-2 text-white hover:bg-[#e67c00]"
              >
                {"Register"}
              </button>

              {/* <div className="flex items-center space-x-2">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Already have an account?
                </p>
                <Link href="/investor-login">
                  <span className="cursor-pointer text-md font-bold text-[#FA8C01] hover:underline">
                    Log In
                  </span>
                </Link>
              </div> */}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
