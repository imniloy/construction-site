"use client";

import { baseUrl } from "@/utils/constant";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { parseCookies } from "nookies";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { BsImages } from "react-icons/bs";
import { FaCheckDouble, FaPaperPlane } from "react-icons/fa";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import { toast } from "react-toastify";
import { io, Socket } from "socket.io-client";

export default function SeeAllChats() {
  const cookies = parseCookies();
  const user = cookies.user ? JSON.parse(cookies.user) : null;

  const [sending, setSending] = useState(false);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [selectedConversationId, setSelectedConversationId] = useState<
    number | null
  >(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<number, boolean>>({}); // {conversationId: boolean}

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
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
    const socket = io(baseUrl, {
      withCredentials: true,
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to socket:", socket.id);
    });

    socket.on("newMessage", (chat: any) => {
      const chatId = chat?.id;
      const convoId = chat?.conversation?.id;

      if (!chatId || !convoId) return;

      if (convoId === selectedConversationId) {
        setMessages((prev) => {
          const exists = prev.some((m) => m.id === chatId);
          return exists ? prev : [...prev, chat];
        });
      }

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== convoId) return conv;
          const exists = (conv.chats || []).some((m: any) => m.id === chatId);
          // Update the conversation's chats and last message
          const updatedChats = exists
            ? conv.chats
            : [...(conv.chats || []), chat];

          return {
            ...conv,
            chats: updatedChats,
            // 💡 Ensure the last message is updated for the conversation list
            lastMessage: updatedChats[updatedChats.length - 1],
          };
        })
      );
    });

    socket.on("userTyping", (data) => {
      if (
        data.conversationId === selectedConversationId &&
        data.userId !== user.id
      ) {
        if (data.typing) {
          setTypingUsers((prev) => ({ ...prev, [data.userId]: true }));
        } else {
          setTypingUsers((prev) => {
            const updated = { ...prev };
            delete updated[data.userId];
            return updated;
          });
        }
      }
    });

    // ✅ Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [selectedConversationId, user?.id]); // Added dependencies

  useEffect(() => {
    if (selectedConversationId !== null) {
      const selected = conversations.find(
        (c) => c.id === selectedConversationId
      );
      setMessages(selected?.chats || []);

      // ✅ Join room
      socketRef.current?.emit("join", String(selectedConversationId));
    }
  }, [selectedConversationId, conversations]);

  // Fetch conversations with loading indicator
  const fetchConversations = async () => {
    setLoadingConversations(true);
    try {
      const res = await fetch(
        `${baseUrl}/conversations/${user.type}/${user.id}`
      );
      const json = await res.json();

      if (json.status === "success") {
        const conversationsWithLastMessage = json.data.map((conv: any) => ({
          ...conv,
          // 💡 Assuming the backend returns lastMessage directly in the conversation object
          chats: conv.chats || (conv.lastMessage ? [conv.lastMessage] : []),
        }));

        setConversations(conversationsWithLastMessage || []);
        if (conversationsWithLastMessage.length) {
          setSelectedConversationId(conversationsWithLastMessage[0].id);
        }
      } else {
        toast.error("Failed to fetch conversations.");
      }
    } catch (err) {
      toast.error("Error fetching conversations.");
    } finally {
      setLoadingConversations(false);
    }
  };

  // Fetch messages for selected conversation with loading
  useEffect(() => {
    if (selectedConversationId !== null) {
      setLoadingMessages(true);
      const selected = conversations.find(
        (c) => c.id === selectedConversationId
      );
      setMessages(selected?.chats || []);
      setLoadingMessages(false);

      socketRef.current?.emit("join", String(selectedConversationId));
    }
  }, [selectedConversationId, conversations]);

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    // ✅ Reset input value to allow same file selection next time
    e.target.value = "";
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSendMessage = async () => {
    if (sending) return; // Prevent double trigger

    if (!input.trim() && !imageFile) {
      toast.warn("Enter a message or select an image.");
      return;
    }

    if (!selectedConversationId) {
      toast.error("No conversation selected.");
      return;
    }

    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again in a moment.");
      return;
    }

    setSending(true); // Lock send action

    const formData = new FormData();
    formData.append("conversationId", String(selectedConversationId));
    formData.append("senderId", user.id);
    formData.append("senderType", user.type);
    formData.append("message", input.trim() || "");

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
        const sentMessage = json.data;
        setInput("");
        clearImage();

        // 💡 Optimistically update local messages array with the new message
        setMessages((prev) => [...prev, sentMessage]);

        // 💡 Update conversations with the new message
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === selectedConversationId
              ? {
                  ...conv,
                  chats: [...conv.chats, sentMessage],
                  lastMessage: sentMessage,
                }
              : conv
          )
        );

        // ✅ Emit message to others (just like ChatPage does)
        const newMessagePayload = {
          conversationId: selectedConversationId,
          senderId: user.id,
          senderType: user.type,
          message: sentMessage?.message,
          imageUrl: sentMessage?.imageUrl || null,
          id: sentMessage?.id,
          createdAt: sentMessage?.createdAt,
        };

        console.log(
          "📤 Emitting newMessage from SeeAllChats:",
          newMessagePayload
        );

        socketRef.current?.emit("newMessage", newMessagePayload);

        socketRef.current?.emit("typing", {
          conversationId: selectedConversationId,
          userId: user.id,
          typing: false,
        });
      } else {
        toast.error("Failed to send message.");
      }
    } catch (err) {
      toast.error("Error sending message.");
    } finally {
      setSending(false); // Always reset
    }
  };

  const typingDebounceRef = useRef<NodeJS.Timeout | null>(null);

  // Emit typing event when user types
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);

    if (!selectedConversationId || !socketRef.current || !user) return;

    // Emit "typing: true" when user starts typing
    socketRef.current.emit("typing", {
      conversationId: selectedConversationId,
      userId: user.id,
      typing: true, // ✅
    });

    // Debounce "typing: false"
    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
    }

    typingDebounceRef.current = setTimeout(() => {
      socketRef.current?.emit("typing", {
        conversationId: selectedConversationId,
        userId: user.id,
        typing: false, // ✅
      });
    }, 2000); // Adjust to your preference
  };

  useEffect(() => {
    // 💡 Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const isCurrentUser = (msg: any) =>
    msg.senderId === user?.id && msg.senderType === user?.type;

  // Animation variants for Framer Motion
  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="p-4 bg-white dark:bg-gray-900 text-gray-800 dark:text-white min-h-screen">
      <div className="w-full max-w-7xl mx-auto border shadow-md rounded p-4 bg-white dark:bg-gray-800 flex flex-col lg:flex-row gap-4">
        {/* Chat List */}
        <div className="w-full lg:w-1/3 space-y-4 pr-4">
          <h2 className="text-lg font-semibold">All Chats</h2>

          {loadingConversations
            ? // Placeholder skeletons for conversations
              Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={"loading-convo-" + i}
                  className="py-3 px-3 flex items-center gap-3 animate-pulse"
                >
                  <div className="w-14 h-14 rounded-full bg-gray-300 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
                  </div>
                </div>
              ))
            : conversations.map((conv, i) => {
                const latest =
                  conv.lastMessage || conv.chats?.[conv.chats.length - 1];

                // 💡 Find the other participant
                const otherParticipant = conv.participants.find(
                  (p: any) =>
                    !(
                      p.participantId === user.id &&
                      p.participantType === user.type
                    )
                );

                const participantName =
                  otherParticipant?.full_name ||
                  otherParticipant?.username ||
                  "Unknown User";
                const participantType =
                  otherParticipant?.participantType || "user";
                const participantImage =
                  otherParticipant?.image?.includes("null") ||
                  !otherParticipant?.image
                    ? "/profile.jpg"
                    : otherParticipant?.image;

                return (
                  <motion.div
                    key={`${conv.id}-${i}`}
                    onClick={() => setSelectedConversationId(conv.id)}
                    className={`py-1 px-3 cursor-pointer flex items-center gap-3 ${
                      selectedConversationId === conv.id ? "bg-[#FFE2BD]" : ""
                    }`}
                    initial="hidden"
                    animate="visible"
                    variants={itemVariants}
                    whileHover={{ scale: 1.03 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-14 h-14 rounded-full overflow-hidden relative">
                      <Image
                        src={participantImage} // 💡 Use participant image
                        alt={participantName}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="flex-1 text-md space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-gray-700 dark:text-white">
                          {participantName} {/* 💡 Use participant name */}
                        </p>
                        <span className="text-xs px-2 py-1 bg-[#FFE2BD] text-[#FA8C01] rounded-full font-semibold">
                          {participantType.charAt(0).toUpperCase() +
                            participantType.slice(1)}{" "}
                          {/* Agent/User */}
                        </span>
                      </div>
                      {/* 💡 Removed: <p className="text-sm font-semibold text-gray-600 ">
                        {`Chat id : ${conv?.id}`}
                      </p> */}
                      <p className="text-sm text-gray-500 dark:text-gray-300 line-clamp-1">
                        {latest?.message
                          ? latest.message
                          : latest?.imageUrl
                            ? "🖼️ Image" // 💡 Show indicator for image
                            : "No Messages yet"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {latest
                          ? new Date(latest.createdAt).toLocaleString()
                          : ""}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
        </div>

        {/* ------------------------------------------------------------- */}

        {/* Chat Window */}
        <div className="w-full lg:w-2/3 space-y-4 pl-4 border-l border-gray-300 dark:border-gray-600">
          <h2 className="text-xl font-semibold">Chat Conversation</h2>

          {/* Safety Tip */}
          <div className="bg-[#FFE2BD] text-red-800 rounded-md px-4 py-6 text-sm">
            <div className="flex items-center space-x-2 mb-2">
              <IoShieldCheckmarkSharp className="w-5 h-5 text-[#FA8C01]" />
              <p className="font-semibold text-black">
                Stay Alert: Avoid Online Scams
              </p>
            </div>
            <ul className="list-disc pl-5 text-xs text-gray-600">
              <li>
                Never share card details or OTPs. Always verify items in person
                before payment.
              </li>
            </ul>
          </div>

          {/* Chat Messages */}
          <div className="max-h-[400px] overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-[#FA8C01]">
            {loadingMessages ? (
              // Message placeholders
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={"loading-msg-" + i}
                  className={`flex flex-col ${
                    i % 2 === 0 ? "items-start" : "items-end"
                  } animate-pulse`}
                >
                  <div
                    className={`rounded max-w-xs text-sm break-words overflow-hidden bg-gray-300 dark:bg-gray-700 h-10 w-48`}
                  />
                  <div className="text-xs text-gray-400 mt-1">&nbsp;</div>
                </div>
              ))
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((msg, i) => {
                  const isUser = isCurrentUser(msg);
                  return (
                    <motion.div
                      key={`msg-${msg.id}-${msg.createdAt}-${i}`}
                      className={`flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div
                        className={`rounded max-w-xs text-sm break-words overflow-hidden ${
                          isUser
                            ? "bg-[#FA8C01] text-white"
                            : "bg-white dark:bg-gray-600 text-black dark:text-white"
                        }`}
                      >
                        {/* 💡 FIX: Ensure image is shown if available, with a small padding around the image */}
                        {msg.imageUrl && msg.imageUrl.trim() !== "" && (
                          <div className="p-1">
                            <Image
                              src={msg.imageUrl}
                              alt="Chat Image"
                              width={200}
                              height={150}
                              className="rounded w-full h-auto max-w-[200px] max-h-[150px]"
                              unoptimized
                            />
                          </div>
                        )}
                        {/* 💡 Show message if it exists */}
                        {msg.message && (
                          <div className="p-4">{msg.message}</div>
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
            )}

            {/* Typing Indicator */}
            {Object.keys(typingUsers).length > 0 && (
              <div className="italic text-sm text-gray-500 dark:text-gray-300">
                {Object.keys(typingUsers).map((id) => {
                  const participant = conversations
                    .find((c) => c.id === selectedConversationId)
                    ?.participants.find(
                      (p: any) => String(p.participantId) === id
                    );
                  const name =
                    participant?.full_name ||
                    participant?.username ||
                    `User ${id}`;
                  return <p key={id}>{name} is typing...</p>;
                })}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="flex items-center gap-2 w-full">
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Type your message"
              className="flex-1 min-w-0 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#FA8C01] text-gray-800 dark:bg-gray-700 dark:text-white"
              disabled={!selectedConversationId}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !sending) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <input
              type="file"
              accept="image/*" // Simplified accept attribute
              onChange={handleImageChange}
              className="hidden"
              id="image-upload"
              disabled={!selectedConversationId}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !sending) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />

            <label
              htmlFor="image-upload"
              className="cursor-pointer p-2 bg-[#FFE2BD] text-black rounded-md min-w-[40px] flex items-center justify-center"
              title="Attach image"
            >
              <BsImages className="text-xl" />
            </label>

            <button
              type="button"
              onClick={handleSendMessage}
              disabled={sending || !selectedConversationId}
              className="bg-[#FA8C01] p-2 rounded-md text-white min-w-[40px] flex items-center justify-center disabled:opacity-50"
              title="Send message"
            >
              <FaPaperPlane className="text-xl" />
            </button>
          </div>

          {imagePreview && (
            <div className="relative w-24 h-24 rounded overflow-hidden mt-2">
              <Image
                src={imagePreview}
                alt="Preview"
                fill
                className="object-cover"
              />
              <button
                onClick={clearImage}
                className="absolute top-0 right-0 bg-red-600 text-white rounded-full p-1 text-xs"
              >
                X
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
