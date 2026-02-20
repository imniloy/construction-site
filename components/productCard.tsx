"use client";

import CartModal from "@/components/cartModal";
import { COLORS } from "@/config/colors";
import { addToCart, CartItem } from "@/store/cartSlice";
import { useAppDispatch } from "@/store/hooks";
import { store } from "@/store/store";
import { Product } from "@/types/Product";
import { baseUrl } from "@/utils/constant";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseCookies } from "nookies";
import { useState } from "react";
import { CiUser } from "react-icons/ci";
import { FaCommentDots, FaMapMarkerAlt } from "react-icons/fa";
import { toast } from "react-toastify";

type EnrichedProduct = Product & {
  distance?: number | null;
  area?: string;
};

interface Props {
  product: EnrichedProduct;
  csrfToken: string;
  section?: string;
}

export default function ProductCard({
  product,
  csrfToken,
  section = "All Ads",
}: Props) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  // Buy Now modal state and item
  const [isBuyNowOpen, setIsBuyNowOpen] = useState(false);
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);

  // When user clicks Buy, open modal with this product as buyNowItem
  const handleBuyNow = () => {
    setBuyNowItem({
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
    });
    setIsBuyNowOpen(true);
  };

  const handleAddToCart = () => {
    const cookies = parseCookies();
    const user = cookies.user ? JSON.parse(cookies.user) : null;

    if (!user || user?.type !== "user") {
      toast.info("Please log in first to add items to cart.", {
        icon: (
          <span role="img" aria-label="lock">
            🔐
          </span>
        ),
      });
      return;
    }

    // Get current cart from Redux store
    const currentCart = store.getState().cart.items;

    // If cart has items, make sure shopId matches
    if (currentCart.length > 0) {
      const existingShopId = currentCart[0].shopId;
      const newShopId = product.store?.id;

      if (existingShopId !== newShopId) {
        toast.error("You can't add items from different shops to the cart.");
        return;
      }
    }

    // Build the item with shopId
    const item = {
      productId: product.id,
      title: product.title,
      price: parseFloat(product.price),
      image: product.imageUrl1 || "/placeholder.png",
      quantity,
      shopId: product.store?.id, // ✅ Ensure this is set
      store: {
        id: product.store?.id,
        name: product.store?.name,
        ownerId: Number(product.store?.owner?.id),
        ownerType: product.store?.ownerType,
      },
    };

    dispatch(addToCart({ userId: user.id, item }));
    toast.success("Item added to cart.");
  };

  const startConversation = async () => {
    const cookies = parseCookies();
    const user = cookies.user ? JSON.parse(cookies.user) : null;

    if (!user) {
      toast.error("Please log in to start a conversation.");
      return;
    }

    const ownerId = Number(product.store?.owner?.id);
    const ownerType = product.store?.ownerType;
    console.log("Owner ID:", ownerId, "Owner Type:", ownerType);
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
        router.push(`/chat/${json.data.id}`);
      } else {
        toast.error("Could not create conversation: " + json.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Error starting conversation.");
    }
  };

  return (
    <motion.div
      className="border rounded-md shadow overflow-hidden dark:bg-gray-700 flex flex-col h-full bg-white" // Add bg-white if you're using light mode
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.3 }}
    >
      <div className="relative h-64 sm:h-48">
        <Link href={`/product-details/${product.id}`}>
          <motion.div
            className="w-full h-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Image
              src={product.imageUrl1 ?? "/placeholder.png"}
              alt={product.title}
              fill
              className="object-cover cursor-pointer" // Removed rounded-t-md
            />
          </motion.div>
        </Link>

        {product.isFeatured && (
          <motion.span
            className="absolute top-2 left-2 text-xs px-2 py-1 rounded text-white"
            style={{ backgroundColor: COLORS.accent }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            Featured
          </motion.span>
        )}
      </div>

      <div className="p-3 flex flex-col flex-grow">
        <Link href={`/product-details/${product.id}`}>
          <h3 className="font-semibold text-md pb-2 cursor-pointer hover:underline">
            {product.title}
          </h3>
        </Link>

        <div className="flex flex-col justify-between mt-auto min-h-[200px]">
          <div>
            <p className="text-sm text-gray-400 dark:text-gray-300 flex items-center pb-2">
              <FaMapMarkerAlt className="mr-2" />
              {product.area || "Unknown Area"}
              {product.distance != null && (
                <span className="ml-2 font-semibold text-green-600">
                  {product.distance.toFixed(1)} km
                </span>
              )}
            </p>

            <p className="font-semibold text-md pb-2" style={{ color: COLORS.accent }}>
              ৳ {parseFloat(product.price).toLocaleString()}
            </p>

            <hr className="my-2 border-gray-300 dark:border-gray-600 w-full" />

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 border border-gray-300 rounded-full flex items-center justify-center">
                  <CiUser className="w-4 h-4 text-gray-400" />
                </div>
                <Link href={`/store?storeId=${product?.store?.id}`}>
                  <p className="text-gray-400 text-sm leading-none">
                    {product.store?.name || "Unknown Store"}
                  </p>
                </Link>
              </div>
              <motion.button
                onClick={startConversation}
                title="Chat with Seller"
                className="w-8 h-8 border border-gray-300 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                whileHover={{ scale: 1.1 }} // Slight scale on hover for feedback
                transition={{ duration: 0.2 }}
              >
                <FaCommentDots className="w-4 h-4 text-gray-500" />
              </motion.button>
            </div>
          </div>

          <div className="flex items-center justify-between space-x-3">
            <div className="flex items-center space-x-2">
              <motion.button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-1 bg-gray-200 rounded-sm font-semibold hover:bg-gray-300"
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.2 }}
              >
                −
              </motion.button>
              <input
                type="text"
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val) && val > 0) setQuantity(val);
                }}
                className="w-12 text-center border border-gray-300 px-3 py-1 rounded-sm focus:ring-2"
                style={{ outlineColor: COLORS.accent }}
              />
              <motion.button
                onClick={() => setQuantity((q) => q + 1)}
                className="px-3 py-1 bg-gray-200 rounded-sm font-semibold hover:bg-gray-300"
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.2 }}
              >
                +
              </motion.button>
            </div>

            <div className="flex space-x-2">
              <motion.button
                onClick={handleAddToCart}
                className="px-4 py-2 text-xs text-white rounded-sm hover:bg-orange-600 focus:ring-2 focus:ring-orange-500"
                style={{ backgroundColor: COLORS.accent }}
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                Add
              </motion.button>

              <motion.button
                onClick={handleBuyNow}
                className="px-4 py-2 bg-green-600 text-xs text-white rounded-sm hover:bg-green-700 focus:ring-2 focus:ring-green-500"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                Buy
              </motion.button>
            </div>
          </div>
        </div>
      </div>
      {/* Buy Now modal */}
      {isBuyNowOpen && buyNowItem && (
        <CartModal
          isOpen={isBuyNowOpen}
          onClose={() => setIsBuyNowOpen(false)}
          userId={
            parseCookies().user ? JSON.parse(parseCookies().user).id : null
          }
          cartItems={[buyNowItem]}
          onIncrease={(productId) =>
            setBuyNowItem((prev) =>
              prev && prev.productId === productId
                ? { ...prev, quantity: prev.quantity + 1 }
                : prev
            )
          }
          onDecrease={(productId) =>
            setBuyNowItem((prev) =>
              prev && prev.productId === productId && prev.quantity > 1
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
