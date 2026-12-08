import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Outfit,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { WalkWithMeProvider } from "@/context/WalkWithMeContext";
import { FeedbackProvider } from "@/context/FeedbackContext";
import { PWARegister } from "@/components/pwa/PWARegister";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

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
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${outfit.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F4F5F7] text-[#14171F] antialiased selection:bg-[#FC8019]/20 selection:text-[#1B2A4A]">
        <PWARegister />
        <FeedbackProvider>
          <WalkWithMeProvider>{children}</WalkWithMeProvider>
        </FeedbackProvider>
      </body>
    </html>
  );
}
