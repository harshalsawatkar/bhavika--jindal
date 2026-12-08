"use client";

import React from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Lock, ShieldCheck, Sparkles, Star } from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";

export function ArrivalSummaryModal() {
  const { journey, submitArrivalFeedback, dismissArrival } = useWalkWithMe();

  if (!journey || journey.status !== "arrived") return null;

  const durationMin = Math.max(
    1,
    Math.round(((journey.arrivedAt ?? Date.now()) - journey.startedAt) / 60000)
  );

  return (
    <div className="flex min-h-full flex-col justify-between bg-[#F4F5F7] px-4 pb-32 pt-5">
      <div className="space-y-4">
        {/* Celebratory Spring Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className="ios-card p-6 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 18,
              delay: 0.1,
            }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1BA672]/15 text-[#1BA672]"
          >
            <CheckCircle2 className="h-9 w-9" />
          </motion.div>

          <h1 className="font-serif-editorial mt-4 text-3xl text-[#14171F]">
            Arrived <span className="italic text-[#1BA672]">safely</span>
          </h1>
          <p className="mt-1 text-xs text-[#686B78]">
            Destination:{" "}
            <strong className="text-[#14171F]">
              {journey.destination.label}
            </strong>
          </p>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1BA672]/12 px-4 py-2 font-display text-[11px] font-extrabold text-[#147D55]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Temporary sharing ended automatically
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-black/[0.06] pt-4 text-center">
            <div>
              <p className="font-mono-tabular text-lg font-extrabold text-[#14171F]">
                {durationMin}m
              </p>
              <p className="text-[10px] font-semibold text-[#686B78]">
                Duration
              </p>
            </div>
            <div>
              <p className="font-mono-tabular text-lg font-extrabold text-[#1BA672]">
                {journey.checkInsCompleted}
              </p>
              <p className="text-[10px] font-semibold text-[#686B78]">
                Check-Ins
              </p>
            </div>
            <div>
              <p className="font-mono-tabular text-lg font-extrabold text-[#FC8019]">
                OFF
              </p>
              <p className="text-[10px] font-semibold text-[#686B78]">
                Live Share
              </p>
            </div>
          </div>
        </motion.div>

        {/* Interactive MVP Validation Rating */}
        <div className="ios-card p-4">
          <div className="flex items-center gap-2 text-[#1B2A4A]">
            <Sparkles className="h-4 w-4 text-[#FC8019]" />
            <p className="font-display text-xs font-extrabold uppercase tracking-wider">
              MVP Tester Rating
            </p>
          </div>
          <p className="mt-1 text-xs text-[#686B78]">
            Did Walk With Me feel reassuring without feeling invasive?
          </p>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3, 4, 5].map((score) => {
              const selected = journey.feedbackScore === score;
              return (
                <motion.button
                  key={score}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => submitArrivalFeedback(score)}
                  className={`flex flex-1 flex-col items-center rounded-2xl py-2.5 text-xs font-bold transition ${
                    selected
                      ? "bg-[#FC8019] text-white shadow-sm"
                      : "bg-[#F4F5F7] text-[#686B78]"
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${selected ? "fill-white" : ""}`}
                  />
                  <span className="font-mono-tabular mt-0.5">{score}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-[22px] bg-white/80 p-3.5 text-[11px] text-[#686B78]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1BA672]" />
          <p>
            Contacts viewing your temporary link now see{" "}
            <strong className="text-[#14171F]">Sharing Ended</strong> and live
            map tiles are locked.
          </p>
        </div>
      </div>

      <motion.button
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={dismissArrival}
        className="mt-5 mb-2 w-full rounded-full bg-[#1B2A4A] py-4 font-display text-sm font-extrabold text-white shadow-md"
      >
        Done · Plan Another Walk
      </motion.button>
    </div>
  );
}
