"use client";

import { useEffect, useRef, useState } from "react";
import { baseUrl } from "@/utils/constant";
import { Product } from "@/types/Product";
import getDistanceKm from "@/utils/getKmFromCoordinates";
import { getAreaNameFromCoords } from "@/utils/getAreaFromCoordinates";
import ProductCard from "@/components/productCard";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

interface ApiResponse {
  success: boolean;
  message: string;
  data: Product[];
}

type EnrichedProduct = Product & {
  distance?: number;
  area?: string;
};

export default function StorePage() {
  const [storeId, setStoreId] = useState<string | null>(null);
  const [products, setProducts] = useState<EnrichedProduct[]>([]);
  const [storeName, setStoreName] = useState<string>("Store");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const areaCache = useRef<Map<string, string>>(new Map());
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
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const storeParam = params.get("storeId");
      setStoreId(storeParam);
    }
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setUserLocation({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }),
        () => setUserLocation(null)
      );
    }
  }, []);

  useEffect(() => {
    if (!storeId) return;

    const fetchStoreProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${baseUrl}/api/product`);
        const json: ApiResponse = await res.json();
        const allProducts = json.data || [];

        const filtered = allProducts.filter(
          (item) => item.store?.id?.toString() === storeId
        );

        if (filtered.length > 0) {
          setStoreName(filtered[0].store.name);
        }

        const enriched = await Promise.all(
          filtered.map(async (item) => {
            const lat = item.store?.latitude ?? item.latitude;
            const lon = item.store?.longitude ?? item.longitude;
            let distance: number | undefined;
            let area: string | undefined;

            if (lat != null && lon != null) {
              if (userLocation) {
                distance = getDistanceKm(
                  userLocation.latitude,
                  userLocation.longitude,
                  lat,
                  lon
                );
              }

              const cacheKey = `${lat},${lon}`;
              if (areaCache.current.has(cacheKey)) {
                area = areaCache.current.get(cacheKey);
              } else {
                area = await getAreaNameFromCoords(lat, lon);
                if (area) areaCache.current.set(cacheKey, area);
              }
            }

            return { ...item, distance, area };
          })
        );

        setProducts(enriched);
      } catch (err) {
        console.error("Error fetching store products:", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchStoreProducts();
  }, [storeId, userLocation]);

  return (
    <div className="p-4 bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen">
      <h1 className="text-2xl font-bold mb-4">{storeName}’s Products</h1>

      {loading ? (
        // 🦴 Skeleton Placeholder Grid
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="p-4 bg-gray-100 dark:bg-gray-700 rounded-md animate-pulse"
            >
              <div className="h-40 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
              <div className="h-4 w-3/4 bg-gray-300 dark:bg-gray-600 rounded mb-2"></div>
              <div className="h-3 w-1/2 bg-gray-300 dark:bg-gray-600 rounded"></div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <p>No products found for this store.</p>
      ) : (
        // ✅ Animated Grid with Framer Motion
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.07 }}
            >
              <ProductCard
                product={product}
                csrfToken={csrfToken}
                section="Store Page"
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
