// app/product-details/[id]/layout.tsx
import { baseUrl } from "@/utils/constant";
import { Metadata } from "next";

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>; // params is now a Promise
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    // Await params before accessing its properties
    const { id } = await params;

    const res = await fetch(`${baseUrl}/api/product/${id}`, {
      cache: "no-store", // ensure fresh data on each request
    });

    const json = await res.json();
    console.log(json);

    if (!json.success || !json.data) {
      return {
        title: "Product Not Found",
        description: "No product found with the given ID.",
      };
    }

    const product = json.data;

    return {
      title: product.title,
      description: product.description || "Product from ISRA Construction",
      openGraph: {
        title: product.title,
        description: product.description || "Product from ISRA Construction",
        url: `https://isra-constructionworld.com/product-details/${id}`,
        images: [
          {
            url: product.imageUrl1,
            width: 1200,
            height: 630,
            alt: product.title,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: product.title,
        description: product.description || "Product from ISRA Construction",
        images: [product.imageUrl1],
      },
    };
  } catch (error) {
    console.error("Metadata fetch failed:", error);
    return {
      title: "Error loading product",
      description: "Unable to load product metadata.",
    };
  }
}

export default function ProductLayout({ children }: Props) {
  return <>{children}</>;
}
