"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type Props = {
  theme: string;
};

export default function ToastProvider({ theme }: Props) {
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      closeOnClick
      pauseOnHover
      draggable
      theme={theme === "dark" ? "dark" : "light"}
      toastStyle={{
        background: `linear-gradient(135deg, #4b1c01, #a94e00, #fa8c01)`,
        color: "#fffaf0",
        fontWeight: 600,
        borderRadius: "14px",
        boxShadow: "0 10px 30px rgba(250, 140, 1, 0.3)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        padding: "1rem 1.5rem",
        fontSize: "1rem",
        lineHeight: "1.6",
      }}
    />
  );
}
