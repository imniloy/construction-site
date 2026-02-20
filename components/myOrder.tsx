"use client";

import { useEffect, useState } from "react";
import { FaClipboardCheck } from "react-icons/fa";
import {
  BsCheckCircleFill,
  BsClipboard2Fill,
  BsClipboardXFill,
  BsEye,
  BsSearch,
  BsSliders,
} from "react-icons/bs";
import { HiOutlineDownload } from "react-icons/hi";
import { parseCookies } from "nookies";
import { COLORS } from "@/config/colors";
import { generateOrderPDF } from "@/utils/generateOrderPDF";

import { motion, AnimatePresence, Variants } from "framer-motion";
import { baseUrl } from "@/utils/constant";

// Variants for the status cards
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      type: "spring",
      stiffness: 100,
      damping: 20,
    },
  }),
  tap: { scale: 0.95 },
};

// Variants for table rows
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export default function MyOrders() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [orders, setOrders] = useState<any[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [orderStats, setOrderStats] = useState({
    total: 0,
    confirmed: 0,
    cancelled: 0,
    completed: 0,
    totalAmount: 0,
    confirmedAmount: 0,
    cancelledAmount: 0,
    completedAmount: 0,
  });
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    const cookies = parseCookies();
    if (cookies.user) {
      try {
        const user = JSON.parse(cookies.user);
        const userType = cookies.user ? JSON.parse(cookies.user).type : "";
        if (userType !== "user") {
          console.warn("Unauthorized user type:", userType);
          return;
        }
        setUserId(user?.id);
      } catch (error) {
        console.error("Invalid user cookie", error);
      }
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/order`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) throw new Error("Failed to fetch orders");

        const data = await res.json();
        const allOrders = data?.data || [];

        const myOrders = allOrders.filter(
          (order: any) => order.user && order.user.id === userId
        );

        setOrders(myOrders);
        const stats = {
          total: myOrders.length,
          confirmed: 0,
          cancelled: 0,
          completed: 0,
          totalAmount: 0,
          confirmedAmount: 0,
          cancelledAmount: 0,
          completedAmount: 0,
        };

        myOrders.forEach((order: any) => {
          const amount = parseFloat(order.totalAmount || "0");
          stats.totalAmount += amount;

          switch (order.status) {
            case "confirmed":
              stats.confirmed++;
              stats.confirmedAmount += amount;
              break;
            case "cancelled":
              stats.cancelled++;
              stats.cancelledAmount += amount;
              break;
            case "completed":
              stats.completed++;
              stats.completedAmount += amount;
              break;
          }
        });

        setOrderStats(stats);
      } catch (err) {
        console.error("Error fetching orders:", err);
      }
    };

    fetchOrders();
  }, [userId]);

  const statusCards = [
    {
      icon: BsClipboard2Fill,
      status: "Total Orders",
      count: orderStats.total,
      amount: orderStats.totalAmount.toLocaleString("en-BD"),
    },
    {
      icon: FaClipboardCheck,
      status: "Confirmed Orders",
      count: orderStats.confirmed,
      amount: orderStats.confirmedAmount.toLocaleString("en-BD"),
    },
    {
      icon: BsClipboardXFill,
      status: "Cancelled Orders",
      count: orderStats.cancelled,
      amount: orderStats.cancelledAmount.toLocaleString("en-BD"),
    },
    {
      icon: BsCheckCircleFill,
      status: "Completed Orders",
      count: orderStats.completed,
      amount: orderStats.completedAmount.toLocaleString("en-BD"),
    },
  ];

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">My Order List</h3>

      {/* Responsive Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {statusCards.map((card, idx) => {
          const IconComponent = card.icon;
          const isSelected = selectedIndex === idx;

          return (
            <motion.div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelectedIndex(idx);
              }}
              className={`cursor-pointer p-3 sm:w-52 border rounded-md shadow-[2px_2px_8px_rgba(0,0,0,0.08)] flex flex-col items-center transition duration-300 ${
                isSelected ? "text-white" : "bg-white text-black"
              }`}
              style={isSelected ? { backgroundColor: COLORS.accent } : {}}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileTap="tap"
              custom={idx}
            >
              <IconComponent
                className={`text-2xl mb-2 ${
                  isSelected ? "text-white" : ""
                }`}
                style={!isSelected ? { color: COLORS.accent } : {}}
              />
              <h4 className="text-sm">{card.status}</h4>
              <p className="text-xs mt-1">({card.count})</p>
              <p className="text-sm font-semibold mt-2">Tk. {card.amount}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Search + Filter (Mobile Responsive) */}
      {/* <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-4">
        <div className="relative w-3/4 sm:w-[400px]">
          <input
            type="text"
            placeholder="Search Product"
            className="w-full px-4 py-3 rounded-sm text-sm shadow-[0_2px_6px_rgba(0,0,0,0.2)] dark:bg-gray-700 dark:text-white"
          />
          <BsSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#FA8C01]" />
        </div>

        <button className="p-2 sm:px-8 sm:py-2 sm:ml-2 ml-auto w-auto flex items-center justify-center border border-[#FA8C01] text-[#FA8C01] bg-white hover:bg-orange-50 transition">
          <BsSliders />
          <div className="hidden sm:inline ml-2">Filter</div>
        </button>
      </div> */}

      {/* Responsive Table Wrapper */}
      <div className="overflow-x-auto border rounded-md shadow-sm p-4">
        <table className="min-w-full table-auto text-sm border-separate border-spacing-y-4">
          <thead>
            <tr className="dark:bg-gray-600">
              {/* <th className="px-4 py-2 text-left whitespace-nowrap">
                <input type="checkbox" className="mr-2" />
                Order ID
              </th> */}
              <th className="px-4 py-2 text-left whitespace-nowrap">
                Order Date
              </th>
              <th className="px-4 py-2 text-left whitespace-nowrap">Price</th>
              <th className="px-4 py-2 text-left whitespace-nowrap">Details</th>
              <th className="px-4 py-2 text-left whitespace-nowrap">Status</th>
              <th className="px-4 py-2 text-left whitespace-nowrap">Access</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {orders.length > 0 ? (
                orders.map((order: any, index: number) => (
                  <motion.tr
                    key={order.id || index}
                    className="border-b"
                    variants={rowVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                  >
                    {/* <td className="px-4 py-2 whitespace-nowrap">
                      <input type="checkbox" className="mr-2" />
                      {order.orderId || `#${order.id}`}
                    </td> */}
                    <td className="px-4 py-2 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleString("en-US", {
                        weekday: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      BDT {order.totalAmount}
                    </td>
                    <td className="px-4 py-2">
                      {order.items?.length > 0
                        ? order.items
                            .map(
                              (item: any) =>
                                `${item?.product?.title} (x ${item.quantity})`
                            )
                            .join(", ")
                        : "No items found"}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <span
                        className={`text-center rounded-sm px-3 py-1 block w-full ${
                          order.status === "completed"
                            ? "bg-[#DBFCD5] text-[#347928]"
                            : order.status === "pending"
                              ? "bg-[#FDDCFA] text-[#BB11AA]"
                              : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsPreviewOpen(true);
                        }}
                        className="bg-white text-blue-600 border border-blue-300 rounded-sm px-2 py-1 flex items-center gap-1"
                      >
                        <BsEye />
                        Preview
                      </button>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-4">
                    No orders found.
                  </td>
                </tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>
        {isPreviewOpen && selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white p-6 rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
              <button
                onClick={() => {
                  setIsPreviewOpen(false);
                  setSelectedOrder(null);
                }}
                className="absolute top-2 right-2 text-gray-600 hover:text-red-500"
              >
                ✖
              </button>
              <h2 className="text-lg font-semibold mb-4">Order Preview</h2>

              <div className="space-y-2 text-sm">
                <p>
                  <strong>Order ID:</strong>{" "}
                  {selectedOrder.orderId || selectedOrder.id}
                </p>
                <p>
                  <strong>Receiver:</strong> {selectedOrder.receiverName}
                </p>
                <p>
                  <strong>Address:</strong> {selectedOrder.address}
                </p>
                <p>
                  <strong>Status:</strong> {selectedOrder.status}
                </p>
                <p>
                  <strong>Total Amount:</strong> BDT {selectedOrder.totalAmount}
                </p>
                <p>
                  <strong>Ordered At:</strong>{" "}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>

                <div>
                  <strong>Items:</strong>
                  <ul className="list-disc ml-5">
                    {selectedOrder.items?.map((item: any, i: number) => (
                      <li key={i}>
                        {item.productName} - {item.quantity} pcs
                      </li>
                    )) || <li>No items found</li>}
                  </ul>
                </div>
              </div>

              <div className="mt-6 text-right">
                <button
                  onClick={() => generateOrderPDF(selectedOrder)}
                  className="hover:bg-orange-500 text-white px-4 py-2 rounded"
                  style={{ backgroundColor: COLORS.accent }}
                >
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
