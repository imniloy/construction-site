"use client";

import { FaArrowDown, FaArrowUp, FaCheck } from "react-icons/fa";

import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import ProductCard from "@/components/productCard";
import { EnrichedProduct, Product } from "@/types/Product";
import { baseUrl } from "@/utils/constant";
import { getAreaNameFromCoords } from "@/utils/getAreaFromCoordinates";
import getDistanceKm from "@/utils/getKmFromCoordinates";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAppDispatch } from "../store/hooks"; // Import your custom hooks

const billboardImages = ["/home_billboard.png", "/register_billboard.png"];

const CategorySkeleton = ({ index }: { index: number }) => (
  <motion.li
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.05 }}
    className="mb-3 animate-pulse"
  >
    <div className="flex items-center gap-2 py-2 border-b border-gray-200 dark:border-gray-500 w-full">
      <div className="w-5 h-5 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
      <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded"></div>
    </div>
  </motion.li>
);

const ProductCardSkeleton = ({ index }: { index: number }) => (
  <motion.div
    key={`skeleton-${index}`}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className="py-6 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse"
  >
    <div className="flex justify-center items-center w-full pb-2">
      <div className="w-6 h-6 bg-gray-300 dark:bg-gray-600 rounded-full" />
    </div>
    <div className="h-4 w-3/4 mx-auto bg-gray-300 dark:bg-gray-600 rounded mb-2" />
    <div className="h-3 w-2/3 mx-auto bg-gray-300 dark:bg-gray-600 rounded mb-2" />
    <div className="h-3 w-4/5 mx-auto bg-gray-300 dark:bg-gray-600 rounded" />
  </motion.div>
);

export default function Home() {
  const dispatch = useAppDispatch(); // Hook to dispatch actions
  // Inside your component or function
  const cookies = parseCookies();
  const token = cookies.token;
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  console.log("Token:", token);
  console.log("User:", user);

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);
  const [openCategories, setOpenCategories] = useState<number[]>([]);
  const [product, setProduct] = useState<Product[]>([]);
  const [enrichedProducts, setEnrichedProducts] = useState<EnrichedProduct[]>(
    []
  );
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [csrfToken, setCsrfToken] = useState("");
  const [showFullDesc, setShowFullDesc] = useState<number | null>(null);

  // Get location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (err) => {
          console.warn("Location access denied.");
          setUserLocation(null);
        }
      );
    }
  }, []);

  useEffect(() => {
    console.log(product);
  }, [product]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/product`);
        const json: { data: Product[] } = await res.json();
        setProduct(Array.isArray(json.data) ? json.data : []);
      } catch (err) {
        console.error("Failed to fetch products", err);
        setProduct([]);
      }
    };

    fetchProducts();
  }, []);

  // ✅ Get CSRF from cookie or fetch it
  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/csrf-token`, {
          credentials: "include",
        });
        const data = await res.json();
        console.log("✅ CSRF token from server:", data.csrfToken);

        // Check if cookie is present
        const cookies = document.cookie;
        console.log("🍪 Cookies after /api/csrf-token fetch:", cookies);

        setCsrfToken(data.csrfToken);
      } catch (err) {
        console.error("❌ Failed to fetch CSRF token:", err);
        toast.error("Could not initialize login session. Please refresh.");
      }
    };

    fetchCsrfToken();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/category`);
        const json = await res.json();
        setCategories(Array.isArray(json.data) ? json.data : []);
      } catch (error) {
        console.error("Failed to fetch categories", error);
        setCategories([]);
      }
    };

    fetchCategories();
  }, []);

  const toggleCategory = (id: number) => {
    setOpenCategories((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    const enrichProductsWithLocationData = async () => {
      if (!product.length) return;

      const enriched = await Promise.all(
        product.map(async (item) => {
          const lat = item.store?.latitude ?? item.latitude;
          const lon = item.store?.longitude ?? item.longitude;

          let distance = null;
          let area = "Unknown Area";

          try {
            if (userLocation && lat != null && lon != null) {
              distance = getDistanceKm(
                userLocation.latitude,
                userLocation.longitude,
                lat,
                lon
              );

              area = await getAreaNameFromCoords(lat, lon);
            }
          } catch (err) {
            console.warn("Failed to get area name:", err);
            area = "Unknown Area";
          }

          return {
            ...item,
            distance,
            area,
          };
        })
      );

      enriched.sort((a, b) => {
        if (a.distance != null && b.distance != null)
          return a.distance - b.distance;
        if (a.distance != null) return -1;
        if (b.distance != null) return 1;
        return 0;
      });

      setEnrichedProducts(enriched);
    };

    enrichProductsWithLocationData();
  }, [product, userLocation]);

  useEffect(() => {
    if (
      (Array.isArray(categories) && categories.length > 0) ||
      (Array.isArray(enrichedProducts) && enrichedProducts.length > 0)
    ) {
      setLoading(false);
    }
  }, [categories, enrichedProducts]);

  useEffect(() => {}, [csrfToken]);

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white">
      {/* 1. Mobile-Specific Horizontal Category Scroller */}
      <div className="md:hidden py-4 px-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-3 px-2">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            Browse Categories
          </h2>
          <Link
            href="/categories"
            className="text-sm text-[#FA8C01] font-medium hover:underline"
          >
            See All
          </Link>
        </div>

        {/* Horizontal Scroll Container */}
        <div className="flex overflow-x-auto gap-4 custom-scrollbar pb-2">
          {loading
            ? Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center min-w-[80px] animate-pulse"
                >
                  <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-lg mb-1"></div>
                  <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded"></div>
                </div>
              ))
            : categories
                .sort((a, b) => a.id - b.id)
                .slice(0, 8) // Limit categories shown in the mobile bar
                .map((cat, index) => (
                  <Link
                    key={cat.id}
                    href={`/category-details?categoryId=${cat.id}`}
                    className="flex flex-col items-center text-center p-1 min-w-[80px] transition-transform duration-200 ease-in-out hover:scale-105"
                  >
                    {typeof cat.imageUrl === "string" &&
                    cat.imageUrl.trim() !== "" ? (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        width={40}
                        height={40}
                        className="w-10 h-10 object-cover rounded-lg mb-1 shadow-md"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg mb-1 flex items-center justify-center">
                        <FaCheck
                          className="text-gray-500 dark:text-gray-400"
                          size={20}
                        />
                      </div>
                    )}
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300 line-clamp-2">
                      {cat.name}
                    </span>
                  </Link>
                ))}
        </div>
      </div>
      {/* End of Mobile-Specific Category Scroller */}

      {/* 2. Universal Buttons (View All Posts & Consultancy) */}
      <div className="md:hidden flex flex-col gap-2 p-2 pt-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2"
        >
          <Link href="/post">
            <button className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-400 to-[#FA8C01] text-white font-semibold text-sm rounded-md shadow-lg hover:scale-[1.02] hover:shadow-xl transition-transform duration-300 ease-in-out">
              <FaArrowUp className="animate-bounce" />
              View All Posts
            </button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-2"
        >
          <Link href="/house-design-consultancy">
            <button className="w-full px-6 py-3 bg-[#FA8C01] text-sm text-white rounded-md hover:bg-orange-600 transition duration-200 ease-in-out shadow-lg hover:scale-[1.02] hover:shadow-xl">
              House Design Consultancy
            </button>
          </Link>
        </motion.div>
      </div>

      {/* Hero Section */}
      <div className="flex flex-col md:flex-row">
        {/* Desktop Category List - Hidden on mobile, visible on medium and up */}
        <div className="hidden md:block w-full sm:mr-4 sm:mt-6 md:w-1/3 bg-gray-100 dark:bg-blue-950 p-4 rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300 ease-in-out">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
            Browse Categories
          </h2>

          {/* Container with custom scrollbar - only for categories */}
          <div
            className="max-h-96 overflow-y-auto pr-1 custom-scrollbar"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#d1d5db transparent",
            }}
          >
            <ul>
              <AnimatePresence>
                {loading
                  ? Array.from({ length: 8 }).map((_, index) => (
                      <CategorySkeleton key={index} index={index} />
                    ))
                  : categories &&
                    categories
                      .sort((a, b) => a.id - b.id)
                      .map((cat, index) => {
                        const isOpen = openCategories.includes(cat.id);
                        return (
                          <Link
                            key={cat.id}
                            href={`/category-details?categoryId=${cat.id}`}
                          >
                            {" "}
                            <motion.li
                              key={cat.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="mb-3"
                            >
                              <button
                                onClick={(e) => {
                                  // FIX: Prevent link navigation if category has children to toggle dropdown
                                  if (
                                    cat.children &&
                                    cat.children?.length > 0
                                  ) {
                                    e.preventDefault();
                                    toggleCategory(cat.id);
                                  }
                                }}
                                className="flex items-center gap-2 py-2 border-b border-gray-200 dark:border-gray-500 w-full text-left hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors duration-300 ease-in-out"
                              >
                                {cat.imageUrl && (
                                  <Image
                                    src={cat.imageUrl}
                                    alt={cat.name}
                                    width={20}
                                    height={20}
                                    className="h-5 w-5 rounded-full"
                                  />
                                )}
                                <span className="text-md text-gray-700 dark:text-gray-300 font-medium">
                                  {cat.name}
                                </span>

                                {cat.children && cat.children?.length > 0 && (
                                  <svg
                                    className={`ml-auto w-4 h-4 text-gray-400 dark:text-gray-500 transition-transform duration-300 ${
                                      isOpen ? "rotate-180" : "rotate-0"
                                    }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M19 9l-7 7-7-7"
                                    />
                                  </svg>
                                )}
                              </button>

                              <div
                                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                                  isOpen
                                    ? "max-h-96 opacity-100 mt-2"
                                    : "max-h-0 opacity-0"
                                }`}
                              >
                                {cat.children && cat.children?.length > 0 && (
                                  <ul className="ml-5 border-l border-gray-300 dark:border-gray-500 pl-2">
                                    {cat.children.map((child: any) => (
                                      <li
                                        key={child.id}
                                        className="flex items-center gap-2 py-1"
                                      >
                                        {child.imageUrl && (
                                          <Image
                                            src={child.imageUrl}
                                            alt={child.name}
                                            width={18}
                                            height={18}
                                            className="h-4 w-4 rounded-full"
                                          />
                                        )}
                                        <span className="text-sm text-gray-600 dark:text-gray-400">
                                          {child.name}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </motion.li>
                          </Link>
                        );
                      })}
              </AnimatePresence>

              {!loading && categories && categories.length > 8 && (
                <motion.li
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4"
                >
                  <Link href="/categories">
                    <button className="flex items-center gap-2 py-2 border-b border-gray-200 dark:border-gray-500 w-full text-left text-gray-700 dark:text-gray-300 hover:text-[#FA8C01] transition-colors duration-300 ease-in-out">
                      More
                    </button>
                  </Link>
                </motion.li>
              )}
            </ul>
          </div>

          {/* Buttons outside scrollable area (Desktop - kept here to maintain sidebar flow) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 hidden md:block" // Add hidden/md:block to ensure they don't double render
          >
            <Link href="/post">
              <button className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-400 to-[#FA8C01] text-white font-semibold text-sm rounded-md shadow-lg hover:scale-105 hover:shadow-xl transition-transform duration-300 ease-in-out">
                <FaArrowUp className="animate-bounce" />
                View All Posts
              </button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 hidden md:block" // Add hidden/md:block to ensure they don't double render
          >
            <Link href="/house-design-consultancy">
              <button className="w-full px-6 py-3 bg-[#FA8C01] text-sm text-white rounded-md hover:bg-orange-600 transition duration-200 ease-in-out">
                House Design Consultancy
              </button>
            </Link>
          </motion.div>

          <style jsx>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 3px;
            }

            .custom-scrollbar::-webkit-scrollbar-track {
              background: transparent;
              border-radius: 2px;
            }

            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: #d1d5db;
              border-radius: 2px;
              opacity: 0.6;
            }

            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: #9ca3af;
              opacity: 0.8;
            }

            .custom-scrollbar::-webkit-scrollbar-corner {
              background: transparent;
            }

            /* For Firefox */
            .custom-scrollbar {
              scrollbar-width: thin;
              scrollbar-color: #fa8c01 transparent;
            }
          `}</style>
        </div>

        <div className="w-full my-2 sm:p-0 sm:mx-4 sm:mt-6 md:w-2/3 h-64 md:h-auto dark:bg-gray-700 rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300 ease-in-out overflow-hidden">
          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation={true}
            loop={true}
            className="w-full h-full custom-swiper"
          >
            {billboardImages.map((src, index) => (
              <SwiperSlide key={index}>
                <img
                  src={src}
                  alt={`Billboard ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg transition-transform duration-300 ease-in-out transform hover:scale-105"
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>

      {/* View All button (that also links to categories page) */}
      <div className="flex items-center justify-end m-4">
        <Link href="/categories">
          <button className="px-8 py-2 bg-[#FA8C01] text-sm text-white rounded-md shadow-md hover:bg-orange-600 hover:shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105">
            View All
          </button>
        </Link>
      </div>

      {/* Product Cards Section */}
      <div className="p-4 sm:p-6 shadow-lg rounded-2xl mt-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-all duration-300 ease-in-out hover:shadow-2xl">
        {/* Horizontally scrollable container */}
        <div
          className="overflow-x-auto custom-scrollbar pb-2"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#d1d5db transparent",
          }}
        >
          <div className="flex gap-5 min-w-max">
            {loading
              ? Array.from({ length: 5 }).map((_, index) => (
                  <ProductCardSkeleton key={index} index={index} />
                ))
              : categories &&
                categories
                  .sort((a, b) => a.id - b.id)
                  .map((cat, index) => (
                    <Link
                      key={cat.id}
                      href={`/category-details?categoryId=${cat.id}`}
                    >
                      <motion.div
                        key={cat.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="w-[220px] sm:w-[240px] h-auto min-h-[340px] flex flex-col justify-between items-center text-center p-4 rounded-2xl bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 shadow-md hover:shadow-xl hover:scale-105 transition-transform duration-300 ease-in-out"
                      >
                        {/* Image */}
                        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-600 flex items-center justify-center shadow-sm">
                          {typeof cat.imageUrl === "string" &&
                          cat.imageUrl.trim() !== "" ? (
                            <Image
                              src={cat.imageUrl}
                              alt={cat.name}
                              width={64}
                              height={64}
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-300 dark:bg-gray-600" />
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="font-semibold mt-3 text-gray-900 dark:text-gray-100 text-base truncate w-full">
                          {cat.name}
                        </h3>

                        {/* Price & Tag */}
                        <div className="flex items-center justify-center gap-2 mt-2">
                          <p className="text-sm font-semibold text-[#D2153D] dark:text-[#D2153D]">
                            Tk. {cat.price} / {cat.unit}
                          </p>
                          {cat.tag === "up" && (
                            <FaArrowUp
                              className="bg-red-600 text-white rounded-full p-1"
                              title="Increasing"
                            />
                          )}
                          {cat.tag === "down" && (
                            <FaArrowDown
                              className="bg-purple-800 text-white rounded-full p-1"
                              title="Decreasing"
                            />
                          )}
                          {(cat.tag === "same" || !cat.tag) && (
                            <FaCheck
                              className="bg-green-700 text-white rounded-full p-1"
                              title="No Change"
                            />
                          )}
                        </div>

                        {/* Description with Read More / Less */}
                        <div className="text-sm text-gray-500 dark:text-gray-400 mt-3 leading-snug text-justify">
                          {showFullDesc === cat.id ? (
                            <div
                              dangerouslySetInnerHTML={{
                                __html: cat.description,
                              }}
                            />
                          ) : (
                            <div
                              className="line-clamp-3"
                              dangerouslySetInnerHTML={{
                                __html: cat.description,
                              }}
                            />
                          )}

                          {cat.description && cat.description.length > 100 && (
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                setShowFullDesc(
                                  showFullDesc === cat.id ? null : cat.id
                                );
                              }}
                              className="text-[#FA8C01] font-medium mt-1 hover:underline"
                            >
                              {showFullDesc === cat.id
                                ? "Read Less"
                                : "Read More"}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    </Link>
                  ))}
          </div>
        </div>

        {/* Custom scrollbar styles */}
        <style jsx>{`
          .custom-scrollbar::-webkit-scrollbar {
            height: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
            border-radius: 3px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #fa8c01;
            border-radius: 3px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #f97316;
          }
        `}</style>
      </div>

      {/* Featured, Recent, All Ads Sections */}
      {["Featured Ads", "Recent Ads", "All Ads"].map((section) => (
        <motion.div
          key={section}
          className="p-6 mt-6 shadow-lg border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 hover:shadow-2xl transition-all duration-300 ease-in-out"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
              {section}
            </h2>
            <Link href={`/products?section=${encodeURIComponent(section)}`}>
              <button className="px-8 py-2 bg-[#FA8C01] text-sm text-white rounded-md hover:bg-orange-600 transition duration-200">
                View All
              </button>
            </Link>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <ProductCardSkeleton key={index} index={index} />
              ))
            ) : enrichedProducts && enrichedProducts.length > 0 ? (
              enrichedProducts.slice(0, 8).map((item: any, i: number) => (
                <motion.div
                  key={`${item.id}-${i}`}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105"
                >
                  <ProductCard
                    product={item} // Passing the enriched product data
                    csrfToken={csrfToken}
                    section="All Ads"
                  />
                </motion.div>
              ))
            ) : // Fallback to displaying products from the 'product' array when 'enrichedProducts' is empty
            product && product.length > 0 ? (
              product.slice(0, 8).map((item: any, i: number) => (
                <motion.div
                  key={`${item.id}-${i}`}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="transition-all duration-300 ease-in-out hover:shadow-2xl hover:scale-105"
                >
                  <ProductCard
                    product={item} // Passing the product data
                    csrfToken={csrfToken}
                    section="All Ads"
                  />
                </motion.div>
              ))
            ) : (
              <p className="text-center text-gray-400 col-span-full">
                No products available.
              </p>
            )}
          </div>
        </motion.div>
      ))}
      {/* Final Billboard Section (Vertical Stack) */}
      <div className="mt-6 flex flex-col gap-6">
        {/* First Billboard: Register Now */}
        <div className="relative h-80 rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <Image
            src="/register_billboard.png"
            alt="Register Now"
            layout="fill"
            objectFit="cover"
            className="absolute inset-0"
          />
          <div className="relative z-10 flex flex-col justify-center items-center h-full bg-gradient-to-t from-black/80 via-black/40 to-transparent text-center px-4">
            <h2 className="text-4xl font-bold text-white py-4">
              Register Now to Become an Agent
            </h2>
            <p className="text-sm text-white my-3 max-w-2xl mx-auto">
              Join our network of trusted agents and help clients find their
              ideal construction solutions. Collaborate on major building
              projects and be part of shaping modern infrastructure across the
              nation.
            </p>
            <Link href={"/agent-registration"}>
              <button className="mt-6 px-8 py-3 text-sm font-semibold bg-white text-purple-700 rounded-md hover:bg-purple-500 hover:text-white transition-all duration-300">
                Register Now
              </button>
            </Link>
          </div>
        </div>

        {/* Second Billboard: Invest Now */}
        <div className="relative w-full mt-4 mb-6 h-80 rounded-lg shadow-lg overflow-hidden bg-[#FA8C01] transform transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          <div className="relative z-10 flex flex-col justify-center items-center text-center h-full px-4 sm:px-16">
            <h2 className="text-3xl sm:text-5xl font-bold text-white w-full">
              Provide the Best Quality <br /> in the Construction World
            </h2>
            <p className="text-sm sm:text-base text-white mt-4 w-full max-w-4xl">
              Partner with us to invest in high-quality construction projects.
              We bring innovation, durability, and excellence to every build —
              turning visions into reality with precision and purpose.
            </p>
            <Link href={"/investor-registration"}>
              <button className="mt-6 px-8 py-3 text-sm font-semibold text-[#FA8C01] bg-white rounded-md hover:bg-white hover:text-[#FA8C01] transition-all duration-300">
                Invest Now
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
