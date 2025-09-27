import { Poppins, Raleway } from "next/font/google";

export const fontSans = Poppins({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"], // adjust as needed
});

export const fontFooter = Raleway({
  subsets: ["latin"],
  variable: "--font-footer",
  display: "swap",
  weight: ["400", "500", "600"],
});
