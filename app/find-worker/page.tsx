"use client";

import { baseUrl } from "@/utils/constant";
import NextLink from "next/link";
import React, { useEffect, useState } from "react";
import { motion, Variants } from "framer-motion";
import { toast } from "react-toastify";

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    const message = `
      Division: ${division}
      Category: ${category}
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
        alert("Message sent successfully!");
        console.log("API Response:", data);
      } else {
        alert(`Error: ${data.message}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      alert("Something went wrong. Try again later.");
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

              {/* Select Division Field */}
              <motion.div variants={itemVariants}>
                <label htmlFor="division" className="block text-sm font-medium">
                  Select Division
                </label>
                <select
                  id="division"
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select Division</option>
                  <option value="division1">Division 1</option>
                  <option value="division2">Division 2</option>
                  <option value="division3">Division 3</option>
                </select>
              </motion.div>

              {/* Select Category */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">
                  Select Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select Category</option>
                  <option value="category1">Category 1</option>
                  <option value="category2">Category 2</option>
                  <option value="category3">Category 3</option>
                </select>
              </motion.div>

              {/* Select District */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">
                  Select District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select District</option>
                  <option value="district1">District 1</option>
                  <option value="district2">District 2</option>
                  <option value="district3">District 3</option>
                </select>
              </motion.div>

              {/* Select Thana */}
              <motion.div variants={itemVariants}>
                <label className="block text-sm font-medium">
                  Select Thana
                </label>
                <select
                  value={thana}
                  onChange={(e) => setThana(e.target.value)}
                  className="mt-2 w-full px-4 py-2 border rounded-md"
                >
                  <option value="">Select Thana</option>
                  <option value="thana1">Thana 1</option>
                  <option value="thana2">Thana 2</option>
                  <option value="thana3">Thana 3</option>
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
                  <div>Register As A Worker</div>

                  <NextLink
                    href="/worker-registration"
                    className="mt-2 sm:mt-0 sm:ml-2 text-lg text-[#FA8C01] hover:text-orange-600"
                  >
                    Register Now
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
