"use client";

import { useEffect, useState } from "react";
import { FaClipboardCheck } from "react-icons/fa";
import {
  BsCheckCircleFill,
  BsClipboard2Fill,
  BsClipboard2PlusFill,
  BsClipboardXFill,
} from "react-icons/bs";
import { MdLocalShipping } from "react-icons/md";
import { motion } from "framer-motion";
import { baseUrl } from "@/utils/constant";
import { parseCookies } from "nookies";

// ✅ Define keys and icons with explicit types
type StatusKey =
  | "total"
  | "pending"
  | "confirmed"
  | "shipped"
  | "cancelled"
  | "completed";

type SummaryData = {
  [key in StatusKey]: {
    count: number;
    amount: number;
  };
};

const statusList: { key: StatusKey; label: string; icon: React.ElementType }[] =
  [
    { key: "total", label: "Total Orders", icon: BsClipboard2Fill },
    { key: "pending", label: "New Orders", icon: BsClipboard2PlusFill },
    { key: "confirmed", label: "Confirmed Orders", icon: FaClipboardCheck },
    { key: "shipped", label: "Shipped Orders", icon: MdLocalShipping },
    { key: "cancelled", label: "Cancelled Orders", icon: BsClipboardXFill },
    { key: "completed", label: "Completed Orders", icon: BsCheckCircleFill },
  ];

export default function Dashboard() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const cookies = parseCookies();
  const user = cookies.user ? JSON.parse(cookies.user) : null;
  const currentAgentId = Number(user?.id);

  // ✅ Create initial summary object
  const summary: SummaryData = {
    total: { count: 0, amount: 0 },
    pending: { count: 0, amount: 0 },
    confirmed: { count: 0, amount: 0 },
    shipped: { count: 0, amount: 0 },
    cancelled: { count: 0, amount: 0 },
    completed: { count: 0, amount: 0 },
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${baseUrl}/api/order`);
        const data = await res.json();
        const filtered = data?.data?.filter((order: any) =>
          order.items?.some(
            (item: any) => item.product?.store?.owner?.id === currentAgentId
          )
        );
        setOrders(filtered || []);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoading(false);
      }
    };

    if (currentAgentId) {
      fetchOrders();
    }
  }, [currentAgentId]);

  // ✅ Safely populate summary
  orders.forEach((order) => {
    const status = (order.status || "").toLowerCase() as StatusKey;
    const amount = Number(order.totalAmount) || 0;

    summary.total.count += 1;
    summary.total.amount += amount;

    if (status in summary) {
      summary[status].count += 1;
      summary[status].amount += amount;
    }
  });

  const formatNumber = (num: number) =>
    num.toLocaleString(undefined, { maximumFractionDigits: 2 });

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">Summary</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {statusList.map(({ key, label, icon: IconComponent }, idx) => {
          const isSelected = selectedIndex === idx;
          const count = summary[key].count;
          const amount = summary[key].amount;

          return (
            <motion.div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelectedIndex(idx);
              }}
              className={`cursor-pointer p-3 sm:w-52 border rounded-md shadow-[2px_2px_8px_rgba(0,0,0,0.08)] flex flex-col items-center transition duration-300 ${
                isSelected ? "bg-[#FA8C01] text-white" : "bg-white text-black"
              }`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 4px 15px rgba(250, 140, 1, 0.4)",
              }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <IconComponent
                className={`text-2xl mb-2 ${
                  isSelected ? "text-white" : "text-[#FA8C01]"
                }`}
              />
              <h4 className="text-sm">{label}</h4>
              <p className="text-xs mt-1">({count})</p>
              <p className="text-sm font-semibold mt-2">
                Tk. {formatNumber(amount)}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
