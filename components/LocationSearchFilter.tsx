import { baseUrl } from "@/utils/constant";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { BsSearch } from "react-icons/bs";

const containerVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } },
  exit: { opacity: 0, y: -10, transition: { when: "afterChildren" } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
  hover: { scale: 1.03, backgroundColor: "rgba(243, 244, 246, 1)" },
};

type Option = { id: string; name: string };

interface District {
  id: string;
  name: string;
  division: { id: string; name: string };
}

interface Thana {
  id: string;
  name: string;
  district: { id: string; name: string };
}

interface LocationSearchFilterProps {
  onSearch: (filters: {
    division: string;
    district: string;
    thana: string;
    query: string;
  }) => void;
}

const LocationSearchFilter: React.FC<LocationSearchFilterProps> = ({
  onSearch,
}) => {
  const [divisions, setDivisions] = useState<Option[]>([]);
  const [allDistricts, setAllDistricts] = useState<District[]>([]);
  const [allThanas, setAllThanas] = useState<Thana[]>([]);
  const [filteredDistricts, setFilteredDistricts] = useState<Option[]>([]);
  const [filteredThanas, setFilteredThanas] = useState<Option[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedThana, setSelectedThana] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [hasInteractedWithSearch, setHasInteractedWithSearch] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [filteredResults, setFilteredResults] = useState<any[]>([]);

  // Fetch division, district, and thana data
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const [divRes, distRes, thanaRes] = await Promise.all([
          fetch(`${baseUrl}/api/division`),
          fetch(`${baseUrl}/api/district`),
          fetch(`${baseUrl}/api/thana`),
        ]);
        const divData = await divRes.json();
        const distData = await distRes.json();
        const thanaData = await thanaRes.json();

        setDivisions(
          Array.isArray(divData.data)
            ? divData.data.map((d: any) => ({
                id: d.id.toString(),
                name: d.name,
              }))
            : []
        );
        setAllDistricts(
          Array.isArray(distData.data)
            ? distData.data.map((d: any) => ({
                id: d.id.toString(),
                name: d.name,
                division: {
                  id: d.division.id.toString(),
                  name: d.division.name,
                },
              }))
            : []
        );
        setAllThanas(
          Array.isArray(thanaData.data)
            ? thanaData.data.map((t: any) => ({
                id: t.id.toString(),
                name: t.name,
                district: {
                  id: t.district.id.toString(),
                  name: t.district.name,
                },
              }))
            : []
        );
      } catch (err) {
        console.error("Failed to load location data", err);
      }
    };
    fetchLocations();
  }, []);

  // Filter districts based on selected division
  useEffect(() => {
    if (selectedDivision) {
      const filtered = allDistricts
        .filter((dist) => dist.division.id === selectedDivision)
        .map((dist) => ({ id: dist.id, name: dist.name }));
      setFilteredDistricts(filtered);
    } else {
      setFilteredDistricts([]);
    }
    setSelectedDistrict("");
    setSelectedThana("");
  }, [selectedDivision, allDistricts]);

  // Filter thanas based on selected district
  useEffect(() => {
    if (selectedDistrict) {
      const filtered = allThanas
        .filter((thana) => thana.district.id === selectedDistrict)
        .map((thana) => ({ id: thana.id, name: thana.name }));
      setFilteredThanas(filtered);
    } else {
      setFilteredThanas([]);
    }
    setSelectedThana("");
  }, [selectedDistrict, allThanas]);

  // Fetch product and post data
  useEffect(() => {
    const fetchPostsAndProducts = async () => {
      try {
        const [productRes, postRes] = await Promise.all([
          fetch(`${baseUrl}/api/product`),
          fetch(`${baseUrl}/posts`),
        ]);
        const productData = await productRes.json();
        const postData = await postRes.json();
        setProducts(productData.data);
        setPosts(postData.data);
      } catch (err) {
        console.error("Failed to fetch posts or products", err);
      }
    };
    fetchPostsAndProducts();
  }, []);

  // Filter logic
  useEffect(() => {
    const filterByLocationAndSearch = () => {
      const searchLower = searchQuery.toLowerCase();
      const isAnyLocationSelected =
        selectedDivision || selectedDistrict || selectedThana;

      const filtered = [...products, ...posts].filter((item) => {
        const matchesQuery = item.title?.toLowerCase().includes(searchLower);
        if (!isAnyLocationSelected) {
          return matchesQuery;
        }

        // Skip items without required location data
        if (selectedDivision && !item.division) return false;
        if (selectedDistrict && !item.district) return false;
        if (selectedThana && !item.thana) return false;

        const matchesDivision = selectedDivision
          ? item.division?.id?.toString() === selectedDivision
          : true;
        const matchesDistrict = selectedDistrict
          ? item.district?.id?.toString() === selectedDistrict
          : true;
        const matchesThana = selectedThana
          ? item.thana?.id?.toString() === selectedThana
          : true;

        return (
          matchesDivision && matchesDistrict && matchesThana && matchesQuery
        );
      });

      setFilteredResults(filtered);
    };

    filterByLocationAndSearch();
  }, [
    searchQuery,
    selectedDivision,
    selectedDistrict,
    selectedThana,
    products,
    posts,
  ]);

  // Hide dropdown if input is cleared
  useEffect(() => {
    if (!searchQuery.trim()) {
      setHasInteractedWithSearch(false);
    }
  }, [searchQuery]);

  const handleSearch = () => {
    onSearch({
      division: selectedDivision,
      district: selectedDistrict,
      thana: selectedThana,
      query: searchQuery,
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setHasInteractedWithSearch(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 w-full sm:w-auto relative pt-6 sm:pt-0"
    >
      {/* Division Dropdown */}
      {/* <select
        value={selectedDivision}
        onChange={(e) => setSelectedDivision(e.target.value)}
        className="w-full sm:w-auto text-sm text-center text-gray-400 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-3 py-2"
      >
        <option value="">Division</option>
        {divisions.map((div) => (
          <option key={div.id} value={div.id}>
            {div.name}
          </option>
        ))}
      </select> */}

      {/* District Dropdown */}
      {/* <select
        value={selectedDistrict}
        onChange={(e) => setSelectedDistrict(e.target.value)}
        disabled={!selectedDivision}
        className="w-full sm:w-auto text-sm text-center text-gray-400 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-3 py-2"
      >
        <option value="">District</option>
        {filteredDistricts.map((dist) => (
          <option key={dist.id} value={dist.id}>
            {dist.name}
          </option>
        ))}
      </select> */}

      {/* Thana Dropdown */}
      {/* <select
        value={selectedThana}
        onChange={(e) => setSelectedThana(e.target.value)}
        disabled={!selectedDistrict}
        className="w-full sm:w-auto text-sm text-center text-gray-400 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-3 py-2"
      >
        <option value="">Thana</option>
        {filteredThanas.map((thana) => (
          <option key={thana.id} value={thana.id}>
            {thana.name}
          </option>
        ))}
      </select> */}

      {/* Search Box */}
      <div className="relative w-full sm:w-80 flex-shrink-0">
        <input
          type="text"
          value={searchQuery}
          onFocus={() => setHasInteractedWithSearch(true)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setHasInteractedWithSearch(true);
          }}
          placeholder="Enter product or service to search"
          className="pl-8 pr-10 py-2 text-sm text-black dark:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 w-full"
        />
        <button
          onClick={handleSearch}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#FA8C01]"
        >
          <BsSearch />
        </button>
      </div>

      {/* Search Results Dropdown */}
      <AnimatePresence>
        {hasInteractedWithSearch && (
          <>
            {filteredResults.length > 0 ? (
              <motion.div
                className="absolute top-full left-0 w-full bg-white border dark:bg-gray-800 dark:border-gray-600 shadow-lg rounded-md mt-2 z-10 max-h-96 overflow-y-auto pr-1"
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={containerVariants}
              >
                <ul>
                  {filteredResults.map((item) => {
                    const isProduct = !!item.price || !!item.category;
                    const linkHref = isProduct
                      ? `/product-details/${item.id}`
                      : `/post`;

                    return (
                      <Link
                        key={`${item.id}-${item.postType || item.category?.id}`}
                        href={linkHref}
                        className="block"
                        onClick={() => setHasInteractedWithSearch(false)}
                      >
                        <motion.li
                          className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer flex items-center gap-3"
                          variants={itemVariants}
                          whileHover="hover"
                        >
                          <div className="flex-1">{item.title}</div>
                          {item.price && (
                            <div className="text-xs text-gray-500">
                              {item.price}
                            </div>
                          )}
                          {item.imageUrl || item.imageUrl1 ? (
                            <Image
                              src={item.imageUrl || item.imageUrl1}
                              alt={item.title}
                              width={80}
                              height={80}
                              className="object-cover w-12 h-12 rounded-md"
                            />
                          ) : (
                            <div className="w-20 h-20 bg-gray-300 rounded-md" />
                          )}
                        </motion.li>
                      </Link>
                    );
                  })}
                </ul>
              </motion.div>
            ) : (
              <div className="absolute top-full left-0 w-full bg-white border dark:bg-gray-800 dark:border-gray-600 shadow-lg rounded-md mt-2 z-10 p-4">
                <p className="text-sm text-gray-500">
                  No products found for the selected location.
                </p>
              </div>
            )}
          </>
        )}
      </AnimatePresence>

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
  );
};

export default LocationSearchFilter;
