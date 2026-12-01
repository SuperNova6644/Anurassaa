import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const noticiaText = localFont({
  variable: "--font-noticia-text",
  display: "swap",
  src: [
    {
      path: "./fonts/NoticiaText-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/NoticiaText-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/NoticiaText-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/NoticiaText-BoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://anurassaa.com"),
  title: "Anurassaa: Clean Label Plant Protein | Coming Soon",
  description:
    "We’re building a clean label plant protein ingredient that gives new life to what’s often overlooked. Anurassaa is pioneering sustainable, nutrient rich food tech innovation.",
  keywords: [
    "Anurassaa",
    "plant protein",
    "clean label",
    "sustainable protein",
    "foodtech",
    "alternative protein",
    "upcycled ingredients",
  ],
  authors: [{ name: "Anurassaa Team" }],
  openGraph: {
    title: "Anurassaa: Clean Label Plant Protein | Coming Soon",
    description:
      "We’re building a clean label plant protein ingredient that gives new life to what’s often overlooked.",
    images: ["/images/Background_image1.png"],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${noticiaText.variable}`}
      suppressHydrationWarning
    >
      <body className="hh-body" suppressHydrationWarning>{children}</body>
    </html>
  );
}
