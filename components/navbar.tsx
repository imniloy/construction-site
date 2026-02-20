"use client";

import { NavbarMenu, NavbarMenuItem, useNavbarContext } from "@heroui/navbar";
import Image from "next/image";
import { default as Link, default as NextLink } from "next/link";
import { useRouter } from "next/navigation";
import { destroyCookie, parseCookies } from "nookies";
import React, { useEffect, useState } from "react";
import { IoLocationSharp, IoSearch } from "react-icons/io5";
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
        className="h-[100vh] overflow-y-auto py-4 px-4 sm:px-6 flex flex-col gap-4"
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
    <nav
      className="w-full"
      style={{
        backgroundColor: COLORS.primary,
      }}
    >
      <div className="container pb-6 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link href="/">
              <Image alt="logo" height={80} src={`/logo.png`} width={120} />
            </Link>
          </div>

          <ul className="ml-8 flex items-center space-x-5 text-white text-sm font-medium">
            <li className="">
              <Link className="" href={``}>
                Find Worker
              </Link>
            </li>

            <li className="">
              <Link className="" href={``}>
                Join As Worker
              </Link>
            </li>

            <li className="">
              <Link
                className="px-5 py-2 bg-[#FFC800] text-black text-sm rounded"
                href={``}
              >
                Log In
              </Link>
            </li>
          </ul>
        </div>

        <div className="mt-12 w-fit mx-auto">
          <button className="px-5 py-2 bg-black/20 text-white text-sm flex items-center space-x-1 rounded-full">
            <IoLocationSharp className="h-4 w-4" />
            <p className="text-xs leading-none">All in Bangladesh</p>
          </button>
        </div>

        <form className="flex items-center max-w-xl shadow bg-white p-1 rounded-[60px] overflow-hidden w-full mx-auto mt-4">
          <input
            className="grow px-5 py-2.5 block outline-none border-none placeholder:text-sm"
            placeholder="Whats you are looking for?"
            type="text"
          />

          <button className="h-10 w-10 bg-[#FFC800] rounded-full flex items-center justify-center">
            <IoSearch className="h-6 w-6 text-black" />
          </button>
        </form>
      </div>
    </nav>
  );
};
