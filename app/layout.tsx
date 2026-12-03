import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { Cursor } from "@/components/cursor";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const title = "Kaykav Studios® | Selected Work";
const description =
  "Websites, products and design systems designed and built by Kaykav Studios.";

// The share image is app/opengraph-image.jpg: the header with the hands joined.
// Next.js adds the og:image and twitter:image tags for it.
export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    siteName: "Kaykav Studios",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable} antialiased`}
    >
      <body className="bg-paper font-sans text-ink">
        {children}
        <Cursor />
      </body>
    </html>
  );
}
