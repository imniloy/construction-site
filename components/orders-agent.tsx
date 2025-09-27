"use client";
import { useState } from "react";
import { FaClipboardCheck } from "react-icons/fa";
import {
  BsCheckCircleFill,
  BsClipboard2Fill,
  BsClipboard2PlusFill,
  BsClipboardXFill,
  BsSearch,
  BsSliders,
} from "react-icons/bs";
import { MdLocalShipping } from "react-icons/md";
import { HiOutlineDownload, HiOutlineUpload } from "react-icons/hi";

const myOrders = [
  {
    icon: BsClipboard2Fill,
    status: "Total Orders",
    count: 250,
    amount: "4,25,456",
  },
  {
    icon: BsClipboard2PlusFill,
    status: "New Orders",
    count: 50,
    amount: "25,456",
  },
  {
    icon: MdLocalShipping,
    status: "Shipped Orders",
    count: 50,
    amount: "25,456",
  },
  {
    icon: FaClipboardCheck,
    status: "Confirmed Orders",
    count: 50,
    amount: "25,456",
  },
  {
    icon: BsClipboardXFill,
    status: "Cancelled Orders",
    count: 0,
    amount: "0",
  },
  {
    icon: BsCheckCircleFill,
    status: "Completed Orders",
    count: 50,
    amount: "25,456",
  },
];

export default function Orders() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">My Order List</h3>

      {/* Responsive Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {myOrders.map((order, idx) => {
          const IconComponent = order.icon;
          const isSelected = selectedIndex === idx;

          return (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelectedIndex(idx);
              }}
              className={`cursor-pointer p-3 sm:w-52 border rounded-md shadow-[2px_2px_8px_rgba(0,0,0,0.08)] flex flex-col items-center transition duration-300 ${
                isSelected ? "bg-[#FA8C01] text-white" : "bg-white text-black"
              }`}
            >
              <IconComponent
                className={`text-2xl mb-2 ${
                  isSelected ? "text-white" : "text-[#FA8C01]"
                }`}
              />
              <h4 className="text-sm">{order.status}</h4>
              <p className="text-xs mt-1">({order.count})</p>
              <p className="text-sm font-semibold mt-2">Tk. {order.amount}</p>
            </div>
          );
        })}
      </div>

      {/* Search + Filter (Mobile Responsive) */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-4">
        {/* Search Input with Icon */}
        <div className="relative w-3/4 sm:w-[400px]">
          <input
            type="text"
            placeholder="Search Product"
            className="w-full px-4 py-3 rounded-sm text-sm shadow-[0_2px_6px_rgba(0,0,0,0.2)] dark:bg-gray-700 dark:text-white"
          />
          <BsSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#FA8C01]" />
        </div>

        {/* Filter Button */}
        <button className="p-2 sm:px-8 sm:py-2 sm:ml-2 ml-auto w-auto flex items-center justify-center border border-[#FA8C01] text-[#FA8C01] bg-white hover:bg-orange-50 transition">
          <BsSliders />
          <div className="hidden sm:inline ml-2">Filter</div>
        </button>
      </div>

      {/* Responsive Table Wrapper */}
      <div className="overflow-x-auto border rounded-md shadow-sm p-4">
        <table className="min-w-full table-auto text-sm border-separate border-spacing-y-4">
          <thead>
            <tr className="dark:bg-gray-600">
              <th className="px-4 py-2 text-left whitespace-nowrap">
                <input type="checkbox" className="mr-2" />
                Order ID
              </th>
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
            <tr className="border-b">
              <td className="px-4 py-2 whitespace-nowrap">
                <input type="checkbox" className="mr-2" />
                12585689
              </td>
              <td className="px-4 py-2 whitespace-nowrap">Sun, 10:00 PM</td>
              <td className="px-4 py-2 whitespace-nowrap">BDT 52,758</td>
              <td className="px-4 py-2">
                Etiam facilisis, ante ac venenatis ultrices
              </td>
              <td className="px-4 py-2 whitespace-nowrap">
                <span className="bg-[#DBFCD5] text-[#347928] text-center rounded-sm px-3 py-1 block w-full">
                  Paid
                </span>
              </td>
              <td className="px-4 py-2 whitespace-nowrap">
                <div className="flex gap-2">
                  <button
                    className="bg-white text-gray-600 font-semibold rounded-sm px-3 py-1 flex items-center gap-1"
                    style={{
                      boxShadow:
                        "0 -2px 4px rgba(0, 0, 0, 0.1), -2px 0 4px rgba(0, 0, 0, 0.1), 2px 0 4px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <HiOutlineDownload className="w-4 h-4 text-gray-600 font-semibold" />
                    PDF
                  </button>

                  <button
                    className="bg-white text-[#FA8C01] font-semibold rounded-sm px-3 py-1 flex items-center gap-1"
                    style={{
                      boxShadow:
                        "0 -2px 4px rgba(0, 0, 0, 0.1), -2px 0 4px rgba(0, 0, 0, 0.1), 2px 0 4px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <HiOutlineUpload className="w-4 h-4 text-[#FA8C01] font-semibold" />
                    CSV
                  </button>
                </div>
              </td>
            </tr>
            <tr className="border-b">
              <td className="px-4 py-2 whitespace-nowrap">
                <input type="checkbox" className="mr-2" />
                12585689
              </td>
              <td className="px-4 py-2 whitespace-nowrap">Sun, 10:00 PM</td>
              <td className="px-4 py-2 whitespace-nowrap">BDT 52,758</td>
              <td className="px-4 py-2">
                Etiam facilisis, ante ac venenatis ultrices
              </td>
              <td className="px-4 py-2 whitespace-nowrap">
                <span className="bg-[#FDDCFA] text-[#BB11AA] text-center rounded-sm px-3 py-1 block w-full">
                  Processing
                </span>
              </td>
              <td className="px-4 py-2 whitespace-nowrap">
                <div className="flex gap-2">
                  <button
                    className="bg-white text-gray-600 font-semibold rounded-sm px-3 py-1 flex items-center gap-1"
                    style={{
                      boxShadow:
                        "0 -2px 4px rgba(0, 0, 0, 0.1), -2px 0 4px rgba(0, 0, 0, 0.1), 2px 0 4px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <HiOutlineDownload className="w-4 h-4 text-gray-600 font-semibold" />
                    PDF
                  </button>

                  <button
                    className="bg-white text-[#FA8C01] font-semibold rounded-sm px-3 py-1 flex items-center gap-1"
                    style={{
                      boxShadow:
                        "0 -2px 4px rgba(0, 0, 0, 0.1), -2px 0 4px rgba(0, 0, 0, 0.1), 2px 0 4px rgba(0, 0, 0, 0.1)",
                    }}
                  >
                    <HiOutlineUpload className="w-4 h-4 text-[#FA8C01] font-semibold" />
                    CSV
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
