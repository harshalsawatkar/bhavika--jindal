"use client";

import React, { useEffect, useState } from "react";
import { MobileAppShell } from "@/components/app/MobileAppShell";
import { DesktopLandingWebsite } from "@/components/desktop/DesktopLandingWebsite";

export default function AdaptiveHomePage() {
  const [isMobileView, setIsMobileView] = useState<boolean | null>(null);

  useEffect(() => {
    const check = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone ===
          true;
      const narrow = window.innerWidth < 768;
      setIsMobileView(standalone || narrow);
    };

    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Avoid SSR/desktop flash while matching viewport responsively
  if (isMobileView === null) {
    return (
      <>
        <div className="md:hidden">
          <MobileAppShell />
        </div>
        <div className="hidden md:block">
          <DesktopLandingWebsite />
        </div>
      </>
    );
  }

  return isMobileView ? <MobileAppShell /> : <DesktopLandingWebsite />;
}
