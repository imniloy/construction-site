"use client";

import {
  FaMapMarkerAlt,
  FaTimes,
  FaThList,
  FaSearch,
  FaBookmark,
} from "react-icons/fa";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import NextLink from "next/link";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { baseUrl } from "@/utils/constant";
import { motion, AnimatePresence } from "framer-motion";

const SkeletonCard = () => (
  <div className="animate-pulse flex flex-col md:flex-row bg-white dark:bg-gray-800 border dark:border-gray-700 rounded shadow overflow-hidden">
    <div className="w-full md:w-2/5 h-40 bg-gray-300 dark:bg-gray-600" />
    <div className="p-4 space-y-2 flex-1">
      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full" />
    </div>
  </div>
);

export default function AdsPage() {
  const [showModal, setShowModal] = useState(false);
  const [showMoreLocations, setShowMoreLocations] = useState(false);
  const [selectedDivisionId, setSelectedDivisionId] = useState("");
  const [selectedDistrictId, setSelectedDistrictId] = useState("");
  const [selectedThanaId, setSelectedThanaId] = useState("");

  const [selectedPostType, setSelectedPostType] = useState("All");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false); // Added featured state
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [divisions, setDivisions] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [thanas, setThanas] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null
  );

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/api/category`).then((r) => r.json()),
      fetch(`${baseUrl}/api/division`).then((r) => r.json()),
      fetch(`${baseUrl}/api/division`).then((r) => r.json()),
      fetch(`${baseUrl}/api/thana`).then((r) => r.json()),
      fetch(`${baseUrl}/posts`).then((r) => r.json()),
    ]).then(([catRes, divRes, distRes, thanaRes, postRes]) => {
      if (catRes.success) setCategories(catRes.data);
      if (divRes.success) setDivisions(divRes.data);
      if (distRes.success) setDistricts(distRes.data);
      if (thanaRes.success) setThanas(thanaRes.data);
      if (postRes.status === "success") setPosts(postRes.data);
      setLoading(false);
    });
  }, []);

  const filtered = posts.filter((p) => {
    if (selectedDivisionId && p.division?.id !== selectedDivisionId)
      return false;
    if (selectedDistrictId && p.district?.id !== selectedDistrictId)
      return false;
    if (selectedThanaId && p.thana?.id !== selectedThanaId) return false;

    if (selectedCategoryId && p.category?.id !== selectedCategoryId)
      return false;

    if (selectedPostType !== "All") {
      const isBuy = selectedPostType === "Buy";
      if (isBuy !== (p.postType === "need")) return false;
    }

    const search = searchTerm.toLowerCase();
    if (
      search &&
      !(
        p.title.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search)
      )
    )
      return false;

    return true;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const gotoPage = (n: number) =>
    setCurrentPage(Math.min(Math.max(n, 1), totalPages));

  useEffect(() => {}, [
    selectedDivisionId,
    selectedCategoryId,
    selectedDistrictId,
    selectedThanaId,
  ]);

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-white">
      {/* Banner */}
      <div className="relative mt-10 w-full h-64 md:h-80">
        <Image
          src="/ad-details.png"
          layout="fill"
          className="object-cover rounded-md"
          alt="Banner"
        />
      </div>

      {/* Filter Header */}
      <div className="px-4 py-6 space-y-4 border-b dark:border-gray-700">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2"
          >
            <FaMapMarkerAlt className="text-[#FA8C01]" />
            <span className="text-xl font-semibold">Select Location</span>
          </button>
          <button
            onClick={() => setShowCategoryModal(true)}
            className="flex items-center gap-2"
          >
            <FaThList className="text-[#FA8C01]" />
            <span className="text-xl font-semibold">Select Category</span>
          </button>

          <div className="flex items-center w-full md:w-1/3 border rounded-full px-4 py-2 bg-gray-100 dark:bg-gray-800">
            <input
              type="text"
              placeholder="What are you looking for?"
              className="bg-transparent w-full focus:outline-none text-sm"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
            <FaSearch className="text-[#FA8C01] mr-2" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col md:flex-row px-4 py-6 gap-6 shadow-xl dark:shadow-gray-700">
        {/* Sidebar */}
        <div className="w-full md:w-1/3 lg:w-1/4 space-y-6 border-r dark:border-gray-700 px-4">
          {/* Urgent & Featured Filters */}
          {/* <div>
            <h3 className="font-semibold text-md my-4">Filter ads by</h3>
            <label className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                className="w-4 h-4 accent-[#FA8C01]"
                checked={urgentOnly}
                onChange={(e) => setUrgentOnly(e.target.checked)}
              />
              <div className="bg-[#FA8C01] text-xs text-center text-white px-7 py-1 rounded-md font-semibold">
                {" "}
                URGENT
              </div>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="w-4 h-4 accent-[#001ED3]"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
              />
              <div className="bg-[#001ED3] text-xs text-center text-white px-6 py-1 rounded-md font-semibold">
                {" "}
                FEATURED
              </div>
            </label>
          </div> */}

          {/* Type of Ads */}
          <div>
            <h3 className="font-semibold text-md my-4">Type of ads</h3>
            <select
              className="w-full border rounded p-2 bg-white dark:bg-gray-800 text-gray-500"
              value={selectedPostType}
              onChange={(e) => {
                setSelectedPostType(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option>All</option>
              <option>Buy</option>
              <option>Sell</option>
            </select>
          </div>

          {/* Location Filters */}
          <div>
            <h3 className="font-semibold text-md my-4">Division</h3>
            {divisions
              .slice(0, showMoreLocations ? divisions.length : 3)
              .map((div) => (
                <p
                  key={div.id}
                  className={`text-sm py-1 sm:ml-2 cursor-pointer ${
                    selectedDivisionId === div.id.toString() ? "font-bold" : ""
                  }`}
                  onClick={() => {
                    setSelectedDivisionId(div.id.toString());
                    setSelectedDistrictId("");
                    setSelectedThanaId("");
                    setCurrentPage(1);
                  }}
                >
                  <span className="text-[#FA8C01]">{div.name}</span>
                </p>
              ))}
            <button
              onClick={() => setShowMoreLocations(!showMoreLocations)}
              className="text-sm sm:ml-2 text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-2"
            >
              {showMoreLocations ? (
                <>
                  Show Less <IoIosArrowUp />
                </>
              ) : (
                <>
                  Show More <IoIosArrowDown />
                </>
              )}
            </button>

            {selectedDivisionId && (
              <>
                {/* District Dropdown */}
                <div className="mt-4">
                  <label className="block text-sm font-medium">District</label>
                  <select
                    className="w-full rounded border p-2 bg-white dark:bg-gray-800"
                    value={selectedDistrictId}
                    onChange={(e) => {
                      setSelectedDistrictId(e.target.value);
                      setSelectedThanaId("");
                      setCurrentPage(1);
                    }}
                  >
                    <option value="">All Districts</option>
                    {districts
                      // .filter(
                      //   (d) => d.division?.id.toString() === selectedDivisionId
                      // )
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Thana Dropdown */}
                {selectedDistrictId && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium">Thana</label>
                    <select
                      className="w-full rounded border p-2 bg-white dark:bg-gray-800"
                      value={selectedThanaId}
                      onChange={(e) => {
                        setSelectedThanaId(e.target.value);
                        setCurrentPage(1);
                      }}
                    >
                      <option value="">All Thanas</option>
                      {thanas
                        // .filter(
                        //   (t) =>
                        //     t.district?.id.toString() === selectedDistrictId
                        // )
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Listings */}
        <div className="flex-1 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <nav className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Home {"<"} All ads in Bangladesh
              </nav>
              <h2 className="text-sm mt-6 font-semibold">
                Buy, Sell or Find Anything in Bangladesh
              </h2>
              <p className="text-sm mt-1 text-gray-600 dark:text-gray-400">
                Showing {filtered.length} ads across {totalPages} pages
              </p>
            </div>
            {/* <button className="flex items-center text-[#FA8C01]">
              <FaBookmark className="mr-1" />{" "}
              <span className="text-sm">Save Search</span>
            </button> */}
          </div>

          {/* Billboard */}
          <div className="w-full h-80 bg-gray-200 dark:bg-gray-700 rounded shadow">
            {/* Replace with your image */}
            <img
              src="/construction_billboard.jpg"
              alt="Ad Billboard"
              className="w-full h-full object-cover rounded"
            />
          </div>

          <motion.div
            key={currentPage} // triggers animation on page change
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))
              : paginated.map((post) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.05 }}
                  >
                    <NextLink href={`/ad-details?postId=${post.id}`} passHref>
                      <div className="flex flex-col md:flex-row bg-white dark:bg-gray-800 border dark:border-gray-700 rounded shadow overflow-hidden cursor-pointer">
                        <div className="relative w-full md:w-2/5 h-40 bg-gray-300 dark:bg-gray-600 rounded-lg sm:ml-4 sm:my-4">
                          <Image
                            src={post.imageUrl}
                            fill
                            alt={post.title}
                            className="object-cover sm:rounded-lg"
                          />
                        </div>
                        <div className="p-4 w-full">
                          <h3 className="text-lg font-semibold mb-1">
                            {post.title}
                          </h3>
                          <p className="text-sm text-[#FA8C01] font-medium mb-1">
                            {post.user.userType === "agent" ? "Agent" : "User"}{" "}
                            Post
                          </p>
                          <p className="text-md text-gray-500 dark:text-gray-400 mb-1">
                            {post.thana?.name}, {post.district?.name}
                          </p>
                          <div
                            className="text-md text-gray-600"
                            dangerouslySetInnerHTML={{
                              __html: post.description || "",
                            }}
                          />
                        </div>
                      </div>
                    </NextLink>
                  </motion.div>
                ))}
          </motion.div>

          {/* Pagination */}
          <div className="flex justify-center items-center mt-6 space-x-2">
            <button
              disabled={currentPage === 1}
              onClick={() => gotoPage(currentPage - 1)}
              className="px-4 py-2 border rounded disabled:opacity-50"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => gotoPage(i + 1)}
                className={`px-4 py-2 border rounded ${currentPage === i + 1 ? "bg-[#FA8C01] text-white" : ""}`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => gotoPage(currentPage + 1)}
              className="px-4 py-2 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-2xl mx-4"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-gray-500 text-2xl hover:text-gray-700 dark:hover:text-gray-300"
                aria-label="Close"
              >
                <FaTimes />
              </button>
              <div className="space-y-6">
                {/* Title with Icon */}
                <h2 className="flex items-center justify-center space-x-3 text-2xl font-bold text-gray-800 dark:text-white">
                  <FaMapMarkerAlt className="text-[#FA8C01] text-4xl" />
                  <span>Select Location</span>
                </h2>

                {/* Division Dropdown */}
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-white">
                    Division
                  </span>
                  <select
                    className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-800 dark:border-gray-600 text-gray-800 dark:text-white"
                    value={selectedDivisionId}
                    onChange={(e) => {
                      setSelectedDivisionId(e.target.value);
                      setSelectedDistrictId("");
                      setSelectedThanaId("");
                    }}
                  >
                    <option value="">-- Select Division --</option>
                    {divisions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>

                {/* District Dropdown */}
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-white">
                    District
                  </span>
                  <select
                    className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-800 dark:border-gray-600 text-gray-800 dark:text-white"
                    value={selectedDistrictId}
                    onChange={(e) => {
                      setSelectedDistrictId(e.target.value);
                      setSelectedThanaId("");
                    }}
                    disabled={!selectedDivisionId}
                  >
                    <option value="">-- Select District --</option>
                    {districts
                      // .filter(
                      //   (d) => d.division?.id.toString() === selectedDivisionId
                      // )
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                  </select>
                </label>

                {/* Thana Dropdown */}
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-white">
                    Thana
                  </span>
                  <select
                    className="w-full p-2 mt-1 rounded border bg-white dark:bg-gray-800 dark:border-gray-600 text-gray-800 dark:text-white"
                    value={selectedThanaId}
                    onChange={(e) => setSelectedThanaId(e.target.value)}
                    disabled={!selectedDistrictId}
                  >
                    <option value="">-- Select Thana --</option>
                    {thanas
                      // .filter(
                      //   (t) => t.district?.id.toString() === selectedDistrictId
                      // )
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </label>

                {/* Search Button */}
                <div className="flex justify-center mt-4">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-6 py-2 bg-[#FA8C01] text-white text-sm font-medium rounded hover:bg-orange-600 transition duration-200"
                  >
                    Search
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCategoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="relative bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg w-full max-w-xl mx-4"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowCategoryModal(false)}
                className="absolute top-4 right-4 text-gray-500 text-2xl hover:text-gray-700 dark:hover:text-gray-300"
                aria-label="Close"
              >
                <FaTimes />
              </button>

              {/* Modal Title */}
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white">
                Select a Category
              </h2>

              {/* Dropdown Select */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-white mb-2">
                  Category
                </label>
                <select
                  className="w-full p-2 rounded border bg-white dark:bg-gray-800 dark:border-gray-600 text-gray-800 dark:text-white"
                  value={selectedCategoryId ?? ""}
                  onChange={(e) =>
                    setSelectedCategoryId(Number(e.target.value))
                  }
                >
                  <option value="">-- All Categories --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buttons */}
              <div className="flex justify-between">
                <button
                  onClick={() => {
                    setSelectedCategoryId(null);
                    setShowCategoryModal(false);
                  }}
                  className="text-sm text-gray-600 hover:underline"
                >
                  Clear Filter
                </button>
                <button
                  onClick={() => setShowCategoryModal(false)}
                  className="px-6 py-2 bg-[#FA8C01] text-white text-sm font-medium rounded hover:bg-orange-600 transition duration-200"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
