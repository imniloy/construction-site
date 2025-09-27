"use client";

import { useEffect, useState } from "react";
import { BsEye } from "react-icons/bs";
import { baseUrl } from "@/utils/constant";
import { parseCookies } from "nookies";

const statusOptions = ["pending", "confirmed", "cancelled", "completed"];

export default function AgentOrderManager() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const cookies = parseCookies();
  const user = cookies.user ? JSON.parse(cookies.user) : null;
  const currentAgentId = Number(user?.id);

  const filteredOrders = orders.filter((order) =>
    order.items?.some(
      (item: any) => item.product?.store?.owner?.id === currentAgentId
    )
  );

  // 🔄 Fetch all orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/order`);
        const data = await res.json();
        setOrders(data?.data || []);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      }
    };

    fetchOrders();
  }, []);

  // ✅ Handle status update
  const handleStatusUpdate = async () => {
    if (!selectedOrder || !newStatus) return;

    try {
      setIsUpdating(true);
      setMessage("");

      const res = await fetch(
        `${baseUrl}/api/order/${selectedOrder.id}/status`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!res.ok) throw new Error("Failed to update status");

      // 🔄 Update local state
      const updatedOrders = orders.map((order) =>
        order.id === selectedOrder.id ? { ...order, status: newStatus } : order
      );
      setOrders(updatedOrders);
      setSelectedOrder({ ...selectedOrder, status: newStatus });
      setMessage("Status updated successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Failed to update status. Try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">📦 Agent Order Manager</h1>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm border-separate border-spacing-y-2">
          <thead>
            <tr className="bg-gray-100">
              <th className="px-4 py-2 text-left">Order ID</th>
              <th className="px-4 py-2 text-left">Receiver</th>
              <th className="px-4 py-2 text-left">Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order: any) => (
                <tr
                  key={order.id}
                  className="bg-white shadow-sm hover:shadow rounded"
                >
                  <td className="px-4 py-2">
                    {order.orderId || `#${order.id}`}
                  </td>
                  <td className="px-4 py-2">{order.receiverName}</td>
                  <td className="px-4 py-2">BDT {order.totalAmount}</td>
                  <td className="px-4 py-2 capitalize">{order.status}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setNewStatus(order.status);
                        setMessage("");
                        setIsModalOpen(true);
                      }}
                      className="flex items-center gap-1 text-blue-600 border px-3 py-1 rounded hover:bg-blue-50"
                    >
                      <BsEye />
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-4 text-gray-500">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 🪟 Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto relative">
            <button
              onClick={() => {
                setIsModalOpen(false);
                setSelectedOrder(null);
              }}
              className="absolute top-3 right-3 text-gray-600 hover:text-red-500"
            >
              ✖
            </button>

            <h2 className="text-xl font-bold mb-4">Order Details</h2>

            <div className="space-y-2 text-sm">
              <p>
                <strong>Order ID:</strong>{" "}
                {selectedOrder.orderId || selectedOrder.id}
              </p>
              <p>
                <strong>Receiver Name:</strong> {selectedOrder.receiverName}
              </p>
              <p>
                <strong>Address:</strong> {selectedOrder.address}
              </p>
              <p>
                <strong>Phone:</strong> {selectedOrder.phoneNumber}
              </p>
              <p>
                <strong>Note:</strong> {selectedOrder.note || "N/A"}
              </p>
              <p>
                <strong>Total Amount:</strong> BDT {selectedOrder.totalAmount}
              </p>
              <p>
                <strong>Current Status:</strong>{" "}
                <span className="capitalize">{selectedOrder.status}</span>
              </p>
              <p>
                <strong>Ordered At:</strong>{" "}
                {new Date(selectedOrder.createdAt).toLocaleString()}
              </p>
              <div>
                <strong>Items:</strong>
                <ul className="list-disc ml-5 mt-1">
                  {selectedOrder.items?.map((item: any, i: number) => (
                    <li key={i}>
                      {item.product?.title || item.productName} —{" "}
                      {item.quantity} pcs
                    </li>
                  )) || <li>No items found</li>}
                </ul>
              </div>
            </div>

            {/* 🔄 Status Update Controls */}
            <div className="mt-6">
              <label className="block font-medium text-sm mb-2">
                Change Order Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="border rounded px-3 py-2 w-full"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                onClick={handleStatusUpdate}
                disabled={isUpdating || newStatus === selectedOrder.status}
                className="mt-4 bg-[#FA8C01] text-white px-5 py-2 rounded hover:bg-orange-600 disabled:opacity-50"
              >
                {isUpdating ? "Updating..." : "Update Status"}
              </button>

              {message && (
                <p className="mt-2 text-sm text-center text-gray-700">
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
