import { motion } from "framer-motion";
import NextLink from "next/link";
import {
  FaEnvelope,
  FaFacebook,
  FaMapMarkerAlt,
  FaPhone,
} from "react-icons/fa";

const linkHoverFocus = {
  rest: { color: "inherit", textDecoration: "none", scale: 1 },
  hover: { color: "#FFD700", scale: 1.05, transition: { duration: 0.3 } },
  focus: { color: "#FFD700", scale: 1.05, transition: { duration: 0.3 } },
};

const iconHoverFocus = {
  rest: { color: "white", scale: 1 },
  hover: { color: "#FFD700", scale: 1.15, transition: { duration: 0.3 } },
  focus: { color: "#FFD700", scale: 1.15, transition: { duration: 0.3 } },
};

export default function Footer() {
  return (
    <footer className="font-footer bg-[#FA8C01] dark:bg-[#1A1A1A] text-white dark:text-gray-200 py-10 px-4 sm:px-6">
      <div className="max-w-[1280px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          {/* Column 1: About */}
          <div>
            <h3 className="text-2xl font-semibold mb-4">
              ISRA Construction World
            </h3>
            <p className="text-sm leading-relaxed">
              We deliver innovative, sustainable, and high-quality building
              solutions, ensuring excellence across residential, commercial, and
              industrial projects.
            </p>

            {/* Social Icons */}
            {/* Social Icons */}
            <div className="flex gap-4 mt-4">
              <motion.a
                href="https://www.facebook.com/share/1FVrHMKRwD/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Link to Facebook"
                initial="rest"
                whileHover="hover"
                whileFocus="focus"
                animate="rest"
                variants={iconHoverFocus}
                className="text-2xl"
              >
                <FaFacebook />
              </motion.a>

              {/*
  <motion.a
    href="https://twitter.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Link to Twitter"
    initial="rest"
    whileHover="hover"
    whileFocus="focus"
    animate="rest"
    variants={iconHoverFocus}
    className="text-2xl"
  >
    <FaTwitter />
  </motion.a>
  <motion.a
    href="https://www.linkedin.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Link to LinkedIn"
    initial="rest"
    whileHover="hover"
    whileFocus="focus"
    animate="rest"
    variants={iconHoverFocus}
    className="text-2xl"
  >
    <FaLinkedin />
  </motion.a>
  <motion.a
    href="https://www.instagram.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Link to Instagram"
    initial="rest"
    whileHover="hover"
    whileFocus="focus"
    animate="rest"
    variants={iconHoverFocus}
    className="text-2xl"
  >
    <FaInstagram />
  </motion.a>
  <motion.a
    href="https://github.com"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Link to GitHub"
    initial="rest"
    whileHover="hover"
    whileFocus="focus"
    animate="rest"
    variants={iconHoverFocus}
    className="text-2xl"
  >
    <FaGithub />
  </motion.a>
  */}
            </div>
          </div>

          {/* Column 2: Pages */}
          <div className="md:text-center">
            <h3 className="text-2xl font-semibold mb-4">Pages</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about-us" },
                { label: "Services", href: "/services" },
                { label: "Projects", href: "/projects" },
                { label: "Contact", href: "/contact-us" },
              ].map((item) => (
                <li key={item.href}>
                  <motion.div
                    initial="rest"
                    whileHover="hover"
                    whileFocus="focus"
                    animate="rest"
                    variants={linkHoverFocus}
                  >
                    <NextLink
                      href={item.href}
                      className="cursor-pointer"
                      tabIndex={0}
                    >
                      {item.label}
                    </NextLink>
                  </motion.div>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div>
            <h3 className="text-2xl font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <FaPhone className="text-lg" />
                <span>+8801711-193065</span>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="text-lg" />
                <span>israconstructionworld@gmail.com</span>
              </li>
              <li className="flex items-center gap-3">
                <FaMapMarkerAlt className="text-lg" />
                <span>Jatrabari, Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Policies */}
          <div>
            <h3 className="text-2xl font-semibold mb-4">Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: "Terms of Service", href: "/terms" },
                { label: "Privacy Policy", href: "/privacy" },
              ].map((item) => (
                <li key={item.href}>
                  <motion.div
                    initial="rest"
                    whileHover="hover"
                    whileFocus="focus"
                    animate="rest"
                    variants={linkHoverFocus}
                  >
                    <NextLink
                      href={item.href}
                      className="cursor-pointer"
                      tabIndex={0}
                    >
                      {item.label}
                    </NextLink>
                  </motion.div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/30 dark:border-gray-600 mt-10 mb-6" />

        {/* Footer Note */}
        <div className="text-center text-sm text-white dark:text-gray-400">
          &copy; {new Date().getFullYear()} ISRA Construction World. All rights
          reserved.
        </div>
      </div>
    </footer>
  );
}
