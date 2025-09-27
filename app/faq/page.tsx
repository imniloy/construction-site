"use client";

import { baseUrl } from "@/utils/constant";
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FAQ {
  id: number;
  question: string;
  answer: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

const arrowDown = (
  <svg
    className="w-6 h-6 text-[#FA8C01]"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
  </svg>
);

const SkeletonFAQ = () => {
  return (
    <div className="space-y-5 max-w-3xl mx-auto px-6 py-10">
      {[...Array(3)].map((_, idx) => (
        <div
          key={idx}
          className="border-2 border-gray-300 rounded-2xl shadow-md overflow-hidden p-6"
        >
          <div className="h-6 bg-gray-300 rounded w-3/4 mb-4 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6 mt-2 animate-pulse"></div>
        </div>
      ))}
    </div>
  );
};

const containerVariants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.25, // slower stagger for better visibility
      delayChildren: 0.3,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: -50, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 120,
      damping: 20,
      mass: 0.8,
    },
  },
};

const FaqPage = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/FAQ`);
        if (!res.ok) throw new Error("Failed to fetch FAQs");
        const json = await res.json();
        if (json.success) {
          setFaqs(json.data.filter((faq: FAQ) => faq.active));
        } else {
          throw new Error(json.message || "Failed to load FAQs");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFaqs();
  }, []);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) return <SkeletonFAQ />;

  if (error)
    return (
      <div className="text-center text-red-600 mt-10 text-lg font-semibold">
        Error loading FAQs: {error}
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-extrabold mb-10 text-center text-[#FA8C01]">
        Frequently Asked Questions
      </h1>

      <motion.div
        className="space-y-5"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {faqs.length === 0 && (
          <p className="text-center text-gray-500">No FAQs available.</p>
        )}
        {faqs.map(({ id, question, answer }) => {
          const isOpen = expandedId === id;

          return (
            <motion.div
              key={id}
              variants={itemVariants}
              className="border-2 border-[#FA8C01] rounded-2xl shadow-md overflow-hidden"
            >
              <button
                onClick={() => toggleExpand(id)}
                className="w-full flex justify-between items-center px-8 py-4 bg-white rounded-2xl focus:outline-none"
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${id}`}
              >
                <span className="text-left text-lg font-semibold text-[#FA8C01]">
                  {question}
                </span>
                <motion.div
                  className="text-[#FA8C01]"
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {arrowDown}
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="content"
                    id={`faq-answer-${id}`}
                    initial="collapsed"
                    animate="open"
                    exit="collapsed"
                    variants={{
                      open: { height: "auto", opacity: 1 },
                      collapsed: { height: 0, opacity: 0 },
                    }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    className="px-8 text-[#FA8C01] bg-purple-50 overflow-hidden"
                  >
                    <div className="py-4">
                      <p className="whitespace-pre-line">{answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default FaqPage;
