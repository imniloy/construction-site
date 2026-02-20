"use client";
import { baseUrl } from "@/utils/constant";
import { easeOut, motion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

// Define interfaces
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

const AgentRegistration = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    full_name: "",
    username: "",
    email: "",
    phone_no: "",
    latitude: "",
    longitude: "",
    category_mobile_number: "",
    company_address: "",
    password: "",
    address: "",
  });
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [thanas, setThanas] = useState<Thana[]>([]);
  const [selectedDivisionId, setSelectedDivisionId] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedThanaId, setSelectedThanaId] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Fetch CSRF token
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

  // Fetch divisions, districts, and thanas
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

  // Handle form input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    // Validate required fields
    if (!formData.username || !formData.password) {
      toast.error("Username and password are required.");
      return;
    }
    if (!selectedDivisionId || !selectedDistrictId || !selectedThanaId) {
      toast.error("Division, district, and thana are required.");
      return;
    }

    // Construct the payload with divisionId, districtId, and thanaId
    const payload = {
      ...formData,
      divisionId: Number(selectedDivisionId),
      districtId: Number(selectedDistrictId),
      thanaId: Number(selectedThanaId),
    };

    try {
      const response = await fetch(`${baseUrl}/api/agents`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success("Agent registered successfully!");
        router.push("/agent-login");
      } else {
        const data = await response.json();
        toast.error(
          data?.message || "Failed to register agent. Please try again."
        );
      }
    } catch (error) {
      console.error("Error occurred while registering agent:", error);
      toast.error("An error occurred. Please try again later.");
    }
  };

  // Fetch geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData((prevData) => ({
            ...prevData,
            latitude: latitude.toString(),
            longitude: longitude.toString(),
          }));
        },
        (error) => {
          console.warn(
            "Geolocation permission denied or unavailable:",
            error.message
          );
          setFormData((prevData) => ({
            ...prevData,
            latitude: "",
            longitude: "",
          }));
        }
      );
    } else {
      console.warn("Geolocation is not supported by this browser.");
      setFormData((prevData) => ({
        ...prevData,
        latitude: "",
        longitude: "",
      }));
    }
  }, []);

  // Motion variants for animations
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };
  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: easeOut },
    },
  };

  return (
    <motion.div
      className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Billboard */}
      <div className="relative h-80 shadow overflow-hidden">
        <Image
          src="/register_billboard.png"
          alt="Register Now"
          layout="fill"
          objectFit="cover"
          className="absolute inset-0"
        />
        <div className="relative z-10 flex flex-col justify-center items-center h-full bg-gradient-to-t from-black to-transparent text-center">
          <h2 className="text-4xl font-semibold text-white py-4">
            Register now to be an agent
          </h2>
          <p className="text-xs text-white my-2 px-4">
            Become a trusted seller of construction tools with meaningful
            opportunities to grow your business.
          </p>
          <Link href={"/agent-registration"}>
            <button className="mt-4 px-6 py-3 font-semibold text-md bg-white text-purple-700 hover:bg-purple-500 hover:text-white transition">
              Register Now
            </button>
          </Link>
        </div>
      </div>

      {/* Registration Section */}
      <div className="flex justify-center items-center min-h-screen px-4 py-8 dark:bg-gray-800">
        <motion.div
          className="w-full p-6 bg-white dark:bg-gray-700 shadow-lg border rounded-md flex justify-center"
          variants={formVariants}
        >
          <div className="w-full max-w-2xl p-6 bg-white dark:bg-gray-700">
            <h2 className="text-2xl text-[#FA8C01] font-bold text-center dark:text-white mb-6">
              Register to Be An Agent
            </h2>
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Full Name */}
              <div>
                <label
                  htmlFor="full_name"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Name
                </label>
                <input
                  type="text"
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                  placeholder="Enter your name"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phone_no"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Mobile Number
                </label>
                <input
                  type="text"
                  id="phone_no"
                  name="phone_no"
                  value={formData.phone_no}
                  onChange={handleChange}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                  placeholder="Enter your mobile number"
                />
              </div>

              {/* Username */}
              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Username <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                  placeholder="Enter your username"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Password <span className="text-red-500">*</span>
                </label>
                <div className="mt-2 relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500 pr-10"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                  placeholder="Enter your email"
                />
              </div>

              {/* Address */}
              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                  placeholder="Enter your address"
                ></textarea>
              </div>

              {/* Company Address */}
              <div>
                <label
                  htmlFor="company_address"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Enter Company Address
                </label>
                <textarea
                  id="company_address"
                  name="company_address"
                  rows={3}
                  value={formData.company_address}
                  onChange={handleChange}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                  placeholder="Enter company address"
                ></textarea>
              </div>

              {/* Division Dropdown */}
              <div>
                <label
                  htmlFor="division"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Select Division <span className="text-red-500">*</span>
                </label>
                <select
                  id="division"
                  name="division"
                  value={selectedDivisionId}
                  onChange={(e) => {
                    setSelectedDivisionId(e.target.value);
                    setSelectedDistrictId("");
                    setSelectedThanaId("");
                  }}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                >
                  <option value="">-- Select Division --</option>
                  {divisions.map((div) => (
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
                  Select District <span className="text-red-500">*</span>
                </label>
                <select
                  id="district"
                  name="district"
                  value={selectedDistrictId}
                  onChange={(e) => {
                    setSelectedDistrictId(e.target.value);
                    setSelectedThanaId("");
                  }}
                  disabled={!selectedDivisionId}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                >
                  <option value="">-- Select District --</option>
                  {districts
                    .filter(
                      (dist) => dist.division.id === Number(selectedDivisionId)
                    )
                    .map((dist) => (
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
                  Select Thana <span className="text-red-500">*</span>
                </label>
                <select
                  id="thana"
                  name="thana"
                  value={selectedThanaId}
                  onChange={(e) => setSelectedThanaId(e.target.value)}
                  disabled={!selectedDistrictId}
                  className="mt-2 w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-500"
                >
                  <option value="">-- Select Thana --</option>
                  {thanas
                    .filter(
                      (thana) =>
                        thana.district.id === Number(selectedDistrictId)
                    )
                    .map((thana) => (
                      <option key={thana.id} value={thana.id}>
                        {thana.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full px-4 py-3 bg-[#FA8C01] text-white font-semibold rounded-md hover:bg-[#D67400] transition"
              >
                Submit
              </button>

              {/* Login Link */}
              <p className="text-sm sm:text-md text-center mt-4 text-gray-600 dark:text-gray-300">
                Already have an account?{" "}
                <Link
                  href="/agent-login"
                  className="text-[#FA8C01] hover:underline"
                >
                  Login
                </Link>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AgentRegistration;
