"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Footprints,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";
import { JourneySetupView } from "@/components/journey/JourneySetupView";
import { ActiveJourneyView } from "@/components/journey/ActiveJourneyView";
import { ArrivalSummaryModal } from "@/components/journey/ArrivalSummaryModal";
import { EmergencySOSScreen } from "@/components/sos/EmergencySOSScreen";
import { TrustedContactsView } from "@/components/contacts/TrustedContactsView";
import { PrivacyAndInstitutionalView } from "@/components/privacy/PrivacyAndInstitutionalView";
import { ProfileSettingsView } from "@/components/profile/ProfileSettingsView";
import { DemoControlsDrawer } from "@/components/app/DemoControlsDrawer";
import { DynamicIsland } from "@/components/ios/DynamicIsland";
import { IOSFeedbackOverlay } from "@/components/ios/IOSFeedbackOverlay";
import { MVPScorecardDrawer } from "@/components/investor/MVPScorecardDrawer";
import { REGION_CONFIGS } from "@/data/regions";
import { RegionCode } from "@/types/walkwithme";

type AppTab = "walk" | "contacts" | "privacy" | "profile";

interface MobileAppShellProps {
  embedded?: boolean;
}

export function MobileAppShell({ embedded = false }: MobileAppShellProps) {
  const { hydrated, profile, journey, regionConfig, setRegion } =
    useWalkWithMe();

  const [activeTab, setActiveTab] = useState<AppTab>("walk");
  const [demoOpen, setDemoOpen] = useState(false);
  const [scorecardOpen, setScorecardOpen] = useState(false);
  const [regionMenuOpen, setRegionMenuOpen] = useState(false);

  const shellClass = embedded
    ? "relative flex h-full w-full flex-col overflow-hidden bg-[#F4F5F7]"
    : "relative mx-auto flex min-h-screen max-w-md flex-col overflow-hidden bg-[#F4F5F7] shadow-2xl";

  if (!hydrated) {
    return (
      <div className="flex min-h-[600px] items-center justify-center bg-[#F4F5F7]">
        <div className="flex flex-col items-center gap-2.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white shadow-md">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="font-display text-sm font-extrabold text-[#1B2A4A]">
            Walk With Me
          </p>
        </div>
      </div>
    );
  }

  if (!profile.onboardingComplete) {
    return (
      <div className={shellClass}>
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-[60]">
          <DynamicIsland embedded={embedded} />
        </div>
        <IOSFeedbackOverlay />
        <OnboardingFlow />
      </div>
    );
  }

  if (journey?.status === "sos") {
    return (
      <div className={shellClass}>
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-[60]">
          <DynamicIsland embedded={embedded} />
        </div>
        <IOSFeedbackOverlay />
        <EmergencySOSScreen />
      </div>
    );
  }

  const isWalkActive = journey && journey.status !== "idle";

  return (
    <div className={shellClass}>
      {/* Live Morphing Dynamic Island */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-[60]">
        <DynamicIsland embedded={embedded} />
      </div>

      {/* iOS Top Push Notification Banners, Bottom Toasts & Modals */}
      <IOSFeedbackOverlay />

      {/* Swiggy + iOS Translucent Top Header */}
      <header className="ios-glass relative z-30 px-4 pb-2.5 pt-12">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setRegionMenuOpen((v) => !v)}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#FC8019]/12 text-[#FF5200]">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate font-display text-sm font-extrabold text-[#14171F]">
                  {regionConfig.flag} {regionConfig.defaultOrigin.label}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#686B78]" />
              </div>
              <p className="truncate text-[10px] font-semibold text-[#686B78]">
                {profile.institutionName} ·{" "}
                {profile.pathway === "school" ? "15–17" : "18–25"}
              </p>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => setActiveTab("privacy")}
              className="flex items-center gap-1 rounded-full bg-[#1B2A4A]/8 px-2.5 py-1.5 font-display text-[10px] font-extrabold text-[#1B2A4A]"
            >
              <Lock className="h-3 w-3 text-[#1BA672]" />
              Private
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => setDemoOpen(true)}
              className="flex items-center gap-1 rounded-full bg-[#FC8019] px-2.5 py-1.5 font-display text-[10px] font-extrabold text-white shadow-xs"
            >
              <Sparkles className="h-3 w-3" />
              Demo
            </motion.button>
          </div>
        </div>

        {/* Spring Region Dropdown */}
        <AnimatePresence>
          {regionMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 440, damping: 28 }}
              className="ios-glass absolute left-4 right-4 top-full z-40 mt-1.5 rounded-[24px] p-2 shadow-xl ring-1 ring-black/5"
            >
              <p className="px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
                Presentation Region Preset
              </p>
              {(Object.keys(REGION_CONFIGS) as RegionCode[]).map((code) => {
                const cfg = REGION_CONFIGS[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setRegion(code);
                      setRegionMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left font-display text-xs font-extrabold ${
                      profile.region === code
                        ? "bg-[#FC8019]/12 text-[#FF5200]"
                        : "text-[#14171F] hover:bg-black/5"
                    }`}
                  >
                    <span>
                      {cfg.flag} {cfg.name}
                    </span>
                    <span className="font-mono-tabular text-[11px] font-bold text-[#686B78]">
                      SOS {cfg.emergencyNumber}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === "walk" && (
          <>
            {!isWalkActive && <JourneySetupView />}
            {journey?.status === "arrived" && <ArrivalSummaryModal />}
            {isWalkActive && journey?.status !== "arrived" && (
              <ActiveJourneyView />
            )}
          </>
        )}
        {activeTab === "contacts" && <TrustedContactsView />}
        {activeTab === "privacy" && <PrivacyAndInstitutionalView />}
        {activeTab === "profile" && (
          <ProfileSettingsView onOpenScorecard={() => setScorecardOpen(true)} />
        )}
      </main>

      {/* Floating Frosted-Glass iOS Dock Tab Bar */}
      <div className="pointer-events-none absolute bottom-5 left-4 right-4 z-30 flex justify-center">
        <nav className="ios-glass pointer-events-auto grid w-full grid-cols-4 rounded-full p-1.5 shadow-[0_14px_34px_rgba(15,23,42,0.14)] ring-1 ring-black/5">
          {[
            { id: "walk" as const, label: "Walk", icon: Footprints },
            { id: "contacts" as const, label: "Contacts", icon: Users },
            { id: "privacy" as const, label: "Privacy", icon: ShieldCheck },
            { id: "profile" as const, label: "Profile", icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 transition ${
                  active ? "bg-[#1B2A4A] text-white" : "text-[#686B78]"
                }`}
              >
                <div className="relative">
                  <Icon className="h-4 w-4" />
                  {tab.id === "walk" &&
                    isWalkActive &&
                    journey?.status !== "arrived" && (
                      <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#1BA672] ring-2 ring-white" />
                    )}
                </div>
                <span className="font-display text-[10px] font-bold">
                  {tab.label}
                </span>
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Presenter Demo Sheet & MVP Validation Scorecard */}
      <DemoControlsDrawer
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        onOpenScorecard={() => setScorecardOpen(true)}
      />
      <MVPScorecardDrawer
        open={scorecardOpen}
        onClose={() => setScorecardOpen(false)}
      />
    </div>
  );
}
