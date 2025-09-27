"use client";

import { baseUrl } from "@/utils/constant";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { parseCookies } from "nookies";
import { useRouter } from "next/navigation";
import { motion, Variants, easeOut } from "framer-motion";

const containerVariants: Variants = {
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

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [userType, setUserType] = useState<string>("guest");
  const [csrfToken, setCsrfToken] = useState("");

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

  // 🔐 Load user info from cookies and handle redirect
  useEffect(() => {
    const cookies = parseCookies();

    if (cookies.user && cookies.user !== "undefined") {
      try {
        const userData = JSON.parse(cookies.user);
        const id = userData?.id;
        const type = userData?.type;

        if (id && type) {
          setUserId(id);
          setUserType(type);
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.error("Invalid user cookie", err);
        router.push("/login");
      }
    } else {
      router.push("/login");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    const payload = {
      name,
      contact_no: contactNo,
      message,
      userId: userId ?? 0,
      userType: userType || "guest",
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
        setMessage("");
      } else {
        toast.error(`Error: ${data.message || "Failed to submit"}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <motion.div
      className="max-w-3xl mx-auto p-6 space-y-6 text-gray-700"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <h1 className="text-3xl font-semibold text-[#FA8C01] mb-4 text-center">
        Contact Us
      </h1>

      <p className="text-lg text-gray-600 dark:text-gray-300 mb-4 text-center">
        Have a question? Looking to start a project? We'd love to hear from you.
        Reach out through the form below or contact us directly — we’ll respond
        promptly.
      </p>

      <div className="space-y-4">
        <p className="text-lg text-gray-700 dark:text-gray-300">
          <strong>Phone:</strong>{" "}
          <span className="text-gray-800 dark:text-white">+8801341822126</span>
        </p>
        <p className="text-lg text-gray-700 dark:text-gray-300">
          <strong>Email:</strong>{" "}
          <span className="text-gray-800 dark:text-white">
            info@israconstruction.com
          </span>
        </p>
        <p className="text-lg text-gray-700 dark:text-gray-300">
          <strong>Office Address:</strong>{" "}
          <span className="text-gray-800 dark:text-white">
            123 Builder St, Construct City
          </span>
        </p>
      </div>

      <form className="space-y-6 mt-6" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-5 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          required
        />
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-5 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          required
        />
        <input
          type="text"
          placeholder="Contact Number"
          value={contactNo}
          onChange={(e) => setContactNo(e.target.value)}
          className="w-full px-5 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white"
        />
        <textarea
          placeholder="Your Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-5 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#FA8C01] dark:bg-gray-800 dark:border-gray-600 dark:text-white h-32"
          required
        ></textarea>
        <div className="flex justify-center">
          <button
            type="submit"
            className="bg-[#FA8C01] text-white px-8 py-3 rounded-md text-lg font-semibold hover:bg-[#d97706] transition focus:outline-none focus:ring-2 focus:ring-[#FA8C01]"
          >
            Send Message
          </button>
        </div>
      </form>
    </motion.div>
  );
}
