// app/layout.tsx
import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";
import { Providers } from "./providers";
import { siteConfig } from "@/config/site";
import { fontSans, fontFooter } from "@/config/fonts";
import ClientLayoutWrapper from "@/components/ClientLayoutWrapper";

export const metadata: Metadata = {
  title: "ISRA Construction World",
  description: siteConfig.description,
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "ISRA Construction World",
    description: siteConfig.description,
    url: "https://isra-constructionworld.com", // Replace with your actual domain
    siteName: "ISRA Construction World",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "https://isra-constructionworld.com/isra.png", // Must be absolute URL
        width: 1200,
        height: 630,
        alt: "ISRA Construction World Building Image",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISRA Construction World",
    description: siteConfig.description,
    images: ["https://isra-constructionworld.com/isra.png"], // Must be absolute
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={clsx(
          "min-h-screen bg-background font-sans antialiased",
          fontSans.variable,
          fontFooter.variable
        )}
      >
        <Providers themeProps={{ attribute: "class", defaultTheme: "system" }}>
          <ClientLayoutWrapper>{children}</ClientLayoutWrapper>
          {/* ✅ This is your portal target for modals */}
          <div id="modal-root" />
        </Providers>
      </body>
    </html>
  );
}
