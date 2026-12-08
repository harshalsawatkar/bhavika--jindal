"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BellRing,
  Clock,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  UserCheck,
} from "lucide-react";
import { MobileAppShell } from "@/components/app/MobileAppShell";
import { TrustedContactLiveView } from "@/components/track/TrustedContactLiveView";
import { IPhoneFrame } from "@/components/ios/IPhoneFrame";
import { MVPScorecardDrawer } from "@/components/investor/MVPScorecardDrawer";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { REGION_CONFIGS } from "@/data/regions";
import { RegionCode } from "@/types/walkwithme";

export default function DualPresenterPage() {
  const {
    profile,
    journey,
    regionConfig,
    contacts,
    quickDemoSetup,
    startJourney,
    confirmCheckIn,
    completeArrival,
    dismissArrival,
    switchPathway,
    setRegion,
    fastForwardToCheckIn,
    simulateMissedCheckIn,
    simulateEscalation,
    triggerSOS,
    resetOnboarding,
  } = useWalkWithMe();

  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [pitchRunning, setPitchRunning] = useState(false);
  const [pitchCaption, setPitchCaption] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearPitchTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearPitchTimers();
  }, []);

  const isJourneyActive =
    journey && journey.status !== "idle" && journey.status !== "arrived";

  const runAutoPitch = () => {
    if (pitchRunning) {
      clearPitchTimers();
      setPitchRunning(false);
      setPitchCaption(null);
      return;
    }

    clearPitchTimers();
    setPitchRunning(true);
    setPitchCaption("1/6 · Onboarding verified (University Pathway, zero surveillance)");
    quickDemoSetup("university");

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    schedule(1800, () => {
      const preset = regionConfig.presets[0];
      const defContact = contacts.find((c) => c.isDefault) ?? contacts[0];
      setPitchCaption(
        `2/6 · Student starts walk to ${preset.label} — Trusted Contact receives temporary live map`
      );
      startJourney({
        destination: {
          lat: preset.lat,
          lng: preset.lng,
          label: preset.label,
          address: preset.subtitle,
        },
        estimatedMinutes: preset.estimatedMinutes,
        checkInIntervalSeconds: 300,
        gracePeriodSeconds: 15,
        selectedContactIds: defContact ? [defContact.id] : [],
        shareLiveLocation: true,
        simulatedWalkEnabled: true,
      });
    });

    schedule(5200, () => {
      setPitchCaption(
        "3/6 · Timed safety check-in fires inside Dynamic Island & iOS Push Banner"
      );
      fastForwardToCheckIn();
    });

    schedule(8800, () => {
      setPitchCaption(
        "4/6 · Student taps 'I'm Okay' — returns to On Track and resets timer"
      );
      confirmCheckIn();
    });

    schedule(12200, () => {
      setPitchCaption(
        "5/6 · Simulating missed check-in → grace period → escalation alert on Trusted Contact iPhone"
      );
      simulateMissedCheckIn();
    });

    schedule(15600, () => {
      simulateEscalation();
    });

    schedule(19200, () => {
      setPitchCaption(
        "6/6 · Student confirms safe arrival — Temporary sharing shuts off & Contact map locks!"
      );
      completeArrival();
    });

    schedule(24500, () => {
      setPitchRunning(false);
      setPitchCaption("Pitch demo complete! Open the MVP Scorecard to review Section 6 targets.");
      dismissArrival();
    });
  };

  return (
    <div className="min-h-screen bg-[#ECEEF2] text-[#14171F]">
      {/* Presenter Control Toolbar */}
      <header className="ios-glass sticky top-0 z-40 border-b border-black/[0.06] px-4 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-display text-xs font-bold text-[#1B2A4A] shadow-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Website
            </Link>
            <div>
              <h1 className="font-display text-sm font-extrabold text-[#1B2A4A]">
                Walk With Me · Dual iPhone Presenter
              </h1>
              <p className="text-[11px] text-[#686B78]">
                Left: Student iPhone · Right: Trusted Contact iPhone (live
                synced)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={runAutoPitch}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 font-display text-xs font-extrabold text-white shadow-sm ${
                pitchRunning
                  ? "bg-[#E23744]"
                  : "bg-gradient-to-r from-[#FC8019] to-[#FF5200]"
              }`}
            >
              {pitchRunning ? (
                <>
                  <Square className="h-3 w-3 fill-white" /> Stop Pitch Story
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-white" /> Auto-Play Pitch Story
                </>
              )}
            </motion.button>

            {!profile.onboardingComplete && (
              <button
                type="button"
                onClick={() => quickDemoSetup(profile.pathway)}
                className="flex items-center gap-1 rounded-full bg-[#1BA672] px-3 py-1.5 font-display text-xs font-bold text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Skip Onboarding
              </button>
            )}

            <button
              type="button"
              disabled={!isJourneyActive}
              onClick={fastForwardToCheckIn}
              className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 font-display text-xs font-bold text-amber-900 disabled:opacity-40"
            >
              <BellRing className="h-3.5 w-3.5" />
              Check-In
            </button>

            <button
              type="button"
              disabled={!isJourneyActive}
              onClick={simulateMissedCheckIn}
              className="flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1.5 font-display text-xs font-bold text-orange-900 disabled:opacity-40"
            >
              <Clock className="h-3.5 w-3.5" />
              Missed
            </button>

            <button
              type="button"
              disabled={!isJourneyActive}
              onClick={simulateEscalation}
              className="flex items-center gap-1 rounded-full bg-red-100 px-3 py-1.5 font-display text-xs font-bold text-[#E23744] disabled:opacity-40"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Escalate
            </button>

            <button
              type="button"
              onClick={triggerSOS}
              className="flex items-center gap-1 rounded-full bg-[#E23744] px-3 py-1.5 font-display text-xs font-bold text-white"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              SOS
            </button>

            <button
              type="button"
              onClick={() =>
                switchPathway(
                  profile.pathway === "school" ? "university" : "school"
                )
              }
              className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 font-display text-xs font-bold text-[#1B2A4A] shadow-xs"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#FC8019]" />
              {profile.pathway === "school" ? "School 15–17" : "Uni 18–25"}
            </button>

            <div className="flex rounded-full bg-black/[0.06] p-0.5">
              {(Object.keys(REGION_CONFIGS) as RegionCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setRegion(code)}
                  className={`rounded-full px-2.5 py-1 font-display text-[11px] font-bold ${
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
              className="flex items-center gap-1 rounded-full bg-[#1B2A4A] px-3 py-1.5 font-display text-xs font-bold text-white"
            >
              <Award className="h-3.5 w-3.5 text-[#FC8019]" />
              Scorecard
            </button>

            <button
              type="button"
              onClick={resetOnboarding}
              className="flex items-center justify-center rounded-full bg-white p-2 text-[#686B78] shadow-xs"
              title="Reset to Onboarding"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Live Pitch Narration Banner */}
        {pitchCaption && (
          <div className="mx-auto mt-2.5 max-w-4xl rounded-full bg-[#1B2A4A] px-4 py-2 text-center font-display text-xs font-bold text-white shadow-sm">
            {pitchCaption}
          </div>
        )}
      </header>

      {/* Dual iPhone 16 Pro Showcase */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-8 lg:grid-cols-2">
        <div className="flex justify-center">
          <IPhoneFrame
            variant="titanium"
            label="Student iPhone (Walk With Me)"
          >
            <MobileAppShell embedded />
          </IPhoneFrame>
        </div>

        <div className="flex justify-center">
          <IPhoneFrame
            variant="graphite"
            label="Trusted Contact iPhone (Parent / Friend)"
          >
            <TrustedContactLiveView embedded />
          </IPhoneFrame>
        </div>
      </main>

      <MVPScorecardDrawer
        open={scorecardOpen}
        onClose={() => setScorecardOpen(false)}
      />
    </div>
  );
}
