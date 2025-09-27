"use client";

import React, { Suspense } from "react";
import BlogDetailsPage from "@/components/blogDetails";
import { motion } from "framer-motion";

const Placeholder = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="p-8 text-center text-gray-600 dark:text-gray-300"
  >
    <div className="animate-pulse space-y-4 max-w-xl mx-auto">
      <div className="h-6 bg-gray-300 dark:bg-gray-600 rounded w-1/2 mx-auto" />
      <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 mx-auto" />
      <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/2 mx-auto" />
    </div>
  </motion.div>
);

export default function Page() {
  return (
    <Suspense fallback={<Placeholder />}>
      <BlogDetailsPage />
    </Suspense>
  );
}
