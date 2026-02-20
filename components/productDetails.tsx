"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import { toast } from "react-toastify";

import { store } from "@/store/store";
import { baseUrl } from "@/utils/constant";
import { getAreaNameFromCoords } from "@/utils/getAreaFromCoordinates";
import getDistanceKm from "@/utils/getKmFromCoordinates";
import { easeOut, motion } from "framer-motion";
import { addToCart } from "../store/cartSlice";
import { useAppDispatch } from "../store/hooks";
import CartModal from "./cartModal";

// ===== TYPE DEFINITIONS =====
interface Owner {
  id: number;
  full_name: string;
  phone_no: string;
  whatsapp_no: string | null;
  image: string | null;
}

interface Store {
  id: number;
  name: string;
  link: string;
  image: string | null;
  latitude: number;
  longitude: number;
  ownerType: string;
  owner: Owner | null;
}

interface Category {
  id: number;
  name: string;
  imageUrl: string;
  price: string;
  unit: string;
  description: string;
  tag: string;
  type: string;
  active: boolean;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Division {
  id: number;
  name: string;
}

interface District {
  id: number;
  name: string;
}

interface Thana {
  id: number;
  name: string;
}

interface Product {
  id: number;
  title: string;
  price: string;
  link: string | null;
  imageUrl1: string;
  imageUrl2: string | null;
  imageUrl3: string | null;
  videoUrl: string | null;
  description: string | null;
  latitude: number;
  longitude: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  category: Category;
  store: Store;
  division: Division | null;
  district: District | null;
  thana: Thana | null;
  isBoosted: boolean;
  complains: any[];
}

// ===== COMPONENT =====
export default function ProductDetailsPage() {
  const { id: productId } = useParams();
  const dispatch = useAppDispatch();

  const cookies = parseCookies();
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [mainMedia, setMainMedia] = useState<string | null>(null);
  const [distanceToStore, setDistanceToStore] = useState<number | null>(null);
  const [areaName, setAreaName] = useState<string | null>(null);
  const [csrfToken, setCsrfToken] = useState("");
  const [isBuyNowOpen, setIsBuyNowOpen] = useState(false);
  const [buyNowItem, setBuyNowItem] = useState<any | null>(null);

  const handleBuyNow = () => {
    if (!product) return;

    const buyItem = {
      productId: product.id,
      title: product.title,
      price: parseFloat(product.price),
      image: product.imageUrl1 || "/placeholder.png",
      quantity,
      shopId: product.store?.id,
      store: {
        id: product.store?.id,
        name: product.store?.name,
        ownerId: Number(product.store?.owner?.id),
        ownerType: product.store?.ownerType,
      },
    };

    setBuyNowItem(buyItem);
    setIsBuyNowOpen(true);
  };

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
    const fetchProduct = async () => {
      if (!productId) return;

      try {
        const res = await fetch(`${baseUrl}/api/product/${productId}`);
        const json = await res.json();
        setProduct(json.data);
      } catch (error) {
        console.error("Failed to fetch product details:", error);
        toast.error("Failed to load product");
      }
    };

    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (!product) return;

    setMainMedia(product.videoUrl || product.imageUrl1);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          const storeDistance = getDistanceKm(
            latitude,
            longitude,
            product.store.latitude,
            product.store.longitude
          );
          setDistanceToStore(storeDistance);

          try {
            const area = await getAreaNameFromCoords(
              product.store.latitude,
              product.store.longitude
            );
            setAreaName(area ?? null);
          } catch {
            setAreaName(null);
          }
        },
        (error) => {
          console.warn("Geolocation permission denied:", error.message);
          getAreaNameFromCoords(product.store.latitude, product.store.longitude)
            .then((area) => setAreaName(area ?? null))
            .catch(() => setAreaName(null));
        }
      );
    } else {
      getAreaNameFromCoords(product.store.latitude, product.store.longitude)
        .then((area) => setAreaName(area ?? null))
        .catch(() => setAreaName(null));
    }
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;

    if (!user) {
      toast.info("Please log in first to add items to cart.");
      return;
    }

    const userId = user.id;

    // 🛒 Get current cart from Redux store
    const currentCart = store.getState().cart.items;

    const newShopId = product.store?.id;

    if (!newShopId) {
      toast.error("Shop information is missing for this product.");
      return;
    }

    // ❌ Prevent adding if shopId doesn't match existing cart items
    if (currentCart.length > 0) {
      const existingShopId = currentCart[0].shopId;
      if (existingShopId !== newShopId) {
        toast.error("You can't add items from different shops to the cart.");
        return;
      }
    }

    // ✅ Construct item with shopId
    const cartItem = {
      productId: product.id,
      title: product.title,
      price: parseFloat(product.price),
      image: product.imageUrl1 || "/placeholder.png",
      quantity,
      shopId: newShopId,
      store: {
        id: product.store?.id,
        name: product.store?.name,
        ownerId: Number(product.store?.owner?.id),
        ownerType: product.store?.ownerType,
      },
    };

    dispatch(addToCart({ userId, item: cartItem }));
    toast.success(`${product.title} added to cart!`);
  };

  const handleChat = async () => {
    if (!user) {
      toast.error("Please log in to start a conversation.");
      return;
    }

    const ownerId = Number(product?.store?.owner?.id);
    const ownerType = product?.store?.ownerType;

    if (!ownerId || !ownerType) {
      toast.error("Seller information not available.");
      return;
    }

    // Prevent chatting with yourself
    if (user.id === ownerId && user.type === ownerType) {
      toast.info("You can't start a conversation with yourself.");
      return;
    }

    try {
      const res = await fetch(`${baseUrl}/create-conversation`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          user1Id: Number(user.id),
          userType1: user.type,
          user2Id: ownerId,
          userType2: ownerType,
        }),
      });

      const json = await res.json();

      if (json.status === "success" && json.data?.id) {
        window.location.href = `/chat/${json.data.id}`;
      } else {
        toast.error("Could not create conversation: " + json.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error starting conversation.");
    }
  };

  const handleWhatsApp = () => {
    const whatsappNo = product?.store?.owner?.whatsapp_no;

    if (whatsappNo) {
      // Remove any spaces, dashes, or special characters from the number
      const cleanNumber = whatsappNo.replace(/[\s\-\(\)]/g, "");

      // Create a pre-filled message with product details
      const message = encodeURIComponent(
        `Hi! I'm interested in "${product.title}" priced at ৳${parseFloat(product.price).toLocaleString()}`
      );

      // Open WhatsApp with the phone number and message
      window.open(`https://wa.me/${cleanNumber}?text=${message}`, "_blank");
    } else {
      // If no WhatsApp number, just open WhatsApp web
      window.open("https://web.whatsapp.com", "_blank");
      toast.info("Seller's WhatsApp number is not available.");
    }
  };

  useEffect(() => {}, [csrfToken]);

  if (!product) {
    return (
      <div className="min-h-screen px-4 md:px-10 py-8 flex flex-col gap-10 md:flex-row animate-pulse">
        {/* Media Skeleton */}
        <div className="w-full md:w-2/3 space-y-4">
          <div className="w-full h-[350px] md:h-[500px] bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 rounded-xl shadow-md" />

          <div className="flex gap-4 overflow-x-auto">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-24 h-24 rounded-lg bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700"
              />
            ))}
          </div>
        </div>

        {/* Details Skeleton */}
        <div className="w-full md:w-1/2 flex flex-col space-y-4">
          <div className="h-8 w-3/4 rounded-md bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
          <div className="h-6 w-1/2 rounded-md bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
          <div className="h-4 w-full rounded-md bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
          <div className="h-4 w-5/6 rounded-md bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
          <div className="h-4 w-2/3 rounded-md bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />

          {/* Button + quantity skeleton */}
          <div className="flex gap-4 pt-4">
            <div className="h-10 w-24 rounded bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
            <div className="h-10 w-32 rounded bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700" />
          </div>
        </div>
      </div>
    );
  }

  // *** Variants for container and children ***
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: easeOut,
        when: "beforeChildren",
        staggerChildren: 0.15,
      },
    },
  };

  const childVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: easeOut,
      },
    },
  };

  return (
    <motion.div
      className="min-h-screen dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 text-gray-800 dark:text-gray-100 p-4 sm:p-6 md:p-10"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 md:gap-10">
        {/* Media Section */}
        <motion.div
          className="w-full md:w-2/3  dark:bg-gray-800/40 backdrop-blur-xl pb-2 rounded-2xl shadow-lg border border-gray-300 dark:border-gray-700 flex flex-col"
          variants={childVariants}
        >
          <div className="relative w-full h-[250px] sm:h-[350px] md:h-[550px] overflow-hidden shadow-md">
            {mainMedia &&
            (mainMedia.includes("youtube.com") ||
              mainMedia.includes("vimeo.com") ||
              mainMedia.endsWith(".mp4")) ? (
              <ReactPlayer
                src={mainMedia}
                controls
                width="100%"
                height="100%"
                className="rounded-xl"
                playing
                loop
                muted
              />
            ) : (
              <Image
                src={mainMedia || "/placeholder.png"}
                alt={product.title ?? "Product"}
                width={700}
                height={700}
                className="w-full h-full object-cover rounded-xl"
                priority
              />
            )}

            {/* Video Play Icon Overlay */}
            {product.videoUrl && mainMedia === product.videoUrl && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-black bg-opacity-40 rounded-full p-5">
                  <svg
                    className="w-12 h-12 text-white animate-pulse"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          <div className="mt-6 flex justify-start gap-4 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 px-1 sm:px-4">
            {[product.imageUrl1, product.imageUrl2, product.imageUrl3]
              .filter(Boolean)
              .map((img, i) => (
                <button
                  key={i}
                  onClick={() => setMainMedia(img!)}
                  className={`flex-shrink-0 rounded-lg border-2 transition-shadow duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 ${
                    mainMedia === img
                      ? "border-[#FA8C01] shadow-lg"
                      : "border-transparent hover:border-gray-400 dark:hover:border-gray-500"
                  }`}
                  aria-label={`Select image thumbnail ${i + 1}`}
                  style={{ minWidth: "90px" }}
                >
                  <Image
                    src={img!}
                    alt={`Thumbnail ${i + 1}`}
                    width={90}
                    height={90}
                    className="rounded-lg object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            {product.videoUrl && (
              <button
                onClick={() => setMainMedia(product.videoUrl!)}
                className={`flex-shrink-0 w-[90px] h-[90px] flex items-center justify-center rounded-lg border-2 font-semibold text-sm transition-shadow duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 ${
                  mainMedia === product.videoUrl
                    ? "border-[#FA8C01] shadow-lg bg-gradient-to-tr from-orange-400 to-yellow-300 text-white"
                    : "border-transparent bg-gray-100 dark:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 text-gray-800 dark:text-white"
                }`}
                aria-label="Select video thumbnail"
              >
                <svg
                  className="w-6 h-6 mr-1"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
                Video
              </button>
            )}
          </div>
        </motion.div>

        {/* Details Section */}
        <motion.div
          className="w-full md:w-1/2 flex flex-col justify-between gap-6"
          variants={childVariants}
        >
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              {product.title ?? "Untitled"}
            </h1>

            <p className="text-[#FA8C01] text-2xl sm:text-3xl font-semibold mt-3">
              ৳ {parseFloat(product.price).toLocaleString()}
            </p>

            {product.isFeatured && (
              <span className="inline-block mt-3 px-3 py-1 bg-yellow-400/90 text-black text-sm font-semibold rounded-full uppercase tracking-wide shadow">
                Featured
              </span>
            )}

            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">
                Description
              </h2>
              <div
                className="text-lg text-gray-800 dark:text-gray-300 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html:
                    product.description || "<em>No description available.</em>",
                }}
              />
            </div>

            <div className="mt-6 space-y-2 text-lg text-gray-700 dark:text-gray-400">
              <p>
                <strong>Category:</strong> {product.category?.name ?? "N/A"}
              </p>
              <p>
                <strong>Store:</strong>{" "}
                <Link
                  href={`/store?storeId=${product?.store?.id}`}
                  className="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  {product.store?.name ?? "Unknown Store"}
                </Link>
              </p>
              <p>
                <strong>Store Location:</strong>{" "}
                {distanceToStore !== null
                  ? `${distanceToStore.toFixed(2)} km away`
                  : "Not available"}
              </p>
              <p>
                <strong>Area:</strong> {areaName ?? "Not available"}
              </p>
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex flex-col gap-4 pt-4">
            {/* Quantity Selector */}
            <div className="flex items-center gap-2 border rounded-xl px-2 bg-white dark:bg-gray-800 shadow-sm w-fit">
              <button
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="text-xl font-bold px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                -
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 1) setQuantity(val);
                }}
                className="w-14 text-center bg-transparent border-none focus:outline-none text-lg"
              />
              <button
                onClick={() => setQuantity((prev) => prev + 1)}
                className="text-xl font-bold px-2 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              >
                +
              </button>
            </div>

            {/* Action Buttons - Vertical Stack */}
            <div className="flex flex-col gap-3 w-fit">
              <button
                onClick={handleAddToCart}
                className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white px-6 py-3 rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-transform transform hover:scale-105 whitespace-nowrap"
              >
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-transform transform hover:scale-105 whitespace-nowrap"
              >
                Buy Now
              </button>

              <button
                onClick={() => handleChat()}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-3 rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-transform transform hover:scale-105 whitespace-nowrap"
              >
                Chat with Seller
              </button>

              <button
                onClick={handleWhatsApp}
                className="bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white px-6 py-3 rounded-xl text-base font-semibold shadow-md hover:shadow-lg transition-transform transform hover:scale-105 flex items-center justify-center gap-2 whitespace-nowrap"
                title={product?.store?.owner?.whatsapp_no || "Open WhatsApp"}
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
                WhatsApp
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      {isBuyNowOpen && buyNowItem && (
        <CartModal
          isOpen={isBuyNowOpen}
          onClose={() => setIsBuyNowOpen(false)}
          userId={user?.id ?? null}
          cartItems={[buyNowItem]}
          onIncrease={(productId) =>
            setBuyNowItem((prev: any) =>
              prev.productId === productId
                ? { ...prev, quantity: prev.quantity + 1 }
                : prev
            )
          }
          onDecrease={(productId) =>
            setBuyNowItem((prev: any) =>
              prev.productId === productId && prev.quantity > 1
                ? { ...prev, quantity: prev.quantity - 1 }
                : prev
            )
          }
          onRemove={() => {
            setBuyNowItem(null);
            setIsBuyNowOpen(false);
          }}
          onClear={() => {
            setBuyNowItem(null);
            setIsBuyNowOpen(false);
          }}
        />
      )}
    </motion.div>
  );
}
