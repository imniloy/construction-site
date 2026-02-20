"use client";
import AgentOrderManager from "@/components/agentOrderManager";
import MyProfile from "@/components/agentProfile";
import Dashboard from "@/components/dashboard-agent";
import Products from "@/components/products";
import StorePage from "@/components/store";
import { AnimatePresence, motion } from "framer-motion";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import {
  FaBoxOpen,
  FaClipboardCheck,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaUser,
} from "react-icons/fa";

// Sidebar tab animation
const tabVariants = {
  rest: { opacity: 0.6, scale: 1 },
  hover: { scale: 1.02, opacity: 0.9 },
  active: {
    scale: 1.03,
    opacity: 1,
    backgroundColor: "#FA8C01",
    color: "#ffffff",
    transition: { duration: 0.3 },
  },
};

// Main content animation
const contentVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

// Page fade-in
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, when: "beforeChildren" },
  },
};

export default function AgentDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAgent, setIsAgent] = useState<boolean | null>(null);

  useEffect(() => {
    const cookies = parseCookies();
    const userCookie = cookies?.user;
    if (userCookie) {
      try {
        const user = JSON.parse(userCookie);
        setIsAgent(user?.type === "agent");
      } catch (err) {
        console.error("Error parsing user cookie", err);
        setIsAgent(false);
      }
    } else {
      setIsAgent(false);
    }
  }, []);

  if (isAgent === null || !isAgent) return null;

  const handleTabChange = (tab: string) => setActiveTab(tab);

  const navItems = [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <FaClipboardCheck className="mr-2" />,
    },
    { key: "myStore", label: "My Store", icon: <FaBoxOpen className="mr-2" /> },
    {
      key: "myProducts",
      label: "My Products",
      icon: <FaShieldAlt className="mr-2" />,
    },
    {
      key: "myOrders",
      label: "My Order List",
      icon: <FaMapMarkerAlt className="mr-2" />,
    },
    {
      key: "myProfile",
      label: "My Profile",
      icon: <FaUser className="mr-2" />,
    },
  ];

  return (
    <motion.div
      className="p-4 bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-4 border shadow-md p-6 bg-white dark:bg-gray-800 rounded-lg">
        {/* Sidebar */}
        <div className="lg:w-1/4 w-full flex flex-col gap-3 border-r dark:border-gray-700 pr-4">
          <h2 className="text-2xl font-semibold mb-6">Agent Dashboard</h2>
          {navItems.map(({ key, label, icon }) => (
            <motion.button
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => handleTabChange(key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handleTabChange(key);
              }}
              className={`text-left px-4 py-3 text-lg font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all duration-200 flex items-center ${
                activeTab === key
                  ? "bg-[#FA8C01] text-white"
                  : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
              }`}
              variants={tabVariants}
              initial="rest"
              animate={activeTab === key ? "active" : "rest"}
              whileHover="hover"
            >
              {icon}
              {label}
            </motion.button>
          ))}
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4 w-full min-h-[300px] relative">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                className="w-full"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Dashboard />
              </motion.div>
            )}
            {activeTab === "myStore" && (
              <motion.div
                key="myStore"
                className="w-full"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <StorePage />
              </motion.div>
            )}
            {activeTab === "myProducts" && (
              <motion.div
                key="myProducts"
                className="w-full"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Products />
              </motion.div>
            )}
            {activeTab === "myOrders" && (
              <motion.div
                key="myOrders"
                className="w-full"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <AgentOrderManager />
              </motion.div>
            )}
            {activeTab === "myProfile" && (
              <motion.div
                key="myProfile"
                className="w-full"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <MyProfile />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
