"use client";

import { baseUrl } from "@/utils/constant";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import { CiUser } from "react-icons/ci";
import { FaEdit, FaSearch, FaShare, FaTrashAlt } from "react-icons/fa";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "react-toastify";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
});

type TabType = "all" | "seller" | "customer";

export default function PostPage() {
  const [hasMounted, setHasMounted] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formImage, setFormImage] = useState<File | null>(null);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");

  // Tab and Search states
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("");
  const [thanaFilter, setThanaFilter] = useState("");

  // New states for delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const cookies = hasMounted ? parseCookies() : {};
  const token = cookies.token;
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted) fetchPosts();
  }, [hasMounted]);

  // Filter posts based on tab, search, and location filters
  useEffect(() => {
    let filtered = posts;

    // Filter by tab
    if (activeTab === "seller") {
      filtered = filtered.filter((p) => p.user?.userType === "agent");
    } else if (activeTab === "customer") {
      filtered = filtered.filter((p) => p.user?.userType === "user");
    }

    // Filter by search query (title)
    if (searchQuery.trim()) {
      filtered = filtered.filter((p) =>
        p.title?.toLowerCase().includes(searchQuery.toLowerCase().trim())
      );
    }

    // Filter by district
    if (districtFilter.trim()) {
      filtered = filtered.filter((p) =>
        p.user?.district
          ?.toLowerCase()
          .includes(districtFilter.toLowerCase().trim())
      );
    }

    // Filter by division
    if (divisionFilter.trim()) {
      filtered = filtered.filter((p) =>
        p.user?.division
          ?.toLowerCase()
          .includes(divisionFilter.toLowerCase().trim())
      );
    }

    // Filter by thana
    if (thanaFilter.trim()) {
      filtered = filtered.filter((p) =>
        p.user?.thana?.toLowerCase().includes(thanaFilter.toLowerCase().trim())
      );
    }

    setFilteredPosts(filtered);
  }, [
    posts,
    activeTab,
    searchQuery,
    districtFilter,
    divisionFilter,
    thanaFilter,
  ]);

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

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/posts`);
      const json = await res.json();
      if (json.status === "success") {
        setPosts(json.data);
      } else {
        toast.error("Failed to load posts.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error fetching posts.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = (post?: any) => {
    if (!user) {
      toast.error("Please log in to create or edit posts.");
      return;
    }
    toast.info(post ? "Editing post..." : "Creating new post...");
    if (post) {
      setEditing(post);
      setFormTitle(post.title);
      setFormDesc(post.description);
      setCategoryId(post?.category?.id);
    } else {
      setEditing(null);
      setFormTitle("");
      setFormDesc("");
      setCategoryId(null);
    }
    setFormImage(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    const formData = new FormData();
    formData.append("userId", user.id);
    formData.append("userType", user.type);
    formData.append("title", formTitle);
    formData.append("description", formDesc);
    formData.append("postType", user.type === "agent" ? "product" : "need");
    if (categoryId) {
      formData.append("categoryId", categoryId.toString());
    }
    if (formImage) formData.append("image", formImage);

    if (editing) formData.append("postId", editing.id);

    setIsSubmitting(true);
    try {
      const url = editing ? `${baseUrl}/edit-post` : `${baseUrl}/create-post`;
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "X-CSRF-Token": csrfToken,
        },
        body: formData,
      });

      const json = await res.json();
      if (json.status === "success") {
        toast.success(editing ? "Post updated!" : "Post submitted!");
        setModalOpen(false);
        fetchPosts();
      } else {
        toast.error("Error: " + json.message);
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open the delete confirmation modal
  const confirmDelete = (postId: number) => {
    setPostToDelete(postId);
    setDeleteModalOpen(true);
  };

  // Handle the actual delete after confirming
  const handleDelete = async () => {
    if (!postToDelete || !user) return;

    setIsDeleting(true);

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    try {
      const res = await fetch(`${baseUrl}/delete-post`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": csrfToken,
        },
        body: JSON.stringify({
          postId: postToDelete,
          userId: user.id,
          userType: user.type,
        }),
      });

      const json = await res.json();
      if (json.status === "success") {
        toast.success("Deleted successfully");
        fetchPosts();
      } else {
        toast.error("Delete failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error deleting post");
    } finally {
      setIsDeleting(false);
      setDeleteModalOpen(false);
      setPostToDelete(null);
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setDistrictFilter("");
    setDivisionFilter("");
    setThanaFilter("");
    setActiveTab("all");
  };

  if (!hasMounted) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-2 mb-6">
        <h1 className="text-3xl font-bold">Posts</h1>
        {user && (
          <button
            onClick={() => openModal()}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-400 to-orange-500 text-white font-semibold rounded-full hover:from-orange-500 hover:to-orange-600 transition duration-200 shadow-md"
          >
            + New Post
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: "all", label: "All Posts" },
          { key: "seller", label: "Seller Posts" },
          { key: "customer", label: "Customer Posts" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as TabType)}
            className={`px-4 py-2 rounded-full font-medium transition-all duration-200 ${
              activeTab === tab.key
                ? "bg-gradient-to-r from-orange-400 to-orange-500 text-white shadow-md"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Title Search */}
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          {/* District Filter */}
          <div>
            <input
              type="text"
              placeholder="Filter by district..."
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          {/* Division Filter */}
          <div>
            <input
              type="text"
              placeholder="Filter by division..."
              value={divisionFilter}
              onChange={(e) => setDivisionFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          {/* Thana Filter */}
          <div>
            <input
              type="text"
              placeholder="Filter by thana..."
              value={thanaFilter}
              onChange={(e) => setThanaFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Clear Filters Button */}
        {(searchQuery ||
          districtFilter ||
          divisionFilter ||
          thanaFilter ||
          activeTab !== "all") && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={clearAllFilters}
              className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-4">
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Showing {filteredPosts.length} of {posts.length} posts
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse space-y-3 bg-white dark:bg-gray-800 p-4 rounded-xl shadow"
            >
              <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/2" />
              <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-3/4" />
              <div className="h-40 bg-gray-300 dark:bg-gray-700 rounded" />
            </div>
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            No posts found matching your criteria
          </p>
          {(searchQuery ||
            districtFilter ||
            divisionFilter ||
            thanaFilter ||
            activeTab !== "all") && (
            <button
              onClick={clearAllFilters}
              className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={user}
              onEdit={() => openModal(post)}
              onDelete={() => confirmDelete(post.id)}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md p-6"
            >
              <Modal
                isEditing={!!editing}
                editing={editing}
                title={formTitle}
                desc={formDesc}
                setTitle={setFormTitle}
                setDesc={setFormDesc}
                setImage={setFormImage}
                categoryId={categoryId}
                setCategoryId={setCategoryId}
                onClose={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                isSubmitting={isSubmitting}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md p-6"
            >
              <DeleteConfirmModal
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleDelete}
                isDeleting={isDeleting}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PostCard({ post, currentUser, onEdit, onDelete }: PostCardProps) {
  const router = useRouter();
  const cookies = parseCookies();
  const [csrfToken, setCsrfToken] = useState("");
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  const isOwner = currentUser?.id === post.user?.id;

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

  const startConversation = async () => {
    if (!user) {
      toast.error("Please log in to start a conversation.");
      return;
    }

    const sameUser =
      user.id === post.user?.id && user.type === post.user?.userType;

    if (sameUser) {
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
          user2Id: post.user.id,
          userType2: post.user.userType,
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

  const handleShare = async () => {
    // Check if the post has an image to share
    if (!post.imageUrl) {
      toast.info("This post has no image to share.");
    }

    const shareData: {
      title: string;
      text: string;
      url: string;
      files?: File[];
    } = {
      title: post.title,
      text: post.description,
      url: `${window.location.origin}/post/${post.id}`,
    };

    if (post.imageUrl) {
      try {
        const response = await fetch(post.imageUrl);
        const blob = await response.blob();
        const imageFile = new File([blob], "post-image.jpg", {
          type: blob.type,
        });
        shareData.files = [imageFile];
      } catch (err) {
        console.error("Failed to fetch image for sharing:", err);
        toast.error("Could not load image for sharing. Sharing text only.");
        delete shareData.files; // Remove the files property to fall back
      }
    }

    try {
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare(shareData)
      ) {
        await navigator.share(shareData);
        toast.success("Post shared successfully!");
      } else {
        await navigator.clipboard.writeText(shareData.url);
        toast.success("Post link copied to clipboard!");
      }
    } catch (err) {
      console.error("Error sharing:", err);
      // Fallback for older browsers or failed share
      try {
        if (shareData.url) {
          await navigator.clipboard.writeText(shareData.url);
          toast.success("Post link copied to clipboard!");
        }
      } catch (clipboardErr) {
        toast.error("Unable to share or copy link.");
      }
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="w-full bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 hover:shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center gap-4 px-5 py-4">
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-gray-300 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-gray-800 dark:text-white overflow-hidden">
          {post.user?.image ? (
            <img
              src={post.user.image}
              alt={post.user.full_name || "User Avatar"}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <CiUser className="text-2xl" />
          )}
        </div>

        <div className="flex-1">
          <p className="text-base font-semibold text-gray-900 dark:text-white break-words whitespace-normal">
            {post.user?.full_name || "Unknown"}
          </p>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {post.user?.district && post.user?.thana
              ? `${post.user.district}, ${post.user.thana}`
              : `Posted as: ${post.user?.userType}`}
          </p>
        </div>

        <div className="flex gap-2">
          {/* Share Button */}
          <button
            onClick={handleShare}
            className="text-blue-600 hover:text-blue-800 transition p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
            title="Share"
          >
            <FaShare size={16} />
          </button>

          {isOwner && (
            <>
              <button
                onClick={onEdit}
                className="text-blue-600 hover:text-blue-800 transition p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                title="Edit"
              >
                <FaEdit size={16} />
              </button>
              <button
                onClick={onDelete}
                className="text-red-600 hover:text-red-800 transition p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                title="Delete"
              >
                <FaTrashAlt size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pb-4">
        <div
          className="text-lg text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-2"
          dangerouslySetInnerHTML={{
            __html: post.title || "",
          }}
        />

        {/* ✅ Category Display */}
        {post.category && (
          <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-2">
            Category: {post.category.name}
          </p>
        )}

        <div
          className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-2"
          dangerouslySetInnerHTML={{
            __html: post.description || "",
          }}
        />
      </div>

      {/* Image */}
      {post.imageUrl && (
        <div className="w-full aspect-video relative">
          <Image
            src={post.imageUrl}
            alt={post.title}
            fill
            className="object-cover"
          />
        </div>
      )}

      {/* Actions */}
      <div className="px-5 py-3 flex justify-end border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={startConversation}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-full bg-gradient-to-r from-[#FA8C01] to-[#FF4B2B] text-white shadow-md hover:from-orange-600 hover:to-red-600 transition-all duration-300"
        >
          Chat Now
        </button>
      </div>
    </motion.div>
  );
}

type PostCardProps = {
  post: any;
  currentUser: any;
  onEdit: () => void;
  onDelete: () => void;
};

type ModalProps = {
  isEditing: boolean;
  editing?: any;
  title: string;
  desc: string;
  categoryId: number | null;
  setCategoryId: (v: number | null) => void;
  setTitle: (v: string) => void;
  setDesc: (v: string) => void;
  setImage: (f: File | null) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
};

function Modal({
  isEditing,
  editing,
  title,
  desc,
  categoryId,
  setCategoryId,
  setTitle,
  setDesc,
  setImage,
  onClose,
  onSubmit,
  isSubmitting,
}: ModalProps) {
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/category`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-2xl font-semibold mb-4">
          {isEditing ? "Edit Post" : "New Post"}
        </h2>
        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-400 transition"
            required
          />
          {/* 📝 Replaced textarea with ReactQuill */}
          <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md">
            <ReactQuill
              value={desc}
              onChange={setDesc}
              theme="snow"
              className="min-h-[150px]"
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
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryId ?? ""}
            onChange={(e) =>
              setCategoryId(e.target.value ? Number(e.target.value) : null)
            }
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md"
            required
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Show current image if editing */}
          {isEditing && editing?.imageUrl && (
            <div className="mb-2">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Current Image:
              </p>
              <img
                src={editing.imageUrl}
                alt="Current"
                className="w-full max-h-48 object-cover rounded-md border"
              />
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            className="w-full px-4 py-2 text-sm text-gray-600 dark:text-gray-300 border border-dashed border-gray-300 dark:border-gray-600 rounded-md cursor-pointer bg-white dark:bg-gray-800"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                toast.info("Post creation/edit cancelled");
                onClose();
              }}
              className="px-4 py-2 border rounded hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              {isSubmitting
                ? isEditing
                  ? "Updating..."
                  : "Submitting..."
                : isEditing
                  ? "Update"
                  : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirmModal({
  onClose,
  onConfirm,
  isDeleting,
}: {
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-sm p-6">
        <h3 className="text-xl font-semibold mb-4 text-center">
          Confirm Delete
        </h3>
        <p className="mb-6 text-center text-gray-700 dark:text-gray-300">
          Are you sure you want to delete this post? This action cannot be
          undone.
        </p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 border rounded hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
