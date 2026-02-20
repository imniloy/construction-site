"use client";

import { baseUrl } from "@/utils/constant";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

// Interfaces for location data
interface Division {
  id: number;
  name: string;
}
interface District {
  id: number;
  name: string;
  division: Division;
}
interface Thana {
  id: number;
  name: string;
  district: District;
}

export default function WorkerRegistrationPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isOtpStage, setIsOtpStage] = useState(false);
  const [otp, setOtp] = useState("");
  const [csrfToken, setCsrfToken] = useState("");

  // Worker Info
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [address, setAddress] = useState("");
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");
  const [categoryName, setCategoryName] = useState("");

  // Category state
  const [categories, setCategories] = useState<{ id: number; name: string }[]>(
    []
  );

  // Division/District/Thana states
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [thanas, setThanas] = useState<Thana[]>([]);
  const [selectedDivisionId, setSelectedDivisionId] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedThanaId, setSelectedThanaId] = useState("");

  const router = useRouter();

  // ✅ Fetch CSRF token
  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/csrf-token`, {
          credentials: "include",
        });
        const data = await res.json();
        setCsrfToken(data.csrfToken);
      } catch (err) {
        console.error("Failed to fetch CSRF token:", err);
        toast.error("Could not initialize login session. Please refresh.");
      }
    };
    fetchCsrfToken();
  }, []);

  // ✅ Fetch Worker Categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/worker-category`);
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setCategories(data.data);
        } else {
          toast.error("Failed to load categories");
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Something went wrong while fetching categories");
      }
    };
    fetchCategories();
  }, []);

  // ✅ Fetch Division, District, Thana
  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [divRes, distRes, thanaRes] = await Promise.all([
          fetch(`${baseUrl}/api/division`),
          fetch(`${baseUrl}/api/district`),
          fetch(`${baseUrl}/api/thana`),
        ]);

        const divData = await divRes.json();
        const distData = await distRes.json();
        const thanaData = await thanaRes.json();

        setDivisions(Array.isArray(divData.data) ? divData.data : []);
        setDistricts(Array.isArray(distData.data) ? distData.data : []);
        setThanas(Array.isArray(thanaData.data) ? thanaData.data : []);
      } catch (error) {
        console.error("Error fetching location data:", error);
        toast.error("Failed to load location data");
      }
    };
    fetchDropdownData();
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

  // ✅ Handle Registration
  const handleVerifyClick = () => {
    if (
      !username ||
      !fullName ||
      !phoneNo ||
      !categoryName ||
      !selectedDivisionId ||
      !selectedDistrictId ||
      !selectedThanaId
    ) {
      toast.error("Please fill out all required fields");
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
      category_name: categoryName,
      divisionId: Number(selectedDivisionId),
      districtId: Number(selectedDistrictId),
      thanaId: Number(selectedThanaId),
    };

    fetch(`${baseUrl}/api/workers`, {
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
          router.push("/");
        } else {
          toast.error(data.message || "Registration failed");
        }
      })
      .catch((err) => {
        console.error("Registration failed:", err);
        toast.error("Something went wrong during registration");
      });
  };

  return (
    <div className="flex min-h-screen justify-center py-10 sm:pb-8 sm:pt-16 sm:items-center transition-colors duration-300 dark:bg-gray-900">
      <div className="w-full space-y-6 sm:max-w-md md:max-w-lg max-w-xl">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            Welcome Worker!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400 sm:text-sm">
            Join to have the best Products in Construction World
          </p>
        </div>

        {/* Registration Box */}
        <motion.div
          className="rounded-lg border border-gray-200 bg-white p-10 shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {/* Username */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Username
            </label>
            <input
              type="text"
              placeholder="Choose a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>

          {/* Full Name */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Full Name
            </label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>

          {/* Phone */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Mobile Number
            </label>
            <input
              type="tel"
              placeholder="Enter your mobile number"
              value={phoneNo}
              onChange={(e) => setPhoneNo(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>

          {/* ✅ Category Dropdown */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Select Category
            </label>
            <select
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Division Dropdown */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Select Division
            </label>
            <select
              value={selectedDivisionId}
              onChange={(e) => {
                setSelectedDivisionId(e.target.value);
                setSelectedDistrictId("");
                setSelectedThanaId("");
              }}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            >
              <option value="">Select Division</option>
              {divisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.name}
                </option>
              ))}
            </select>
          </div>

          {/* District Dropdown */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Select District
            </label>
            <select
              value={selectedDistrictId}
              onChange={(e) => {
                setSelectedDistrictId(e.target.value);
                setSelectedThanaId("");
              }}
              disabled={!selectedDivisionId}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            >
              <option value="">Select District</option>
              {districts
                .filter((d) => d.division.id === Number(selectedDivisionId))
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Thana Dropdown */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Select Thana
            </label>
            <select
              value={selectedThanaId}
              onChange={(e) => setSelectedThanaId(e.target.value)}
              disabled={!selectedDistrictId}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            >
              <option value="">Select Thana</option>
              {thanas
                .filter((t) => t.district.id === Number(selectedDistrictId))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Email */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Email (Optional)
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>

          {/* Address */}
          <div className="mb-6">
            <label className="mb-2 block font-semibold text-gray-700 dark:text-gray-200">
              Address
            </label>
            <textarea
              placeholder="Enter your address"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3"
            />
          </div>

          {/* Submit */}
          <div className="mt-6 flex flex-col items-start space-y-4">
            <button
              onClick={handleVerifyClick}
              className="rounded-md bg-[#FA8C01] px-6 py-2 text-white hover:bg-[#e67c00]"
            >
              Submit
            </button>

            <div className="flex items-center space-x-2">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Want to invest instead?
              </p>
              <Link href="/investor-registration">
                <span className="cursor-pointer text-md font-bold text-[#FA8C01] hover:underline">
                  Register as Investor
                </span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
