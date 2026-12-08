import type { Metadata, Viewport } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "@fontsource/outfit/800.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { WalkWithMeProvider } from "@/context/WalkWithMeContext";
import { FeedbackProvider } from "@/context/FeedbackContext";
import { PWARegister } from "@/components/pwa/PWARegister";

export const metadata: Metadata = {
  title: "Walk With Me — iOS Student Journey Safety Companion",
  description:
    "Privacy-first student journey safety alongside Google Maps and Apple Maps — built with iOS-first fluid interactions, Dynamic Island Live Activities, and zero institutional surveillance.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Walk With Me",
  },
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-192.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#1B2A4A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F4F5F7] text-[#14171F] antialiased selection:bg-[#FC8019]/20 selection:text-[#1B2A4A]">
        <PWARegister />
        <FeedbackProvider>
          <WalkWithMeProvider>{children}</WalkWithMeProvider>
        </FeedbackProvider>
      </body>
    </html>
  );
}
