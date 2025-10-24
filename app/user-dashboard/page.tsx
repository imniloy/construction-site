// UserDashboard.tsx (or main page.tsx)
"use client";
import AddProducts from "@/components/addProduct";
import Cart from "@/components/cart";
import MyOrders from "@/components/myOrder";
import MyProfile from "@/components/MyProfile"; // <-- NEW IMPORT
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

// Tab animations
const tabVariants = {
  rest: { opacity: 0.6, scale: 1, y: 0 },
  hover: { scale: 1.02, opacity: 0.9 },
  active: {
    scale: 1.03,
    opacity: 1,
    backgroundColor: "#FA8C01",
    color: "#ffffff",
    transition: { duration: 0.3 },
  },
};

// Content transition
const contentVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
};

// Container animation
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, when: "beforeChildren" },
  },
};

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState("myProfile"); // <-- Changed default tab to 'myProfile' for demo

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const tabs = [
    { key: "myProfile", label: "My Profile" }, // <-- NEW TAB
    { key: "myCart", label: "My Cart" },
    { key: "myOrders", label: "My Order List" },
    // { key: "myProducts", label: "My Products" }, // Uncomment if needed
  ];

  return (
    <motion.div
      className="p-4 bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-4 border shadow-md p-6 bg-white dark:bg-gray-800 rounded-lg">
        {/* Sidebar Navigation */}
        <div className="lg:w-1/4 w-full flex flex-col gap-3 border-r dark:border-gray-700 pr-4">
          <h2 className="text-2xl font-semibold mb-6">User Dashboard</h2>
          {tabs.map((tab) => (
            <motion.button
              key={tab.key}
              className={`text-left px-4 py-3 text-lg font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all duration-200 ${
                activeTab === tab.key
                  ? "bg-[#FA8C01] text-white"
                  : "bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-white"
              }`}
              onClick={() => handleTabChange(tab.key)}
              variants={tabVariants}
              initial="rest"
              animate={activeTab === tab.key ? "active" : "rest"}
              whileHover="hover"
            >
              {tab.label}
            </motion.button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="lg:w-3/4 w-full min-h-[300px] relative">
          <AnimatePresence mode="wait">
            {activeTab === "myProfile" && ( // <-- NEW CONTENT RENDER LOGIC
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
            {activeTab === "myCart" && (
              <motion.div
                key="myCart"
                className="w-full"
                variants={contentVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Cart />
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
                <MyOrders />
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
                <AddProducts />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
