"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseCookies } from "nookies";
import { useEffect, useRef, useState } from "react";
import { AiOutlineHeart } from "react-icons/ai";
import { FaArrowUp, FaCheck } from "react-icons/fa";
import { IoLocationSharp } from "react-icons/io5";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { toast } from "react-toastify";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { A11y, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { useAppDispatch } from "../store/hooks";

import { COLORS } from "@/config/colors";
import { EnrichedProduct, Product } from "@/types/Product";
import { baseUrl } from "@/utils/constant";
import { getAreaNameFromCoords } from "@/utils/getAreaFromCoordinates";
import getDistanceKm from "@/utils/getKmFromCoordinates";

const billboardImages = ["/home_billboard.png", "/register_billboard.png"];

const CategorySkeleton = ({ index }: { index: number }) => (
  <motion.li
    animate={{ opacity: 1, x: 0 }}
    className="mb-3 animate-pulse"
    initial={{ opacity: 0, x: -20 }}
    transition={{ delay: index * 0.05 }}
  >
    <div className="flex items-center gap-2 py-2 border-b border-gray-200 dark:border-gray-500 w-full">
      <div className="w-5 h-5 bg-gray-300 dark:bg-gray-700 rounded-full" />
      <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded" />
    </div>
  </motion.li>
);

const ProductCardSkeleton = ({ index }: { index: number }) => (
  <motion.div
    key={`skeleton-${index}`}
    animate={{ opacity: 1, y: 0 }}
    className="py-6 rounded-lg bg-gray-200 dark:bg-gray-700 animate-pulse"
    initial={{ opacity: 0, y: 20 }}
    transition={{ delay: index * 0.1 }}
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
  const dispatch = useAppDispatch();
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
    [],
  );
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [csrfToken, setCsrfToken] = useState("");
  const [showFullDesc, setShowFullDesc] = useState<number | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {
          console.warn("Location access denied.");
          setUserLocation(null);
        },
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

  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/csrf-token`, {
          credentials: "include",
        });
        const data = await res.json();

        console.log("✅ CSRF token from server:", data.csrfToken);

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
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id],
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
                lon,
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
        }),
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

  useEffect(() => { }, [csrfToken]);

  return (
    <div
      className="text-gray-800 dark:text-white"
    // style={{ background: COLORS.background }}
    >
      {/* 1. Mobile-Specific Horizontal Category Scroller */}
      <div className="md:hidden py-4 px-2 border-b border-gray-200 dark:border-gray-700 bg-white">
        <div className="flex justify-between items-center mb-3 px-2">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            Browse Categories
          </h2>
          <Link
            className="text-sm font-medium hover:underline"
            href="/categories"
            style={{ color: COLORS.primary }}
          >
            See All
          </Link>
        </div>

        <div className="flex overflow-x-auto gap-4 custom-scrollbar pb-2">
          {loading
            ? Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col items-center min-w-[80px] animate-pulse"
              >
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-lg mb-1" />
                <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded" />
              </div>
            ))
            : categories
              .sort((a, b) => a.id - b.id)
              .slice(0, 8)
              .map((cat) => (
                <Link
                  key={cat.id}
                  className="flex flex-col items-center text-center p-1 min-w-[80px] transition-transform duration-200 ease-in-out hover:scale-105"
                  href={`/category-details?categoryId=${cat.id}`}
                >
                  {typeof cat.imageUrl === "string" &&
                    cat.imageUrl.trim() !== "" ? (
                    <Image
                      alt={cat.name}
                      className="w-10 h-10 object-cover rounded-lg mb-1 shadow-md"
                      height={40}
                      src={cat.imageUrl}
                      width={40}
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

      {/* 2. Universal Buttons (Mobile) */}
      <div className="md:hidden flex flex-col gap-2 p-2 pt-0">
        <motion.div
          animate={{ opacity: 1 }}
          className="mt-2"
          initial={{ opacity: 0 }}
        >
          <Link href="/post">
            <button
              className="w-full flex items-center justify-center gap-2 px-5 py-3 text-white font-semibold text-sm rounded-md shadow-lg hover:scale-[1.02] hover:shadow-xl transition-transform duration-300 ease-in-out"
              style={{
                background: `linear-gradient(90deg, ${COLORS.secondary}, ${COLORS.primary})`,
              }}
            >
              <FaArrowUp className="animate-bounce" />
              View All Posts
            </button>
          </Link>
        </motion.div>

        <motion.div
          animate={{ opacity: 1 }}
          className="mt-2"
          initial={{ opacity: 0 }}
        >
          <Link href="/house-design-consultancy">
            <button
              className="w-full px-6 py-3 text-sm text-white rounded-md transition duration-200 ease-in-out shadow-lg hover:scale-[1.02] hover:shadow-xl"
              style={{ background: COLORS.primary }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = COLORS.secondary)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = COLORS.primary)
              }
            >
              House Design Consultancy
            </button>
          </Link>
        </motion.div>
      </div>

      <div className="">
        <p className="text-xl font-semibold text-gray-800 dark:text-gray-200">
          Browse Our Categories
        </p>

        <div className="grid grid-cols-6 gap-4 mt-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <Link key={index} className="w-full space-y-2" href={``}>
              <div className="h-[106px] bg-[#f1f1f5] rounded relative">
                <Image
                  fill
                  alt="Category 1"
                  className="object-cover rounded"
                  src="/cat1.webp"
                />
              </div>
              <p className="font-medium text-sm text-center truncate text-[#201442]">
                Automotive
              </p>
            </Link>
          ))}
        </div>

        {["Featured Ads", "Recent Ads"].map((section, index) => {
          const prevRef = useRef<HTMLButtonElement>(null);
          const nextRef = useRef<HTMLButtonElement>(null);

          return (
            <div key={index} className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-[#021442] text-xl font-semibold">
                  All in{" "}
                  <span className="text-[#149777] font-semibold">
                    {section}
                  </span>
                </h2>

                <button className="px-4 py-2 text-xs text-white bg-[#149777] rounded-md transition duration-200">
                  View All
                </button>
              </div>

              <div className="relative">
                <Swiper
                  breakpoints={{
                    320: {
                      slidesPerView: 1,
                      spaceBetween: 16,
                    },
                    640: {
                      slidesPerView: 2,
                      spaceBetween: 16,
                    },
                    1024: {
                      slidesPerView: 3,
                      spaceBetween: 20,
                    },
                    1280: {
                      slidesPerView: 4,
                      spaceBetween: 24,
                    },
                  }}
                  className="automotive-swiper"
                  modules={[Navigation, A11y]}
                  navigation={{
                    prevEl: prevRef.current,
                    nextEl: nextRef.current,
                  }}
                  pagination={{ clickable: true }}
                  slidesPerView={4}
                  spaceBetween={24}
                  onBeforeInit={(swiper) => {
                    if (
                      swiper.params.navigation &&
                      typeof swiper.params.navigation === "object"
                    ) {
                      swiper.params.navigation.prevEl = prevRef.current;
                      swiper.params.navigation.nextEl = nextRef.current;
                    }
                  }}
                >
                  {Array.from({ length: 8 }).map((_, slideIndex) => (
                    <SwiperSlide key={slideIndex}>
                      <Link
                        className="w-full my-6 rounded-xl overflow-hidden shadow-[0_0_0_1px_#e9ebf2] hover:bg-[#f4f5f8] transition-all hover:shadow-lg relative block h-full"
                        href={``}
                      >
                        <div className="h-[180px] w-full relative">
                          <div className="h-8 w-8 bg-[#f7f8fa] hover:bg-[#f7f8fa]/70 z-30 rounded-full flex items-center justify-center absolute top-3 right-3 transition-all duration-300">
                            <AiOutlineHeart className="h-6 w-6 hover:text-[#149777]" />
                          </div>
                          <Image
                            fill
                            alt="Automotive Banner"
                            className="object-cover"
                            src="/investor_billboard.png"
                          />
                        </div>

                        <div className="p-3 relative">
                          <div className="flex items-center space-x-1">
                            <IoLocationSharp className="text-[#59688e] h-4 w-4" />{" "}
                            <p className="font-medium text-xs text-[#59688e] truncate">
                              Impala in New Wafra , Block 5
                            </p>
                          </div>
                          <p className="text-base font-semibold text-[#021442] mt-2 leading-snug">
                            Toyota Raum . Impala in New Wafra
                          </p>

                          <p className="text-base font-semibold text-[#149777] mt-6">
                            ৳ 3,200.00
                          </p>

                          <p className="" />
                        </div>
                      </Link>
                    </SwiperSlide>
                  ))}
                </Swiper>

                {/* Custom Navigation Arrows */}
                <button
                  ref={prevRef}
                  aria-label="Previous slide"
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-6 z-10 bg-gradient-to-r from-[#149777] to-[#0f7a60] hover:from-[#0f7a60] hover:to-[#149777] text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
                >
                  <MdChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
                </button>
                <button
                  ref={nextRef}
                  aria-label="Next slide"
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-6 z-10 bg-gradient-to-r from-[#149777] to-[#0f7a60] hover:from-[#0f7a60] hover:to-[#149777] text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
                >
                  <MdChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="" />

      {/* Final Billboard Section */}
      <div className="mt-6 flex flex-col gap-6">
        {/* Register */}
        <div className="relative h-80 rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-2xl">
          <Image
            fill
            alt="Register Now"
            className="object-cover absolute inset-0"
            src="/register_billboard.png"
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
              <button
                className="mt-6 px-8 py-3 text-sm font-semibold text-white rounded-md transition-all duration-300"
                style={{ background: COLORS.primary }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = COLORS.secondary)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = COLORS.primary)
                }
              >
                Register Now
              </button>
            </Link>
          </div>
        </div>

        {["Ads", "Automotive"].map((section, index) => {
          const prevRef = useRef<HTMLButtonElement>(null);
          const nextRef = useRef<HTMLButtonElement>(null);

          return (
            <div key={index} className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="text-[#021442] text-xl font-semibold">
                  All in{" "}
                  <span className="text-[#149777] font-semibold">
                    {section}
                  </span>
                </h2>

                <button className="px-4 py-2 text-xs text-white bg-[#149777] rounded-md transition duration-200">
                  View All
                </button>
              </div>

              <div className="relative">
                <Swiper
                  breakpoints={{
                    320: {
                      slidesPerView: 1,
                      spaceBetween: 16,
                    },
                    640: {
                      slidesPerView: 2,
                      spaceBetween: 16,
                    },
                    1024: {
                      slidesPerView: 3,
                      spaceBetween: 20,
                    },
                    1280: {
                      slidesPerView: 4,
                      spaceBetween: 24,
                    },
                  }}
                  className="automotive-swiper"
                  modules={[Navigation, A11y]}
                  navigation={{
                    prevEl: prevRef.current,
                    nextEl: nextRef.current,
                  }}
                  pagination={{ clickable: true }}
                  slidesPerView={4}
                  spaceBetween={24}
                  onBeforeInit={(swiper) => {
                    if (
                      swiper.params.navigation &&
                      typeof swiper.params.navigation === "object"
                    ) {
                      swiper.params.navigation.prevEl = prevRef.current;
                      swiper.params.navigation.nextEl = nextRef.current;
                    }
                  }}
                >
                  {Array.from({ length: 8 }).map((_, slideIndex) => (
                    <SwiperSlide key={slideIndex}>
                      <Link
                        className="w-full my-6 rounded-xl overflow-hidden shadow-[0_0_0_1px_#e9ebf2] hover:bg-[#f4f5f8] transition-all hover:shadow-lg relative block h-full"
                        href={``}
                      >
                        <div className="h-[180px] w-full relative">
                          <div className="h-8 w-8 bg-[#f7f8fa] hover:bg-[#f7f8fa]/70 z-30 rounded-full flex items-center justify-center absolute top-3 right-3 transition-all duration-300">
                            <AiOutlineHeart className="h-6 w-6 hover:text-[#149777]" />
                          </div>
                          <Image
                            fill
                            alt="Automotive Banner"
                            className="object-cover"
                            src="/investor_billboard.png"
                          />
                        </div>

                        <div className="p-3 relative">
                          <div className="flex items-center space-x-1">
                            <IoLocationSharp className="text-[#59688e] h-4 w-4" />{" "}
                            <p className="font-medium text-xs text-[#59688e] truncate">
                              Impala in New Wafra , Block 5
                            </p>
                          </div>
                          <p className="text-base font-semibold text-[#021442] mt-2 leading-snug">
                            Toyota Raum . Impala in New Wafra
                          </p>

                          <p className="text-base font-semibold text-[#149777] mt-6">
                            ৳ 3,200.00
                          </p>

                          <p className="" />
                        </div>
                      </Link>
                    </SwiperSlide>
                  ))}
                </Swiper>

                {/* Custom Navigation Arrows */}
                <button
                  ref={prevRef}
                  aria-label="Previous slide"
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-6 z-10 bg-gradient-to-r from-[#149777] to-[#0f7a60] hover:from-[#0f7a60] hover:to-[#149777] text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
                >
                  <MdChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
                </button>
                <button
                  ref={nextRef}
                  aria-label="Next slide"
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-6 z-10 bg-gradient-to-r from-[#149777] to-[#0f7a60] hover:from-[#0f7a60] hover:to-[#149777] text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
                >
                  <MdChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          );
        })}

        {/* Invest */}
        <div
          className="relative w-full mt-4 mb-6 h-80 rounded-lg shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl"
          style={{ background: COLORS.primary }}
        >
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
              <button
                className="mt-6 px-8 py-3 text-sm font-semibold bg-white rounded-md transition-all duration-300"
                style={{ color: COLORS.primary }}
              >
                Invest Now
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
