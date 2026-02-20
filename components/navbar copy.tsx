"use client";

import {
  Navbar as HeroUINavbar,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
  useNavbarContext,
} from "@heroui/navbar";
import { motion } from "framer-motion";
import Image from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { destroyCookie, parseCookies } from "nookies";
import React, { useEffect, useState } from "react";
import { BsCartFill } from "react-icons/bs";
import { useSelector } from "react-redux";

import LocationSearchFilter from "./LocationSearchFilter";

import { COLORS } from "@/config/colors";
import { siteConfig } from "@/config/site";
import { RootState } from "@/store/store"; // Adjust this path to your store file

const MobileDrawer = () => {
  const { isMenuOpen, setIsMenuOpen } = useNavbarContext();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(false);
  const [isAgent, setIsAgent] = useState<boolean | null>(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const cookies = parseCookies();
    const userType = cookies.user ? JSON.parse(cookies.user).type : "";

    if (userType === "agent") setIsAgent(true);
    else setIsAgent(false);
    setIsLoggedIn(cookies.isLoggedIn === "true");
  }, []);

  //disabling scrolling when the drawer is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    // Clean up when component unmounts
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isMenuOpen]);

  return (
    <NavbarMenu>
      <div
        className="h-[100vh] overflow-y-auto py-5 px-4 sm:px-6 flex flex-col gap-4"
        data-menu-open={isMenuOpen ? "true" : "false"}
      >
        <LocationSearchFilter
          onSearch={({ division, district, thana, query }) => {
            console.log("Mobile search triggered with:", {
              division,
              district,
              thana,
              query,
            });

            // Optional: perform search or route change
            // router.push(`/search?query=${query}&division=${division}&district=${district}&thana=${thana}`);
          }}
        />

        {/* Navigation links */}
        <div className="flex flex-col gap-2">
          {/* <NavbarMenuItem>
            <NextLink href="/find-worker" onClick={() => setIsMenuOpen(false)}>
              Find Worker
            </NextLink>
          </NavbarMenuItem> */}

          {/* <NavbarMenuItem>
            <NextLink
              href="/worker-registration"
              onClick={() => setIsMenuOpen(false)}
            >
              Worker Registration
            </NextLink>
          </NavbarMenuItem> */}
          {/* Mapping over the siteConfig.navMenuItems for other items */}
          {siteConfig.navMenuItems.map((item, index, array) => {
            // If logged in, don't show "Login" or "Registration"
            if (
              isLoggedIn &&
              (item.label === "Log in" || item.label === "Registration")
            ) {
              return null;
            }

            const label =
              isLoggedIn && item.label === "FAQ For Construction"
                ? "Contact with Admin"
                : item.label;

            const href =
              isLoggedIn && item.label === "FAQ For Construction"
                ? "/contact"
                : item.href;

            return (
              <React.Fragment key={`${item.label}-${index}`}>
                {label !== "Log in" && label != "Registration" && (
                  <NavbarMenuItem>
                    <NextLink href={href} onClick={() => setIsMenuOpen(false)}>
                      {label}
                    </NextLink>
                  </NavbarMenuItem>
                )}

                {/* Conditionally render "Log in" and "Registration" only once */}
                {!isLoggedIn &&
                  (item.label === "Log in" ||
                    item.label === "Registration") && (
                    <NavbarMenuItem>
                      <NextLink
                        href={item.href}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.label}
                      </NextLink>
                    </NavbarMenuItem>
                  )}
              </React.Fragment>
            );
          })}

          {/* When the user is logged in, show user-specific menu items */}
          {isLoggedIn && (
            <div className="flex flex-col gap-2">
              {isAgent ? (
                <NavbarMenuItem>
                  <NextLink
                    href="/agent-dashboard"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="flex items-center gap-2">
                      Agent Dashboard
                    </div>
                  </NextLink>
                </NavbarMenuItem>
              ) : (
                <NavbarMenuItem>
                  <NextLink
                    href="/user-dashboard"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <div className="flex items-center gap-2">
                      User Dashboard
                    </div>
                  </NextLink>
                </NavbarMenuItem>
              )}

              {/* Logout Button */}
              <NavbarMenuItem>
                <button
                  onClick={() => {
                    destroyCookie(null, "isLoggedIn");
                    destroyCookie(null, "user");

                    setIsLoggedIn(false);
                    setIsAgent(false);
                    setIsMenuOpen(false);

                    // Navigate home with full page reload
                    window.location.replace("/");
                  }}
                >
                  Logout
                </button>
              </NavbarMenuItem>
            </div>
          )}
        </div>
      </div>
    </NavbarMenu>
  );
};

export const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAgent, setIsAgent] = useState<boolean | null>(null);
  const router = useRouter();
  const [user, setUser] = useState<{
    image?: string;
    [key: string]: any;
  } | null>(null);

  useEffect(() => {
    const cookies = parseCookies();
    const userData = cookies.user ? JSON.parse(cookies.user) : null;

    setUser(userData);
    setIsAgent(userData?.type === "agent");
    setIsLoggedIn(cookies.isLoggedIn === "true");
  }, []);

  const handleLogout = () => {
    destroyCookie(null, "isLoggedIn");
    destroyCookie(null, "user");
    setIsLoggedIn(false);
    window.location.replace("/");
  };

  const uniqueProductIds = useSelector(
    (state: RootState) =>
      new Set(state.cart.items.map((i) => i.productId)).size,
  );

  useEffect(() => { }, [user]);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      initial={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <HeroUINavbar
        className="sticky top-0 z-50 w-full px-4 sm:px-0 py-4 sm:pt-8 sm:pb-10 text-white shadow-lg backdrop-blur-md transition-all duration-300"
        maxWidth="xl"
        position="sticky"
        style={{
          backgroundColor: COLORS.primary,
          color: COLORS.text.light,
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-start w-full gap-6 sm:gap-10">
          {/* Logo */}
          <motion.div
            className="flex justify-center sm:justify-start flex-shrink-0 w-full sm:w-auto"
            transition={{ type: "spring", stiffness: 300 }}
            whileHover={{ scale: 1.08 }}
          >
            <NextLink className="flex items-center" href="/">
              <div className="relative ml-8 sm:ml-0 w-[100px] sm:w-[120px] h-[100px] sm:h-[120px]">
                <Image
                  fill
                  priority
                  alt="ISRA Construction Logo"
                  className="object-contain"
                  src="/isra.png"
                />
              </div>
            </NextLink>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden sm:flex flex-col flex-grow gap-4 w-full">
            {/* Nav Links */}
            {/* <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-4 mt-6 text-sm border-b-0 border-white pb-0">
              <motion.div
                transition={{ type: "spring", stiffness: 300 }}
                whileHover={{ scale: 1.1 }}
              >
                <NextLink
                  className="relative group text-white px-2 py-1 transition-all duration-300 ease-in-out whitespace-nowrap"
                  href="/find-worker"
                >
                  <span className="group-hover:text-gray-200">Find Worker</span>
                  <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                </NextLink>
              </motion.div>

              <motion.div
                transition={{ type: "spring", stiffness: 300 }}
                whileHover={{ scale: 1.1 }}
              >
                 <NextLink
                  className="relative group text-white px-2 py-1 transition-all duration-300 ease-in-out whitespace-nowrap"
                  href="/worker-registration"
                >
                  <span className="group-hover:text-gray-200">
                    Join as Worker
                  </span>
                  <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                </NextLink>
              </motion.div>

              {siteConfig.navItems.map((item, idx, arr) => {
                if (
                  isLoggedIn &&
                  (item.label === "Log in" || item.label === "Registration")
                )
                  return null;

                const label =
                  isLoggedIn && item.label === "FAQ For Construction"
                    ? "Contact with Admin"
                    : item.label;
                const href =
                  isLoggedIn && item.label === "FAQ For Construction"
                    ? "/contact"
                    : item.href;

                const isPrimaryAction =
                  !isLoggedIn &&
                  (item.label === "Log in" || item.label === "Registration");

                return (
                  <></>
                  // <React.Fragment key={item.label}>
                  //   {isPrimaryAction ? (
                  //     <motion.div
                  //       transition={{ type: "spring", stiffness: 300 }}
                  //       whileHover={{ scale: 1.05 }}
                  //     >
                  //       <NextLink
                  //         className="text-sm px-4 py-2 rounded-full bg-white border-2 border-white shadow-md hover:shadow-xl transition-all duration-300 min-w-[120px] text-center"
                  //         href={href}
                  //         style={{ color: COLORS.accent }}
                  //       >
                  //         {label}
                  //       </NextLink>
                  //     </motion.div>
                  //   ) : (
                  //     <motion.div
                  //       transition={{ type: "spring", stiffness: 300 }}
                  //       whileHover={{ scale: 1.1 }}
                  //     >
                  //       <NextLink
                  //         className="relative group text-white px-2 py-1 transition-all duration-300 ease-in-out whitespace-nowrap"
                  //         href={href}
                  //       >
                  //         <span className="group-hover:text-gray-200">
                  //           {label}
                  //         </span>
                  //         <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                  //       </NextLink>
                  //     </motion.div>
                  //   )}

                  //   {!isLoggedIn &&
                  //     item.label === "Log in" &&
                  //     arr[idx + 1]?.label === "Registration" && (
                  //       <span className="mx-1">|</span>
                  //     )}
                  // </React.Fragment>
                );
              })}

              {/* {isLoggedIn && (
                <>
                  <motion.button
                    className="relative group text-white px-2 py-1 bg-transparent border-none cursor-pointer"
                    transition={{ type: "spring", stiffness: 300 }}
                    whileHover={{ scale: 1.05 }}
                    onClick={handleLogout}
                  >
                    <span className="group-hover:text-gray-200">Log out</span>
                    <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                  </motion.button>

                  <motion.div
                    transition={{ type: "spring", stiffness: 300 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <NextLink
                      className="text-sm px-4 py-2 rounded-full bg-white border-2 border-white shadow-md hover:shadow-xl transition-all duration-300 flex items-center gap-2 min-w-[160px] whitespace-nowrap"
                      href={isAgent ? "/agent-dashboard" : "/user-dashboard"}
                      style={{ color: COLORS.accent }}
                    >
                      <div className="w-5 h-5 relative rounded-full overflow-hidden">
                        <Image
                          fill
                          alt={`${user?.full_name || "User"}'s avatar`}
                          className="object-cover rounded-full"
                          src={user?.image || fallbackAvatar}
                        />
                      </div>
                      {isAgent ? "Agent Dashboard" : "User Dashboard"}
                    </NextLink>
                  </motion.div>
                </>
              )} 
          </div> */}

          {/* Form & Actions */}
          <div className="flex items-center justify-end gap-3 w-full whitespace-nowrap">
            <LocationSearchFilter
              onSearch={({ division, district, thana, query }) =>
                console.log("Search:", { division, district, thana, query })
              }
            />
            {isLoggedIn && !isAgent && (
              <motion.div
                className="relative"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <NextLink
                  className="text-sm px-4 py-2 rounded-full bg-white border border-gray-200 hover:bg-gray-100 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 min-w-fit whitespace-nowrap"
                  href="/user-dashboard"
                  style={{ color: COLORS.accent }}
                >
                  My Cart
                  <div className="relative">
                    <BsCartFill
                      className="w-5 h-5"
                      style={{ color: COLORS.accent }}
                    />
                    {uniqueProductIds > 0 && (
                      <motion.span
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold rounded-full w-4 h-4 flex items-center justify-center"
                        initial={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        {uniqueProductIds}
                      </motion.span>
                    )}
                  </div>
                </NextLink>
              </motion.div>
            )}

            {!isAgent && (
              <motion.div
                transition={{ type: "spring", stiffness: 300 }}
                whileHover={{ scale: 1.05 }}
              >
                {/* <NextLink
                    className="text-sm px-4 py-2 rounded-full bg-white border-2 border-white shadow-md hover:shadow-xl transition-all duration-300 min-w-[140px] whitespace-nowrap"
                    href="/agent-registration"
                    style={{ color: COLORS.accent }}
                  >
                    Agent Registration
                  </NextLink> */}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Controls */}
      <div className="flex sm:hidden items-center justify-between mt-4">
        <NavbarMenuToggle className="p-3 rounded-md focus:outline-none" />
      </div>

      {/* Mobile Drawer */}
      <MobileDrawer />
    </HeroUINavbar>
    </motion.div >
  );
};
