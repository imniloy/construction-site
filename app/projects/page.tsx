"use client"; // if using Next.js App Router

import { motion } from "framer-motion";

export default function ProjectsPage() {
  const projects = [
    {
      title: "GreenGrid Logistics Hub",
      description:
        "A 100,000 sq. ft. logistics and distribution center featuring automated loading systems, solar roofing, and advanced climate control technology.",
    },
    {
      title: "Urban Heights Residential",
      description:
        "This 120-unit luxury apartment complex is designed with smart home systems, a rooftop garden, and a shared coworking lounge.",
    },
    {
      title: "MetroTech Office Tower",
      description:
        "A landmark 20-story office space with LEED certification, energy-efficient systems, and a modular open-plan design.",
    },
    {
      title: "Coastal Retreat Villas",
      description:
        "Luxury beachfront villas built with eco-friendly materials, infinity pools, and panoramic views of the coast.",
    },
  ];

  return (
    <motion.div
      className="max-w-5xl mx-auto p-6 space-y-6 text-gray-700"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.h1
        className="text-4xl font-semibold text-[#FA8C01] mb-4 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        Our Projects
      </motion.h1>

      <motion.p
        className="text-lg text-gray-600 dark:text-gray-300 mb-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Our diverse project portfolio reflects our ability to deliver across
        sectors, scales, and scopes. Every structure we build is a statement of
        our commitment to excellence and innovation.
      </motion.p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map(({ title, description }, index) => (
          <motion.div
            key={title}
            className="p-6 bg-white rounded-xl shadow-lg border border-gray-200 cursor-pointer"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.4 + index * 0.15,
              type: "spring",
              stiffness: 100,
            }}
            whileHover={{
              scale: 1.05,
              boxShadow: "0 20px 25px rgba(250, 140, 1, 0.4)",
            }}
          >
            <h2 className="text-xl font-semibold mb-2 text-[#FA8C01]">
              {title}
            </h2>
            <div
              className="text-gray-700 dark:text-gray-300"
              dangerouslySetInnerHTML={{ __html: description || "" }}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
