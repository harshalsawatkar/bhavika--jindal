"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Lock,
  School,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { REGION_CONFIGS } from "@/data/regions";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { useFeedback } from "@/context/FeedbackContext";
import { PathwayType, RegionCode, TrustedContact } from "@/types/walkwithme";

export function OnboardingFlow() {
  const { profile, setRegion, completeOnboarding, quickDemoSetup } =
    useWalkWithMe();
  const { showToast, showIOSBanner } = useFeedback();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pathway, setPathway] = useState<PathwayType>(profile.pathway);
  const [region, setLocalRegion] = useState<RegionCode>(profile.region);

  const [studentName, setStudentName] = useState(
    pathway === "school" ? "Ananya Sharma" : "Riya Sharma"
  );
  const [institutionName, setInstitutionName] = useState(
    REGION_CONFIGS[profile.region].universitySampleName
  );
  const [institutionalEmail, setInstitutionalEmail] = useState(
    "riya.sharma@university.ac.uk"
  );
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpInput, setOtpInput] = useState("4829");

  const [guardianName, setGuardianName] = useState("Priya Sharma");
  const [guardianPhone, setGuardianPhone] = useState("+44 7700 900123");
  const [guardianConsentGranted, setGuardianConsentGranted] = useState(false);
  const [safeguardingAck, setSafeguardingAck] = useState(false);

  const [friendName, setFriendName] = useState("Maya Patel");
  const [friendRelation, setFriendRelation] = useState("Flatmate");
  const [friendPhone, setFriendPhone] = useState("+44 7700 900321");

  const regionCfg = REGION_CONFIGS[region];

  const handleSelectRegion = (code: RegionCode) => {
    setLocalRegion(code);
    setRegion(code);
    const cfg = REGION_CONFIGS[code];
    setInstitutionName(
      pathway === "school" ? cfg.schoolSampleName : cfg.universitySampleName
    );
  };

  const handleSelectPathway = (next: PathwayType) => {
    setPathway(next);
    const cfg = REGION_CONFIGS[region];
    setStudentName(next === "school" ? "Ananya Sharma" : "Riya Sharma");
    setInstitutionName(
      next === "school" ? cfg.schoolSampleName : cfg.universitySampleName
    );
    setInstitutionalEmail(
      next === "school"
        ? "ananya.s@school.edu"
        : "riya.sharma@university.ac.uk"
    );
    showToast(
      next === "school"
        ? "School Safeguarding Mode (15–17)"
        : "University Autonomy Mode (18–25)",
      "default"
    );
  };

  const handleVerifyCampusCode = () => {
    setEmailVerified(true);
    showToast("Campus eligibility verified", "success");
    showIOSBanner({
      appLabel: "ELIGIBILITY VERIFIED",
      title: "Zero University Tracking",
      body: "Your institution only knows you are eligible—never when or where you walk.",
      tone: "safe",
    });
  };

  const handleFinish = () => {
    const firstContact: TrustedContact =
      pathway === "school"
        ? {
            id: "contact-guardian-1",
            name: guardianName.trim() || "Priya Sharma (Guardian)",
            relationship: "Parent / Guardian",
            phone: guardianPhone.trim() || "+44 7700 900123",
            avatarInitials: "PG",
            avatarColor: "#1B2A4A",
            isGuardian: true,
            isDefault: true,
          }
        : {
            id: "contact-uni-1",
            name: friendName.trim() || "Maya Patel",
            relationship: friendRelation.trim() || "Flatmate",
            phone: friendPhone.trim() || "+44 7700 900321",
            avatarInitials: "MP",
            avatarColor: "#FC8019",
            isGuardian: false,
            isDefault: true,
          };

    completeOnboarding(
      {
        name: studentName.trim() || "Student",
        pathway,
        region,
        ageBracket: pathway === "school" ? "15-17" : "18-25",
        institutionName: institutionName.trim() || regionCfg.universitySampleName,
        institutionalEmail: institutionalEmail.trim(),
        emailVerified: pathway === "university",
        guardianConsent: {
          guardianName: guardianName.trim(),
          guardianPhone: guardianPhone.trim(),
          consentGranted: pathway === "school" ? guardianConsentGranted : false,
          safeguardingAck: pathway === "school" ? safeguardingAck : false,
        },
      },
      firstContact
    );
  };

  const canProceedStep2 =
    pathway === "school"
      ? guardianName.trim().length > 1 &&
        guardianPhone.trim().length > 4 &&
        guardianConsentGranted &&
        safeguardingAck
      : studentName.trim().length > 1 && emailVerified;

  return (
    <div className="flex min-h-full flex-col bg-[#F4F5F7]">
      {/* Translucent iOS Top Navigation */}
      <div className="ios-glass sticky top-0 z-20 px-4 pb-3 pt-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step > 1 ? (
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 text-[#14171F]"
                aria-label="Back"
              >
                <ArrowLeft className="h-4 w-4" />
              </motion.button>
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white shadow-sm">
                <ShieldCheck className="h-4 w-4" />
              </div>
            )}
            <div>
              <p className="font-display text-sm font-extrabold text-[#1B2A4A]">
                Walk With Me
              </p>
              <p className="font-mono-tabular text-[10px] font-semibold text-[#686B78]">
                STEP 0{step} / 03
              </p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => quickDemoSetup(pathway)}
            className="flex items-center gap-1 rounded-full bg-[#FC8019]/12 px-3 py-1.5 font-display text-[11px] font-bold text-[#FF5200]"
          >
            <Sparkles className="h-3 w-3" />
            Demo Skip
          </motion.button>
        </div>

        {/* Sleek Segmented Progress Bar */}
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx <= step ? "bg-[#FC8019]" : "bg-black/10"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Animated Step Body */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 pt-3">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="space-y-5"
            >
              {/* Editorial Hero Header (No Boxy Container!) */}
              <div className="px-1 pt-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1B2A4A] px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-wider text-white">
                  <Lock className="h-2.5 w-2.5 text-[#FC8019]" /> Privacy-First
                  Safety
                </span>
                <h1 className="font-serif-editorial mt-2.5 text-[32px] leading-[1.06] text-[#14171F]">
                  Walk safer alongside{" "}
                  <span className="italic text-[#FF5200]">your maps</span>.
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-[#686B78]">
                  Institutions pay for access—never access to your data. You
                  control every journey and who sees it.
                </p>
              </div>

              {/* Swiggy-Vibrant Region Pills */}
              <div>
                <p className="mb-2 px-1 font-display text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                  Emergency Region
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(REGION_CONFIGS) as RegionCode[]).map((code) => {
                    const cfg = REGION_CONFIGS[code];
                    const active = region === code;
                    return (
                      <motion.button
                        key={code}
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => handleSelectRegion(code)}
                        className={`flex flex-col items-center rounded-[20px] py-3 text-center transition ${
                          active
                            ? "bg-[#1B2A4A] text-white shadow-[0_10px_24px_rgba(27,42,74,0.22)]"
                            : "bg-white text-[#14171F] shadow-xs"
                        }`}
                      >
                        <span className="text-lg">{cfg.flag}</span>
                        <span className="font-display mt-0.5 text-xs font-extrabold">
                          {cfg.code}
                        </span>
                        <span
                          className={`font-mono-tabular text-[10px] ${
                            active ? "text-[#FC8019]" : "text-[#686B78]"
                          }`}
                        >
                          SOS {cfg.emergencyNumber}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Fluid Pathway Cards (Borderless Shadow Elevation) */}
              <div className="space-y-2.5">
                <p className="px-1 font-display text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                  Choose Onboarding Pathway
                </p>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => handleSelectPathway("school")}
                  className={`ios-card flex w-full items-center justify-between gap-3 p-4 text-left transition ${
                    pathway === "school"
                      ? "ring-2 ring-[#FC8019]"
                      : "opacity-90"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1B2A4A]/8 text-[#1B2A4A]">
                      <School className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-sm font-extrabold text-[#14171F]">
                          School Pathway
                        </h2>
                        <span className="rounded-full bg-[#1B2A4A]/8 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#1B2A4A]">
                          15–17
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#686B78]">
                        Guardian consent &amp; school safeguarding built in.
                      </p>
                    </div>
                  </div>
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      pathway === "school"
                        ? "bg-[#FC8019] text-white"
                        : "bg-black/8 text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </div>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => handleSelectPathway("university")}
                  className={`ios-card flex w-full items-center justify-between gap-3 p-4 text-left transition ${
                    pathway === "university"
                      ? "ring-2 ring-[#FC8019]"
                      : "opacity-90"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FC8019]/12 text-[#FF5200]">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-sm font-extrabold text-[#14171F]">
                          University Pathway
                        </h2>
                        <span className="rounded-full bg-[#FC8019]/12 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#FF5200]">
                          18–25
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#686B78]">
                        Student-controlled ID check &amp; voluntary sharing.
                      </p>
                    </div>
                  </div>
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      pathway === "university"
                        ? "bg-[#FC8019] text-white"
                        : "bg-black/8 text-transparent"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {step === 2 && pathway === "school" && (
            <motion.div
              key="step2-school"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="space-y-4"
            >
              <div className="px-1">
                <h2 className="font-serif-editorial text-[28px] leading-tight text-[#14171F]">
                  Guardian <span className="italic text-[#1B2A4A]">safeguarding</span>
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#686B78]">
                  Email alone is never sufficient consent for ages 15–17.{" "}
                  {regionCfg.safeguardingNote}
                </p>
              </div>

              {/* iOS Grouped Inset Form (Zero Boxy Borders) */}
              <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    School / College
                  </label>
                  <input
                    type="text"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    Parent / Guardian Name
                  </label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    Guardian Mobile
                  </label>
                  <input
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="font-mono-tabular mt-0.5 w-full bg-transparent text-sm font-semibold text-[#14171F] focus:outline-none"
                  />
                </div>
              </div>

              <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
                <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={guardianConsentGranted}
                    onChange={(e) =>
                      setGuardianConsentGranted(e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#FC8019]"
                  />
                  <span className="text-xs leading-snug text-[#14171F]">
                    <strong>Guardian Consent Confirmed:</strong> Approves
                    temporary journey-only sharing (no background tracking).
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={safeguardingAck}
                    onChange={(e) => setSafeguardingAck(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#FC8019]"
                  />
                  <span className="text-xs leading-snug text-[#14171F]">
                    <strong>Safeguarding Protocol:</strong> School gets
                    aggregated access metrics only—never individual walks.
                  </span>
                </label>
              </div>
            </motion.div>
          )}

          {step === 2 && pathway === "university" && (
            <motion.div
              key="step2-uni"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="space-y-4"
            >
              <div className="px-1">
                <h2 className="font-serif-editorial text-[28px] leading-tight text-[#14171F]">
                  Campus <span className="italic text-[#FF5200]">eligibility</span>
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#686B78]">
                  Verify your student status once. Your university never sees
                  when you walk, where you go, or your trusted contacts.
                </p>
              </div>

              <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    University / College
                  </label>
                  <input
                    type="text"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                  />
                </div>
                <div className="px-4 py-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    value={institutionalEmail}
                    onChange={(e) => {
                      setInstitutionalEmail(e.target.value);
                      setEmailVerified(false);
                    }}
                    className="mt-0.5 w-full bg-transparent text-sm font-semibold text-[#14171F] focus:outline-none"
                  />
                </div>
              </div>

              {!emailVerified ? (
                <div className="ios-card p-4">
                  <p className="font-display text-xs font-bold text-[#14171F]">
                    4-Digit Campus Verification Code
                  </p>
                  <div className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      maxLength={6}
                      className="font-mono-tabular w-28 rounded-2xl bg-[#F4F5F7] px-3 py-2.5 text-center text-sm font-bold tracking-widest text-[#1B2A4A] focus:outline-none"
                    />
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={handleVerifyCampusCode}
                      className="flex-1 rounded-2xl bg-[#1B2A4A] px-4 py-2.5 font-display text-xs font-extrabold text-white"
                    >
                      Verify Code
                    </motion.button>
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-2.5 rounded-[22px] bg-[#1BA672]/12 px-4 py-3.5 text-xs font-bold text-[#147D55]"
                >
                  <Check className="h-4 w-4 shrink-0" />
                  Eligibility verified — zero campus tracking active
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              className="space-y-4"
            >
              <div className="px-1">
                <h2 className="font-serif-editorial text-[28px] leading-tight text-[#14171F]">
                  Your trusted{" "}
                  <span className="italic text-[#FF5200]">companion</span>
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#686B78]">
                  {pathway === "school"
                    ? "Your parent/guardian is set as your primary safeguarding contact."
                    : "Choose who receives your temporary route when you walk."}
                </p>
              </div>

              {pathway === "school" ? (
                <div className="ios-card flex items-center gap-3.5 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1B2A4A] font-display text-sm font-extrabold text-white">
                    PG
                  </div>
                  <div>
                    <span className="rounded-full bg-[#FC8019]/15 px-2 py-0.5 font-display text-[10px] font-bold text-[#FF5200]">
                      Primary Guardian
                    </span>
                    <p className="font-display mt-1 text-sm font-extrabold text-[#14171F]">
                      {guardianName}
                    </p>
                    <p className="font-mono-tabular text-xs text-[#686B78]">
                      {guardianPhone}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
                  <div className="px-4 py-3">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      value={friendName}
                      onChange={(e) => setFriendName(e.target.value)}
                      className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-black/[0.06]">
                    <div className="px-4 py-3">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                        Relationship
                      </label>
                      <input
                        type="text"
                        value={friendRelation}
                        onChange={(e) => setFriendRelation(e.target.value)}
                        className="mt-0.5 w-full bg-transparent font-display text-sm font-bold text-[#14171F] focus:outline-none"
                      />
                    </div>
                    <div className="px-4 py-3">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#686B78]">
                        Mobile
                      </label>
                      <input
                        type="tel"
                        value={friendPhone}
                        onChange={(e) => setFriendPhone(e.target.value)}
                        className="font-mono-tabular mt-0.5 w-full bg-transparent text-sm font-semibold text-[#14171F] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Swiggy-style Tonal Promise Strip */}
              <div className="rounded-[24px] bg-gradient-to-br from-[#1B2A4A] to-[#263C68] p-4 text-white shadow-md">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#FC8019]">
                  3-Step Safety Promise
                </p>
                <div className="mt-2.5 space-y-2 text-xs text-white/90">
                  <p>1. Temporary sharing starts only when you start a walk.</p>
                  <p>2. Missed check-ins wait through a grace timer first.</p>
                  <p>3. Slide to arrive—sharing shuts off instantly.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Frosted Floating Bottom CTA */}
      <div className="ios-glass safe-pb sticky bottom-0 px-4 py-3.5">
        {step === 1 && (
          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            type="button"
            onClick={() => setStep(2)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] py-3.5 font-display text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(252,128,25,0.34)]"
          >
            Continue · {pathway === "school" ? "School (15–17)" : "University (18–25)"}
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        )}

        {step === 2 && (
          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            type="button"
            disabled={!canProceedStep2}
            onClick={() => setStep(3)}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] py-3.5 font-display text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(252,128,25,0.34)] disabled:bg-none disabled:bg-[#CBD5E1] disabled:shadow-none"
          >
            Continue to Contact
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        )}

        {step === 3 && (
          <motion.button
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 500, damping: 25 }}
            type="button"
            onClick={handleFinish}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1BA672] py-3.5 font-display text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(27,166,114,0.34)]"
          >
            Enter Walk With Me
            <Check className="h-4 w-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
