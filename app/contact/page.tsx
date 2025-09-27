"use client";

import { baseUrl } from "@/utils/constant";
import React, { useEffect, useState } from "react";
import { parseCookies } from "nookies";
import { toast } from "react-toastify";
import { motion, Variants, easeOut } from "framer-motion";

const formVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: easeOut,
    },
  },
};

const ContactForConsultancy = () => {
  const [name, setName] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [userType, setUserType] = useState<string>("user");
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

  useEffect(() => {
    const cookies = parseCookies();

    if (cookies.user && cookies.user !== "undefined") {
      try {
        const userData = JSON.parse(cookies.user);
        setUserId(userData.id || null);
        setUserType(userData.userType || "user");
      } catch (err) {
        console.error("Invalid user cookie", err);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    const message = `Email: ${email}`;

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
        toast.success("Message sent successfully!");
        setName("");
        setContactNo("");
        setEmail("");
      } else {
        toast.error(`Error: ${data.message || "Failed to submit"}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all">
      <div className="flex justify-center items-center min-h-screen px-4 py-8 dark:bg-gray-800">
        <motion.div
          className="w-full max-w-3xl p-6 bg-white dark:bg-gray-700 shadow-xl border rounded-xl flex justify-center"
          variants={formVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="w-full max-w-xl p-6 bg-white dark:bg-gray-700 rounded-xl">
            <h2 className="text-3xl font-semibold text-[#FA8C01] text-center dark:text-white mb-8">
              Contact For Consultancy
            </h2>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  className="mt-2 w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Mobile Number
                </label>
                <input
                  type="text"
                  placeholder="Enter your mobile number"
                  className="mt-2 w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  value={contactNo}
                  onChange={(e) => setContactNo(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="mt-2 w-full px-4 py-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="flex justify-start">
                <button
                  type="submit"
                  className="bg-[#FA8C01] text-white px-8 py-3 text-sm font-semibold hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-[#FA8C01] transition"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ContactForConsultancy;
