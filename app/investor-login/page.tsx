"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { destroyCookie, parseCookies, setCookie } from "nookies";
import { baseUrl } from "@/utils/constant";
import { toast } from "react-toastify";
import { motion, Variants } from "framer-motion";

const containerVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      staggerChildren: 0.12,
      when: "beforeChildren",
      duration: 0.5,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const buttonVariants: Variants = {
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95 },
};

export default function InvestorLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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

  const handleLogin = async () => {
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }
    try {
      const response = await fetch(`${baseUrl}/api/investors/signin`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const { message } = await response.json();
        throw new Error(message || "Login failed");
      }

      const data = await response.json();

      const cookies = parseCookies();
      if (cookies.user === "undefined") {
        destroyCookie(null, "user");
      }

      if (data.data?.token) {
        setCookie(null, "token", data.data.token, {
          maxAge: 7 * 24 * 60 * 60,
          path: "/",
          secure: true,
          sameSite: "lax",
        });
      }

      if (data.data?.token) {
        setCookie(null, "token", data.data.token, {
          maxAge: 7 * 24 * 60 * 60,
          path: "/",
        });
      }

      if (data.data?.user) {
        setCookie(null, "user", JSON.stringify(data.data.user), {
          maxAge: 7 * 24 * 60 * 60,
          path: "/",
        });
      }

      setCookie(null, "isLoggedIn", "true", {
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });

      toast.success("Login successful!");
      setTimeout(() => {
        window.location.href = "/";
      }, 3000);
    } catch (err: any) {
      toast.error(err.message || "An error occurred during login");
    }
  };

  return (
    <div className="flex min-h-screen justify-center pt-8 sm:py-8 sm:items-center transition-colors duration-300 dark:bg-gray-900">
      <motion.div
        className="w-full space-y-6 sm:max-w-md md:max-w-lg max-w-xl"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="text-center" variants={itemVariants}>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            Welcome Investor!
          </h1>
          <p className="mt-2 px-2 text-gray-600 dark:text-gray-400 sm:text-sm">
            Log in to sell products in Construction World
          </p>
        </motion.div>

        {/* Login Box */}
        <motion.div
          className="rounded-lg border border-gray-200 bg-white p-10 shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:p-8"
          variants={itemVariants}
        >
          <motion.h2
            className="mb-6 text-left text-xl font-semibold text-gray-700 dark:text-gray-100"
            variants={itemVariants}
          >
            Log In
          </motion.h2>

          {/* Email Input */}
          <motion.div className="mb-6" variants={itemVariants}>
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="email"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full bg-[#FFFBF6] rounded-md border border-gray-300 px-4 py-3 text-gray-900 shadow-sm placeholder-gray-400 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 dark:focus:ring-blue-500"
            />
          </motion.div>

          {/* Password Input */}
          <motion.div className="mb-6" variants={itemVariants}>
            <label
              className="mb-2 block text-left font-semibold text-gray-700 dark:text-gray-200"
              htmlFor="password"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-md border border-gray-300 bg-[#FFFBF6] px-4 py-3 pr-10 text-gray-900 shadow-sm placeholder-gray-400 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 dark:focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-400 dark:text-gray-300"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
              </button>
            </div>
          </motion.div>

          {/* Forgot Password */}
          <motion.div className="mb-6 text-left" variants={itemVariants}>
            <button
              className="font-semibold text-[#FA8C01] hover:underline"
              type="button"
            >
              Forgot Password?
            </button>
          </motion.div>

          {/* Login Button and Registration Link */}
          <motion.div
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            variants={itemVariants}
          >
            <motion.button
              onClick={handleLogin}
              className="rounded-md bg-[#FA8C01] px-12 py-1.5 text-white transition hover:bg-[#e67c00]"
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              type="button"
            >
              Log In
            </motion.button>

            <p className="text-center text-sm text-gray-600 dark:text-gray-300 sm:text-left">
              Don’t have an account?{" "}
              <Link href="/agent-registration" passHref>
                <span className="cursor-pointer text-md font-bold text-[#FA8C01] hover:underline">
                  Registration
                </span>
              </Link>
            </p>
          </motion.div>
        </motion.div>

        {/* Agent Login */}
        <motion.div
          className="mt-6 flex items-center justify-center space-x-2"
          variants={itemVariants}
        >
          <p className="text-gray-600 dark:text-gray-300">Log in as a User</p>
          <Link href="/login" passHref>
            <span className="cursor-pointer text-md font-bold text-[#FA8C01] hover:underline">
              Log In
            </span>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
