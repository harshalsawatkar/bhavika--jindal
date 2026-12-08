"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Share2,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { JourneyMap } from "@/components/map/JourneyMap";
import { SlideToArrive } from "@/components/ios/SlideToArrive";
import { HoldToSOSButton } from "@/components/ios/HoldToSOSButton";

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}

export function ActiveJourneyView() {
  const {
    journey,
    contacts,
    confirmCheckIn,
    extendJourneyMinutes,
    markMapsOpened,
    triggerSOS,
    completeArrival,
  } = useWalkWithMe();

  const [now, setNow] = useState(() => Date.now());
  const [timelineOpen, setTimelineOpen] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  if (!journey) return null;

  const selectedContacts = contacts.filter((c) =>
    journey.selectedContactIds.includes(c.id)
  );
  const primaryContact = selectedContacts[0] ?? contacts[0];

  const elapsedMinutes = Math.floor((now - journey.startedAt) / 60000);
  const remainingMinutes = Math.max(
    1,
    journey.estimatedMinutes - elapsedMinutes
  );

  const secUntilCheckIn = Math.max(
    0,
    (journey.nextCheckInAt - now) / 1000
  );
  const secUntilEscalation = journey.graceEndsAt
    ? Math.max(0, (journey.graceEndsAt - now) / 1000)
    : 0;

  let statusColor = "#1BA672";
  let statusPillBg = "bg-[#1BA672]";
  let statusTitle = `On Track · ${remainingMinutes}m left`;

  if (journey.status === "checkin_due") {
    statusColor = "#F59E0B";
    statusPillBg = "bg-[#F59E0B]";
    statusTitle = "Check-In Due Now";
  } else if (journey.status === "grace_period") {
    statusColor = "#EA580C";
    statusPillBg = "bg-[#EA580C]";
    statusTitle = `Grace Timer · ${formatSeconds(secUntilEscalation)}`;
  } else if (journey.status === "escalated") {
    statusColor = "#E23744";
    statusPillBg = "bg-[#E23744]";
    statusTitle = "Contact Alert Sent";
  }

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${journey.currentPosition.lat},${journey.currentPosition.lng}&destination=${journey.destination.lat},${journey.destination.lng}&travelmode=walking`;
  const appleMapsUrl = `https://maps.apple.com/?daddr=${journey.destination.lat},${journey.destination.lng}&dirflg=w`;

  const trackUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/track/${journey.id}`
      : `/track/${journey.id}`;

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Walk With Me: I'm walking to ${journey.destination.label} (~${remainingMinutes} min). View my temporary live status here: ${trackUrl}`
  )}`;

  const smsShareUrl = primaryContact
    ? `sms:${primaryContact.phone.replace(/\s+/g, "")}?body=${encodeURIComponent(
        `Walk With Me: Walking to ${journey.destination.label}. Live temporary link: ${trackUrl}`
      )}`
    : "#";

  return (
    <div className="relative flex min-h-full flex-col bg-[#F4F5F7] pb-28">
      {/* Edge-to-Edge Live Map */}
      <div className="relative">
        <JourneyMap
          origin={journey.origin}
          currentPosition={journey.currentPosition}
          destination={journey.destination}
          gpsSource={journey.gpsSource}
          statusColor={statusColor}
          heightClass="h-64"
        />

        {/* Floating Status + Hold-to-SOS Pill */}
        <div className="absolute left-3.5 right-3.5 top-3 z-[400] flex items-center justify-between gap-2">
          <motion.div
            layout
            className={`font-display flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-extrabold text-white shadow-[0_10px_24px_rgba(15,23,42,0.22)] ${statusPillBg}`}
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            <span>{statusTitle}</span>
          </motion.div>

          <HoldToSOSButton onTrigger={triggerSOS} />
        </div>
      </div>

      {/* Swiggy-Style Overlapping Spring Sheet */}
      <motion.div
        initial={{ y: 20, opacity: 0.9 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative z-10 -mt-6 flex-1 space-y-3.5 rounded-t-[32px] bg-[#F4F5F7] px-4 pt-3 shadow-[0_-12px_32px_rgba(15,23,42,0.1)]"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-black/15" />

        {/* Destination & Tabular ETA Card */}
        <div className="ios-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-[10px] font-extrabold uppercase tracking-widest text-[#FF5200]">
                Active Walk
              </p>
              <h2 className="font-serif-editorial truncate text-2xl leading-tight text-[#14171F]">
                {journey.destination.label}
              </h2>
              {journey.destination.address && (
                <p className="truncate text-[11px] text-[#686B78]">
                  {journey.destination.address}
                </p>
              )}
            </div>
            <div className="shrink-0 rounded-2xl bg-[#F4F5F7] px-3 py-2 text-right">
              <p className="font-mono-tabular text-base font-extrabold leading-none text-[#1B2A4A]">
                {remainingMinutes}m
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-[#686B78]">
                ETA
              </p>
            </div>
          </div>

          {/* Smooth Progress Bar */}
          <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-black/[0.06]">
            <motion.div
              className="h-full rounded-full"
              animate={{
                width: `${Math.max(8, Math.round(journey.progressRatio * 100))}%`,
              }}
              transition={{ duration: 0.7 }}
              style={{ backgroundColor: statusColor }}
            />
          </div>
        </div>

        {/* Interactive Check-In / Grace / Escalation Alerts */}
        <AnimatePresence mode="wait">
          {journey.status === "checkin_due" && (
            <motion.div
              key="checkin_due"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="rounded-[26px] bg-gradient-to-br from-[#F59E0B] to-[#EA580C] p-4 text-white shadow-[0_14px_30px_rgba(245,158,11,0.34)]"
            >
              <div className="flex items-center gap-2">
                <BellRing className="h-5 w-5 animate-bounce" />
                <h3 className="font-display text-sm font-extrabold">
                  Scheduled Safety Check-In
                </h3>
              </div>
              <p className="mt-1 text-xs text-white/90">
                Quick tap to confirm everything is alright on your walk.
              </p>
              <div className="mt-3 flex gap-2">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={confirmCheckIn}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-3 font-display text-xs font-extrabold text-[#14171F] shadow-sm"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#1BA672]" />
                  I&apos;m Okay
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => extendJourneyMinutes(5)}
                  className="rounded-full bg-white/20 px-4 py-3 font-display text-xs font-bold text-white"
                >
                  +5m
                </motion.button>
              </div>
            </motion.div>
          )}

          {journey.status === "grace_period" && (
            <motion.div
              key="grace"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="rounded-[26px] bg-gradient-to-br from-[#EA580C] to-[#DC2626] p-4 text-white shadow-[0_14px_30px_rgba(234,88,12,0.36)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <h3 className="font-display text-sm font-extrabold">
                    Missed Check-In Reminder
                  </h3>
                </div>
                <span className="font-mono-tabular rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-extrabold">
                  {formatSeconds(secUntilEscalation)}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/90">
                Notifying{" "}
                <strong>{primaryContact?.name || "your contact"}</strong> when
                this grace timer reaches 0:00.
              </p>
              <div className="mt-3 flex gap-2">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={confirmCheckIn}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-3 font-display text-xs font-extrabold text-[#14171F]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#1BA672]" />
                  I&apos;m Safe · Cancel Alert
                </motion.button>
              </div>
            </motion.div>
          )}

          {journey.status === "escalated" && (
            <motion.div
              key="escalated"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-[26px] bg-[#E23744] p-4 text-white shadow-[0_14px_30px_rgba(226,55,68,0.38)]"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-display text-sm font-extrabold">
                  Trusted Contact Notified
                </h3>
              </div>
              <p className="mt-1 text-xs text-white/90">
                {primaryContact?.name || "Your trusted contact"} received an
                escalation alert with your last location.
              </p>
              <div className="mt-3 flex gap-2">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={confirmCheckIn}
                  className="flex-1 rounded-full bg-white py-2.5 font-display text-xs font-extrabold text-[#14171F]"
                >
                  I&apos;m Okay · Clear
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={triggerSOS}
                  className="rounded-full bg-black/25 px-4 py-2.5 font-display text-xs font-extrabold text-white"
                >
                  Open SOS
                </motion.button>
              </div>
            </motion.div>
          )}

          {journey.status === "active" && (
            <motion.div
              key="active-timer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="ios-card flex items-center justify-between px-4 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FC8019]/12 text-[#FF5200]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xs font-extrabold text-[#14171F]">
                    Next Check-In
                  </p>
                  <p className="text-[11px] text-[#686B78]">
                    In{" "}
                    <span className="font-mono-tabular font-bold text-[#14171F]">
                      {formatSeconds(secUntilCheckIn)}
                    </span>{" "}
                    · {journey.checkInsCompleted} confirmed
                  </p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={confirmCheckIn}
                className="rounded-full bg-[#1BA672]/12 px-3.5 py-2 font-display text-xs font-extrabold text-[#147D55]"
              >
                Check In
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Swiggy-Vibrant External Maps Handoff Banner */}
        <div className="rounded-[24px] bg-gradient-to-r from-[#1B2A4A] to-[#263C68] p-4 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FC8019] text-white">
              <Navigation className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-xs font-extrabold">
                Use Google or Apple Maps for directions
              </p>
              <p className="text-[10px] text-white/75">
                Walk With Me runs alongside your navigation app
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => markMapsOpened("Google Maps")}
              className="flex items-center justify-center gap-1.5 rounded-full bg-white py-2 font-display text-xs font-extrabold text-[#1B2A4A] transition active:scale-95"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FC8019]" />
              Google Maps
            </a>
            <a
              href={appleMapsUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => markMapsOpened("Apple Maps")}
              className="flex items-center justify-center gap-1.5 rounded-full bg-white/15 py-2 font-display text-xs font-bold text-white transition active:scale-95"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Apple Maps
            </a>
          </div>
        </div>

        {/* Swiggy Delivery-Partner-Style Companion Card */}
        {primaryContact && (
          <div className="ios-card p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold text-white"
                  style={{ backgroundColor: primaryContact.avatarColor }}
                >
                  {primaryContact.avatarInitials}
                </div>
                <div>
                  <p className="font-display text-sm font-extrabold text-[#14171F]">
                    {primaryContact.name}
                  </p>
                  <p className="text-[11px] font-semibold text-[#1BA672]">
                    ●{" "}
                    {journey.shareLiveLocation
                      ? "Seeing temporary live route"
                      : "Receiving check-in updates"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={`tel:${primaryContact.phone.replace(/\s+/g, "")}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1BA672]/12 text-[#1BA672]"
                  aria-label="Call trusted contact"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <a
                  href={smsShareUrl}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1B2A4A]/10 text-[#1B2A4A]"
                  aria-label="Text trusted contact"
                >
                  <MessageSquare className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] py-2 font-display text-[11px] font-bold text-[#14171F]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#FC8019]" />
                WhatsApp Link
              </a>
              <a
                href={`/track/${journey.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1 rounded-full bg-[#FC8019]/12 px-3.5 py-2 font-display text-[11px] font-bold text-[#FF5200]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Contact View
              </a>
            </div>
          </div>
        )}

        {/* Tactile Slide-to-Arrive Action */}
        <div className="pt-1">
          <SlideToArrive onComplete={completeArrival} />
          <p className="mt-1.5 text-center text-[10px] text-[#686B78]">
            Slide (or tap arrow) when you arrive — sharing ends immediately
          </p>
        </div>

        {/* Collapsible Live Activity Log */}
        <div className="ios-card p-4">
          <button
            type="button"
            onClick={() => setTimelineOpen((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <span className="font-display text-[11px] font-extrabold uppercase tracking-wider text-[#686B78]">
              Live Timeline ({journey.events.length})
            </span>
            {timelineOpen ? (
              <ChevronUp className="h-4 w-4 text-[#686B78]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#686B78]" />
            )}
          </button>

          {timelineOpen && (
            <div className="mt-3 space-y-2.5 border-l-2 border-black/10 pl-3">
              {[...journey.events].reverse().map((evt) => (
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
                    <span className="font-mono-tabular text-[10px] text-[#686B78]">
                      {new Date(evt.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#686B78]">{evt.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
