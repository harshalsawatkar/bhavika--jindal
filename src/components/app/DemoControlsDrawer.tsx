"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  BellRing,
  Clock,
  ExternalLink,
  Footprints,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";

interface DemoControlsDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenScorecard?: () => void;
}

export function DemoControlsDrawer({
  open,
  onClose,
  onOpenScorecard,
}: DemoControlsDrawerProps) {
  const {
    profile,
    journey,
    switchPathway,
    setRegion,
    fastForwardToCheckIn,
    simulateMissedCheckIn,
    simulateEscalation,
    toggleSimulatedWalk,
    triggerSOS,
    resetOnboarding,
  } = useWalkWithMe();

  const isJourneyActive =
    journey && journey.status !== "idle" && journey.status !== "arrived";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[75] flex items-end justify-center bg-black/45 backdrop-blur-xs"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="w-full rounded-t-[32px] bg-[#F4F5F7] p-4 pb-8 shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15" />

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-extrabold text-[#14171F]">
                    Presenter Demo Controls
                  </h3>
                  <p className="text-[11px] text-[#686B78]">
                    Trigger live check-ins, alerts &amp; modes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#686B78]"
                aria-label="Close demo controls"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="ios-card p-3.5">
                <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
                  Active Walk Triggers
                </p>
                {!isJourneyActive ? (
                  <p className="mt-1.5 text-xs text-[#686B78]">
                    Start a walk first to simulate check-in &amp; escalation
                    prompts.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => {
                        fastForwardToCheckIn();
                        onClose();
                      }}
                      className="flex items-center gap-2 rounded-2xl bg-amber-50 px-3 py-2.5 text-left font-display text-xs font-extrabold text-amber-900"
                    >
                      <BellRing className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                      Check-In Due
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => {
                        simulateMissedCheckIn();
                        onClose();
                      }}
                      className="flex items-center gap-2 rounded-2xl bg-orange-50 px-3 py-2.5 text-left font-display text-xs font-extrabold text-orange-900"
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
                      Missed Check
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={() => {
                        simulateEscalation();
                        onClose();
                      }}
                      className="flex items-center gap-2 rounded-2xl bg-red-50 px-3 py-2.5 text-left font-display text-xs font-extrabold text-[#E23744]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Escalate Alert
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={toggleSimulatedWalk}
                      className="flex items-center gap-2 rounded-2xl bg-[#F4F5F7] px-3 py-2.5 text-left font-display text-xs font-extrabold text-[#14171F]"
                    >
                      <Footprints className="h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
                      {journey.simulatedWalkEnabled ? "Sim: ON" : "Sim: OFF"}
                    </motion.button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() =>
                    switchPathway(
                      profile.pathway === "school" ? "university" : "school"
                    )
                  }
                  className="rounded-2xl bg-white px-3 py-3 text-left font-display text-xs font-extrabold text-[#1B2A4A] shadow-xs"
                >
                  Switch to{" "}
                  {profile.pathway === "school" ? "Uni (18–25)" : "School (15–17)"}
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={() => {
                    triggerSOS();
                    onClose();
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#E23744] px-3 py-3 font-display text-xs font-extrabold text-white shadow-xs"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Test SOS
                </motion.button>
              </div>

              <div className="ios-card flex items-center justify-between px-4 py-2.5">
                <span className="font-display text-xs font-bold text-[#686B78]">
                  Region:
                </span>
                <div className="flex gap-1.5">
                  {(["UK", "IN", "US"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setRegion(code)}
                      className={`rounded-full px-3 py-1 font-display text-xs font-extrabold ${
                        profile.region === code
                          ? "bg-[#1B2A4A] text-white"
                          : "bg-[#F4F5F7] text-[#686B78]"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                {onOpenScorecard && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenScorecard();
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1B2A4A] py-2.5 font-display text-xs font-extrabold text-white"
                  >
                    <Award className="h-3.5 w-3.5 text-[#FC8019]" />
                    MVP Scorecard
                  </button>
                )}
                <a
                  href={`/track/${journey?.id || "preview"}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-2.5 font-display text-xs font-extrabold text-[#14171F] shadow-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#FC8019]" />
                  Contact View
                </a>
                <button
                  type="button"
                  onClick={() => {
                    resetOnboarding();
                    onClose();
                  }}
                  className="flex items-center justify-center rounded-full bg-white px-3.5 py-2.5 text-[#686B78] shadow-xs"
                  title="Replay Onboarding"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
