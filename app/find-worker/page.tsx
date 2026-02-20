"use client";
import { baseUrl } from "@/utils/constant";
import { motion, Variants } from "framer-motion";
import NextLink from "next/link";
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

interface Category {
  id: number;
  name: string;
  description?: string;
}

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.1,
      when: "beforeChildren",
      duration: 0.5,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
  },
};

const buttonVariants: Variants = {
  hover: {
    scale: 1.05,
    transition: { duration: 0.2 },
  },
  tap: {
    scale: 0.95,
  },
};

const FindWorker = () => {
  const [division, setDivision] = useState("");
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [thana, setThana] = useState("");
  const [area, setArea] = useState("");
  const [name, setName] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [userId, setUserId] = useState(1);
  const [userType, setUserType] = useState("user");
  const [csrfToken, setCsrfToken] = useState("");

  // Dropdown states
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [thanas, setThanas] = useState<Thana[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedDivisionId, setSelectedDivisionId] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedThanaId, setSelectedThanaId] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");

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

  // Fetch divisions, districts, thanas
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

  // Fetch categories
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
        console.error("Category fetch error:", error);
        toast.error("Something went wrong while fetching categories");
      }
    };
    fetchCategories();
  }, []);

  // Handle submit
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    const message = `
      Division: ${division}
      Category ID: ${selectedCategoryId}
      District: ${district}
      Thana: ${thana}
      Area: ${area}
    `;

    const payload = {
      name,
      contact_no: contactNo,
      message,
      userId,
      userType,
      divisionId: Number(selectedDivisionId),
      districtId: Number(selectedDistrictId),
      thanaId: Number(selectedThanaId),
      categoryId: Number(selectedCategoryId),
    };

    try {
      const response = await fetch(`${baseUrl}/api/contact-us`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Message sent successfully!");
        console.log("API Response:", data);
      } else {
        toast.error(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Something went wrong. Try again later.");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all">
      <div className="flex justify-center items-center min-h-screen px-4 py-8 dark:bg-gray-800">
        <motion.div
          className="w-full p-6 bg-white dark:bg-gray-700 shadow-lg border rounded-md flex justify-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            className="w-full max-w-2xl p-6 bg-white dark:bg-gray-700"
            variants={containerVariants}
          >
            <motion.h2
              className="text-2xl text-[#FA8C01] font-semibold text-center dark:text-white mb-6"
              variants={itemVariants}
            >
              Find Worker
            </motion.h2>

            <motion.form
              className="space-y-6"
              onSubmit={handleSubmit}
              variants={containerVariants}
            >
              {/* Name Field */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">Name</label>
                <input
                  type="text"
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </motion.div>

              {/* Contact Number */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">Contact No</label>
                <input
                  type="text"
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                  value={contactNo}
                  onChange={(e) => setContactNo(e.target.value)}
                  required
                />
              </motion.div>

              {/* Select Division */}
              <motion.div variants={itemVariants}>
                <label htmlFor="division" className="block text-sm font-medium">
                  Select Division
                </label>
                <select
                  id="division"
                  value={selectedDivisionId}
                  onChange={(e) => {
                    setSelectedDivisionId(e.target.value);
                    setSelectedDistrictId("");
                    setSelectedThanaId("");
                  }}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select Division</option>
                  {divisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {div.name}
                    </option>
                  ))}
                </select>
              </motion.div>

              {/* Select District */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">
                  Select District
                </label>
                <select
                  value={selectedDistrictId}
                  onChange={(e) => {
                    setSelectedDistrictId(e.target.value);
                    setSelectedThanaId("");
                  }}
                  disabled={!selectedDivisionId}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select District</option>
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
              </motion.div>

              {/* Select Thana */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">
                  Select Thana
                </label>
                <select
                  value={selectedThanaId}
                  onChange={(e) => setSelectedThanaId(e.target.value)}
                  disabled={!selectedDistrictId}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select Thana</option>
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
              </motion.div>

              {/* Select Category */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">
                  Select Category
                </label>
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </motion.div>

              {/* Area Field */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">Area</label>
                <textarea
                  rows={3}
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                  placeholder="Enter the area"
                ></textarea>
              </motion.div>

              {/* Submit Button */}
              <motion.div
                className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8"
                variants={itemVariants}
              >
                <motion.button
                  type="submit"
                  className="w-full sm:w-1/4 bg-[#FA8C01] text-white px-6 py-2 rounded-md font-semibold hover:bg-orange-600 transition"
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                >
                  Submit
                </motion.button>

                {/* Register Now */}
                <div className="text-md text-gray-700 dark:text-gray-300 inline-flex flex-col sm:flex-row items-center justify-center sm:ml-2">
                  <div>Join As A Worker</div>
                  <NextLink
                    href="/worker-registration"
                    className="mt-2 sm:mt-0 sm:ml-2 text-lg text-[#FA8C01] hover:text-orange-600"
                  >
                    Join Now
                  </NextLink>
                </div>
              </motion.div>
            </motion.form>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default FindWorker;
