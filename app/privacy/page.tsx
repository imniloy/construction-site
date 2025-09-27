"use client"; // if using Next.js App Router

import { motion } from "framer-motion";

export default function PrivacyPage() {
  const sections = [
    {
      title: "1. Information We Collect",
      content:
        "We collect personal information you provide (such as name and email) when you contact us. We may also collect non-personal usage data for analytics.",
    },
    {
      title: "2. How We Use Your Information",
      content:
        "We use your information to respond to inquiries, provide services, and improve our website experience. We do not sell or rent your data to third parties.",
    },
    {
      title: "3. Cookies",
      content:
        "Our website uses cookies for basic functionality and analytics. You can disable cookies in your browser settings.",
    },
    {
      title: "4. Data Security",
      content:
        "We use appropriate technical measures to protect your personal data. However, no online system is 100% secure.",
    },
  ];

  return (
    <motion.div
      className="max-w-5xl mx-auto my-10 p-8 space-y-8 text-gray-800 bg-white dark:bg-gray-900 "
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.h1
        className="text-3xl font-extrabold text-[#FA8C01] mb-6 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        Privacy Policy
      </motion.h1>

      <motion.p
        className="text-lg leading-relaxed text-gray-600 dark:text-gray-300"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Your privacy is important to us. This Privacy Policy outlines how ISRA
        Construction World collects, uses, and protects your information.
      </motion.p>

      <div className="space-y-6">
        {sections.map(({ title, content }, index) => (
          <motion.section
            key={title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.2 }}
          >
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
              {title}
            </h2>
            <p className="text-md leading-relaxed text-gray-600 dark:text-gray-300">
              {content}
            </p>
          </motion.section>
        ))}
      </div>
    </motion.div>
  );
}
