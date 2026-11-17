import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono, Cairo } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { BootSplash } from "@/components/shared/boot-splash";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Carbon Footprint Management for Egyptian Industry | CARBONA",
  description:
    "Calculate, analyze, and reduce your carbon footprint with AI-powered insights, built for Egyptian businesses and a more sustainable future.",
  keywords: [
    "CARBONA",
    "كربونة",
    "carbon accounting",
    "Egypt",
    "sustainability",
    "GHG emissions",
    "Scope 1 2 3",
    "ESG reporting",
  ],
  authors: [{ name: "CARBONA" }],
  openGraph: {
    title: "Carbon Footprint Management for Egyptian Industry | CARBONA",
    description:
      "Calculate, analyze, and reduce your carbon footprint with AI-powered insights, built for Egyptian businesses.",
    siteName: "CARBONA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carbon Footprint Management for Egyptian Industry | CARBONA",
    description:
      "Calculate, analyze, and reduce your carbon footprint with AI-powered insights, built for Egyptian businesses.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b4e24",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${cairo.variable} antialiased bg-background text-foreground`}
      >
        {/* Branded splash painted with the initial HTML; React takes over seamlessly. */}
        <BootSplash />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
