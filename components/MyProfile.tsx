// components/MyProfile.tsx
"use client";

import { baseUrl } from "@/utils/constant";
import { COLORS } from "@/config/colors";
import { motion, Variants } from "framer-motion";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaUserCircle,
} from "react-icons/fa";
import { toast } from "react-toastify";

// Define the structure for the user data
interface UserProfile {
  id: number;
  type: string;
  username: string;
  full_name: string;
  email: string;
  phone_no: string;
  account_number: string;
  address: string | null;
  city: string | null;
  country: string | null;
  state: string | null;
  zip_code: string | null;
  birth_date: string | null;
  createdAt: string;
  image: string | null;
}

// Variants remain the same (Type safety fix included)
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const detailItemVariants: Variants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
};

export default function MyProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null); // <-- State for the Bearer Token

  useEffect(() => {
    // 1. Get User ID and Auth Token from cookies
    const cookies = parseCookies();
    const userCookie = cookies["user"];
    // NOTE: Replace 'auth_token' with the actual key your application uses for the JWT/Bearer token
    const token = cookies["auth_token"] || null;

    setAuthToken(token);

    let currentUserId: number | null = null;
    if (userCookie) {
      try {
        currentUserId = JSON.parse(userCookie).id;
      } catch (e) {
        console.error("Failed to parse user cookie:", e);
      }
    }

    setUserId(currentUserId);

    if (!currentUserId || !token) {
      // <-- Check for both ID and Token
      setError("Authentication required. Please log in.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!userId || !authToken) return; // <-- Only run if both are present

    // 2. Fetch User Data
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${baseUrl}/api/users/${userId}`, {
          method: "GET",
          // Credentials not typically needed when using Authorization Bearer token
          // credentials: "include",
          headers: {
            "Content-Type": "application/json",
            // 🔑 CRITICAL FIX: Add the Authorization Bearer header
            Authorization: `Bearer ${authToken}`,
          },
        });

        if (!res.ok) {
          console.error(`API failed: Status ${res.status}`);
          // If the status is 401/403, we can assume authentication failure
          const errorMessage =
            res.status === 401 || res.status === 403
              ? "Authentication failed. Token may be invalid or expired."
              : `Failed to fetch profile data. Status: ${res.status}`;

          throw new Error(errorMessage);
        }

        const json = await res.json();
        setProfile(json.data);
      } catch (err: any) {
        console.error("Fetch profile error:", err);
        setError(err.message || "Failed to load profile. Please try again.");
        toast.error("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, authToken]); // <-- Re-run when userId or authToken changes

  // ... (rest of the component JSX remains the same)
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-lg text-gray-500">Loading Profile...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center p-8 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-lg">
        <p className="font-semibold">
          Error: {error || "Profile data not found."}
        </p>
      </div>
    );
  }

  const profileDetails = [
    { icon: FaUserCircle, label: "Username", value: profile.username },
    { icon: FaEnvelope, label: "Email", value: profile.email },
    { icon: FaPhoneAlt, label: "Phone", value: profile.phone_no },
    { icon: FaMapMarkerAlt, label: "Address", value: profile.address || "N/A" },
    {
      icon: FaCalendarAlt,
      label: "Joined",
      value: new Date(profile.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <motion.div
      className="max-w-3xl mx-auto p-4 sm:p-6 bg-white dark:bg-gray-800 rounded-lg shadow-xl"
      variants={cardVariants}
      initial="hidden"
      animate="visible"
    >
      <h3 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white border-b pb-3 border-gray-200 dark:border-gray-700">
        My Profile
      </h3>

      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
        {/* Profile Image / Avatar */}
        <div className="w-28 h-28 flex-shrink-0 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border-4" style={{ borderColor: COLORS.accent }}>
          {profile.image ? (
            <img
              src={profile.image}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <FaUserCircle className="text-6xl text-gray-500 dark:text-gray-400" />
          )}
        </div>

        {/* Name and Type */}
        <div className="text-center sm:text-left">
          <h2 className="text-3xl font-extrabold dark:text-orange-400" style={{ color: COLORS.accent }}>
            {profile.full_name || "User"}
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 capitalize">
            {profile.type} Account
          </p>
          <motion.button
            className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition shadow-md"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Edit Profile
          </motion.button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {profileDetails.map((detail, index) => {
          const Icon = detail.icon;
          return (
            <motion.div
              key={index}
              className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-md shadow-sm border border-gray-200 dark:border-gray-600"
              variants={detailItemVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.1 + 0.5 }}
            >
              <Icon className="text-xl mr-3 flex-shrink-0" style={{ color: COLORS.accent }} />
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  {detail.label}
                </p>
                <p className="text-base font-semibold text-gray-800 dark:text-gray-200 break-words">
                  {detail.value}
                </p>
              </div>
            </motion.div>
          );
        })}

        <motion.div
          className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-md shadow-sm border border-gray-200 dark:border-gray-600"
          variants={detailItemVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.5 + profileDetails.length * 0.1 }}
        >
          <FaMapMarkerAlt className="text-xl mr-3 flex-shrink-0" style={{ color: COLORS.accent }} />
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              Location
            </p>
            <p className="text-base font-semibold text-gray-800 dark:text-gray-200">
              {profile.city || profile.state || profile.country || "Not set"}
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
