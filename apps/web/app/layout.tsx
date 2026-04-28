// app/layout.tsx
// Root layout — sets up Inter font, metadata, Tailwind, and global providers

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "MeetNow — Video Conferencing for Everyone",
    template: "%s | MeetNow",
  },
  description:
    "Secure, high-quality video meetings. Start or join a meeting instantly with MeetNow — no downloads required.",
  keywords: [
    "video conferencing",
    "online meetings",
    "video calls",
    "screen sharing",
    "virtual meetings",
    "MeetNow",
  ],
  authors: [{ name: "MeetNow" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://meetnow.app",
    siteName: "MeetNow",
    title: "MeetNow — Video Conferencing for Everyone",
    description:
      "Secure, high-quality video meetings. Start or join a meeting instantly.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MeetNow Video Conferencing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MeetNow — Video Conferencing for Everyone",
    description:
      "Secure, high-quality video meetings. Start or join a meeting instantly.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-[#0f0f0f] text-white antialiased font-sans">
        <TooltipProvider delayDuration={200}>
          {children}
        </TooltipProvider>
      </body>
    </html>
  );
}
