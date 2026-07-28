import type { Metadata } from "next";
import { Anton, Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import site from "@/content/site.json";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Display face for big headings — bold, condensed, confident.
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
});

// Elegant serif accent — reserved for Scripture.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

// The site's public URL, used to build absolute links for social previews.
// NEXT_PUBLIC_SITE_URL (set in Vercel) overrides the default — when this
// cuts over to glseedline.com, set it there or update the fallback below.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://glseedline.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} | Local Church Bible Publishing`,
    template: `%s | ${site.name}`,
  },
  description:
    "Great Lakes Seedline is a ministry of Faith Baptist Church of Chelsea that gives local churches hands-on involvement in Bible publishing — assembling John & Romans Scriptures for distribution around the world.",
  openGraph: {
    siteName: site.name,
    type: "website",
    locale: "en_US",
    images: ["/images/glsl-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${anton.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ScrollReveal />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
