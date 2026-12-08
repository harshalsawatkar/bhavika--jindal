"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  Clock,
  EyeOff,
  Lock,
  Trash2,
  XCircle,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { useFeedback } from "@/context/FeedbackContext";

export function PrivacyAndInstitutionalView() {
  const { profile, history, clearHistory } = useWalkWithMe();
  const { openConfirm } = useFeedback();
  const [subTab, setSubTab] = useState<"student" | "institution">("student");

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      {/* Editorial Header */}
      <div className="px-1">
        <p className="font-display text-[10px] font-extrabold uppercase tracking-widest text-[#1BA672]">
          Privacy Architecture
        </p>
        <h2 className="font-serif-editorial text-[28px] leading-none text-[#14171F]">
          Zero <span className="italic text-[#1B2A4A]">surveillance</span>
        </h2>
      </div>

      {/* Apple iOS Segmented Control */}
      <div className="grid grid-cols-2 rounded-full bg-black/[0.06] p-1">
        {[
          { id: "student" as const, label: "Student Privacy" },
          { id: "institution" as const, label: "Institution Admin" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSubTab(item.id)}
            className={`rounded-full py-2 font-display text-xs font-extrabold transition ${
              subTab === item.id
                ? "bg-white text-[#14171F] shadow-xs"
                : "text-[#686B78]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {subTab === "student" ? (
        <motion.div
          key="student-priv"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Navy Manifesto Card */}
          <div className="rounded-[26px] bg-gradient-to-br from-[#1B2A4A] to-[#273E6B] p-5 text-white shadow-md">
            <div className="flex items-center gap-2 text-[#FC8019]">
              <Lock className="h-4 w-4" />
              <span className="font-display text-[10px] font-extrabold uppercase tracking-wider">
                Core Principle
              </span>
            </div>
            <p className="font-serif-editorial mt-1.5 text-2xl leading-tight">
              Institutions pay for access—not access to student data.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-white/80">
              {profile.institutionName} can verify eligibility, but cannot view
              live routes, check-ins, or personal contacts.
            </p>
          </div>

          {/* iOS Inset List of Guarantees */}
          <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
            {[
              {
                title: "Temporary route sharing only",
                desc: "Starts on walk launch; terminates automatically on arrival.",
                allowed: true,
              },
              {
                title: "Student-chosen contacts",
                desc: "Only contacts you select for a walk see your link.",
                allowed: true,
              },
              {
                title: "Zero background surveillance",
                desc: "Never tracks location when you are not walking.",
                allowed: false,
              },
              {
                title: "No institutional journey logs",
                desc: "Zero individual dashboards or tracking trails.",
                allowed: false,
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 px-4 py-3.5">
                {item.allowed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1BA672]" />
                ) : (
                  <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-[#1B2A4A]" />
                )}
                <div>
                  <p className="font-display text-xs font-extrabold text-[#14171F]">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#686B78]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Local Device History */}
          <div className="ios-card overflow-hidden">
            <div className="flex items-center justify-between px-4 pb-2 pt-4">
              <div>
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#686B78]">
                  On-Device Walk Log
                </h3>
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    openConfirm({
                      title: "Clear local walk log?",
                      message:
                        "This removes your recent arrival summaries stored on this device.",
                      confirmLabel: "Clear Log",
                      tone: "danger",
                      onConfirm: clearHistory,
                    })
                  }
                  className="flex items-center gap-1 rounded-full bg-[#F4F5F7] px-2.5 py-1 font-display text-[10px] font-bold text-[#686B78] hover:text-[#E23744]"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="px-4 pb-4 pt-2 text-center text-xs text-[#686B78]">
                No local walk history saved.
              </p>
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3"
                  >
                    <div>
                      <p className="font-display text-xs font-bold text-[#14171F]">
                        {item.destinationLabel}
                      </p>
                      <p className="font-mono-tabular flex items-center gap-1.5 text-[10px] text-[#686B78]">
                        <Clock className="h-3 w-3" />
                        {item.durationMinutes}m · {item.checkInsCompleted}{" "}
                        check-ins
                      </p>
                    </div>
                    <span className="rounded-full bg-[#1BA672]/12 px-2.5 py-0.5 font-display text-[10px] font-bold text-[#147D55]">
                      Sharing Ended
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="inst-priv"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="ios-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B2A4A]/10 text-[#1B2A4A]">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <span className="rounded-full bg-[#1B2A4A]/10 px-2 py-0.5 font-display text-[10px] font-extrabold uppercase text-[#1B2A4A]">
                  Aggregated Only
                </span>
                <h3 className="font-display text-sm font-extrabold text-[#14171F]">
                  {profile.institutionName}
                </h3>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-[#F4F5F7] p-3">
                <p className="text-[10px] font-semibold text-[#686B78]">
                  Active Student Seats
                </p>
                <p className="font-mono-tabular mt-1 text-lg font-extrabold text-[#1B2A4A]">
                  412/500
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F5F7] p-3">
                <p className="text-[10px] font-semibold text-[#686B78]">
                  Safe Arrival Rate
                </p>
                <p className="font-mono-tabular mt-1 text-lg font-extrabold text-[#1BA672]">
                  98.4%
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F5F7] p-3">
                <p className="text-[10px] font-semibold text-[#686B78]">
                  Trust Rating
                </p>
                <p className="font-mono-tabular mt-1 text-lg font-extrabold text-[#FF5200]">
                  4.7 / 5
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4F5F7] p-3">
                <p className="text-[10px] font-semibold text-[#686B78]">
                  Safeguarding Mode
                </p>
                <p className="font-display mt-1 text-xs font-extrabold text-[#14171F]">
                  {profile.pathway === "school" ? "15–17 Verified" : "18–25 Opt-In"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-[#E23744]/8 p-4">
            <div className="flex items-center gap-2 text-[#E23744]">
              <Lock className="h-4 w-4" />
              <p className="font-display text-xs font-extrabold uppercase tracking-wide">
                Deliberately Blocked in v1
              </p>
            </div>
            <div className="mt-2.5 space-y-2 text-xs text-[#14171F]">
              {[
                "Individual student live locations or route trails",
                "Personal check-in logs or trusted contact lists",
                "AI threat detection or facial recognition",
                "Automatic police dispatch",
              ].map((blocked) => (
                <div key={blocked} className="flex items-center gap-2">
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-[#E23744]" />
                  <span>{blocked}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
