"use client"; // if using Next.js App Router

import { motion } from "framer-motion";

export default function TermsPage() {
  const sections = [
    {
      title: "1. Use of Site",
      content:
        "You agree to use the site for lawful purposes only. You must not use this site in a way that violates any laws, infringes rights, or restricts anyone else's use of the site.",
    },
    {
      title: "2. Intellectual Property",
      content:
        "All content and design elements are the intellectual property of ISRA Construction World. Unauthorized use, copying, or distribution is strictly prohibited.",
    },
    {
      title: "3. Service Availability",
      content:
        "We reserve the right to modify or discontinue any part of the site without notice. We are not liable if the site becomes temporarily unavailable.",
    },
    {
      title: "4. Limitation of Liability",
      content:
        "ISRA Construction World is not responsible for any direct or indirect loss or damage resulting from the use or inability to use this site.",
    },
  ];

  return (
    <motion.div
      className="max-w-5xl mx-auto my-8 p-8 space-y-8 text-gray-800 bg-white dark:bg-gray-900 rounded-xl dark:border-gray-800"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.h1
        className="text-3xl font-extrabold text-[#FA8C01] mb-4 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        Terms of Service
      </motion.h1>

      <motion.p
        className="text-lg leading-relaxed text-gray-600 dark:text-gray-300"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        These Terms of Service govern your access to and use of ISRA
        Construction World’s website and services. By accessing this site, you
        agree to be bound by these terms.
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
