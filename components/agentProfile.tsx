"use client";
import { baseUrl } from "@/utils/constant";
import Image from "next/image";
import { parseCookies } from "nookies";
import { useEffect, useState } from "react";
import { FaCamera, FaEdit, FaSave, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";

export default function MyProfile() {
  const [profile, setProfile] = useState<any>({
    id: null,
    username: "",
    full_name: "",
    email: "",
    phone_no: "",
    whatsapp_no: "",
    account_number: "",
    address: "",
    institution_name: "",
    birth_date: "",
    city: "",
    country: "",
    state: "",
    zip_code: "",
    image: null,
    nid_card_front_pic_url: null,
    nid_card_back_pic_url: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [csrfToken, setCsrfToken] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [nidFrontFile, setNidFrontFile] = useState<File | null>(null);
  const [nidBackFile, setNidBackFile] = useState<File | null>(null);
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
        setCsrfToken(data.csrfToken);
      } catch (err) {
        console.error("Failed to fetch CSRF token:", err);
        toast.error("Could not initialize session. Please refresh.");
      }
    };
    fetchCsrfToken();
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`${baseUrl}/api/agents/${user.id}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (data.success && data.data) {
          // Map the API response to your state structure
          setProfile({
            id: data.data.id,
            username: data.data.username,
            full_name: data.data.full_name,
            email: data.data.email,
            phone_no: data.data.phone_no,
            whatsapp_no: data.data.whatsapp_no,
            account_number: data.data.account_number,
            address: data.data.address,
            institution_name: data.data.institution_name,
            birth_date: data.data.birth_date,
            city: data.data.city,
            country: data.data.country,
            state: data.data.state,
            zip_code: data.data.zip_code,
            image: data.data.image,
            nid_card_front_pic_url: data.data.nid_card_front_pic_url,
            nid_card_back_pic_url: data.data.nid_card_back_pic_url,
          });
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        toast.error("Failed to load profile.");
      }
    };
    fetchProfile();
  }, [user.id]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setProfile((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    switch (field) {
      case "image":
        setImageFile(file);
        setProfile((prev: any) => ({
          ...prev,
          image: URL.createObjectURL(file),
        }));
        break;
      case "nidFront":
        setNidFrontFile(file);
        break;
      case "nidBack":
        setNidBackFile(file);
        break;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csrfToken) {
      toast.warning("CSRF token not ready. Please try again.");
      return;
    }
    setIsSaving(true);
    const formData = new FormData();
    Object.entries(profile).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        formData.append(key, String(value));
      }
    });
    if (imageFile) formData.append("image", imageFile);
    if (nidFrontFile) formData.append("nid_card_front_pic", nidFrontFile);
    if (nidBackFile) formData.append("nid_card_back_pic", nidBackFile);

    try {
      const response = await fetch(`${baseUrl}/api/agents/${user.id}`, {
        method: "PUT",
        body: formData,
        credentials: "include",
        headers: {
          "X-CSRF-Token": csrfToken,
        },
      });
      if (!response.ok) throw new Error("Failed to update profile");
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
      toast.error("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          My Profile
        </h1>
        <div className="flex space-x-2">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-[#FA8C01] text-white rounded-md flex items-center"
            >
              <FaEdit className="mr-2" /> Edit
            </button>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md flex items-center"
              >
                <FaTimes className="mr-2" /> Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-4 py-2 bg-[#FA8C01] text-white rounded-md flex items-center"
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
                    <FaSave className="mr-2" /> Save
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-col md:flex-row">
        <div className="w-full md:w-1/3 mb-6 md:mb-0 flex flex-col items-center">
          <div className="relative w-40 h-40 mb-4">
            <div className="relative w-full h-full rounded-full overflow-hidden">
              {profile.image ? (
                <Image
                  src={profile.image}
                  alt="Profile"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-300">
                  No Image
                </div>
              )}
            </div>
            {isEditing && (
              <label className="absolute bottom-0 right-0 bg-[#FA8C01] text-white p-2 rounded-full cursor-pointer">
                <FaCamera />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, "image")}
                  className="hidden"
                />
              </label>
            )}
          </div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
            {profile.full_name}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {profile.category_name}
          </p>
        </div>
        <div className="w-full md:w-2/3 md:pl-8">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={profile.username || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={profile.email || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone_no"
                  value={profile.phone_no || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  name="whatsapp_no"
                  value={profile.whatsapp_no || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  name="account_number"
                  value={profile.account_number || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Birth Date
                </label>
                <input
                  type="date"
                  name="birth_date"
                  value={profile.birth_date || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={profile.city || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  value={profile.state || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={profile.country || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ZIP Code
                </label>
                <input
                  type="text"
                  name="zip_code"
                  value={profile.zip_code || ""}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Address
              </label>
              <textarea
                name="address"
                value={profile.address || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Institution Name
              </label>
              <input
                type="text"
                name="institution_name"
                value={profile.institution_name || ""}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
              />
            </div>
            {isEditing && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    NID Card (Front)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "nidFront")}
                    className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    NID Card (Back)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, "nidBack")}
                    className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
