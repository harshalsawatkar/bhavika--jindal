"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BellRing,
  Check,
  Footprints,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}

export function DynamicIsland({
  embedded = false,
  contactView = false,
}: {
  embedded?: boolean;
  contactView?: boolean;
}) {
  const { journey, confirmCheckIn } = useWalkWithMe();
  const [now, setNow] = useState(() => Date.now());
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const isWalking =
    journey && journey.status !== "idle" && journey.status !== "arrived";
  const isUrgent =
    journey?.status === "checkin_due" ||
    journey?.status === "grace_period" ||
    journey?.status === "escalated" ||
    journey?.status === "sos";

  const secUntilCheckIn = journey
    ? Math.max(0, (journey.nextCheckInAt - now) / 1000)
    : 0;
  const secUntilEscalation = journey?.graceEndsAt
    ? Math.max(0, (journey.graceEndsAt - now) / 1000)
    : 0;

  // Auto-expand Dynamic Island on check-in / grace / SOS
  const showExpanded = expanded || isUrgent;

  return (
    <div
      className={`pointer-events-none flex w-full justify-center ${
        embedded ? "pt-2" : "pt-2.5"
      }`}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 460, damping: 32 }}
        onClick={() => isWalking && setExpanded((v) => !v)}
        className={`pointer-events-auto cursor-pointer overflow-hidden bg-[#0B0D12] text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] ${
          showExpanded && isWalking
            ? "w-[92%] max-w-[344px] rounded-[28px] px-4 py-3"
            : isWalking
            ? "flex h-[32px] w-[206px] items-center justify-between rounded-full px-3"
            : "flex h-[28px] w-[112px] items-center justify-between rounded-full px-3"
        }`}
      >
        <AnimatePresence mode="wait">
          {!isWalking && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex w-full items-center justify-between"
            >
              <span className="h-2 w-2 rounded-full bg-[#1BA672]/85" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#1E222B] ring-1 ring-white/10" />
            </motion.div>
          )}

          {isWalking && !showExpanded && (
            <motion.div
              key="compact-walk"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="flex w-full items-center justify-between gap-2"
            >
              <div className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1BA672]/20 text-[#1BA672]">
                  <Footprints className="h-2.5 w-2.5" />
                </span>
                <span className="font-display text-[11px] font-bold tracking-tight text-white/95">
                  Live Walk
                </span>
              </div>
              <span className="font-mono-tabular text-[11px] font-bold text-[#FC8019]">
                {formatClock(secUntilCheckIn)}
              </span>
            </motion.div>
          )}

          {isWalking && showExpanded && journey && (
            <motion.div
              key="expanded-walk"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      journey.status === "sos" || journey.status === "escalated"
                        ? "bg-[#E23744]"
                        : journey.status === "checkin_due" ||
                          journey.status === "grace_period"
                        ? "bg-[#F59E0B]"
                        : "bg-[#1BA672]"
                    }`}
                  >
                    {journey.status === "sos" ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-white" />
                    ) : journey.status === "checkin_due" ||
                      journey.status === "grace_period" ? (
                      <BellRing className="h-3.5 w-3.5 text-white" />
                    ) : (
                      <Footprints className="h-3.5 w-3.5 text-white" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-xs font-bold text-white">
                      {journey.status === "checkin_due"
                        ? "Check-In Due"
                        : journey.status === "grace_period"
                        ? "Missed Check-In"
                        : journey.status === "escalated"
                        ? "Contact Notified"
                        : journey.status === "sos"
                        ? "Emergency SOS"
                        : journey.destination.label}
                    </p>
                    <p className="flex items-center gap-1 text-[10px] text-white/65">
                      <Lock className="h-2.5 w-2.5" />
                      {journey.shareLiveLocation
                        ? "Temporary sharing ON"
                        : "Check-in mode"}
                    </p>
                  </div>
                </div>

                {!contactView &&
                (journey.status === "checkin_due" ||
                  journey.status === "grace_period") ? (
                  <div className="flex items-center gap-2">
                    {journey.status === "grace_period" && (
                      <span className="font-mono-tabular text-[11px] font-bold text-[#F59E0B]">
                        {formatClock(secUntilEscalation)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        confirmCheckIn();
                        setExpanded(false);
                      }}
                      className="flex items-center gap-1 rounded-full bg-[#1BA672] px-3 py-1 font-display text-[11px] font-extrabold text-white active:scale-95"
                    >
                      <Check className="h-3 w-3" />
                      I&apos;m Okay
                    </button>
                  </div>
                ) : (
                  <span className="font-mono-tabular text-xs font-bold text-[#FC8019]">
                    {formatClock(secUntilCheckIn)}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
