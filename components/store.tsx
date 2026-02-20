"use client";
import { useState, useEffect } from "react";
import { FaSave, FaMapMarkerAlt, FaTrashAlt } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { parseCookies } from "nookies";
import { baseUrl } from "@/utils/constant";
import { toast } from "react-toastify";
import { COLORS } from "@/config/colors";
import { getAreaNameFromCoords } from "@/utils/getAreaFromCoordinates";
import { motion, AnimatePresence } from "framer-motion";

type Store = {
  id: number;
  name: string;
  ownerId: number;
  ownerType: string;
  latitude?: number;
  longitude?: number;
  link?: string;
  image?: string;
  areaName?: string;
  createdAt?: string;
  updatedAt?: string;
  owner?: {
    id: number;
    type: string;
    full_name: string;
    email: string;
    phone_no: string;
    [key: string]: any;
  };
};

export default function StorePage() {
  const router = useRouter();
  const [stores, setStores] = useState<Store[]>([]);
  const [store, setStore] = useState({
    id: null,
    name: "",
    ownerId: 0,
    ownerType: "agent",
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
    link: "",
    image: undefined,
  });
  const [image, setImage] = useState<File | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");

  const cookies = parseCookies();
  const currentOwnerId = cookies.user ? Number(JSON.parse(cookies.user).id) : 0;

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
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setStore((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
        },
        () => {
          toast.warn("Could not fetch location. Saving without coordinates.");
        }
      );
    } else {
      toast.warn("Geolocation not supported. Saving without coordinates.");
    }

    fetchStoresForOwner();
  }, [currentOwnerId]);

  const fetchStoresForOwner = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/store`);
      const data = await response.json();

      if (data.success && data.data) {
        const ownerStores: Store[] = data.data.filter(
          (store: Store) => store.owner?.id === currentOwnerId
        );

        // Attach area names via reverse geocoding
        const storesWithArea: Store[] = await Promise.all(
          ownerStores.map(async (store) => {
            let areaName = "Unknown Area";

            if (
              typeof store.latitude === "number" &&
              typeof store.longitude === "number"
            ) {
              try {
                areaName = await getAreaNameFromCoords(
                  store.latitude,
                  store.longitude
                );
              } catch (err) {
                console.warn(`Geocoding failed for store ${store.id}:`, err);
              }
            }

            return { ...store, areaName };
          })
        );

        setStores(storesWithArea);
      }
    } catch (error) {
      console.error("Error fetching stores:", error);
      toast.error("Error fetching stores.");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStore({ ...store, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    if (store.latitude === undefined || store.longitude === undefined) {
      toast.warn("Location not available. Saving without coordinates.");
    }

    const formData = new FormData();
    formData.append("name", store.name);
    formData.append("ownerId", String(currentOwnerId));
    formData.append("ownerType", String(store.ownerType));
    if (store.latitude !== undefined) {
      formData.append("latitude", String(store.latitude));
    }
    if (store.longitude !== undefined) {
      formData.append("longitude", String(store.longitude));
    }
    formData.append("link", store.link);
    if (image) formData.append("image", image);

    try {
      if (!csrfToken) {
        toast.warning("CSRF token not ready. Please try again in a moment.");
        return;
      }

      const response = await fetch(
        isEditing ? `${baseUrl}/api/store/${store.id}` : `${baseUrl}/api/store`,
        {
          method: isEditing ? "PUT" : "POST",
          body: formData,
          credentials: "include",
          headers: {
            "X-CSRF-Token": csrfToken,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save store");
      }

      toast.success(isEditing ? "Store updated!" : "Store created!");
      setShowModal(false);
      fetchStoresForOwner();
    } catch (error) {
      console.error(error);
      toast.error("There was an error saving the store.");
    } finally {
      setIsSaving(false); // 🔹 End loading
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    try {
      const response = await fetch(`${baseUrl}/api/store/${storeToDelete}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
      });

      if (!response.ok) {
        throw new Error("Store deletion failed");
      }

      toast.success("Store deleted successfully!");
      setShowDeleteModal(false);
      fetchStoresForOwner();
    } catch (error) {
      console.error(error);
      toast.error("There was an error deleting the store.");
    } finally {
      setIsDeleting(false); // 🔹 End loading
    }
  };

  const openModal = (storeToEdit: any = null) => {
    if (storeToEdit) {
      setStore({
        id: storeToEdit.id ?? null,
        name: storeToEdit.name ?? "",
        ownerId: currentOwnerId,
        ownerType: "agent",
        latitude: storeToEdit.latitude ?? undefined,
        longitude: storeToEdit.longitude ?? undefined,
        link: storeToEdit.link ?? "",
        image: storeToEdit.image ?? undefined,
      });
      setIsEditing(true);
    } else {
      setStore((prev) => ({
        id: null,
        name: "",
        ownerId: currentOwnerId,
        ownerType: "agent",
        latitude: prev.latitude,
        longitude: prev.longitude,
        link: "",
        image: undefined,
      }));
      setIsEditing(false);
    }

    setShowModal(true);
  };

  const openDeleteModal = (store: any) => {
    setStoreToDelete(store.id);
    setShowDeleteModal(true);
  };

  return (
    <div className="relative">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Stores</h1>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 text-white rounded-md"
          style={{ backgroundColor: COLORS.accent }}
        >
          Create Store
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border border-gray-300">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-2 border-b">Name</th>
              <th className="p-2 border-b">Link</th>
              <th className="p-2 border-b">Area</th>
              <th className="p-2 border-b text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <motion.tr
                key={store.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                whileHover={{
                  scale: 1.02,
                  backgroundColor: "rgba(243, 244, 246, 1)",
                }} // corresponds to bg-gray-50
                className="cursor-pointer"
              >
                <td className="p-2 border-b">{store.name}</td>
                <td className="p-2 border-b text-blue-600 hover:underline">
                  <a
                    href={store.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {store.link}
                  </a>
                </td>
                <td className="p-2 border-b">{store.areaName}</td>
                <td className="p-2 border-b text-right space-x-4">
                  <button
                    onClick={() => openModal(store)}
                    className="text-sm text-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDeleteModal(store)}
                    className="text-sm text-red-600"
                  >
                    <FaTrashAlt />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {(showModal || showDeleteModal) && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <motion.div
            key="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex justify-center items-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white p-6 rounded-md shadow-lg w-full max-w-lg"
            >
              <h2 className="text-2xl font-semibold mb-4">
                {isEditing ? "Edit Store" : "Create Store"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Store Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={store.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 mt-2 border rounded-sm text-sm shadow-sm focus:outline-none focus:ring-2"
                    style={{ outlineColor: COLORS.accent }}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="link"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Store Link (optional)
                  </label>
                  <input
                    type="url"
                    id="link"
                    name="link"
                    value={store.link}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 mt-2 border rounded-sm text-sm shadow-sm focus:outline-none focus:ring-2"
                    style={{ outlineColor: COLORS.accent }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Store Image
                  </label>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="w-full px-4 py-2 mt-2 border rounded-sm text-sm shadow-sm"
                  />
                </div>

                {(store.latitude === undefined ||
                  store.longitude === undefined) && (
                  <p className="text-sm text-yellow-600">
                    Location not detected. Store will be saved without
                    coordinates.
                  </p>
                )}

                <div className="flex justify-between items-center mt-4">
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
                        Saving...
                      </>
                    ) : (
                      <>
                        <FaSave className="mt-1 mr-1" />
                        {isEditing ? "Update Store" : "Save Store"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {showDeleteModal && (
          <motion.div
            key="deleteModal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex justify-center items-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white p-6 rounded-md shadow-lg w-full max-w-sm"
            >
              <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
              <p className="text-sm text-gray-700 mb-4">
                Are you sure you want to delete the store?
              </p>
              <div className="flex justify-between items-center">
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
    </div>
  );
}
