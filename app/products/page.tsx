"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { Product, ProductResponse } from "@/types/Product";
import { baseUrl } from "@/utils/constant";
import ProductCard from "@/components/productCard";
import Link from "next/link";
import getDistanceKm from "@/utils/getKmFromCoordinates";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import {
  Search,
  Filter,
  MapPin,
  DollarSign,
  Calendar,
  Star,
  SlidersHorizontal,
  X,
  ChevronDown,
  Grid,
  List,
} from "lucide-react";

type EnrichedProduct = Product & {
  distance?: number;
  area?: string;
};

interface FilterState {
  searchQuery: string;
  priceRange: [number, number];
  maxDistance: number;
  category: string;
  condition: string;
  dateRange: string;
  sortBy: string;
  viewMode: "grid" | "list";
}

async function getAreaNameFromCoords(
  lat: number,
  lon: number,
  cache: Map<string, string>
): Promise<string> {
  const key = `${lat.toFixed(5)},${lon.toFixed(5)}`;
  if (cache.has(key)) return cache.get(key)!;

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
    );
    const data = await res.json();
    const area =
      data.address?.suburb ||
      data.address?.neighbourhood ||
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      "Unknown Area";
    cache.set(key, area);
    return area;
  } catch {
    return "Unknown Area";
  }
}

export default function ProductsPage() {
  const [section, setSection] = useState("All Ads");
  const [products, setProducts] = useState<EnrichedProduct[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<EnrichedProduct[]>(
    []
  );
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const areaCache = useRef<Map<string, string>>(new Map());
  const [csrfToken, setCsrfToken] = useState("");

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    priceRange: [0, 10000], // We'll update this immediately after products load
    maxDistance: Infinity, // Use Infinity to avoid filtering by default
    category: "all",
    condition: "all",
    dateRange: "all",
    sortBy: "newest",
    viewMode: "grid",
  });

  // Get unique categories and conditions from products
  const { categories, conditions, minPrice, maxPrice } = useMemo(() => {
    const cats = new Set<string>();
    const conds = new Set<string>();
    let minP = Infinity;
    let maxP = 0;

    products.forEach((product) => {
      if (product.category?.name) cats.add(product.category.name);
      const priceNum = Number(product.price);
      if (!isNaN(priceNum)) {
        if (priceNum > maxP) maxP = priceNum;
        if (priceNum < minP) minP = priceNum;
      }
    });

    return {
      categories: Array.from(cats),
      conditions: Array.from(conds), // Note: you're currently not adding conditions, you might want to fix that as well
      minPrice: minP === Infinity ? 0 : minP,
      maxPrice: maxP || 10000,
    };
  }, [products]);

  // Update price range when maxPrice changes
  useEffect(() => {
    if (maxPrice > filters.priceRange[1]) {
      setFilters((prev) => ({
        ...prev,
        priceRange: [0, maxPrice],
      }));
    }
  }, [maxPrice]);

  // Filter products based on current filters
  useEffect(() => {
    let filtered = [...products];

    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.title?.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          product.area?.toLowerCase().includes(query)
      );
    }

    // Price range filter
    filtered = filtered.filter((product) => {
      const priceNum = Number(product.price);
      return (
        !isNaN(priceNum) &&
        priceNum >= filters.priceRange[0] &&
        priceNum <= filters.priceRange[1]
      );
    });

    // Distance filter
    if (userLocation) {
      filtered = filtered.filter(
        (product) =>
          !product.distance || product.distance <= filters.maxDistance
      );
    }

    // Category filter
    if (filters.category !== "all") {
      filtered = filtered.filter(
        (product) => product.category.name === filters.category
      );
    }

    // Date range filter
    if (filters.dateRange !== "all") {
      const now = new Date();
      const cutoffDate = new Date();

      switch (filters.dateRange) {
        case "today":
          cutoffDate.setDate(now.getDate() - 1);
          break;
        case "week":
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case "month":
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
      }

      filtered = filtered.filter(
        (product) => new Date(product.createdAt) >= cutoffDate
      );
    }

    // Sort products
    switch (filters.sortBy) {
      case "newest":
        filtered.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
      case "oldest":
        filtered.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;
      case "price-low":
        filtered.sort((a: any, b: any) => (a.price || 0) - (b.price || 0));
        break;
      case "price-high":
        filtered.sort((a: any, b: any) => (b.price || 0) - (a.price || 0));
        break;
      case "distance":
        if (userLocation) {
          filtered.sort((a, b) => (a.distance || 999) - (b.distance || 999));
        }
        break;
      case "featured":
        filtered.sort(
          (a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)
        );
        break;
    }

    setFilteredProducts(filtered);
  }, [products, filters, userLocation]);

  // Reset filters
  const resetFilters = () => {
    setFilters({
      searchQuery: "",
      priceRange: [0, maxPrice],
      maxDistance: Infinity,
      category: "all",
      condition: "all",
      dateRange: "all",
      sortBy: "newest",
      viewMode: "grid",
    });
  };

  // ✅ Get CSRF from cookie or fetch it
  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/csrf-token`, {
          credentials: "include",
        });
        const data = await res.json();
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
      const sectionParam = params.get("section");
      if (sectionParam) {
        setSection(sectionParam);
      }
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
    const fetchAndEnrich = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${baseUrl}/api/product`);
        const json: ProductResponse = await res.json();
        let arr = Array.isArray(json.data) ? json.data : [];

        if (section === "Featured Ads") {
          arr = arr.filter((p) => p.isFeatured);
        } else if (section === "Recent Ads") {
          arr = [...arr].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }

        const enriched = await Promise.all(
          arr.map(async (item) => {
            const lat = item.store?.latitude ?? item.latitude;
            const lon = item.store?.longitude ?? item.longitude;
            let distance: number | undefined;
            let area: string | undefined;

            if (userLocation && lat != null && lon != null) {
              distance = getDistanceKm(
                userLocation.latitude,
                userLocation.longitude,
                lat,
                lon
              );
              area = await getAreaNameFromCoords(lat, lon, areaCache.current);
            }

            return { ...item, distance, area };
          })
        );

        setProducts(enriched);
      } catch (err) {
        console.error("Fetch products error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAndEnrich();
  }, [section, userLocation]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="p-4 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Products - {section}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {filteredProducts.length} of {products.length} products
              </p>
            </div>

            {/* Search and View Toggle */}
            <div className="flex items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={filters.searchQuery}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      searchQuery: e.target.value,
                    }))
                  }
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, viewMode: "grid" }))
                  }
                  className={`p-2 rounded-md transition-colors ${
                    filters.viewMode === "grid"
                      ? "bg-white dark:bg-gray-600 text-orange-600 shadow-sm"
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, viewMode: "list" }))
                  }
                  className={`p-2 rounded-md transition-colors ${
                    filters.viewMode === "list"
                      ? "bg-white dark:bg-gray-600 text-orange-600 shadow-sm"
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 320, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-6 sticky top-4">
                  {/* Filter Header */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Filters
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={resetFilters}
                        className="text-sm text-orange-600 hover:text-orange-700 transition-colors"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => setShowFilters(false)}
                        className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Price Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Price Range
                    </label>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          value={filters.priceRange[0]}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              priceRange: [
                                parseInt(e.target.value) || 0,
                                prev.priceRange[1],
                              ],
                            }))
                          }
                          className="w-20 px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Min"
                        />
                        <span className="text-gray-400">to</span>
                        <input
                          type="number"
                          value={filters.priceRange[1]}
                          onChange={(e) =>
                            setFilters((prev) => ({
                              ...prev,
                              priceRange: [
                                prev.priceRange[0],
                                parseInt(e.target.value) || maxPrice,
                              ],
                            }))
                          }
                          className="w-20 px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          placeholder="Max"
                        />
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={maxPrice}
                        value={filters.priceRange[1]}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            priceRange: [
                              prev.priceRange[0],
                              parseInt(e.target.value),
                            ],
                          }))
                        }
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb:bg-orange-600"
                      />
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Tk.0 - Tk.{maxPrice.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Distance Filter */}
                  {userLocation && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        <MapPin className="w-4 h-4 inline mr-1" />
                        Maximum Distance: {filters.maxDistance}km
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={filters.maxDistance}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            maxDistance: parseInt(e.target.value),
                          }))
                        }
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>1km</span>
                        <span>100km</span>
                      </div>
                    </div>
                  )}

                  {/* Category Filter */}
                  {categories.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Category
                      </label>
                      <select
                        value={filters.category}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            category: e.target.value,
                          }))
                        }
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        <option value="all">All Categories</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Condition Filter */}
                  {conditions.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Condition
                      </label>
                      <select
                        value={filters.condition}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            condition: e.target.value,
                          }))
                        }
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      >
                        <option value="all">Any Condition</option>
                        {conditions.map((condition) => (
                          <option key={condition} value={condition}>
                            {condition}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Date Range Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Date Posted
                    </label>
                    <select
                      value={filters.dateRange}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          dateRange: e.target.value,
                        }))
                      }
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="all">Any Time</option>
                      <option value="today">Today</option>
                      <option value="week">Past Week</option>
                      <option value="month">Past Month</option>
                    </select>
                  </div>

                  {/* Sort By */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Sort By
                    </label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          sortBy: e.target.value,
                        }))
                      }
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      {userLocation && (
                        <option value="distance">Distance: Near to Far</option>
                      )}
                      <option value="featured">Featured First</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Products Grid/List */}
          <div className="flex-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              {loading ? (
                // 🔁 Skeleton Placeholders
                <div
                  className={`grid gap-4 ${
                    filters.viewMode === "grid"
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                      : "grid-cols-1"
                  }`}
                >
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse"
                    >
                      <div
                        className={`bg-gray-300 dark:bg-gray-600 rounded mb-4 ${
                          filters.viewMode === "grid" ? "h-40" : "h-24"
                        }`}
                      ></div>
                      <div className="space-y-2">
                        <div className="h-4 w-3/4 bg-gray-300 dark:bg-gray-600 rounded"></div>
                        <div className="h-3 w-1/2 bg-gray-300 dark:bg-gray-600 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length > 0 ? (
                // ✅ Animated Product Cards
                <motion.div
                  layout
                  className={`grid gap-4 ${
                    filters.viewMode === "grid"
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                      : "grid-cols-1"
                  }`}
                >
                  {filteredProducts.map((product, index) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.02 }}
                    >
                      <ProductCard
                        product={product}
                        csrfToken={csrfToken}
                        section={section}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No products found
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6">
                    Try adjusting your filters or search terms
                  </p>
                  <button
                    onClick={resetFilters}
                    className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Back to Home Button */}
      <div className="max-w-7xl mx-auto p-4">
        <Link href="/">
          <button className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors shadow-md">
            Back to Home
          </button>
        </Link>
      </div>
    </div>
  );
}
