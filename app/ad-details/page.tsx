"use client";
import { useEffect, useState } from "react";
import {
  FaRegUser,
  FaMapMarkerAlt,
  FaCommentDots,
  FaStar,
  FaRegImage,
  FaBookmark,
  FaHeart,
  FaSave,
  FaEye,
  FaArrowLeft,
  FaArrowRight,
  FaRegClock,
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import NextLink from "next/link";
import Image from "next/image";
import { CiUser } from "react-icons/ci";
import { BiSolidMessage } from "react-icons/bi";
import Link from "next/link";
import { EnrichedProduct, Product } from "@/types/Product";
import { baseUrl } from "@/utils/constant";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/store/hooks";
import { parseCookies } from "nookies";
import { addToCart } from "@/store/cartSlice";
import { toast } from "react-toastify";
import { getAreaNameFromCoords } from "@/utils/getAreaFromCoordinates";
import getDistanceKm from "@/utils/getKmFromCoordinates";
import ProductCard from "@/components/productCard";

// Animation variants for luxurious effect
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};

const cardHover = {
  whileHover: {
    scale: 1.03,
    boxShadow: "0px 10px 30px rgba(250, 140, 1, 0.3)",
    transition: { duration: 0.3, ease: "easeInOut" },
  },
};

const buttonHover = {
  whileHover: {
    scale: 1.05,
    boxShadow: "0 0 15px rgba(250, 140, 1, 0.8)",
    transition: { duration: 0.3, ease: "easeInOut" },
  },
};

type FeaturedAdCardProps = {
  featuredProducts: EnrichedProduct[];
  itemsPerPage?: number;
};

export const SkeletonCard = () => {
  return (
    <div className="border border-gray-200 rounded-md p-4 shadow-sm animate-pulse space-y-4 bg-white">
      {/* Image Placeholder */}
      <div className="h-40 bg-gray-200 rounded-md w-full"></div>

      {/* Title Placeholder */}
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>

      {/* Description Placeholder */}
      <div className="h-3 bg-gray-200 rounded w-full"></div>
      <div className="h-3 bg-gray-200 rounded w-5/6"></div>

      {/* Price/CTA Placeholder */}
      <div className="flex justify-between items-center mt-2">
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        <div className="h-8 bg-gray-300 rounded w-16"></div>
      </div>
    </div>
  );
};

export const SkeletonAdDetails = () => {
  return (
    <div className="animate-pulse flex flex-col lg:flex-row gap-8">
      {/* Image Skeleton */}
      <div className="w-full lg:w-[550px] h-96 bg-gray-200 dark:bg-gray-700 rounded-lg" />

      {/* Details Skeleton */}
      <div className="flex-1 space-y-4">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="flex space-x-3 items-center">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
          <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700" />
        </div>
        <div className="grid grid-cols-2 gap-4 mt-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"
            />
          ))}
        </div>
      </div>

      {/* Chat Card Skeleton */}
      <div className="w-full lg:w-1/4 bg-gray-100 dark:bg-gray-800 p-6 rounded-lg space-y-4">
        <div className="w-14 h-14 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mx-auto" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full mt-4" />
      </div>
    </div>
  );
};

export function FeaturedAdCard({
  featuredProducts,
  itemsPerPage = 1,
}: FeaturedAdCardProps) {
  const [index, setIndex] = useState(0);

  const isLoading = !featuredProducts; // Adjust if you have a loading flag
  const totalPages = featuredProducts
    ? Math.ceil(featuredProducts.length / itemsPerPage)
    : 0;

  const currentSlice = featuredProducts?.slice(
    index * itemsPerPage,
    index * itemsPerPage + itemsPerPage
  );

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % totalPages);
  };

  const [csrfToken, setCsrfToken] = useState("");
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

  return (
    <div className="space-y-4">
      {/* Product Card Grid */}
      <div className="grid grid-cols-1 gap-4">
        <AnimatePresence mode="wait">
          {isLoading ? (
            Array.from({ length: itemsPerPage }).map((_, i) => (
              <SkeletonCard key={i} />
            ))
          ) : currentSlice && currentSlice.length > 0 ? (
            currentSlice.map((product: Product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <ProductCard
                  product={product}
                  csrfToken={csrfToken}
                  section="Featured Ads"
                />
              </motion.div>
            ))
          ) : (
            <p className="text-gray-400">No featured ads available.</p>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-500 dark:text-gray-300">
            {index + 1} / {totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={handlePrev}
              className="px-3 py-2 bg-[#FA8C01] text-white rounded-sm hover:bg-orange-600"
            >
              <FaArrowLeft />
            </button>
            <button
              onClick={handleNext}
              className="px-3 py-2 bg-[#FA8C01] text-white rounded-sm hover:bg-orange-600"
            >
              <FaArrowRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const ReviewSection = () => {
  const [name, setName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(0);
  const [userId, setUserId] = useState<number | null>(null);
  const [userType, setUserType] = useState<string>("user");
  // const [csrfToken, setCsrfToken] = useState("");

  // ✅ Get CSRF from cookie or fetch it
  // useEffect(() => {
  //   const fetchCsrfToken = async () => {
  //     try {
  //       const res = await fetch(`${baseUrl}/api/csrf-token`, {
  //         credentials: "include",
  //       });
  //       const data = await res.json();
  //       console.log("✅ CSRF token from server:", data.csrfToken);

  //       // Check if cookie is present
  //       const cookies = document.cookie;
  //       console.log("🍪 Cookies after /api/csrf-token fetch:", cookies);

  //       setCsrfToken(data.csrfToken);
  //     } catch (err) {
  //       console.error("❌ Failed to fetch CSRF token:", err);
  //       toast.error("Could not initialize login session. Please refresh.");
  //     }
  //   };

  //   fetchCsrfToken();
  // }, []);

  useEffect(() => {
    const cookies = parseCookies();

    if (cookies.user && cookies.user !== "undefined") {
      try {
        const userData = JSON.parse(cookies.user);
        setUserId(userData.id || null);
        setUserType(userData.userType || "user");
      } catch (err) {
        console.error("Invalid user cookie", err);
      }
    }
  }, []);

  const handleSubmit = async () => {
    if (!name || !reviewText || reviewText.length < 10) {
      toast.error("Please fill in all fields. Minimum 10 characters required.");
      return;
    }

    // if (!csrfToken) {
    //   toast.warning("CSRF token not ready. Please try again in a moment.");
    //   return;
    // }

    const message = `Review: ${reviewText}\nRating: ${rating}`;

    const payload = {
      name,
      contact_no: "", // Not needed here
      message,
      userId,
      userType,
    };

    try {
      const response = await fetch(`${baseUrl}/api/contact-us`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          // "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Review submitted successfully!");
        setName("");
        setReviewText("");
        setRating(0);
      } else {
        toast.error(`Error: ${data.message || "Failed to submit review"}`);
      }
    } catch (error) {
      console.error("Review submission error:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="mt-10 border rounded p-4 dark:bg-gray-700">
      <div className="mb-4">
        <p className="text-lg font-semibold">Write a Review</p>
      </div>

      <div className="flex items-center justify-between mb-3 space-x-3 overflow-hidden">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 border border-gray-400 rounded-full flex items-center justify-center shrink-0">
            <CiUser size={24} className="text-gray-400 sm:size-30" />
          </div>

          <div className="truncate">
            <p className="text-sm font-semibold truncate">Post as a guest</p>
            <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
              Your opinion matters
            </p>
          </div>
        </div>

        <div className="flex gap-[2px] text-[#FA8C01] shrink-0 cursor-pointer">
          {Array.from({ length: 5 }).map((_, i) => (
            <FaStar
              key={i}
              className={`w-4 h-4 sm:w-5 sm:h-5 ${
                i < rating ? "text-[#FA8C01]" : "text-gray-300"
              }`}
              onClick={() => setRating(i + 1)}
            />
          ))}
        </div>
      </div>

      <div className="space-y-4 mt-10">
        {/* Optional: remove photo button */}
        {/* <button className="flex items-center gap-2 px-4 py-2 border rounded w-full">
          <FaRegImage /> Add Photos
        </button> */}

        <div>
          <input
            type="text"
            placeholder="Your Name"
            className="p-2 mt-4 border rounded w-full bg-white dark:bg-gray-800"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <textarea
            rows={10}
            placeholder="Write your review"
            className="w-full mt-4 p-2 border rounded h-40 bg-white dark:bg-gray-800"
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            required
          ></textarea>
        </div>
      </div>

      <div className="flex justify-end text-sm text-gray-400 mt-1">
        Minimum characters: 10 | {reviewText.length}/500 characters
      </div>

      <button
        onClick={handleSubmit}
        className="mt-3 bg-[#FA8C01] text-white text-xs px-5 py-3 hover:bg-orange-600"
      >
        Submit a review
      </button>
    </div>
  );
};

export default function AdDetails() {
  const dispatch = useAppDispatch();
  const cookies = parseCookies();
  const token = cookies.token;
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  const router = useRouter();
  const [hasMounted, setHasMounted] = useState(false);
  const [product, setProduct] = useState<Product[]>([]);
  const [totalPost, setTotalPost] = useState(1);
  const [enrichedProducts, setEnrichedProducts] = useState<EnrichedProduct[]>(
    []
  );
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [postId, setPostId] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [csrfToken, setCsrfToken] = useState("");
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
    const urlParams = new URLSearchParams(window.location.search);
    const idFromQuery = urlParams.get("postId");
    setPostId(idFromQuery);
  }, []);

  useEffect(() => {
    const fetchAndSetPost = async () => {
      if (!postId) return;
      try {
        const res = await fetch(`${baseUrl}/posts`);
        const json: { data: any[] } = await res.json();
        const match = json.data.find((item) => item.id.toString() === postId);
        setSelectedPost(match ?? null);
        setTotalPost(json.data.length);
      } catch (err) {
        console.error("Failed to fetch posts", err);
      }
    };
    fetchAndSetPost();
  }, [postId]);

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

  useEffect(() => setHasMounted(true), []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/product`);
        const json: { data: Product[] } = await res.json();
        setProduct(json.data ?? []);
      } catch (err) {
        console.error("Failed to fetch products", err);
        setProduct([]);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const enrichProductsWithLocationData = async () => {
      if (!product.length) return;
      const enriched = await Promise.all(
        product.map(async (item) => {
          const lat = item.store?.latitude ?? item.latitude;
          const lon = item.store?.longitude ?? item.longitude;

          let distance = null;
          let area = "Unknown Area";

          if (userLocation && lat != null && lon != null) {
            distance = getDistanceKm(
              userLocation.latitude,
              userLocation.longitude,
              lat,
              lon
            );
            area = await getAreaNameFromCoords(lat, lon);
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
  }, [product.length, userLocation]);

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white p-6 space-y-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-800 dark:text-gray-300">
        Home &gt; All ads in Bangladesh &gt; Lands & Apartments &gt; Ad Details
        &gt; Brand New Luxurious Semi Furnished 5800 sqft...
      </nav>

      {/* Main Content */}
      <div className="border shadow-lg rounded-lg p-6 space-y-8 bg-white dark:bg-gray-800">
        {/* Top Info */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Showing 1 of {totalPost} ads
          </div>
          <div className="flex items-center mt-1 text-[#FA8C01] space-x-2 ml-auto">
            <FaBookmark className="w-4 h-4" />
            <span className="text-sm">Save Search</span>
          </div>
        </div>

        {/* Image + Details + Chat */}
        <AnimatePresence mode="wait">
          {selectedPost ? (
            <motion.div
              key={selectedPost.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col lg:flex-row gap-8"
            >
              {/* Image */}
              <div className="w-full lg:w-[550px] h-96 bg-gray-300 dark:bg-gray-700 rounded-lg overflow-hidden shadow-lg">
                <Image
                  src={selectedPost?.imageUrl ?? `/ad-details-page.png`}
                  alt="Ad"
                  width={1200}
                  height={1000}
                  className="object-cover w-full h-full"
                />
              </div>

              {/* Ad Details */}
              <div className="flex-1 space-y-4 text-sm">
                <h1 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">
                  {selectedPost?.title ?? "Loading..."}
                </h1>

                <div className="flex items-center space-x-3">
                  <p className="text-gray-600 dark:text-gray-300">
                    Item ID:{" "}
                    <span className="font-semibold text-gray-700 dark:text-gray-200">
                      {selectedPost?.id}
                    </span>
                  </p>
                  <span className="w-6 h-6 border border-gray-400 rounded-full flex items-center justify-center">
                    <FaHeart className="w-3 h-3 text-gray-400" />
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Category:
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedPost?.category?.name ?? "N/A"}
                  </p>

                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Price:
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedPost?.price ?? "Negotiable"}
                  </p>

                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Post Type:
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedPost?.postType === "need" ? "Buy" : "Sell"}
                  </p>

                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Division:
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedPost?.division?.name ?? "N/A"}
                  </p>

                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    District:
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedPost?.district?.name ?? "N/A"}
                  </p>

                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Thana:
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {selectedPost?.thana?.name ?? "N/A"}
                  </p>
                </div>
              </div>

              {/* Chat Card */}
              <div className="w-full lg:w-1/4 border rounded-lg p-6 bg-gray-50 dark:bg-gray-700 shadow-xl flex flex-col items-center justify-center text-center space-y-6">
                <div className="flex flex-col items-center">
                  <div className="w-14 h-14 border border-gray-500 rounded-full flex items-center justify-center mb-4">
                    <CiUser size={36} className="text-gray-500" />
                  </div>
                  <h3 className="font-semibold text-[#FA8C01] mb-2">
                    ISRA Construction World
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-300">
                    Member since: 4 months
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-300 flex items-center justify-center gap-1">
                    <FaMapMarkerAlt className="text-[#FA8C01]" /> Gulshan, Dhaka
                  </p>
                  <Link href={"/ads"}>
                    <p className="text-[#FA8C01] text-xs underline cursor-pointer mt-2 mb-6">
                      See all ads
                    </p>
                  </Link>
                </div>

                <div className="w-full">
                  <NextLink href="/all-chats">
                    <button className="w-full bg-[#FA8C01] text-white py-3 rounded-lg flex items-center justify-center gap-3 hover:bg-orange-600 transition-all duration-300">
                      <BiSolidMessage className="text-white" />
                      <span>Chat</span>
                    </button>
                  </NextLink>
                </div>
              </div>
            </motion.div>
          ) : (
            <SkeletonAdDetails key="skeleton-ad" />
          )}
        </AnimatePresence>

        {/* Description + Featured Ads */}
        <div className="flex flex-col lg:flex-row gap-8 mt-8">
          <div className="flex-1 space-y-6">
            <h2 className="text-lg font-semibold">Description</h2>
            <div
              className="font-semibold text-sm text-gray-500 mt-3"
              dangerouslySetInnerHTML={{
                __html: selectedPost?.description || "",
              }}
            />

            <ul className="list-disc list-inside space-y-3 text-gray-500 text-sm">
              <li>Seller Name: {selectedPost?.user?.full_name ?? "N/A"}</li>
              <li>
                Seller Phone Number: {selectedPost?.user?.phone_number ?? "N/A"}
              </li>
              <li>Division : {selectedPost?.division?.name ?? "N/A"}</li>
              <li>District : {selectedPost?.district?.name ?? "N/A"}</li>
              <li>Thana : {selectedPost?.thana?.name ?? "N/A"}</li>
            </ul>

            <ReviewSection />
            <div className="mt-6 bg-gray-300 dark:bg-gray-700 rounded-lg overflow-hidden">
              <Image
                src="/map.png"
                alt="Map"
                width={1200}
                height={600}
                className="rounded-lg"
              />
            </div>
          </div>

          <div className="w-full lg:w-1/3 space-y-6 bg-gray-50 p-6 rounded-lg shadow-md">
            <h2 className="text-lg font-semibold">Featured Ads</h2>
            {enrichedProducts.length > 0 ? (
              <FeaturedAdCard
                featuredProducts={enrichedProducts.filter((p) => p.isFeatured)}
                itemsPerPage={1}
              />
            ) : (
              <div className="space-y-4">
                {Array.from({ length: 1 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Ads */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-6">More Related Ads</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="wait">
            {enrichedProducts.length > 0
              ? enrichedProducts.slice(0, 4).map((product: Product) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ProductCard
                      product={product}
                      csrfToken={csrfToken}
                      section="More Related Ads"
                    />
                  </motion.div>
                ))
              : Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonCard key={`related-${i}`} />
                ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
