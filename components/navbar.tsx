// import {
//   Navbar as HeroUINavbar,
//   NavbarContent,
//   NavbarMenu,
//   NavbarMenuToggle,
//   NavbarBrand,
//   NavbarItem,
//   NavbarMenuItem,
// } from "@heroui/navbar";
// import { Button } from "@heroui/button";
// import { Kbd } from "@heroui/kbd";
// import { Link } from "@heroui/link";
// import { Input } from "@heroui/input";
// import { link as linkStyles } from "@heroui/theme";
// import NextLink from "next/link";
// import clsx from "clsx";

// import { siteConfig } from "@/config/site";
// import { ThemeSwitch } from "@/components/theme-switch";
// import {
//   TwitterIcon,
//   GithubIcon,
//   DiscordIcon,
//   HeartFilledIcon,
//   SearchIcon,
//   Logo,
// } from "@/components/icons";

// export const Navbar = () => {
//   const searchInput = (
//     <Input
//       aria-label="Search"
//       classNames={{
//         inputWrapper: "bg-default-100",
//         input: "text-sm",
//       }}
//       endContent={
//         <Kbd className="hidden lg:inline-block" keys={["command"]}>
//           K
//         </Kbd>
//       }
//       labelPlacement="outside"
//       placeholder="Search..."
//       startContent={
//         <SearchIcon className="text-base text-default-400 pointer-events-none flex-shrink-0" />
//       }
//       type="search"
//     />
//   );

//   return (
//     <HeroUINavbar maxWidth="xl" position="sticky">
//       <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
//         <NavbarBrand as="li" className="gap-3 max-w-fit">
//           <NextLink className="flex justify-start items-center gap-1" href="/">
//             <Logo />
//             <p className="font-bold text-inherit">ACME</p>
//           </NextLink>
//         </NavbarBrand>
//         <ul className="hidden lg:flex gap-4 justify-start ml-2">
//           {siteConfig.navItems.map((item) => (
//             <NavbarItem key={item.href}>
//               <NextLink
//                 className={clsx(
//                   linkStyles({ color: "foreground" }),
//                   "data-[active=true]:text-primary data-[active=true]:font-medium",
//                 )}
//                 color="foreground"
//                 href={item.href}
//               >
//                 {item.label}
//               </NextLink>
//             </NavbarItem>
//           ))}
//         </ul>
//       </NavbarContent>

//       <NavbarContent
//         className="hidden sm:flex basis-1/5 sm:basis-full"
//         justify="end"
//       >
//         <NavbarItem className="hidden sm:flex gap-2">
//           <Link isExternal aria-label="Twitter" href={siteConfig.links.twitter}>
//             <TwitterIcon className="text-default-500" />
//           </Link>
//           <Link isExternal aria-label="Discord" href={siteConfig.links.discord}>
//             <DiscordIcon className="text-default-500" />
//           </Link>
//           <Link isExternal aria-label="Github" href={siteConfig.links.github}>
//             <GithubIcon className="text-default-500" />
//           </Link>
//           <ThemeSwitch />
//         </NavbarItem>
//         <NavbarItem className="hidden lg:flex">{searchInput}</NavbarItem>
//         <NavbarItem className="hidden md:flex">
//           <Button
//             isExternal
//             as={Link}
//             className="text-sm font-normal text-default-600 bg-default-100"
//             href={siteConfig.links.sponsor}
//             startContent={<HeartFilledIcon className="text-danger" />}
//             variant="flat"
//           >
//             Sponsor
//           </Button>
//         </NavbarItem>
//       </NavbarContent>

//       <NavbarContent className="sm:hidden basis-1 pl-4" justify="end">
//         <Link isExternal aria-label="Github" href={siteConfig.links.github}>
//           <GithubIcon className="text-default-500" />
//         </Link>
//         <ThemeSwitch />
//         <NavbarMenuToggle />
//       </NavbarContent>

//       <NavbarMenu>
//         {searchInput}
//         <div className="mx-4 mt-2 flex flex-col gap-2">
//           {siteConfig.navMenuItems.map((item, index) => (
//             <NavbarMenuItem key={`${item}-${index}`}>
//               <Link
//                 color={
//                   index === 2
//                     ? "primary"
//                     : index === siteConfig.navMenuItems.length - 1
//                       ? "danger"
//                       : "foreground"
//                 }
//                 href="#"
//                 size="lg"
//               >
//                 {item.label}
//               </Link>
//             </NavbarMenuItem>
//           ))}
//         </div>
//       </NavbarMenu>
//     </HeroUINavbar>
//   );
// };
"use client";

import {
  Navbar as HeroUINavbar,
  NavbarMenu,
  NavbarMenuToggle,
  NavbarMenuItem,
} from "@heroui/navbar";
import NextLink from "next/link";
import React, { useEffect, useState } from "react";
import { useNavbarContext } from "@heroui/navbar";
import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switch";
import { BsCartFill, BsSearch } from "react-icons/bs";
import { destroyCookie, parseCookies } from "nookies";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store"; // Adjust this path to your store file
import LocationSearchFilter from "./LocationSearchFilter";
import { motion } from "framer-motion";

const fallbackAvatar =
  "https://ui-avatars.com/api/?name=User&background=0D8ABC&color=fff&size=128";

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
        data-menu-open={isMenuOpen ? "true" : "false"}
        className="h-[100vh] overflow-y-auto py-4 px-4 sm:px-6 flex flex-col gap-4"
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
          <NavbarMenuItem>
            <NextLink href="/find-worker" onClick={() => setIsMenuOpen(false)}>
              Find Worker
            </NextLink>
          </NavbarMenuItem>

          <NavbarMenuItem>
            <NextLink
              href="/worker-registration"
              onClick={() => setIsMenuOpen(false)}
            >
              Worker Registration
            </NextLink>
          </NavbarMenuItem>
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
    (state: RootState) => new Set(state.cart.items.map((i) => i.productId)).size
  );

  useEffect(() => {}, [user]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <HeroUINavbar
        maxWidth="xl"
        className="sticky top-0 z-50 w-full px-4 sm:px-0 py-4 sm:pt-8 sm:pb-10 bg-[#FA8C01] dark:bg-[#1A1A1A] text-white shadow-lg backdrop-blur-md transition-all duration-300"
        position="sticky"
      >
        <div className="flex flex-col sm:flex-row sm:items-start w-full gap-6 sm:gap-10">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="flex justify-center sm:justify-start flex-shrink-0 w-full sm:w-auto"
          >
            <NextLink href="/" className="flex items-center">
              <div className="relative ml-8 sm:ml-0 w-[100px] sm:w-[120px] h-[100px] sm:h-[120px]">
                <Image
                  src="/isra.png"
                  alt="ISRA Construction Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </NextLink>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden sm:flex flex-col flex-grow gap-4 w-full">
            {/* Nav Links */}
            <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-4 mt-6 text-sm border-b border-white pb-3">
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <NextLink
                  href="/find-worker"
                  className="relative group text-white px-2 py-1 transition-all duration-300 ease-in-out whitespace-nowrap"
                >
                  <span className="group-hover:text-gray-200">Find Worker</span>
                  <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                </NextLink>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <NextLink
                  href="/worker-registration"
                  className="relative group text-white px-2 py-1 transition-all duration-300 ease-in-out whitespace-nowrap"
                >
                  <span className="group-hover:text-gray-200">
                    Worker Registration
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
                  <React.Fragment key={item.label}>
                    {isPrimaryAction ? (
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <NextLink
                          href={href}
                          className="text-sm px-4 py-2 rounded-full bg-white text-[#FA8C01] border-2 border-white hover:bg-[#fcd49d] shadow-md hover:shadow-xl transition-all duration-300 min-w-[120px] text-center"
                        >
                          {label}
                        </NextLink>
                      </motion.div>
                    ) : (
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <NextLink
                          href={href}
                          className="relative group text-white px-2 py-1 transition-all duration-300 ease-in-out whitespace-nowrap"
                        >
                          <span className="group-hover:text-gray-200">
                            {label}
                          </span>
                          <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                        </NextLink>
                      </motion.div>
                    )}

                    {!isLoggedIn &&
                      item.label === "Log in" &&
                      arr[idx + 1]?.label === "Registration" && (
                        <span className="mx-1">|</span>
                      )}
                  </React.Fragment>
                );
              })}

              {isLoggedIn && (
                <>
                  <motion.button
                    onClick={handleLogout}
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="relative group text-white px-2 py-1 bg-transparent border-none cursor-pointer"
                  >
                    <span className="group-hover:text-gray-200">Log out</span>
                    <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-white group-hover:w-full transition-all duration-300 ease-in-out" />
                  </motion.button>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <NextLink
                      href={isAgent ? "/agent-dashboard" : "/user-dashboard"}
                      className="text-sm px-4 py-2 rounded-full bg-white text-[#FA8C01] border-2 border-white hover:bg-[#fcd49d] shadow-md hover:shadow-xl transition-all duration-300 flex items-center gap-2 min-w-[160px] whitespace-nowrap"
                    >
                      <div className="w-5 h-5 relative rounded-full overflow-hidden">
                        <Image
                          src={user?.image || fallbackAvatar}
                          alt={`${user?.full_name || "User"}'s avatar`}
                          fill
                          className="object-cover rounded-full"
                        />
                      </div>
                      {isAgent ? "Agent Dashboard" : "User Dashboard"}
                    </NextLink>
                  </motion.div>
                </>
              )}
            </div>

            {/* Form & Actions */}
            <div className="flex items-center justify-end gap-3 w-full whitespace-nowrap">
              <LocationSearchFilter
                onSearch={({ division, district, thana, query }) =>
                  console.log("Search:", { division, district, thana, query })
                }
              />
              {isLoggedIn && !isAgent && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative"
                >
                  <NextLink
                    href="/user-dashboard"
                    className="text-sm px-4 py-2 rounded-full bg-white text-[#FA8C01] border border-gray-200 hover:bg-gray-100 hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 min-w-fit whitespace-nowrap"
                  >
                    My Cart
                    <div className="relative">
                      <BsCartFill className="text-[#FA8C01] w-5 h-5" />
                      {uniqueProductIds > 0 && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold rounded-full w-4 h-4 flex items-center justify-center"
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
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <NextLink
                    href="/agent-registration"
                    className="text-sm px-4 py-2 rounded-full bg-white text-[#FA8C01] border-2 border-white hover:bg-[#fcd49d] shadow-md hover:shadow-xl transition-all duration-300 min-w-[140px] whitespace-nowrap"
                  >
                    Agent Registration
                  </NextLink>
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
    </motion.div>
  );
};
