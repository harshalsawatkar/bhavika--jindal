"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Award,
  Globe,
  GraduationCap,
  RotateCcw,
  School,
  Smartphone,
} from "lucide-react";
import { REGION_CONFIGS } from "@/data/regions";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { RegionCode } from "@/types/walkwithme";

interface ProfileSettingsViewProps {
  onOpenScorecard?: () => void;
}

export function ProfileSettingsView({
  onOpenScorecard,
}: ProfileSettingsViewProps) {
  const {
    profile,
    regionConfig,
    switchPathway,
    setRegion,
    updateProfile,
    resetOnboarding,
  } = useWalkWithMe();

  return (
    <div className="space-y-4 px-4 pb-28 pt-4">
      {/* iOS Identity Hero */}
      <div className="ios-card flex items-center gap-3.5 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FC8019] to-[#FF5200] font-display text-lg font-extrabold text-white shadow-sm">
          {profile.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h2 className="font-display text-base font-extrabold text-[#14171F]">
            {profile.name}
          </h2>
          <p className="text-xs text-[#686B78]">{profile.institutionName}</p>
          <span className="mt-1 inline-block rounded-full bg-[#1B2A4A]/8 px-2.5 py-0.5 font-display text-[10px] font-bold text-[#1B2A4A]">
            {profile.pathway === "school"
              ? "School Pathway · 15–17"
              : "University Pathway · 18–25"}
          </span>
        </div>
      </div>

      {/* MVP Scorecard Quick Banner */}
      {onOpenScorecard && (
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={onOpenScorecard}
          className="flex w-full items-center justify-between rounded-[24px] bg-gradient-to-r from-[#1B2A4A] to-[#283F6E] p-4 text-left text-white shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FC8019] text-white">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-xs font-extrabold">
                MVP Validation Scorecard
              </p>
              <p className="text-[11px] text-white/75">
                Live Section 6 testing targets (80%+ goals)
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1 font-display text-[10px] font-bold">
            Open
          </span>
        </motion.button>
      )}

      {/* iOS Grouped Settings */}
      <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
        <div className="p-4">
          <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
            Pathway Mode
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => switchPathway("school")}
              className={`flex items-center gap-2 rounded-2xl p-3 text-left transition ${
                profile.pathway === "school"
                  ? "bg-[#1B2A4A] text-white"
                  : "bg-[#F4F5F7] text-[#14171F]"
              }`}
            >
              <School className="h-4 w-4 shrink-0" />
              <div>
                <p className="font-display text-xs font-bold">School</p>
                <p className="text-[10px] opacity-75">15–17 Guardian</p>
              </div>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => switchPathway("university")}
              className={`flex items-center gap-2 rounded-2xl p-3 text-left transition ${
                profile.pathway === "university"
                  ? "bg-[#FC8019] text-white"
                  : "bg-[#F4F5F7] text-[#14171F]"
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <div>
                <p className="font-display text-xs font-bold">University</p>
                <p className="text-[10px] opacity-75">18–25 Adult</p>
              </div>
            </motion.button>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-[#FC8019]" />
            <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
              Region Presets
            </p>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {(Object.keys(REGION_CONFIGS) as RegionCode[]).map((code) => {
              const cfg = REGION_CONFIGS[code];
              const active = profile.region === code;
              return (
                <motion.button
                  key={code}
                  whileTap={{ scale: 0.93 }}
                  type="button"
                  onClick={() => setRegion(code)}
                  className={`rounded-2xl py-2.5 text-center transition ${
                    active
                      ? "bg-[#1B2A4A] text-white"
                      : "bg-[#F4F5F7] text-[#14171F]"
                  }`}
                >
                  <span className="text-base">{cfg.flag}</span>
                  <p className="font-display mt-0.5 text-xs font-bold">
                    {cfg.code}
                  </p>
                  <p className="font-mono-tabular text-[10px] opacity-75">
                    {cfg.emergencyNumber}
                  </p>
                </motion.button>
              );
            })}
          </div>
          <p className="font-mono-tabular mt-2 text-[10px] text-[#686B78]">
            Campus Security: {regionConfig.campusSecurityNumber}
          </p>
        </div>

        <div className="p-4">
          <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
            Default Check-In Frequency
          </p>
          <div className="mt-2.5 flex gap-2">
            {[5, 10, 15].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => updateProfile({ defaultCheckInMinutes: min })}
                className={`font-mono-tabular flex-1 rounded-full py-1.5 text-xs font-bold ${
                  profile.defaultCheckInMinutes === min
                    ? "bg-[#FC8019] text-white"
                    : "bg-[#F4F5F7] text-[#14171F]"
                }`}
              >
                {min} min
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add to iPhone Home Screen Tip */}
      <div className="ios-card flex items-start gap-3 p-4">
        <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#FC8019]" />
        <p className="text-[11px] leading-relaxed text-[#686B78]">
          <strong className="text-[#14171F]">Install on iPhone:</strong> Open in
          Safari → tap <strong>Share</strong> →{" "}
          <strong>Add to Home Screen</strong> for the full-screen iOS app
          experience.
        </p>
      </div>

      <motion.button
        whileTap={{ scale: 0.96 }}
        type="button"
        onClick={resetOnboarding}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 font-display text-xs font-extrabold text-[#686B78] shadow-xs"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Replay Onboarding Flow
      </motion.button>
    </div>
  );
}
