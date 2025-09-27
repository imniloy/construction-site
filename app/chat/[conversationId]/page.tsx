"use client";

import { useEffect, useState, useRef, ChangeEvent } from "react";
import { useParams } from "next/navigation";
import { parseCookies } from "nookies";
import { toast } from "react-toastify";
import { baseUrl } from "@/utils/constant";
import Link from "next/link";
import { FaCheckDouble, FaHeart, FaPaperPlane } from "react-icons/fa";
import Image from "next/image";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import { BsImages } from "react-icons/bs";
import { motion, AnimatePresence } from "framer-motion";
import { io, Socket } from "socket.io-client";

export default function ChatPage() {
  const params = useParams();
  const conversationId = params?.conversationId as string | undefined;
  const enterKeyPressedRef = useRef(false);

  if (!conversationId) {
    return (
      <div className="p-4 text-red-600">
        Conversation ID not found. Please check your URL.
      </div>
    );
  }

  const [user] = useState(() => {
    const cookies = parseCookies();
    return cookies.user ? JSON.parse(cookies.user) : null;
  });

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const [csrfToken, setCsrfToken] = useState("");

  // Typing state
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // For image upload
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Ref to scroll chat container
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Socket ref
  const socketRef = useRef<Socket | null>(null);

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
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Setup socket connection
  useEffect(() => {
    if (!conversationId || !user) return;

    // Connect to your socket server (adjust URL if needed)
    const socket = io(baseUrl, {
      withCredentials: true,
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);

      // Join the room for this conversation
      socket.emit("join", conversationId);
    });

    // Listen for new messages
    socket.on("newMessage", (msg) => {
      console.log("📩 New message received from socket:", msg); // 👈 Add this
      if (String(msg.conversationId) !== String(conversationId)) return;

      const newMsg = {
        id: msg.id || `${msg.senderId}-${Date.now()}`, // Prefer server-generated ID
        conversationId: msg.conversationId,
        senderId: msg.senderId,
        senderType: msg.senderType,
        message: msg.message,
        imageUrl: msg.imageUrl || null,
        createdAt: msg.createdAt || new Date().toISOString(),
      };

      setMessages((prev) => {
        const exists = prev.some((m) => m.id === newMsg.id);
        return exists ? prev : [...prev, newMsg];
      });
    });

    // Listen for typing event
    socket.on("userTyping", (data) => {
      if (data.conversationId === conversationId && data.userId !== user.id) {
        if (data.typing) {
          setIsTyping(true);
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
          }, 3000);
        } else {
          setIsTyping(false);
        }
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [conversationId, user]);

  useEffect(() => {
    const cookies = parseCookies();
    const userData = cookies.user ? JSON.parse(cookies.user) : null;

    if (!userData) return;

    const fetchConversation = async () => {
      try {
        const res = await fetch(
          `${baseUrl}/conversations/${userData.type}/${userData.id}`
        );
        const json = await res.json();

        if (json.status === "success") {
          const conv = json.data.find(
            (c: any) => c.id.toString() === conversationId?.toString()
          );
          if (conv) {
            setMessages(conv.chats ?? []);
          } else {
            toast.error("Conversation not found.");
          }
        } else {
          toast.error("Failed to fetch conversation.");
        }
      } catch (err) {
        toast.error("Error fetching conversation.");
      } finally {
        setLoading(false);
      }
    };

    fetchConversation();
  }, [conversationId]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    setImageFile(file);

    // Show preview
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // ✅ Reset file input to allow reselecting the same image again
    e.target.value = "";
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();

      if (!enterKeyPressedRef.current) {
        enterKeyPressedRef.current = true;
        handleSendMessage();

        // Reset after short delay
        setTimeout(() => {
          enterKeyPressedRef.current = false;
        }, 300); // 300ms to avoid double enter press
      }
    }
  };

  const handleSendMessage = async () => {
    if (sendingRef.current || sending) return;

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    sendingRef.current = true; // Set immediately

    if (!input.trim() && !imageFile) {
      toast.warn("Please enter a message or select an image");
      sendingRef.current = false;
      return;
    }

    // Clear input and image preview
    setInput("");
    clearImage();

    if (!conversationId) {
      sendingRef.current = false;
      return;
    }

    setSending(true);

    // Save current input to local variable to avoid async issues
    const messageText = input.trim();

    const formData = new FormData();
    formData.append("conversationId", conversationId);
    formData.append("senderId", user.id);
    formData.append("senderType", user.type);
    formData.append("message", messageText);
    if (imageFile) formData.append("image", imageFile);

    try {
      const res = await fetch(`${baseUrl}/send-message`, {
        method: "POST",
        credentials: "include",
        headers: {
          "X-CSRF-Token": csrfToken,
        },
        body: formData,
      });

      const json = await res.json();
      if (json.status === "success") {
        // Construct a new message object for UI
        const newMsg = {
          id: json.data?.id || `temp-${Date.now()}`, // Use server ID if available
          conversationId,
          senderId: user.id,
          senderType: user.type,
          message: messageText,
          imageUrl: json.data?.imageUrl || null, // Adjust if your backend returns image URL
          createdAt: json.data?.createdAt || new Date().toISOString(),
        };

        socketRef.current?.emit("typing", {
          conversationId,
          userId: user.id,
          typing: false,
        });
      } else {
        toast.error("Failed to send message");
      }
    } catch (err) {
      toast.error("Error sending message");
    } finally {
      sendingRef.current = false; // ✅ Unlock after done
      setSending(false);
    }
  };

  // Emit typing event while user is typing
  const typingDebounceRef = useRef<NodeJS.Timeout | null>(null);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);

    if (!socketRef.current || !conversationId || !user) return;

    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
    }

    socketRef.current.emit("typing", {
      conversationId,
      userId: user.id,
      typing: true,
    });

    typingDebounceRef.current = setTimeout(() => {
      socketRef.current?.emit("typing", {
        conversationId,
        userId: user.id,
        typing: false,
      });
    }, 1500); // Adjust delay as needed
  };

  const isCurrentUser = (msg: any) =>
    msg.senderId === user?.id && msg.senderType === user?.type;

  useEffect(() => {
    console.log("📌 Messages changed:", messages);
  }, [messages]);

  useEffect(() => {}, [csrfToken]);

  return (
    <div className="p-4 bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen">
      <div className="w-full max-w-7xl mx-auto border shadow-md rounded p-4 space-y-6 bg-white dark:bg-gray-800">
        {/* Header */}
        <div className="flex justify-between items-center flex-wrap gap-2">
          <h2 className="text-xl font-semibold">
            Chat with ISRA Construction World
          </h2>
          <Link href="/all-chats">
            <p className="text-[#FA8C01] text-sm cursor-pointer">
              See all chats
            </p>
          </Link>
        </div>

        {/* Ad Card */}
        {/* <div className="relative flex flex-col sm:flex-row gap-4 px-4 py-6 border rounded shadow-sm bg-white dark:bg-gray-700">
          <div className="absolute top-2 right-2 w-8 h-8 border border-gray-300 rounded-full flex items-center justify-center bg-white dark:bg-gray-700 z-10">
            <FaHeart className="text-gray-500" />
          </div>
          <div className="w-full sm:w-1/4 aspect-video bg-gray-300 dark:bg-gray-600 rounded overflow-hidden relative">
            <Image
              src="/ad-details-page.png"
              alt="Ad"
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 25vw, 100vw"
              priority
            />
          </div>
          <div className="flex-1 text-md space-y-1">
            <h3 className="font-semibold">
              Brand New Luxurious Semi Furnished 5800 sqft...
            </h3>
            <p className="text-[#FA8C01] text-sm font-semibold">
              ISRA Construction World
            </p>
            <p className="text-gray-500">Beds: 4, Baths: 5</p>
            <p className="text-gray-500">Gulshan, Dhaka</p>
            <p className="text-[#D2153D] dark:text-[#D2153D] text-lg font-bold">
              Tk. 123,412
            </p>
          </div>
        </div> */}

        {/* Safety Tips */}
        <div className="bg-[#FFE2BD] text-red-800 rounded-md px-4 py-6 text-sm my-4">
          <div className="flex justify-between items-center flex-wrap gap-2 mb-2">
            <div className="flex items-center space-x-2">
              <IoShieldCheckmarkSharp className="w-5 h-5 text-[#FA8C01]" />
              <p className="font-semibold text-black">
                Stay Alert: Avoid Online Scams
              </p>
            </div>
            <p className="text-black text-sm cursor-pointer">
              See all Safety tips
            </p>
          </div>
          <ul className="list-disc mt-4 text-gray-600 text-xs pl-5 space-y-1">
            <li>
              Never share card details or OTPs. Always verify items in person
              before payment. Contact support if needed.
            </li>
          </ul>
        </div>

        {/* Chat Messages */}
        <div
          className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#FA8C01] scrollbar-track-gray-100"
          style={{ scrollBehavior: "smooth" }}
        >
          {/* Chat Messages */}
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => {
                const isUser = i % 2 === 0;
                return (
                  <div
                    key={i}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"} animate-pulse space-y-2`}
                  >
                    <div
                      className={`rounded-lg h-5 ${isUser ? "bg-orange-200" : "bg-gray-300 dark:bg-gray-600"} ${
                        isUser ? "w-2/3" : "w-3/4"
                      }`}
                    />
                    <div
                      className={`rounded h-3 ${isUser ? "bg-orange-100" : "bg-gray-200 dark:bg-gray-700"} w-1/4`}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {messages.map((msg: any, index: number) => {
                  const isUser = isCurrentUser(msg);
                  const hasText = !!msg.message?.trim();
                  const hasImage = !!msg.imageUrl;

                  return (
                    <motion.div
                      key={`msg-${msg.id}-${msg.createdAt}-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`rounded max-w-xs text-sm break-words overflow-hidden ${
                          isUser
                            ? "bg-[#FA8C01] text-white"
                            : "bg-white dark:bg-gray-600 text-black dark:text-white"
                        }`}
                      >
                        {/* TEXT BUBBLE */}
                        {hasText && (
                          <div
                            className={`rounded max-w-xs text-sm break-words p-4 mb-1 ${
                              isUser
                                ? "bg-[#FA8C01] text-white"
                                : "bg-white dark:bg-gray-600 text-black dark:text-white"
                            }`}
                          >
                            <p>{msg.message}</p>
                          </div>
                        )}

                        {/* IMAGE BUBBLE */}
                        {hasImage && msg.imageUrl?.trim() !== "" && (
                          <div className="rounded max-w-xs overflow-hidden">
                            <Image
                              src={msg.imageUrl}
                              alt="Chat Image"
                              width={0}
                              height={0}
                              sizes="100vw"
                              className="rounded w-full h-auto object-contain max-h-96"
                              unoptimized
                            />
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                        {new Date(msg.createdAt).toLocaleTimeString()}
                        {isUser && (
                          <FaCheckDouble className="text-gray-400 ml-1" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Typing Animation */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="italic text-gray-500 text-sm mt-1"
                >
                  Someone is typing...
                </motion.div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="flex items-center gap-2 mt-4 w-full">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Write your message..."
            className="border rounded-md p-3 flex-grow min-w-0 dark:bg-gray-700 dark:text-white"
            onKeyDown={handleKeyDown}
          />

          {/* Image Upload */}
          <label
            htmlFor="imageUpload"
            className="cursor-pointer p-2 bg-[#FFE2BD] text-black rounded-md min-w-[40px] flex items-center justify-center"
            title="Attach image"
          >
            <BsImages className="text-xl" />
          </label>
          <input
            id="imageUpload"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif,image/bmp,image/svg+xml,image/x-icon,image/tiff,.jpeg,.jpg,.png,.webp,.gif,.bmp,.svg,.ico,.tiff"
            onChange={handleImageChange}
            className="hidden"
          />

          <button
            onClick={handleSendMessage}
            disabled={sending}
            type="button"
            className="bg-[#FA8C01] p-2 rounded-md text-white min-w-[40px] flex items-center justify-center"
            title="Send message"
          >
            <FaPaperPlane className="text-xl" />
          </button>
        </div>

        {/* Image preview + remove button */}
        {imagePreview && (
          <div className="mt-2 relative max-w-xs">
            <Image
              src={imagePreview}
              alt="Preview"
              width={200}
              height={150}
              className="rounded"
            />
            <button
              onClick={clearImage}
              className="absolute top-1 right-1 bg-red-600 rounded-full p-1 text-white text-xs"
              title="Remove image"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
