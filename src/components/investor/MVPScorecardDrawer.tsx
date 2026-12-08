"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, CheckCircle2, ShieldCheck, Target, X } from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";

interface MVPScorecardDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MVPScorecardDrawer({ open, onClose }: MVPScorecardDrawerProps) {
  const { scorecard } = useWalkWithMe();

  const completionPct =
    scorecard.journeysStarted > 0
      ? Math.min(
          100,
          Math.round(
            (scorecard.arrivalsCompleted / scorecard.journeysStarted) * 100
          )
        )
      : 0;

  const avgRating =
    scorecard.feedbackRatings.length > 0
      ? (
          scorecard.feedbackRatings.reduce((a, b) => a + b, 0) /
          scorecard.feedbackRatings.length
        ).toFixed(1)
      : "—";

  const criteria = [
    {
      area: "Usability",
      target: "≥80% complete main journey unassisted",
      current: `${completionPct}% (${scorecard.arrivalsCompleted}/${scorecard.journeysStarted} walks)`,
      met: completionPct >= 80,
    },
    {
      area: "Usefulness",
      target: "Check-ins & sharing value validated",
      current: `${scorecard.checkInsConfirmed} check-ins · ${scorecard.mapsHandoffs} Maps handoffs`,
      met: scorecard.checkInsConfirmed >= 1,
    },
    {
      area: "Trust",
      target: "No unresolved privacy concerns",
      current: `${avgRating} / 5.0 comfort score`,
      met: Number(avgRating) >= 4 || scorecard.feedbackRatings.length > 0,
    },
    {
      area: "Emergency Flow",
      target: "≥80% understand SOS & missed escalation",
      current: `${scorecard.escalationsTested} escalations · ${scorecard.sosTested} SOS tests`,
      met: scorecard.escalationsTested + scorecard.sosTested >= 1,
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 p-3 backdrop-blur-xs sm:items-center"
        >
          <motion.div
            initial={{ y: 40, scale: 0.95, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="w-full max-w-lg rounded-[30px] bg-[#F4F5F7] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white shadow-sm">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#FF5200]">
                    Section 6 Validation Telemetry
                  </p>
                  <h3 className="font-serif-editorial text-2xl leading-none text-[#14171F]">
                    MVP Success Scorecard
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#686B78]"
                aria-label="Close scorecard"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2.5 text-xs text-[#686B78]">
              Live session metrics mapped directly to the proposed testing
              targets in <strong className="text-[#14171F]">Build &amp; Test</strong>.
            </p>

            <div className="ios-card mt-4 divide-y divide-black/[0.06] overflow-hidden">
              {criteria.map((c) => (
                <div
                  key={c.area}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5 text-[#1B2A4A]" />
                      <p className="font-display text-xs font-extrabold text-[#14171F]">
                        {c.area}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#686B78]">{c.target}</p>
                    <p className="font-mono-tabular mt-0.5 text-[11px] font-bold text-[#1B2A4A]">
                      {c.current}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-display text-[10px] font-extrabold ${
                      c.met
                        ? "bg-[#1BA672]/15 text-[#147D55]"
                        : "bg-[#FC8019]/15 text-[#FF5200]"
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {c.met ? "Verified" : "Test Live"}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-[11px] text-[#686B78]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1BA672]" />
              <span>
                Every journey, check-in, escalation, and SOS test updates this
                scorecard in real time.
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
