import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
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

export const metadata: Metadata = {
  title: "KayKav Academy® | Selected Work",
  description:
    "Websites, products and design systems designed and built by KayKav Academy.",
};

export const viewport: Viewport = {
  themeColor: "#ebebeb",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable} antialiased`}
    >
      <body className="bg-paper font-sans text-ink">{children}</body>
    </html>
  );
}
