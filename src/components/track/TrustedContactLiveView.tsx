"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquare,
  Phone,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { JourneyMap } from "@/components/map/JourneyMap";
import { DynamicIsland } from "@/components/ios/DynamicIsland";

interface TrustedContactLiveViewProps {
  embedded?: boolean;
}

export function TrustedContactLiveView({
  embedded = false,
}: TrustedContactLiveViewProps) {
  const { hydrated, profile, journey, contacts, regionConfig } =
    useWalkWithMe();

  if (!hydrated) {
    return (
      <div className="flex min-h-[420px] items-center justify-center bg-[#F4F5F7] p-6">
        <p className="font-display text-xs font-bold text-[#686B78]">
          Syncing temporary walk link...
        </p>
      </div>
    );
  }

  const primaryContact =
    (journey &&
      contacts.find((c) => journey.selectedContactIds.includes(c.id))) ||
    contacts[0];

  if (!journey || journey.status === "idle" || journey.status === "arrived") {
    const arrived = journey?.status === "arrived";
    return (
      <div
        className={`relative flex flex-col justify-between bg-[#F4F5F7] px-4 pb-8 pt-12 ${
          embedded ? "h-full" : "mx-auto min-h-screen max-w-md"
        }`}
      >
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-[50]">
          <DynamicIsland embedded={embedded} contactView />
        </div>

        <div className="space-y-4">
          <div className="ios-card flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#1B2A4A] text-white">
                <ShieldCheck className="h-4 w-4 text-[#FC8019]" />
              </div>
              <div>
                <p className="font-display text-xs font-extrabold text-[#14171F]">
                  Trusted Contact View
                </p>
                <p className="text-[10px] text-[#686B78]">
                  Viewing as {primaryContact?.name || "Companion"}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#F4F5F7] px-2.5 py-1 font-display text-[10px] font-bold text-[#686B78]">
              {arrived ? "Ended" : "Standby"}
            </span>
          </div>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="ios-card p-6 text-center"
          >
            <div
              className={`mx-auto flex h-15 w-15 items-center justify-center rounded-full ${
                arrived
                  ? "bg-[#1BA672]/15 text-[#1BA672]"
                  : "bg-[#1B2A4A]/10 text-[#1B2A4A]"
              }`}
            >
              {arrived ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <Lock className="h-7 w-7" />
              )}
            </div>

            <h2 className="font-serif-editorial mt-4 text-2xl leading-tight text-[#14171F]">
              {arrived ? (
                <>
                  {profile.name} arrived{" "}
                  <span className="italic text-[#1BA672]">safely</span>
                </>
              ) : (
                <>
                  Waiting for <span className="italic">active walk</span>
                </>
              )}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#686B78]">
              {arrived
                ? `Temporary sharing ended automatically upon arrival at ${journey.destination.label}. Live map access is now locked.`
                : `When ${profile.name} starts a journey and selects you, their temporary route and check-ins appear here.`}
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1BA672]/12 px-3.5 py-1.5 font-display text-[11px] font-bold text-[#147D55]">
              <Lock className="h-3.5 w-3.5" />
              Location hidden when not walking
            </div>
          </motion.div>
        </div>

        <div className="ios-card p-3.5 text-[11px] text-[#686B78]">
          <strong className="text-[#14171F]">Privacy First:</strong> Walk With Me
          never retains or exposes past route trails to contacts or schools.
        </div>
      </div>
    );
  }

  let badgeClass = "bg-[#1BA672] text-white";
  let badgeText = "On Track · Walking Safely";
  let mapColor = "#1BA672";

  if (journey.status === "checkin_due") {
    badgeClass = "bg-[#F59E0B] text-white";
    badgeText = "Safety Check-In Prompted";
    mapColor = "#F59E0B";
  } else if (journey.status === "grace_period") {
    badgeClass = "bg-[#EA580C] text-white";
    badgeText = "Check-In Overdue · Grace Timer";
    mapColor = "#EA580C";
  } else if (journey.status === "escalated") {
    badgeClass = "bg-[#E23744] text-white";
    badgeText = "ESCALATION ALERT: Missed Check-In";
    mapColor = "#E23744";
  } else if (journey.status === "sos") {
    badgeClass = "bg-[#E23744] text-white";
    badgeText = "EMERGENCY SOS OPENED";
    mapColor = "#E23744";
  }

  const isAlert = journey.status === "escalated" || journey.status === "sos";

  return (
    <div
      className={`relative flex flex-col overflow-y-auto bg-[#F4F5F7] pb-8 ${
        embedded ? "h-full" : "mx-auto min-h-screen max-w-md shadow-xl"
      }`}
    >
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-[50]">
        <DynamicIsland embedded={embedded} contactView />
      </div>

      {/* Header */}
      <div className="ios-glass px-4 pb-3 pt-12">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#FF5200]">
              Trusted Contact Live View
            </p>
            <h2 className="font-display text-sm font-extrabold text-[#14171F]">
              {profile.name} → {journey.destination.label}
            </h2>
          </div>
          <span className="rounded-full bg-[#1B2A4A]/8 px-2.5 py-1 font-display text-[10px] font-bold text-[#1B2A4A]">
            Temp Link
          </span>
        </div>
      </div>

      {/* Map */}
      {journey.shareLiveLocation ? (
        <div className="relative">
          <JourneyMap
            origin={journey.origin}
            currentPosition={journey.currentPosition}
            destination={journey.destination}
            gpsSource={journey.gpsSource}
            statusColor={mapColor}
            heightClass="h-52"
          />
          <div className="absolute left-3 right-3 top-3 z-[400]">
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-display text-xs font-extrabold shadow-md ${badgeClass}`}
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              {badgeText}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white p-4">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-display text-xs font-extrabold ${badgeClass}`}
          >
            {badgeText}
          </div>
          <p className="mt-2 text-xs text-[#686B78]">
            {profile.name} enabled check-ins with live map hidden.
          </p>
        </div>
      )}

      {isAlert && (
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-4 mt-3 rounded-[24px] bg-[#E23744] p-4 text-white shadow-md"
        >
          <div className="flex items-center gap-2">
            {journey.status === "sos" ? (
              <ShieldAlert className="h-5 w-5 shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0" />
            )}
            <p className="font-display text-xs font-extrabold">
              {journey.status === "sos"
                ? `${profile.name} opened Emergency SOS`
                : `${profile.name} missed a scheduled check-in`}
            </p>
          </div>
          <p className="font-mono-tabular mt-1 text-[11px] text-white/90">
            Last pin: {journey.currentPosition.lat.toFixed(4)},{" "}
            {journey.currentPosition.lng.toFixed(4)}
          </p>
        </motion.div>
      )}

      <div className="space-y-3 p-4">
        <div className="ios-card flex items-center justify-between p-4">
          <div>
            <p className="font-display text-sm font-extrabold text-[#14171F]">
              {profile.name}
            </p>
            <p className="text-[11px] text-[#686B78]">
              {profile.institutionName} · {journey.checkInsCompleted} check-ins
            </p>
          </div>
          <div className="flex gap-1.5">
            <a
              href={`tel:${primaryContact?.phone.replace(/\s+/g, "") || ""}`}
              className="flex h-9 items-center gap-1 rounded-full bg-[#1BA672] px-3.5 font-display text-xs font-bold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Call
            </a>
            <a
              href={`sms:${primaryContact?.phone.replace(/\s+/g, "") || ""}`}
              className="flex h-9 items-center gap-1 rounded-full bg-[#F4F5F7] px-3.5 font-display text-xs font-bold text-[#14171F]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Text
            </a>
          </div>
        </div>

        <div className="ios-card p-4">
          <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
            Live Check-In Stream
          </p>
          <div className="mt-2.5 space-y-2 border-l-2 border-black/10 pl-3">
            {[...journey.events]
              .slice(-4)
              .reverse()
              .map((evt) => (
                <div key={evt.id} className="relative">
                  <span
                    className={`absolute -left-[17px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white ${
                      evt.type === "escalated" || evt.type === "sos_triggered"
                        ? "bg-[#E23744]"
                        : evt.type === "checkin_due" ||
                          evt.type === "checkin_missed"
                        ? "bg-[#F59E0B]"
                        : "bg-[#1BA672]"
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-xs font-bold text-[#14171F]">
                      {evt.title}
                    </p>
                    <span className="font-mono-tabular flex items-center gap-1 text-[10px] text-[#686B78]">
                      <Clock className="h-2.5 w-2.5" />
                      {new Date(evt.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="ios-card px-4 py-3 text-[11px] text-[#686B78]">
          Emergency ({regionConfig.flag} {regionConfig.code}):{" "}
          <strong className="font-mono-tabular text-[#E23744]">
            {regionConfig.emergencyNumber}
          </strong>{" "}
          · Campus:{" "}
          <strong className="font-mono-tabular text-[#14171F]">
            {regionConfig.campusSecurityNumber}
          </strong>
        </div>
      </div>
    </div>
  );
}
