"use client";

import { baseUrl } from "@/utils/constant";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Category {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  children?: Category[];
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedDescId, setExpandedDescId] = useState<number | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/category`);
        const json = await res.json();
        setCategories(json.data ?? []);
      } catch (error) {
        console.error("Failed to fetch categories", error);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const toggleDescription = (id: number) => {
    setExpandedDescId(expandedDescId === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-800 dark:text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
            All Categories
          </h1>
          <Link href="/">
            <div className="text-[#FA8C01] hover:underline text-sm sm:text-lg cursor-pointer">
              Back to Home
            </div>
          </Link>
        </header>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-gray-200 dark:bg-gray-800 rounded-lg p-6 animate-pulse h-[340px]"
              >
                <div className="w-16 h-16 mx-auto bg-gray-300 dark:bg-gray-700 rounded-full mb-4" />
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mx-auto mb-2" />
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-full mx-auto" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {categories.map((cat, index) => (
              <Link
                key={cat.id}
                href={`/category-details?categoryId=${cat.id}`}
              >
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="bg-gray-100 dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 ease-in-out flex flex-col justify-between p-6 min-h-[340px]"
                >
                  {/* Top Section */}
                  <div className="flex flex-col items-center text-center">
                    {/* Image */}
                    <div className="w-20 h-20 mb-4">
                      {cat.imageUrl ? (
                        <Image
                          src={cat.imageUrl}
                          alt={cat.name}
                          width={80}
                          height={80}
                          className="rounded-full object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-300 dark:bg-gray-700 rounded-full" />
                      )}
                    </div>

                    {/* Name */}
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                      {cat.name}
                    </h2>

                    {/* Description with See More / See Less */}
                    <div className="text-sm text-gray-600 dark:text-gray-400 text-center">
                      {expandedDescId === cat.id ? (
                        <div
                          dangerouslySetInnerHTML={{
                            __html:
                              cat.description ??
                              "<em>No description available.</em>",
                          }}
                        />
                      ) : (
                        <div
                          className="line-clamp-3"
                          dangerouslySetInnerHTML={{
                            __html:
                              cat.description ??
                              "<em>No description available.</em>",
                          }}
                        />
                      )}

                      {cat.description && cat.description.length > 100 && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            toggleDescription(cat.id);
                          }}
                          className="text-[#FA8C01] font-medium mt-1 hover:underline"
                        >
                          {expandedDescId === cat.id ? "See Less" : "See More"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Children Section */}
                  {cat.children && cat.children.length > 0 && (
                    <ul className="mt-3 text-sm text-gray-500 dark:text-gray-400 list-disc list-inside text-left overflow-y-auto max-h-[60px]">
                      {cat.children.map((child) => (
                        <li
                          key={child.id}
                          className="hover:text-[#FA8C01] cursor-pointer truncate"
                        >
                          {child.name}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
