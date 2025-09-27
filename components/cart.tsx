"use client";

import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  removeFromCart,
  syncCartFromStorage,
  clearCart,
  increaseQuantity,
  decreaseQuantity,
  updateCartItemConversation,
  CartItem,
} from "@/store/cartSlice";
import { FaTrashAlt } from "react-icons/fa";
import Image from "next/image";
import { BsCartFill } from "react-icons/bs";
import { parseCookies } from "nookies";
import { toast } from "react-toastify";
import { baseUrl } from "@/utils/constant";
import { motion, AnimatePresence } from "framer-motion";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 30 },
  },
  exit: { opacity: 0, y: 20, transition: { duration: 0.2 } },
};

const buttonTap = { scale: 0.95 };
const buttonHover = { scale: 1.05, transition: { duration: 0.2 } };

export default function Cart() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.items);
  const [hasMounted, setHasMounted] = useState(false);

  const cookies = parseCookies();
  const userCookie = cookies["user"];
  const userId = userCookie ? JSON.parse(userCookie).id : null;
  const [csrfToken, setCsrfToken] = useState("");
  const [deliveryType, setDeliveryType] = useState("cash_on_delivery");

  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [thanas, setThanas] = useState([]);

  const [selectedDivision, setSelectedDivision] = useState<number | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<number | null>(null);
  const [selectedThana, setSelectedThana] = useState<number | null>(null);

  const [receiverName, setReceiverName] = useState("");
  const [receiverMobile, setReceiverMobile] = useState("");
  const [address, setAddress] = useState("");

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

  // Sync cart for current user or guest
  useEffect(() => {
    if (hasMounted) {
      dispatch(syncCartFromStorage({ userId }));
    }
  }, [dispatch, userId, hasMounted]);

  const totalAmount = useMemo(() => {
    return cart.reduce(
      (sum, item) => sum + item.quantity * (item.price || 0),
      0
    );
  }, [cart]);

  const handleCheckout = async () => {
    if (!userId || cart.length === 0) {
      toast.error("Please log in to place an order.");
      return;
    }

    if (
      !receiverName ||
      !receiverMobile || // ✅ Add this check
      !address
    ) {
      toast.error("Please fill all shipping details.");
      return;
    }

    const order = {
      userId,
      items: cart.map(({ productId, quantity }) => ({
        productId,
        quantity,
      })),
      receiverName,
      receiverMobile,
      address,
      divisionId: selectedDivision,
      districtId: selectedDistrict,
      thanaId: selectedThana,
      deliveryType,
      conversationId: null, // optional
    };

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    try {
      const res = await fetch(`${baseUrl}/api/order`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify(order),
      });

      if (!res.ok) throw new Error("Failed to place order");

      dispatch(clearCart({ userId }));
      toast.success("Order placed successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error("Order failed. Please try again.");
    }
  };

  useEffect(() => {
    console.log("👤 Logged-in user ID:", userId ?? "guest");
    console.log("🛒 Cart items:", cart);

    cart.forEach((item) => {
      console.log(
        `➡️ Product ID: ${item.productId}, Title: ${item.title}, Quantity: ${item.quantity}`
      );
    });
  }, [cart, userId]);

  const handleChatWithSeller = async (item: CartItem) => {
    if (!userId) {
      toast.error("Please log in to start a conversation.");
      return;
    }

    console.log(item);

    const ownerId = item.store?.ownerId;
    const ownerType = item.store?.ownerType;
    if (!ownerId || !ownerType) {
      toast.error("Seller info not available.");
      return;
    }

    try {
      const res = await fetch(`${baseUrl}/create-conversation`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          user1Id: Number(userId),
          userType1: "user",
          user2Id: ownerId,
          userType2: "agent",
        }),
      });

      const json = await res.json();
      if (json.status === "success" && json.data?.id) {
        dispatch(
          updateCartItemConversation({
            userId,
            productId: item.productId,
            conversationId: json.data.id,
          })
        );
        window.location.href = `/chat/${json.data.id}`;
      } else {
        toast.error("Could not create or retrieve conversation.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error starting conversation.");
    }
  };

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    <div className="space-y-6">
      {cart.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-300">
          Your cart is empty.
        </p>
      ) : (
        <>
          <AnimatePresence>
            <motion.div layout className="space-y-4">
              {cart.map((item) => (
                <motion.div
                  key={item.productId}
                  layout
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="relative flex flex-col md:flex-row bg-white dark:bg-gray-800 border dark:border-gray-700 rounded shadow overflow-hidden"
                >
                  <div className="absolute top-2 right-2 bg-[#FA8C01] text-white p-2 rounded-full cursor-pointer z-10">
                    <BsCartFill />
                  </div>

                  <div className="relative w-full md:w-2/5 h-40 bg-gray-300 dark:bg-gray-600 rounded-lg sm:ml-4 sm:my-4">
                    <Image
                      src={item.image || "/interior.png"}
                      alt={item.title || "Product"}
                      fill
                      className="object-cover sm:rounded-lg"
                    />
                  </div>

                  <div className="relative p-4 w-full flex flex-col justify-between rounded-md shadow-sm bg-white dark:bg-gray-900">
                    <div>
                      <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-gray-100">
                        {item.title}
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                        Price: Tk {item.price}
                      </p>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border rounded px-2 py-1 space-x-3">
                          <motion.button
                            onClick={() =>
                              dispatch(
                                decreaseQuantity({
                                  userId,
                                  productId: item.productId,
                                })
                              )
                            }
                            disabled={item.quantity === 1}
                            className={`text-lg font-bold text-[#FA8C01] hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded transition ${
                              item.quantity === 1
                                ? "opacity-50 cursor-not-allowed"
                                : ""
                            }`}
                            whileTap={
                              item.quantity !== 1 ? buttonTap : undefined
                            }
                            whileHover={
                              item.quantity !== 1 ? buttonHover : undefined
                            }
                            aria-label={`Decrease quantity of ${item.title}`}
                          >
                            −
                          </motion.button>
                          <span className="text-md font-semibold text-gray-700 dark:text-gray-200">
                            {item.quantity}
                          </span>
                          <motion.button
                            onClick={() =>
                              dispatch(
                                increaseQuantity({
                                  userId,
                                  productId: item.productId,
                                })
                              )
                            }
                            className="text-lg font-bold text-[#FA8C01] hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded transition"
                            whileTap={buttonTap}
                            whileHover={buttonHover}
                            aria-label={`Increase quantity of ${item.title}`}
                          >
                            +
                          </motion.button>
                        </div>

                        <p className="text-md font-bold text-[#D2153D] dark:text-[#D2153D]">
                          Total: Tk {item.quantity * (item.price || 0)}
                        </p>
                      </div>

                      <motion.button
                        className="mt-3 text-sm px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                        onClick={() => handleChatWithSeller(item)}
                        whileTap={buttonTap}
                        whileHover={buttonHover}
                      >
                        Chat with Seller
                      </motion.button>
                    </div>

                    <div className="flex justify-end mt-3 sm:absolute sm:bottom-2 sm:right-2 sm:mt-0">
                      <motion.button
                        className="bg-[#FFD8A7] text-[#878686] p-2 rounded-sm shadow-md hover:bg-[#fcd9b6] transition"
                        onClick={() =>
                          dispatch(
                            removeFromCart({
                              userId,
                              productId: item.productId,
                            })
                          )
                        }
                        whileTap={buttonTap}
                        whileHover={buttonHover}
                        aria-label={`Remove ${item.title} from cart`}
                      >
                        <FaTrashAlt />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="space-y-4 p-4 bg-white dark:bg-gray-800 border rounded shadow">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              Shipping Information
            </h2>

            <input
              type="text"
              placeholder="Receiver Name"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            />

            <input
              type="text"
              placeholder="Receiver Mobile"
              value={receiverMobile}
              onChange={(e) => setReceiverMobile(e.target.value)}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            />

            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            />

            <select
              value={deliveryType}
              onChange={(e) => setDeliveryType(e.target.value)}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            >
              <option value="home_delivery">Home Delivery</option>
              <option value="pickup">Pickup</option>
            </select>

            <select
              value={selectedDivision ?? ""}
              onChange={(e) => setSelectedDivision(Number(e.target.value))}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Division</option>
              {divisions.map((div: any) => (
                <option key={div.id} value={div.id}>
                  {div.name}
                </option>
              ))}
            </select>

            <select
              value={selectedDistrict ?? ""}
              onChange={(e) => setSelectedDistrict(Number(e.target.value))}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select District</option>
              {districts
                // .filter((dist: any) => dist.divisionId === selectedDivision)
                .map((dist: any) => (
                  <option key={dist.id} value={dist.id}>
                    {dist.name}
                  </option>
                ))}
            </select>

            <select
              value={selectedThana ?? ""}
              onChange={(e) => setSelectedThana(Number(e.target.value))}
              className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
            >
              <option value="">Select Thana</option>
              {thanas
                // .filter((th: any) => th.districtId === selectedDistrict)
                .map((th: any) => (
                  <option key={th.id} value={th.id}>
                    {th.name}
                  </option>
                ))}
            </select>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="p-4 bg-white dark:bg-gray-800 border rounded shadow space-y-4"
          >
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              Order Summary
            </h2>
            <p className="text-md text-gray-700 dark:text-gray-300">
              Items: {cart.length}
            </p>
            <p className="text-md font-semibold text-[#D2153D]">
              Total: Tk {totalAmount}
            </p>

            <motion.button
              onClick={handleCheckout}
              className="bg-[#FA8C01] text-white px-6 py-2 rounded hover:bg-orange-600 transition"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              aria-label="Place Order"
            >
              Place Order
            </motion.button>
          </motion.div>
        </>
      )}
    </div>
  );
}
