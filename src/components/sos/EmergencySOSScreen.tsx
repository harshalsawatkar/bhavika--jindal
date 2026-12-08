"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageSquare,
  Phone,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { useFeedback } from "@/context/FeedbackContext";

export function EmergencySOSScreen() {
  const { journey, contacts, regionConfig, resolveSOS, dismissArrival } =
    useWalkWithMe();
  const { showToast } = useFeedback();
  const [copied, setCopied] = useState(false);

  if (!journey || journey.status !== "sos") return null;

  const selectedContacts = contacts.filter((c) =>
    journey.selectedContactIds.includes(c.id)
  );
  const primaryContact = selectedContacts[0] ?? contacts[0];

  const lat = journey.currentPosition.lat.toFixed(5);
  const lng = journey.currentPosition.lng.toFixed(5);
  const mapsPin = `https://www.google.com/maps?q=${lat},${lng}`;
  const emergencyText = `EMERGENCY — Walk With Me alert. I need help at my current location: ${mapsPin}`;

  const handleCopyLocation = async () => {
    try {
      await navigator.clipboard.writeText(`${lat}, ${lng} (${mapsPin})`);
      setCopied(true);
      showToast("GPS coordinates copied", "success");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleExit = () => {
    if (journey.destination.label === "Emergency Support") {
      dismissArrival();
    } else {
      resolveSOS();
    }
  };

  return (
    <div className="flex min-h-full flex-col bg-[#FFF2F2]">
      {/* Crimson Header */}
      <div className="rounded-b-[30px] bg-gradient-to-br from-[#E23744] to-[#B91C1C] px-4 pb-5 pt-12 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-6 w-6" />
            <h1 className="font-serif-editorial text-2xl">
              Emergency Support
            </h1>
          </div>
          <span className="rounded-full bg-white/20 px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-wide">
            {regionConfig.flag} {regionConfig.code}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-white/90">
          You stay in control. Call a trusted contact, send your GPS pin, or
          dial local emergency services.
        </p>
      </div>

      <div className="flex-1 space-y-3.5 px-4 pb-28 pt-4">
        {/* Live GPS Pin Card */}
        <div className="ios-card p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#E23744]" />
              <p className="font-display text-[11px] font-extrabold uppercase tracking-wider text-[#686B78]">
                Live GPS Pin
              </p>
            </div>
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleCopyLocation}
              className="flex items-center gap-1 rounded-full bg-[#F4F5F7] px-3 py-1 font-display text-[11px] font-bold text-[#1B2A4A]"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-[#1BA672]" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy Pin
                </>
              )}
            </motion.button>
          </div>
          <p className="font-mono-tabular mt-1.5 text-sm font-bold text-[#14171F]">
            {lat}, {lng}
          </p>
          <p className="mt-0.5 text-[11px] text-[#686B78]">
            Route: {journey.destination.label}
          </p>
        </div>

        {/* Contact Quick Actions */}
        {primaryContact && (
          <div className="ios-card space-y-2.5 p-4">
            <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
              Trusted Contact
            </p>
            <a
              href={`tel:${primaryContact.phone.replace(/\s+/g, "")}`}
              className="flex w-full items-center justify-between rounded-full bg-[#1B2A4A] px-4 py-3 text-white shadow-sm active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <PhoneCall className="h-4 w-4 text-[#FC8019]" />
                <div>
                  <p className="font-display text-xs font-extrabold">
                    Call {primaryContact.name}
                  </p>
                  <p className="font-mono-tabular text-[10px] text-white/75">
                    {primaryContact.phone}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white/15 px-2.5 py-1 font-display text-[10px] font-bold">
                CALL
              </span>
            </a>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`sms:${primaryContact.phone.replace(/\s+/g, "")}?body=${encodeURIComponent(
                  emergencyText
                )}`}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] py-2.5 font-display text-xs font-bold text-[#14171F]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#1B2A4A]" />
                SMS Pin
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(emergencyText)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] py-2.5 font-display text-xs font-bold text-[#14171F]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#1BA672]" />
                WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* Regional Emergency Calls */}
        <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
          <div className="p-4">
            <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#E23744]">
              Student-Initiated Emergency ({regionConfig.name})
            </p>
            <a
              href={`tel:${regionConfig.emergencyNumber}`}
              className="mt-2.5 flex items-center justify-between rounded-full bg-[#E23744] px-4 py-3 text-white shadow-sm active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4" />
                <div>
                  <p className="font-display text-sm font-extrabold">
                    Call {regionConfig.emergencyNumber}
                  </p>
                  <p className="text-[10px] text-white/85">
                    {regionConfig.emergencyLabel}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white/20 px-2.5 py-1 font-display text-[10px] font-extrabold">
                DIAL
              </span>
            </a>
          </div>

          <a
            href={`tel:${regionConfig.secondaryNumber}`}
            className="flex items-center justify-between px-4 py-3"
          >
            <div>
              <p className="font-display text-xs font-bold text-[#14171F]">
                {regionConfig.secondaryLabel}
              </p>
              <p className="font-mono-tabular text-[11px] text-[#686B78]">
                {regionConfig.secondaryNumber}
              </p>
            </div>
            <Phone className="h-4 w-4 text-[#1B2A4A]" />
          </a>

          <a
            href={`tel:${regionConfig.campusSecurityNumber.replace(/\s+/g, "")}`}
            className="flex items-center justify-between px-4 py-3"
          >
            <div>
              <p className="font-display text-xs font-bold text-[#14171F]">
                {regionConfig.campusSecurityLabel}
              </p>
              <p className="font-mono-tabular text-[11px] text-[#686B78]">
                {regionConfig.campusSecurityNumber}
              </p>
            </div>
            <Phone className="h-4 w-4 text-[#FC8019]" />
          </a>
        </div>

        <div className="flex items-start gap-2 rounded-[20px] bg-white/85 p-3.5 text-[11px] text-[#686B78]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1BA672]" />
          <p>
            <strong className="text-[#14171F]">Deliberate v1 safeguard:</strong>{" "}
            Walk With Me never triggers automatic police dispatch without your
            explicit action.
          </p>
        </div>
      </div>

      {/* Exit SOS Dock */}
      <div className="ios-glass safe-pb sticky bottom-0 p-4">
        <motion.button
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={handleExit}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1BA672] py-3.5 font-display text-sm font-extrabold text-white shadow-md"
        >
          <CheckCircle2 className="h-4 w-4" />
          I&apos;m Safe — Close SOS
        </motion.button>
      </div>
    </div>
  );
}
