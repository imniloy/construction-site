//house-design-consultancy/page.tsx
"use client";

import { baseUrl } from "@/utils/constant";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GoClockFill } from "react-icons/go";

interface Card {
  id: number;
  image: string | null;
  likes: number;
  date: string;
  title: string;
  description: string;
}

export default function HouseDesignConsultancy() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const fetchCards = async () => {
      try {
        const response = await fetch(`${baseUrl}/api/consultancy-blog`);
        const result = await response.json();
        if (result.success) {
          const formatted = result.data.map((item: any) => ({
            id: item.id,
            image:
              typeof item.imageUrl === "string" && item.imageUrl.trim() !== ""
                ? item.imageUrl
                : null,
            likes:
              typeof item.numberOfPeople === "number" ? item.numberOfPeople : 0,
            date: new Date(item.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "2-digit",
            }),
            title: item.title,
            description:
              item.description.length > 150
                ? item.description.slice(0, 150) + "..."
                : item.description,
          }));

          setCards(formatted);
        }
      } catch (error) {
        console.error("Failed to fetch consultancy blogs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCards();
  }, []);

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen py-8 px-4 sm:px-6 lg:px-16">
      <div className="shadow-sm p-4 md:p-6 rounded-sm border dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="text-center mb-6">
          <h2 className="text-sm font-bold text-gray-700 dark:text-gray-200">
            Home &gt; House Design Consultancy
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-sm overflow-hidden shadow-md bg-white dark:bg-gray-700 flex flex-col"
              >
                <div className="h-64 w-full bg-gray-200 dark:bg-gray-600" />
                <div className="p-4 space-y-3 flex-1">
                  <div className="h-3 w-1/2 bg-gray-300 dark:bg-gray-500 rounded" />
                  <div className="h-3 w-3/4 bg-gray-300 dark:bg-gray-500 rounded" />
                  <div className="h-3 w-full bg-gray-300 dark:bg-gray-500 rounded" />
                  <div className="h-8 w-24 bg-gray-400 dark:bg-gray-600 rounded-sm mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {cards.map((card) => (
                <motion.div
                  layout
                  key={card.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-sm overflow-hidden shadow-md bg-white dark:bg-gray-700 flex flex-col"
                >
                  {/* Top Image */}
                  <div
                    className="relative h-64 w-full cursor-pointer"
                    onClick={() =>
                      router.push(`/consultancy-details/${card.id}`)
                    }
                  >
                    {card.image ? (
                      <Image
                        src={card.image}
                        alt={card.title}
                        layout="fill"
                        objectFit="cover"
                        className="object-cover"
                      />
                    ) : (
                      <div className="bg-gray-200 h-full w-full flex items-center justify-center text-sm text-gray-500">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 flex flex-col flex-grow">
                    {/* Meta Info */}
                    <div className="text-xs font-semibold text-[#FA8C01] flex items-center justify-between mb-2">
                      <span>{card.likes.toLocaleString()} people</span>
                      <span className="flex items-center gap-1">
                        <GoClockFill className="text-sm" />
                        {card.date}
                      </span>
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() =>
                        router.push(`/consultancy-details/${card.id}`)
                      }
                      className="text-md font-semibold mb-2 cursor-pointer hover:text-[#FA8C01] transition"
                    >
                      {card.title}
                    </h3>

                    {/* Description */}
                    <div
                      className="text-xs text-gray-600 dark:text-gray-300 mb-4"
                      dangerouslySetInnerHTML={{
                        __html: card.description || "",
                      }}
                    />

                    {/* Learn More Button */}
                    <button
                      onClick={() =>
                        router.push(`/consultancy-details/${card.id}`)
                      }
                      className="mt-auto sm:w-1/2 bg-[#FA8C01] hover:bg-orange-600 text-white text-xs font-semibold rounded-md px-8 py-2 transition"
                    >
                      Learn More
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* View All Button */}
        <div className="text-center mt-8">
          <button className="bg-[#FA8C01] hover:bg-orange-600 text-white px-8 py-2 rounded-md text-sm font-semibold">
            View All
          </button>
        </div>
      </div>
    </div>
  );
}
