//components/blogDetails.tsx

"use client";

import { baseUrl } from "@/utils/constant";
import { motion } from "framer-motion";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaUserCircle } from "react-icons/fa";
import { GoClockFill } from "react-icons/go";

interface Card {
  id: number;
  image: string | null;
  likes: number;
  date: string;
  title: string;
  description: string;
}

interface BlogDetails extends Card {
  // Additional blog-specific fields if necessary
}

export default function BlogDetailsPage() {
  const { id: blogId } = useParams();
  const router = useRouter();
  const [blog, setBlog] = useState<BlogDetails | null>(null);
  const [relatable, setRelatable] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!blogId) return;

    const fetchBlog = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/consultancy-blog/${blogId}`);
        const result = await res.json();
        if (result.success) {
          const data = result.data;

          const formatted: BlogDetails = {
            id: data.id,
            image: data.imageUrl ?? null,
            likes: data.numberOfPeople ?? 0,
            date: new Date(data.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "2-digit",
            }),
            title: data.title,
            description: data.description,
            // You can add price, area, propertyType here too if you want
          };

          setBlog(formatted);
        }
      } catch (e) {
        console.error("Error fetching blog details:", e);
      }
    };

    const fetchRelatable = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/consultancy-blog`);
        const result = await res.json();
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

          setRelatable(formatted);
        }
      } catch (e) {
        console.error(e);
      }
    };

    const fetchAll = async () => {
      setLoading(true);
      await fetchBlog();
      await fetchRelatable();
      setLoading(false);
    };

    fetchAll();
  }, [blogId]);

  useEffect(() => {
    console.log(relatable);
  }, [relatable]);

  if (loading)
    return (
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
  if (!blog) return <div className="p-4 text-center">Blog not found.</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen py-8 px-4 sm:px-6 lg:px-16 max-w-7xl mx-auto"
    >
      {/* Breadcrumb */}
      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4 text-center">
        Home &gt; House Design Consultancy &gt; Blog Details
      </div>

      {/* Billboard Image */}
      <div className="relative w-full h-[300px] sm:h-[400px] md:h-[500px] lg:h-[600px] m-4 rounded-sm overflow-hidden">
        {blog.image ? (
          <Image
            src={blog.image}
            alt={blog.title}
            fill
            className="object-cover rounded-sm"
          />
        ) : (
          <div className="bg-gray-200 h-full w-full flex items-center justify-center text-sm text-gray-500">
            No image
          </div>
        )}
      </div>

      {/* Title */}
      <h1 className="text-lg font-semibold my-4">{blog.title}</h1>

      {/* Meta Info */}
      <div className="flex items-center gap-6 mb-4 flex-wrap">
        {/* Profile info */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full border-1 border-[#FA8C01] flex items-center justify-center">
            <FaUserCircle className="text-[#FA8C01] text-sm" />
          </div>
          <span className="text-sm font-semibold text-[#FA8C01]">
            {(blog.likes ?? 0).toLocaleString()} people
          </span>
        </div>

        {/* Date info */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full border-1 border-[#FA8C01] flex items-center justify-center">
            <GoClockFill className="text-[#FA8C01] text-sm" />
          </div>
          <span className="text-sm font-semibold text-[#FA8C01]">
            {blog.date}
          </span>
        </div>
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-2 gap-y-2 sm:w-1/2 text-sm mb-4">
        <div className="font-semibold">Price:</div>
        <div>Negotiable</div>

        <div className="font-semibold">Types of Property:</div>
        <div>Residential</div>

        <div className="font-semibold">Area (sqft):</div>
        <div>1,330</div>
      </div>

      {/* Description */}
      <h2 className="text-lg font-semibold mt-6 mb-4">Description</h2>
      <ul className="list-disc list-inside text-gray-400 dark:text-gray-300 text-md space-y-1 mb-8 marker:text-xl marker:text-gray-800 dark:marker:text-gray-300">
        <li>Handover date: Dec 2025.</li>
        <li>1st Floor</li>
        <li>East-facing</li>
        <li>Near BD International School, Gulshan, Dhaka</li>
      </ul>

      {/* Address */}
      <div className="text-md font-semibold mb-6">
        150ft Purbachal Expway, Madani Av. Connecting Rd
      </div>

      {/* Contact Button */}
      <button className="bg-[#FA8C01] hover:bg-orange-600 text-white px-8 py-2 rounded-sm text-sm font-semibold">
        Contact Us
      </button>

      {/* Relatable Ads */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold mb-4">Relatable Ads</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {relatable.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
              className="rounded-sm overflow-hidden shadow-md bg-white dark:bg-gray-700 flex flex-col"
            >
              <div
                className="relative h-64 w-full cursor-pointer"
                onClick={() =>
                  router.push(
                    `/consultancy-details?consultancy-details=${card.id}`
                  )
                }
              >
                {card.image ? (
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="bg-gray-200 h-full w-full flex items-center justify-center text-sm text-gray-500">
                    No image
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-col flex-grow">
                <div className="text-xs font-semibold text-[#FA8C01] flex items-center justify-between mb-2">
                  <span>{card.likes.toLocaleString()} people</span>
                  <span className="flex items-center gap-1">
                    <GoClockFill className="text-sm" />
                    {card.date}
                  </span>
                </div>
                <h3
                  onClick={() =>
                    router.push(
                      `/consultancy-details?consultancy-details=${card.id}`
                    )
                  }
                  className="text-md font-semibold mb-2 cursor-pointer hover:text-[#FA8C01] transition"
                >
                  {card.title}
                </h3>

                <div
                  className="text-xs text-gray-600 dark:text-gray-300 mb-4"
                  dangerouslySetInnerHTML={{
                    __html: card.description || "",
                  }}
                />

                <button
                  onClick={() =>
                    router.push(
                      `/consultancy-details?consultancy-details=${card.id}`
                    )
                  }
                  className="mt-auto sm:w-1/2 bg-[#FA8C01] hover:bg-orange-600 text-white text-xs font-semibold rounded-sm px-8 py-2 transition"
                >
                  Learn More
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
