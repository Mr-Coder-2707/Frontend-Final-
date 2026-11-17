import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono, Cairo } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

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
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: "Carbona — Turn your company's data into real climate impact",
  description:
    "Calculate, analyze, and reduce your carbon footprint with AI-powered insights, built for Egyptian businesses and a more sustainable future.",
  keywords: [
    "Carbona",
    "carbon accounting",
    "Egypt",
    "sustainability",
    "GHG emissions",
    "Scope 1 2 3",
    "ESG reporting",
  ],
  authors: [{ name: "Carbona" }],
  openGraph: {
    title: "Carbona — Carbon accounting for Egyptian business",
    description:
      "Calculate, analyze, and reduce your carbon footprint with AI-powered insights.",
    siteName: "Carbona",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carbona — Carbon accounting for Egyptian business",
    description:
      "Calculate, analyze, and reduce your carbon footprint with AI-powered insights.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${cairo.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
