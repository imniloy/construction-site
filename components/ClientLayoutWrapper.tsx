"use client";

import { useEffect, useState, useRef } from "react";
import { parseCookies } from "nookies";
import { Navbar } from "@/components/navbar";
import Footer from "@/components/footer";
import ToastProvider from "@/components/toastProvider";
import NextLink from "next/link";
import { FaEnvelope } from "react-icons/fa";
import Spinner from "@/components/Spinner";
import { useRouter } from "next/navigation";
import { COLORS } from "@/config/colors";

export default function ClientLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<string | null>(null);
  const effectRan = useRef(false);
  const router = useRouter();

  useEffect(() => {
    if (effectRan.current) return;
    effectRan.current = true;

    const cookies = parseCookies();
    setTheme(cookies.theme || "light");
  }, []);

  const handleEnvelopeClick = () => {
    const cookies = parseCookies();
    const userCookie = cookies.user;

    if (!userCookie || userCookie === "undefined") {
      router.push("/login");
    } else {
      router.push("/all-chats");
    }
  };

  if (!theme) return <Spinner />;

  return (
    <>
      <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
        <Navbar />
        <main className="w-full max-w-[1280px] mx-auto px-4 py-6 flex-grow">
          {children}
        </main>
        <Footer />
      </div>

      <ToastProvider theme={theme} />

      {/* Envelope Button */}
      <button
        onClick={handleEnvelopeClick}
        title="Message Us"
        className="fixed bottom-6 right-6 z-50 rounded-full bg-white dark:bg-gray-700 dark:text-white p-4 shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 hover:shadow-2xl"
        style={{ color: COLORS.accent }}
      >
        <FaEnvelope className="text-2xl" />
      </button>
    </>
  );
}
