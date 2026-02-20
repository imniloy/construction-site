"use client";

import { useEffect, useMemo, useState } from "react";
import { CartItem } from "@/store/cartSlice"; // reuse type
import { COLORS } from "@/config/colors";
import { motion, AnimatePresence } from "framer-motion";
import { FaTrashAlt } from "react-icons/fa";
import { BsCartFill } from "react-icons/bs";
import Image from "next/image";
import { toast } from "react-toastify";
import { baseUrl } from "@/utils/constant";
import { createPortal } from "react-dom";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  userId: number | null;
  cartItems: CartItem[];
  onIncrease: (productId: number) => void;
  onDecrease: (productId: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
};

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

export default function CartModal({
  isOpen,
  onClose,
  userId,
  cartItems,
  onIncrease,
  onDecrease,
  onRemove,
  onClear,
}: Props) {
  const [csrfToken, setCsrfToken] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [receiverMobile, setReceiverMobile] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState("cash_on_delivery");

  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [thanas, setThanas] = useState([]);

  const [selectedDivision, setSelectedDivision] = useState<number | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<number | null>(null);
  const [selectedThana, setSelectedThana] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [div, dist, th] = await Promise.all([
          fetch(`${baseUrl}/api/division`).then((r) => r.json()),
          fetch(`${baseUrl}/api/district`).then((r) => r.json()),
          fetch(`${baseUrl}/api/thana`).then((r) => r.json()),
        ]);
        setDivisions(div.data || []);
        setDistricts(dist.data || []);
        setThanas(th.data || []);
      } catch {
        toast.error("Location data load failed");
      }
    };
    if (isOpen) fetchData();
  }, [isOpen]);

  useEffect(() => {
    const fetchCsrf = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/csrf-token`, {
          credentials: "include",
        });
        const data = await res.json();
        setCsrfToken(data.csrfToken);
      } catch {
        toast.error("CSRF token error.");
      }
    };
    if (isOpen) fetchCsrf();
  }, [isOpen]);

  const totalAmount = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.quantity * (item.price || 0),
        0
      ),
    [cartItems]
  );

  const handleCheckout = async () => {
    if (!receiverName || !receiverMobile || !address)
      return toast.error("All shipping fields are required.");

    const order = {
      userId,
      items: cartItems.map(({ productId, quantity }) => ({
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
    };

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

      if (!res.ok) throw new Error("Order failed");

      onClear();
      toast.success("Order placed!");
      onClose();
    } catch {
      toast.error("Order failed.");
    }
  };

  useEffect(() => {}, [selectedDivision, selectedDistrict, selectedThana]);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-4xl h-[90vh] overflow-y-auto p-6 relative"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <button
              onClick={onClose}
              className="absolute top-2 right-3 text-gray-600 dark:text-gray-200 text-xl"
            >
              ×
            </button>

            <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
              Your Cart
            </h2>

            {cartItems.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-300">
                Cart is empty.
              </p>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  {cartItems.map((item) => (
                    <motion.div
                      key={item.productId}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="flex bg-white dark:bg-gray-800 border rounded shadow"
                    >
                      <div className="relative w-32 h-32">
                        <Image
                          src={item.image || "/placeholder.png"}
                          alt={item.title || "Product"}
                          fill
                          className="object-cover rounded-l"
                        />
                      </div>
                      <div className="flex-1 p-4 flex flex-col justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                            {item.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Tk {item.price}
                          </p>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => onDecrease(item.productId)}
                              className="px-2 py-1 text-xl bg-gray-200 rounded disabled:opacity-50"
                              disabled={item.quantity === 1}
                            >
                              -
                            </button>
                            <motion.span
                              key={item.quantity} // re-trigger animation on quantity change
                              initial={{ scale: 1 }}
                              animate={{ scale: [1.2, 1] }}
                              transition={{ duration: 0.2 }}
                            >
                              {item.quantity}
                            </motion.span>
                            <button
                              onClick={() => onIncrease(item.productId)}
                              className="px-2 py-1 text-xl bg-gray-200 rounded"
                            >
                              +
                            </button>
                          </div>
                          <div className="flex items-center space-x-4">
                            <p className="font-semibold" style={{ color: COLORS.error }}>
                              Tk {item.quantity * (item.price || 0)}
                            </p>
                            <button
                              onClick={() => onRemove(item.productId)}
                              className="text-red-500"
                            >
                              <FaTrashAlt />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                    Shipping Info
                  </h3>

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
                    onChange={(e) =>
                      setSelectedDivision(Number(e.target.value))
                    }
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
                    onChange={(e) =>
                      setSelectedDistrict(Number(e.target.value))
                    }
                    className="w-full p-2 border rounded dark:bg-gray-700 dark:text-white"
                  >
                    <option value="">Select District</option>
                    {districts.map((dist: any) => (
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
                    {thanas.map((th: any) => (
                      <option key={th.id} value={th.id}>
                        {th.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-6 space-y-2">
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                    Order Summary
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    Items: {cartItems.length}
                  </p>
                  <p className="font-semibold" style={{ color: COLORS.error }}>
                    Total: Tk {totalAmount}
                  </p>

                  <motion.button
                    onClick={handleCheckout}
                    className="w-full text-white px-4 py-2 rounded hover:bg-orange-600"
                    style={{ backgroundColor: COLORS.accent }}
                    whileTap={buttonTap}
                    whileHover={buttonHover}
                  >
                    Place Order
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.getElementById("modal-root")!
  );
}
