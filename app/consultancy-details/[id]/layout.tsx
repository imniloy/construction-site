// app/blog-details/[id]/layout.tsx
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

    const res = await fetch(`${baseUrl}/api/consultancy-blog/${id}`, {
      cache: "no-store",
    });

    const json = await res.json();

    if (!json.success || !json.data) {
      return {
        title: "Blog Not Found",
        description: "No blog found with the given ID.",
      };
    }

    const blog = json.data;

    // Strip HTML tags from title/description for metadata
    const stripHtml = (html: string) =>
      html
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .trim();

    const plainTitle = stripHtml(blog.title);
    const plainDescription = stripHtml(blog.description).slice(0, 160);

    return {
      title: plainTitle,
      description: plainDescription || "Consultancy Blog - ISRA Construction",
      openGraph: {
        title: plainTitle,
        description: plainDescription,
        url: `https://isra-constructionworld.com/blog-details/${id}`,
        images: [
          {
            url: blog.imageUrl || "/default-blog.jpg",
            width: 1200,
            height: 630,
            alt: plainTitle,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: plainTitle,
        description: plainDescription,
        images: [blog.imageUrl || "/default-blog.jpg"],
      },
    };
  } catch (error) {
    console.error("Metadata fetch failed:", error);
    return {
      title: "Error loading blog",
      description: "Unable to load blog metadata.",
    };
  }
}

export default function BlogLayout({ children }: Props) {
  return <>{children}</>;
}
