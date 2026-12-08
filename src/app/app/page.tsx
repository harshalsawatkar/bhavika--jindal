import React from "react";
import Link from "next/link";
import { ArrowLeft, Presentation } from "lucide-react";
import { MobileAppShell } from "@/components/app/MobileAppShell";
import { IPhoneFrame } from "@/components/ios/IPhoneFrame";

export default function AppRoutePage() {
  return (
    <div className="min-h-screen bg-[#ECEEF2]">
      {/* Desktop Header Bar */}
      <div className="ios-glass hidden items-center justify-between border-b border-black/[0.06] px-6 py-2.5 md:flex">
        <Link
          href="/"
          className="flex items-center gap-1.5 font-display text-xs font-bold text-[#1B2A4A] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Product Website
        </Link>
        <span className="font-display text-xs font-extrabold text-[#686B78]">
          Walk With Me · Interactive iPhone App
        </span>
        <Link
          href="/present"
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] px-3.5 py-1.5 font-display text-xs font-bold text-white"
        >
          <Presentation className="h-3.5 w-3.5" />
          Dual Presenter Mode
        </Link>
      </div>

      {/* Full-screen on phone, iPhone 16 Pro hardware shell on desktop */}
      <div className="md:hidden">
        <MobileAppShell />
      </div>
      <div className="hidden justify-center py-8 md:flex">
        <IPhoneFrame variant="titanium">
          <MobileAppShell embedded />
        </IPhoneFrame>
      </div>
    </div>
  );
}
