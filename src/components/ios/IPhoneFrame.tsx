"use client";

import React from "react";
import { Wifi } from "lucide-react";

interface IPhoneFrameProps {
  children: React.ReactNode;
  variant?: "titanium" | "graphite";
  label?: string;
}

export function IPhoneFrame({
  children,
  variant = "titanium",
  label,
}: IPhoneFrameProps) {
  const frameBg =
    variant === "titanium"
      ? "bg-gradient-to-b from-[#2A2D35] via-[#17191E] to-[#262930]"
      : "bg-gradient-to-b from-[#334155] via-[#1E293B] to-[#334155]";

  return (
    <div className="relative inline-flex flex-col items-center">
      {label && (
        <span className="mb-3 rounded-full bg-white px-4 py-1 font-display text-xs font-extrabold text-[#1B2A4A] shadow-xs">
          {label}
        </span>
      )}

      {/* Realistic iPhone 16 Pro Hardware Shell */}
      <div
        className={`relative w-[378px] rounded-[56px] p-[11px] shadow-[0_32px_80px_rgba(15,23,42,0.34)] ring-1 ring-white/25 ${frameBg}`}
      >
        {/* Side Hardware Buttons */}
        <span className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l-sm bg-[#474B57]" />
        <span className="absolute -left-[3px] top-40 h-12 w-[3px] rounded-l-sm bg-[#474B57]" />
        <span className="absolute -left-[3px] top-56 h-12 w-[3px] rounded-l-sm bg-[#474B57]" />
        <span className="absolute -right-[3px] top-44 h-16 w-[3px] rounded-r-sm bg-[#474B57]" />

        {/* Screen Container */}
        <div className="relative flex h-[748px] w-full flex-col overflow-hidden rounded-[45px] bg-[#F4F5F7] ring-1 ring-black/40">
          {/* iOS Status Bar */}
          <div className="pointer-events-none absolute left-0 right-0 top-0 z-[55] flex items-center justify-between px-7 pt-3 text-[11px] font-bold text-[#14171F]">
            <span className="font-mono-tabular tracking-tight">9:41</span>
            <div className="flex items-center gap-1.5">
              {/* 5G Signal Bars */}
              <div className="flex items-end gap-[1.5px]">
                <span className="h-1.5 w-[2.5px] rounded-xs bg-current" />
                <span className="h-2 w-[2.5px] rounded-xs bg-current" />
                <span className="h-2.5 w-[2.5px] rounded-xs bg-current" />
                <span className="h-3 w-[2.5px] rounded-xs bg-current" />
              </div>
              <Wifi className="h-3 w-3" />
              {/* iOS Battery Pill */}
              <div className="flex items-center gap-0.5">
                <div className="flex h-[11px] w-[22px] items-center rounded-[3.5px] border border-current/70 p-[1.5px]">
                  <div className="h-full w-[82%] rounded-[1.5px] bg-current" />
                </div>
                <div className="h-1 w-[1.5px] rounded-r-xs bg-current/70" />
              </div>
            </div>
          </div>

          {/* App Viewport */}
          <div className="relative flex-1 overflow-hidden">{children}</div>

          {/* iPhone Bottom Home Indicator */}
          <div className="pointer-events-none absolute bottom-1.5 left-0 right-0 z-[55] flex justify-center">
            <div className="h-[4px] w-[124px] rounded-full bg-[#14171F]/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
