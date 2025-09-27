"use client"; // if you're using Next.js App Router

import { motion } from "framer-motion";

export default function AboutPage() {
  return (
    <motion.div
      className="max-w-7xl my-8 mx-auto p-8 space-y-8 text-gray-700 bg-gradient-to-r from-gray-50 via-white to-gray-100 rounded-xl shadow-2xl"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.h1
        className="text-4xl font-extrabold text-[#FA8C01] mb-6 tracking-tight text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        About Us
      </motion.h1>

      {[
        `ISRA Construction World is a premier construction firm committed to
         delivering excellence across the commercial, residential, and industrial
         sectors. Since our founding, we've been driven by a passion to build the
         future — one project at a time.`,

        `We believe that great buildings don’t just shelter people — they shape
         communities, drive economies, and inspire progress. Every structure we
         create is grounded in quality, guided by innovation, and designed for
         longevity.`,

        `Our multidisciplinary team includes architects, engineers, project
         managers, and builders who work collaboratively to bring each client’s
         vision to life. We maintain high standards at every step, from design
         and planning to project delivery.`,

        `Over the years, ISRA has grown into a trusted brand known for its
         commitment to client satisfaction, safety, and sustainable practices.
         Whether it’s a custom home, a high-rise office tower, or an industrial
         warehouse, we build with purpose and pride.`,

        `Join us as we continue building stronger, smarter, and more sustainable
         spaces for the future.`,
      ].map((text, index) => (
        <motion.p
          key={index}
          className="text-lg leading-relaxed text-gray-600 dark:text-gray-300"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 + index * 0.2 }}
        >
          {text}
        </motion.p>
      ))}

      <motion.div
        className="flex justify-center mt-10"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.button
          className="px-8 py-3 bg-[#FA8C01] text-white font-semibold rounded-full shadow-xl hover:bg-orange-600 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-300 ease-in-out"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Get in Touch
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
