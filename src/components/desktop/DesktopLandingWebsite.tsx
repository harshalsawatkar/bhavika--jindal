"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  Award,
  BellRing,
  Building2,
  CheckCircle2,
  Compass,
  EyeOff,
  GraduationCap,
  Lock,
  Presentation,
  QrCode,
  School,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  XCircle,
} from "lucide-react";
import { MobileAppShell } from "@/components/app/MobileAppShell";
import { IPhoneFrame } from "@/components/ios/IPhoneFrame";
import { MVPScorecardDrawer } from "@/components/investor/MVPScorecardDrawer";
import { REGION_CONFIGS } from "@/data/regions";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { RegionCode } from "@/types/walkwithme";

export function DesktopLandingWebsite() {
  const { profile, setRegion } = useWalkWithMe();
  const [appUrl, setAppUrl] = useState("https://walkwithme.app/app");
  const [scorecardOpen, setScorecardOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setAppUrl(`${window.location.origin}/app`);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#14171F]">
      {/* Translucent iOS-Inspired Sticky Navbar */}
      <header className="ios-glass sticky top-0 z-40 border-b border-black/[0.06]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-base font-extrabold text-[#1B2A4A]">
                Walk With Me
              </span>
              <span className="ml-2 rounded-full bg-[#FC8019]/12 px-2.5 py-0.5 font-display text-[10px] font-bold text-[#FF5200]">
                iOS-First MVP
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-6 font-display text-xs font-bold text-[#686B78] lg:flex">
            <a href="#how-it-works" className="hover:text-[#14171F]">
              6-Step Flow
            </a>
            <a href="#pathways" className="hover:text-[#14171F]">
              School &amp; Uni
            </a>
            <a href="#privacy" className="hover:text-[#14171F]">
              Privacy &amp; v1 Scope
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full bg-black/[0.05] p-0.5">
              {(Object.keys(REGION_CONFIGS) as RegionCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setRegion(code)}
                  className={`rounded-full px-3 py-1 font-display text-[11px] font-bold transition ${
                    profile.region === code
                      ? "bg-white text-[#1B2A4A] shadow-xs"
                      : "text-[#686B78]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setScorecardOpen(true)}
              className="hidden items-center gap-1.5 rounded-full bg-white px-3.5 py-2 font-display text-xs font-extrabold text-[#1B2A4A] shadow-xs sm:flex"
            >
              <Award className="h-3.5 w-3.5 text-[#FC8019]" />
              Scorecard
            </button>

            <Link
              href="/present"
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] px-4 py-2 font-display text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(252,128,25,0.28)]"
            >
              <Presentation className="h-3.5 w-3.5" />
              Dual Presenter Mode
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Realistic iPhone 16 Pro Frame */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#1B2A4A] px-3.5 py-1.5 font-display text-xs font-bold text-white shadow-xs">
            <Lock className="h-3.5 w-3.5 text-[#FC8019]" />
            Institutions pay for access — never access to student data
          </div>

          <h1 className="font-serif-editorial text-5xl leading-[1.03] tracking-tight text-[#14171F] lg:text-[62px]">
            Student safety{" "}
            <span className="italic text-[#FF5200]">alongside</span> Google
            Maps.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#686B78]">
            Walk With Me supports school (<span className="font-mono-tabular font-semibold text-[#14171F]">15–17</span>) and
            university (<span className="font-mono-tabular font-semibold text-[#14171F]">18–25</span>) students before,
            during, and at the end of every walk—featuring Dynamic Island live
            activities, timed check-ins, and zero institutional surveillance.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <motion.div whileTap={{ scale: 0.96 }}>
              <Link
                href="/present"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] px-6 py-3.5 font-display text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(252,128,25,0.34)]"
              >
                <Presentation className="h-4 w-4" />
                Launch Dual Presenter Mode
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div whileTap={{ scale: 0.96 }}>
              <Link
                href="/app"
                className="flex items-center gap-2 rounded-full bg-white px-5 py-3.5 font-display text-sm font-extrabold text-[#1B2A4A] shadow-xs"
              >
                <Smartphone className="h-4 w-4 text-[#FC8019]" />
                Open iPhone App View
              </Link>
            </motion.div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => setScorecardOpen(true)}
              className="flex items-center gap-2 rounded-full bg-[#1B2A4A]/8 px-5 py-3.5 font-display text-sm font-extrabold text-[#1B2A4A]"
            >
              <Award className="h-4 w-4 text-[#FC8019]" />
              MVP Validation Scorecard
            </motion.button>
          </div>

          {/* Scan to Open on iPhone Card */}
          <div className="ios-card flex max-w-lg items-center gap-4 p-4">
            <div className="shrink-0 rounded-2xl bg-[#F4F5F7] p-2.5">
              <QRCodeSVG value={appUrl} size={82} fgColor="#1B2A4A" />
            </div>
            <div className="flex-1">
              <p className="font-display text-sm font-extrabold text-[#14171F]">
                Try live on your iPhone or Android
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#686B78]">
                Scan the QR code to launch Walk With Me directly as a full-screen
                mobile web app (or Add to Home Screen).
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <p className="font-mono-tabular truncate text-[10px] font-semibold text-[#FF5200]">
                  {appUrl}
                </p>
                <Link
                  href="/qr"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1B2A4A]/8 px-2.5 py-1 font-display text-[10px] font-extrabold text-[#1B2A4A] hover:bg-[#1B2A4A] hover:text-white"
                >
                  <QrCode className="h-3 w-3" />
                  Download QR
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Realistic Interactive iPhone 16 Pro Prototype */}
        <div className="flex justify-center lg:col-span-5">
          <IPhoneFrame variant="titanium">
            <MobileAppShell embedded />
          </IPhoneFrame>
        </div>
      </section>

      {/* 6-Step MVP Flow */}
      <section id="how-it-works" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="font-display text-xs font-extrabold uppercase tracking-widest text-[#FF5200]">
              Core MVP Flow
            </p>
            <h2 className="font-serif-editorial mt-1 text-4xl leading-tight text-[#14171F]">
              Built to complement navigation apps—never replace them
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                step: "01",
                icon: Compass,
                title: "Set Destination & ETA",
                desc: "Enter destination and walk duration in seconds using quick campus pills or live map search.",
              },
              {
                step: "02",
                icon: Lock,
                title: "Temporary Sharing",
                desc: "Select trusted companions; live route sharing starts strictly for that journey.",
              },
              {
                step: "03",
                icon: ArrowRight,
                title: "Google / Apple Maps Handoff",
                desc: "1-tap handoff to existing maps for turn-by-turn navigation while Walk With Me stays active.",
              },
              {
                step: "04",
                icon: BellRing,
                title: "Dynamic Island Check-Ins",
                desc: "Scheduled check-ins surface via Live Activity & iOS banners; missed checks start a grace timer.",
              },
              {
                step: "05",
                icon: ShieldAlert,
                title: "Hold-for-SOS Control",
                desc: "Direct call/SMS/WhatsApp pin actions and regional emergency numbers—zero auto police dispatch.",
              },
              {
                step: "06",
                icon: CheckCircle2,
                title: "Slide to Arrive",
                desc: "Slide to confirm safe arrival and temporary location sharing locks automatically.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.step}
                  className="rounded-[26px] bg-[#F4F5F7] p-5 transition hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#FF5200] shadow-xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono-tabular text-xs font-extrabold text-[#1B2A4A]/45">
                      {card.step}
                    </span>
                  </div>
                  <h3 className="font-display mt-3.5 text-sm font-extrabold text-[#14171F]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#686B78]">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Two Pathways */}
      <section id="pathways" className="mx-auto max-w-6xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="font-display text-xs font-extrabold uppercase tracking-widest text-[#1B2A4A]">
            One Platform · Two Pathways
          </p>
          <h2 className="font-serif-editorial mt-1 text-4xl text-[#14171F]">
            Safeguarding for ages 15–17, autonomy for ages 18–25
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="ios-card p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B2A4A]/10 text-[#1B2A4A]">
                <School className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#14171F]">
                  School Pathway (15–17)
                </h3>
                <p className="text-xs font-bold text-[#1B2A4A]">
                  Verifiable parent/guardian consent
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-[#686B78]">
              <li>• Age-appropriate plain-language onboarding</li>
              <li>• Parent/guardian involvement (email alone is insufficient)</li>
              <li>• School safeguarding protocols built in</li>
              <li>• Student-controlled journey sharing with protections</li>
            </ul>
          </div>

          <div className="ios-card p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FC8019]/15 text-[#FF5200]">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#14171F]">
                  University Pathway (18–25)
                </h3>
                <p className="text-xs font-bold text-[#FF5200]">
                  Adult student autonomy &amp; voluntary sharing
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 text-xs text-[#686B78]">
              <li>• Institutional email verification for campus eligibility</li>
              <li>• Voluntary sharing with flatmates, friends, or family</li>
              <li>• Zero university visibility into personal walks</li>
              <li>• Instant arrival auto-revocation</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Institutional Privacy & v1 Exclusions */}
      <section id="privacy" className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-6 md:grid-cols-2">
          <div className="rounded-[28px] bg-gradient-to-br from-[#1B2A4A] to-[#263C68] p-6 text-white shadow-md">
            <div className="flex items-center gap-2 text-[#FC8019]">
              <Building2 className="h-5 w-5" />
              <h3 className="font-display text-base font-extrabold">
                Institutional Privacy Model
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/85">
              Institutions manage subscriptions and student eligibility only.
              Reporting is strictly{" "}
              <strong>aggregated and privacy-protective</strong>.
            </p>
            <div className="mt-4 flex items-center gap-2 font-display text-xs font-bold text-[#1BA672]">
              <EyeOff className="h-4 w-4" />
              Individual routes, live locations, and check-ins are invisible to
              institutions.
            </div>
          </div>

          <div className="rounded-[28px] bg-[#F4F5F7] p-6">
            <h3 className="font-display text-base font-extrabold text-[#14171F]">
              Deliberately Excluded from v1
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-2 text-xs text-[#686B78] sm:grid-cols-2">
              {[
                "AI-based threat detection",
                "Facial recognition",
                "Automatic police dispatch",
                "Community danger reports",
                "Replacing Google Maps",
                "Continuous student surveillance",
                "Individual student tracking dashboards",
              ].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <XCircle className="h-3.5 w-3.5 shrink-0 text-[#E23744]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MVPScorecardDrawer
        open={scorecardOpen}
        onClose={() => setScorecardOpen(false)}
      />
    </div>
  );
}
