"use client"; // If using Next.js App Router

import { motion } from "framer-motion";

export default function ServicesPage() {
  const services = [
    {
      title: "Residential Construction",
      description:
        "We specialize in building homes that blend style, comfort, and sustainability. Whether it’s custom-built villas, townhomes, or apartment complexes, our residential projects are known for thoughtful design, functional layouts, and exceptional craftsmanship.",
    },
    {
      title: "Commercial Construction",
      description:
        "Our commercial services include the construction of office buildings, retail centers, and mixed-use developments. We understand the unique demands of commercial spaces and build to maximize usability, durability, and return on investment.",
    },
    {
      title: "Industrial Projects",
      description:
        "From logistics hubs to factories and distribution centers, we construct industrial environments that are optimized for efficiency, safety, and performance.",
    },
    {
      title: "Renovation & Remodeling",
      description:
        "Transform your space with our renovation services. We upgrade existing structures to meet new needs, improve aesthetics, and increase property value — all while minimizing disruption.",
    },
    {
      title: "Design & Build",
      description:
        "We offer end-to-end solutions, managing both design and construction under one roof. This integrated approach streamlines timelines, reduces costs, and ensures your vision is brought to life with precision.",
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
        className="text-3xl font-bold text-[#FA8C01] mb-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        Our Services
      </motion.h1>

      {services.map(({ title, description }, index) => (
        <motion.section
          key={title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 + index * 0.15 }}
        >
          <h2 className="text-xl font-semibold mb-1">{title}</h2>
          <div dangerouslySetInnerHTML={{ __html: description || "" }} />
        </motion.section>
      ))}
    </motion.div>
  );
}
