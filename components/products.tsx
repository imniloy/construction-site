"use client";
import { baseUrl } from "@/utils/constant";
import { COLORS } from "@/config/colors";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import { BsFillPenFill, BsSearch } from "react-icons/bs";
import { FaEye, FaSave, FaTimes, FaTrashAlt } from "react-icons/fa";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "react-toastify";
import CategoryDropdown from "./categoryDropdown";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
});

// Animation variants
const productItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  hover: { scale: 1.03 },
};
const modalBackdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};
const modalContentVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [product, setProduct] = useState<any>({
    id: null,
    title: "",
    price: "",
    description: "",
    link: "",
    latitude: undefined,
    longitude: undefined,
    storeId: "",
    categoryId: "",
    isFeatured: false,
  });
  const [image1, setImage1] = useState<File | null>(null);
  const [image2, setImage2] = useState<File | null>(null);
  const [image3, setImage3] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [productToBoost, setProductToBoost] = useState<number | null>(null);
  const [boostAmount, setBoostAmount] = useState<number>(80);
  const [boostDuration, setBoostDuration] = useState<number>(3);
  const [isBoosting, setIsBoosting] = useState(false);

  const boostAmountOptions = [50, 80, 100, 150, 200];
  const boostDurationOptions = [1, 3, 7, 14, 30];

  const cookies = parseCookies();
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  if (!user || user.type !== "agent") {
    return null;
  }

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

  const currentOwnerId = Number(user.id);

  const fetchInitialData = async () => {
    try {
      const [productRes, storeRes, categoryRes] = await Promise.all([
        fetch(`${baseUrl}/api/product`),
        fetch(`${baseUrl}/api/store`),
        fetch(`${baseUrl}/api/category`),
      ]);
      const productData = await productRes.json();
      const storeData = await storeRes.json();
      const categoryData = await categoryRes.json();
      setProducts(productData.data || []);
      setStores(storeData.data || []);
      setCategories(categoryData.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Error fetching data.");
    }
  };

  const handleInputChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setProduct({
      ...product,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleFileChange = (e: any, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    switch (field) {
      case "image1":
        setImage1(file);
        break;
      case "image2":
        setImage2(file);
        break;
      case "image3":
        setImage3(file);
        break;
      case "video":
        setVideo(file);
        break;
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }
    setIsSaving(true);
    const formData = new FormData();
    Object.entries(product).forEach(([key, value]) => {
      if (
        value !== null &&
        value !== undefined &&
        value !== "" &&
        typeof value !== "object"
      ) {
        formData.append(key, String(value));
      }
    });
    if (image1) formData.append("image1", image1);
    if (image2) formData.append("image2", image2);
    if (image3) formData.append("image3", image3);
    if (video) formData.append("video", video);
    try {
      const response = await fetch(
        isEditing
          ? `${baseUrl}/api/product/${product.id}`
          : `${baseUrl}/api/product`,
        {
          method: isEditing ? "PUT" : "POST",
          body: formData,
          credentials: "include",
          headers: {
            "X-CSRF-Token": csrfToken,
          },
        }
      );
      if (!response.ok) throw new Error("Request failed");
      toast.success(isEditing ? "Product updated!" : "Product created!");
      setShowModal(false);
      fetchInitialData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save product.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }
    try {
      await fetch(`${baseUrl}/api/product/${productToDelete}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
      });
      toast.success("Product deleted.");
      setShowDeleteModal(false);
      fetchInitialData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete product.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBoost = async () => {
    if (!productToBoost || !user?.id) return;
    setIsBoosting(true);
    try {
      const response = await fetch(`${baseUrl}/boost-item`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          agentId: user.id,
          productId: productToBoost,
          amount: boostAmount,
          durationInDays: boostDuration,
        }),
        credentials: "include",
      });
      if (!response.ok) throw new Error("Boost request failed");
      toast.success("Product boosted successfully!");
      setShowBoostModal(false);
      fetchInitialData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to boost product.");
    } finally {
      setIsBoosting(false);
    }
  };

  const openModal = (prod: any = null) => {
    if (prod) {
      setProduct({
        ...prod,
        categoryId: prod.category?.id || "",
        storeId: prod.store?.id || "",
        imageUrl1: prod.imageUrl1 || "",
        imageUrl2: prod.imageUrl2 || "",
        imageUrl3: prod.imageUrl3 || "",
        videoUrl: prod.videoUrl || "",
      });
      setIsEditing(true);
    } else {
      setIsEditing(false);
      setProduct({
        id: null,
        title: "",
        price: "",
        description: "",
        link: "",
        latitude: location?.latitude,
        longitude: location?.longitude,
        categoryId: "",
        storeId: "",
        isFeatured: false,
      });
      setImage1(null);
      setImage2(null);
      setImage3(null);
      setVideo(null);
    }
    setShowModal(true);
    setShowBoostModal(false);
  };

  const renderCategoryOptions = (
    categories: any[],
    level = 0
  ): JSX.Element[] => {
    return categories.flatMap((category) => {
      const indent = "— ".repeat(level);
      const currentOption = (
        <option key={category.id} value={category.id}>
          {indent + category.name}
        </option>
      );
      const childOptions = category.children?.length
        ? renderCategoryOptions(category.children, level + 1)
        : [];
      return [currentOption, ...childOptions];
    });
  };

  useEffect(() => {
    fetchInitialData();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        toast.error("Enable location access.");
      }
    );
  }, []);

  const filteredProducts = products.filter((prod: any) => {
    return (
      prod.store?.owner?.id === currentOwnerId &&
      prod.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      {/* Search & Filter UI */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-4">
        <div className="relative w-3/4 sm:w-[400px]">
          <input
            type="text"
            placeholder="Search Product"
            className="w-full px-4 py-3 rounded-sm text-sm shadow-[0_2px_6px_rgba(0,0,0,0.2)] dark:bg-gray-700 dark:text-white"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
          <BsSearch className="absolute right-3 top-1/2 transform -translate-y-1/2" style={{ color: COLORS.accent }} />
        </div>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 text-white rounded-md ml-auto"
          style={{ backgroundColor: COLORS.accent }}
        >
          Create Product
        </button>
      </div>

      {/* Product List */}
      <div className="space-y-4">
        {paginatedProducts.map((prod: any) => (
          <motion.div
            key={prod.id}
            className="relative flex flex-col md:flex-row bg-white dark:bg-gray-800 border dark:border-gray-700 rounded shadow overflow-hidden"
            variants={productItemVariants}
            initial="hidden"
            animate="visible"
            whileHover="hover"
            transition={{ duration: 0.3 }}
          >
            <div className="flex gap-2 p-4 overflow-x-auto w-full md:w-2/5">
              {[prod.imageUrl1, prod.imageUrl2, prod.imageUrl3].map(
                (url, idx) =>
                  url ? (
                    <div
                      key={idx}
                      className="relative min-w-[100px] h-[80px] bg-gray-300 dark:bg-gray-600 rounded-md"
                    >
                      <Image
                        src={url}
                        alt={`Image ${idx + 1}`}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                  ) : null
              )}
              {prod.videoUrl && (
                <video
                  controls
                  className="min-w-[120px] h-[80px] rounded bg-black"
                  src={prod.videoUrl}
                />
              )}
            </div>
            <div className="relative p-4 w-full">
              <h3 className="text-lg font-semibold mb-1">{prod.title}</h3>
              <p className="text-sm font-medium mb-1" style={{ color: COLORS.accent }}>
                {prod.store?.name || "No Store"}
              </p>
              <p className="text-md text-gray-500 dark:text-gray-400 mb-1">
                {prod.description
                  ? (() => {
                      const div = document.createElement("div");
                      div.innerHTML = prod.description;
                      return (
                        (div.textContent || div.innerText || "").substring(
                          0,
                          50
                        ) + "..."
                      );
                    })()
                  : ""}
              </p>
              <p className="text-lg font-bold" style={{ color: COLORS.error }}>
                Tk {prod.price}
              </p>
              <div className="absolute bottom-2 right-2 flex space-x-2">
                <div className="text-white p-2 rounded-sm shadow-md cursor-pointer" style={{ backgroundColor: COLORS.accent }}>
                  <FaEye className="h-4 w-4" />
                </div>
                <div
                  className="bg-[#FFD8A7] text-[#878686] p-2 rounded-sm shadow-md cursor-pointer"
                  onClick={() => openModal(prod)}
                >
                  <BsFillPenFill className="h-4 w-4" />
                </div>
                <div
                  className="bg-[#FFD8A7] text-[#878686] p-2 rounded-sm shadow-md cursor-pointer"
                  onClick={() => {
                    setProductToDelete(prod.id);
                    setShowDeleteModal(true);
                  }}
                >
                  <FaTrashAlt className="h-4 w-4" />
                </div>
                {/* Boost Button */}
                {prod.store?.owner?.id === currentOwnerId && (
                  <button
                    className="bg-[#4CAF50] text-white px-2 py-1 rounded-sm shadow-md cursor-pointer text-xs"
                    onClick={() => {
                      setProductToBoost(prod.id);
                      setShowBoostModal(true);
                    }}
                  >
                    Boost this product
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-6 space-x-1 text-sm">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="min-w-[80px] h-8 text-gray-500 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {"<"} Previous
        </button>
        {[...Array(totalPages)].map((_, idx) => {
          const pageNum = idx + 1;
          return (
            <button
              key={pageNum}
              onClick={() => setCurrentPage(pageNum)}
              className={`w-8 h-8 rounded font-semibold ${
                pageNum === currentPage
                  ? "text-white"
                  : "dark:bg-gray-800 text-gray-500 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
              style={pageNum === currentPage ? { backgroundColor: COLORS.accent } : {}}
            >
              {pageNum}
            </button>
          );
        })}
        <button
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
          className="min-w-[80px] h-8 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ color: COLORS.accent }}
        >
          Next {">"}
        </button>
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="bg-white p-6 rounded-md shadow-lg w-full max-w-lg max-h-[80vh] overflow-y-auto"
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  {isEditing ? "Edit Product" : "Create Product"}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="title"
                  placeholder="Title"
                  value={product.title ?? ""}
                  onChange={handleInputChange}
                  required
                  className="w-full border px-3 py-2"
                />
                <input
                  type="number"
                  name="price"
                  placeholder="Price"
                  value={product.price ?? ""}
                  onChange={handleInputChange}
                  required
                  className="w-full border px-3 py-2"
                />
                <ReactQuill
                  theme="snow"
                  value={product.description || ""}
                  onChange={(value: any) => {
                    if (product.description !== value) {
                      setProduct((prev: any) => ({
                        ...prev,
                        description: value,
                      }));
                    }
                  }}
                  className="w-full"
                  placeholder="Write your description here..."
                  modules={{
                    toolbar: [
                      [{ header: "1" }, { header: "2" }, { font: [] }],
                      [{ list: "ordered" }, { list: "bullet" }],
                      ["bold", "italic", "underline", "strike"],
                      ["blockquote", "code-block"],
                      [{ align: [] }],
                      ["link", "image", "video"],
                      [{ color: [] }, { background: [] }],
                      [{ size: ["small", "normal", "large", "huge"] }],
                      [{ font: [] }],
                      ["clean"],
                    ],
                  }}
                />
                <input
                  type="url"
                  name="link"
                  placeholder="Link (optional)"
                  value={product.link ?? ""}
                  onChange={handleInputChange}
                  className="w-full border px-3 py-2"
                />
                {isEditing && (
                  <div className="space-y-2">
                    {product.imageUrl1 && (
                      <Image
                        src={product.imageUrl1}
                        alt="Image 1"
                        width={100}
                        height={80}
                        className="rounded"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "image1")}
                      className="w-full"
                    />
                    {product.imageUrl2 && (
                      <Image
                        src={product.imageUrl2}
                        alt="Image 2"
                        width={100}
                        height={80}
                        className="rounded"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "image2")}
                      className="w-full"
                    />
                    {product.imageUrl3 && (
                      <Image
                        src={product.imageUrl3}
                        alt="Image 3"
                        width={100}
                        height={80}
                        className="rounded"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "image3")}
                      className="w-full"
                    />
                    {product.videoUrl && (
                      <video
                        key={product.videoUrl}
                        controls
                        className="w-full rounded h-40"
                        onError={() => console.error("Video failed to load")}
                      >
                        <source src={product.videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    )}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFileChange(e, "video")}
                      className="w-full"
                    />
                  </div>
                )}
                {!isEditing && (
                  <div className="space-y-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "image1")}
                      className="w-full"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "image2")}
                      className="w-full"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "image3")}
                      className="w-full"
                    />
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleFileChange(e, "video")}
                      className="w-full"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Select Category
                  </label>
                  <CategoryDropdown
                    categories={categories}
                    selectedCategoryId={product.categoryId}
                    onSelect={(id, name) =>
                      setProduct((prev: any) => ({ ...prev, categoryId: id }))
                    }
                  />
                </div>
                <select
                  name="storeId"
                  value={product.storeId}
                  onChange={handleInputChange}
                  required
                  className="w-full border px-3 py-2"
                >
                  <option value="">Select Store</option>
                  {stores
                    .filter((store: any) => store.owner?.id === currentOwnerId)
                    .map((store: any) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                </select>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={product.isFeatured}
                    onChange={handleInputChange}
                  />
                  <span>Featured Product</span>
                </label>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="text-sm text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white text-sm rounded-md inline-flex items-center"
                    style={{ backgroundColor: COLORS.accent }}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <svg
                          className="animate-spin h-4 w-4 mr-2 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                          ></path>
                        </svg>
                        {isEditing ? "Updating..." : "Creating..."}
                      </>
                    ) : (
                      <>
                        <FaSave className="mt-1 mr-1" />
                        {isEditing ? "Update" : "Create"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="bg-white p-6 rounded-md shadow-lg w-full max-w-sm"
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
              <p className="text-sm text-gray-700 mb-4">
                Are you sure you want to delete this product?
              </p>
              <div className="flex justify-between">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="text-sm text-gray-600"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md text-sm flex items-center justify-center"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 mr-2 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                        ></path>
                      </svg>
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Boost Modal */}
      <AnimatePresence>
        {showBoostModal && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <motion.div
              className="bg-white p-6 rounded-md shadow-lg w-full max-w-sm"
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.3 }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Boost Product</h2>
                <button
                  type="button"
                  onClick={() => setShowBoostModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes className="h-5 w-5" />
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await handleBoost();
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Boost Amount (Tk)
                  </label>
                  <select
                    value={boostAmount}
                    onChange={(e) => setBoostAmount(Number(e.target.value))}
                    className="w-full border px-3 py-2"
                    required
                  >
                    {boostAmountOptions.map((amount) => (
                      <option key={amount} value={amount}>
                        {amount}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Duration (Days)
                  </label>
                  <select
                    value={boostDuration}
                    onChange={(e) => setBoostDuration(Number(e.target.value))}
                    className="w-full border px-3 py-2"
                    required
                  >
                    {boostDurationOptions.map((days) => (
                      <option key={days} value={days}>
                        {days}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setShowBoostModal(false)}
                    className="text-sm text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white text-sm rounded-md inline-flex items-center"
                    style={{ backgroundColor: COLORS.accent }}
                    disabled={isBoosting}
                  >
                    {isBoosting ? (
                      <>
                        <svg
                          className="animate-spin h-4 w-4 mr-2 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                          ></path>
                        </svg>
                        Boosting...
                      </>
                    ) : (
                      "Boost Now"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
