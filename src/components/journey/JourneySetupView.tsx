"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Clock,
  Footprints,
  Lock,
  MapPin,
  Navigation,
  Search,
  Sparkles,
} from "lucide-react";
import { useWalkWithMe } from "@/context/WalkWithMeContext";
import { useFeedback } from "@/context/FeedbackContext";
import { JourneyMap } from "@/components/map/JourneyMap";
import { GeoPoint } from "@/types/walkwithme";

interface SearchSuggestion {
  label: string;
  subtitle: string;
  lat: number;
  lng: number;
}

export function JourneySetupView() {
  const {
    profile,
    contacts,
    regionConfig,
    liveGpsPosition,
    requestLiveGps,
    startJourney,
  } = useWalkWithMe();
  const { showToast } = useFeedback();

  const defaultPreset = regionConfig.presets[0];
  const [query, setQuery] = useState(defaultPreset.label);
  const [destination, setDestination] = useState<GeoPoint>({
    lat: defaultPreset.lat,
    lng: defaultPreset.lng,
    label: defaultPreset.label,
    address: defaultPreset.subtitle,
  });
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(
    defaultPreset.estimatedMinutes
  );
  const [checkInSeconds, setCheckInSeconds] = useState<number>(
    profile.defaultCheckInMinutes * 60
  );
  const [graceSeconds, setGraceSeconds] = useState<number>(
    profile.defaultGraceSeconds
  );
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>(() => {
    const def = contacts.filter((c) => c.isDefault).map((c) => c.id);
    return def.length > 0 ? def : contacts.slice(0, 1).map((c) => c.id);
  });
  const [shareLiveLocation, setShareLiveLocation] = useState(true);
  const [simulatedWalkEnabled, setSimulatedWalkEnabled] = useState(true);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const first = regionConfig.presets[0];
    setQuery(first.label);
    setDestination({
      lat: first.lat,
      lng: first.lng,
      label: first.label,
      address: first.subtitle,
    });
    setEstimatedMinutes(first.estimatedMinutes);
    setSuggestions([]);
  }, [regionConfig]);

  useEffect(() => {
    const valid = selectedContactIds.filter((id) =>
      contacts.some((c) => c.id === id)
    );
    if (valid.length === 0 && contacts.length > 0) {
      const def = contacts.filter((c) => c.isDefault).map((c) => c.id);
      setSelectedContactIds(def.length > 0 ? def : [contacts[0].id]);
    }
  }, [contacts, selectedContactIds]);

  useEffect(() => {
    const trimmed = query.trim();
    if (
      trimmed.length < 3 ||
      trimmed === destination.label ||
      regionConfig.presets.some((p) => p.label === trimmed)
    ) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=4&q=${encodeURIComponent(
            trimmed
          )}`
        );
        if (!res.ok) throw new Error("Search failed");
        const data = (await res.json()) as Array<{
          display_name: string;
          lat: string;
          lon: string;
        }>;
        setSuggestions(
          data.map((item) => {
            const parts = item.display_name.split(",");
            return {
              label: parts[0]?.trim() || trimmed,
              subtitle: parts.slice(1, 3).join(",").trim(),
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
            };
          })
        );
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [query, destination.label, regionConfig.presets]);

  const toggleContact = (id: string) => {
    setSelectedContactIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) {
          showToast("Keep at least 1 trusted contact", "warning");
          return prev;
        }
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleStart = () => {
    const finalDest: GeoPoint =
      query.trim() && query.trim() !== destination.label
        ? { ...destination, label: query.trim() }
        : destination;

    startJourney({
      destination: finalDest,
      estimatedMinutes,
      checkInIntervalSeconds: checkInSeconds,
      gracePeriodSeconds: graceSeconds,
      selectedContactIds,
      shareLiveLocation,
      simulatedWalkEnabled,
    });
  };

  const previewOrigin = liveGpsPosition
    ? { ...liveGpsPosition, label: "You" }
    : regionConfig.defaultOrigin;

  return (
    <div className="relative flex min-h-full flex-col bg-[#F4F5F7] pb-28">
      {/* Full-Bleed Map Hero (Swiggy + Apple Maps Edge-to-Edge) */}
      <div className="relative">
        <JourneyMap
          origin={previewOrigin}
          currentPosition={previewOrigin}
          destination={destination}
          gpsSource={
            liveGpsPosition && !simulatedWalkEnabled ? "gps" : "simulated"
          }
          statusColor="#FC8019"
          heightClass="h-60"
        />

        {/* Floating Frosted Glass Destination Search Pill */}
        <div className="absolute left-3.5 right-3.5 top-3 z-[400]">
          <div className="ios-glass flex items-center gap-2.5 rounded-full px-4 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.16)] ring-1 ring-black/5">
            <Search className="h-4 w-4 shrink-0 text-[#FC8019]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Where are you walking?"
              className="w-full bg-transparent font-display text-sm font-bold text-[#14171F] placeholder:font-medium placeholder:text-[#686B78] focus:outline-none"
            />
            {searching && (
              <span className="font-mono-tabular text-[10px] font-bold text-[#FC8019]">
                ...
              </span>
            )}
          </div>

          {suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="ios-glass mt-2 overflow-hidden rounded-[22px] shadow-xl ring-1 ring-black/5"
            >
              {suggestions.map((sug, idx) => (
                <button
                  key={`${sug.label}-${idx}`}
                  type="button"
                  onClick={() => {
                    setQuery(sug.label);
                    setDestination({
                      lat: sug.lat,
                      lng: sug.lng,
                      label: sug.label,
                      address: sug.subtitle,
                    });
                    setSuggestions([]);
                    showToast(`Destination: ${sug.label}`, "default");
                  }}
                  className="flex w-full items-start gap-2.5 border-b border-black/5 px-4 py-2.5 text-left last:border-b-0 hover:bg-black/5"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
                  <div>
                    <p className="font-display text-xs font-bold text-[#14171F]">
                      {sug.label}
                    </p>
                    <p className="text-[10px] text-[#686B78]">{sug.subtitle}</p>
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </div>
      </div>

      {/* Swiggy-Style Overlapping Spring Sheet */}
      <motion.div
        initial={{ y: 18, opacity: 0.85 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 28 }}
        className="relative z-10 -mt-5 flex-1 space-y-4 rounded-t-[30px] bg-[#F4F5F7] px-4 pt-3 shadow-[0_-10px_30px_rgba(15,23,42,0.08)]"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-black/15" />

        {/* Editorial Heading + Privacy Pill */}
        <div className="flex items-end justify-between px-1">
          <div>
            <p className="font-display text-[10px] font-extrabold uppercase tracking-widest text-[#FF5200]">
              Ready to walk
            </p>
            <h2 className="font-serif-editorial text-[26px] leading-none text-[#14171F]">
              Set your <span className="italic">journey plan</span>
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#1BA672]/12 px-2.5 py-1 font-display text-[10px] font-bold text-[#147D55]">
            <Lock className="h-2.5 w-2.5" /> Temp Share
          </span>
        </div>

        {/* Swiggy-Vibrant Horizontal Destination Quick Rail */}
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
          {regionConfig.presets.map((preset) => {
            const active = destination.label === preset.label;
            return (
              <motion.button
                key={preset.id}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => {
                  setQuery(preset.label);
                  setDestination({
                    lat: preset.lat,
                    lng: preset.lng,
                    label: preset.label,
                    address: preset.subtitle,
                  });
                  setEstimatedMinutes(preset.estimatedMinutes);
                  setSuggestions([]);
                  showToast(`${preset.label} · ${preset.estimatedMinutes}m`, "default");
                }}
                className={`shrink-0 rounded-[20px] px-3.5 py-2.5 text-left transition ${
                  active
                    ? "bg-[#1B2A4A] text-white shadow-[0_8px_20px_rgba(27,42,74,0.22)]"
                    : "bg-white text-[#14171F] shadow-xs"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-display text-xs font-extrabold">
                    {preset.label}
                  </span>
                  <span
                    className={`font-mono-tabular rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-[#FC8019] text-white"
                        : "bg-[#FC8019]/12 text-[#FF5200]"
                    }`}
                  >
                    {preset.estimatedMinutes}m
                  </span>
                </div>
                <p
                  className={`mt-0.5 text-[10px] ${
                    active ? "text-white/70" : "text-[#686B78]"
                  }`}
                >
                  {preset.subtitle}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* iOS Grouped Timing Controls (Zero Boxy Borders) */}
        <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-display text-xs font-extrabold text-[#14171F]">
                <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                Walk Duration
              </span>
              <span className="font-mono-tabular text-xs font-bold text-[#FF5200]">
                {estimatedMinutes} min
              </span>
            </div>
            <div className="mt-2.5 flex gap-2">
              {[10, 15, 20, 30].map((min) => (
                <motion.button
                  key={min}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => setEstimatedMinutes(min)}
                  className={`font-mono-tabular flex-1 rounded-full py-1.5 text-xs font-bold transition ${
                    estimatedMinutes === min
                      ? "bg-[#FC8019] text-white shadow-xs"
                      : "bg-[#F4F5F7] text-[#14171F]"
                  }`}
                >
                  {min}m
                </motion.button>
              ))}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-xs font-extrabold text-[#14171F]">
                Safety Check-In Prompt
              </span>
              <span className="text-[11px] font-medium text-[#686B78]">
                Grace: {graceSeconds}s
              </span>
            </div>
            <div className="mt-2.5 flex gap-2">
              {[
                { label: "5 min", sec: 300 },
                { label: "10 min", sec: 600 },
                { label: "Demo 20s", sec: 20 },
              ].map((opt) => (
                <motion.button
                  key={opt.sec}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => {
                    setCheckInSeconds(opt.sec);
                    if (opt.sec === 20) {
                      setGraceSeconds(15);
                      showToast("Demo fast-timer enabled (20s / 15s)", "swiggy");
                    }
                  }}
                  className={`flex-1 rounded-full py-1.5 font-display text-xs font-bold transition ${
                    checkInSeconds === opt.sec
                      ? "bg-[#1B2A4A] text-white shadow-xs"
                      : "bg-[#F4F5F7] text-[#14171F]"
                  }`}
                >
                  {opt.label}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Trusted Contact Avatar Bubbles */}
        <div className="ios-card p-4">
          <div className="flex items-center justify-between">
            <p className="font-display text-xs font-extrabold text-[#14171F]">
              Who walks with you?
            </p>
            <span className="font-mono-tabular text-[11px] font-bold text-[#1BA672]">
              {selectedContactIds.length} selected
            </span>
          </div>

          <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-1">
            {contacts.map((contact) => {
              const selected = selectedContactIds.includes(contact.id);
              return (
                <motion.button
                  key={contact.id}
                  whileTap={{ scale: 0.92 }}
                  type="button"
                  onClick={() => toggleContact(contact.id)}
                  className="flex shrink-0 flex-col items-center gap-1.5"
                >
                  <div
                    className={`relative flex h-13 w-13 items-center justify-center rounded-full font-display text-sm font-extrabold text-white transition ${
                      selected
                        ? "ring-3 ring-[#FC8019] ring-offset-2"
                        : "opacity-65"
                    }`}
                    style={{ backgroundColor: contact.avatarColor }}
                  >
                    {contact.avatarInitials}
                    {selected && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1BA672] text-white ring-2 ring-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <span className="font-display max-w-[68px] truncate text-[11px] font-bold text-[#14171F]">
                    {contact.name.split(" ")[0]}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#F4F5F7] px-3.5 py-2.5">
            <div>
              <p className="font-display text-xs font-bold text-[#14171F]">
                Temporary Live Map Sharing
              </p>
              <p className="text-[10px] text-[#686B78]">
                Auto-revokes the second you arrive
              </p>
            </div>
            <input
              type="checkbox"
              checked={shareLiveLocation}
              onChange={(e) => setShareLiveLocation(e.target.checked)}
              className="h-4 w-4 accent-[#FC8019]"
            />
          </div>

          <div className="mt-2 flex items-center justify-between px-1 pt-1">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#686B78]">
              <Footprints className="h-3.5 w-3.5 text-[#FC8019]" />
              {simulatedWalkEnabled ? "Simulated Walk (Indoor)" : "Live GPS"}
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !simulatedWalkEnabled;
                setSimulatedWalkEnabled(next);
                if (!next) requestLiveGps();
                else showToast("Simulated walk route enabled", "default");
              }}
              className="font-display text-[11px] font-bold text-[#1B2A4A] underline"
            >
              {simulatedWalkEnabled ? "Use Phone GPS" : "Use Sim Walk"}
            </button>
          </div>
        </div>

        {/* Vibrant Swiggy-Style Start Walk CTA */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 480, damping: 24 }}
          type="button"
          onClick={handleStart}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] py-4 font-display text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(252,128,25,0.36)]"
        >
          <Navigation className="h-4 w-4" />
          Start Walk With Me · {estimatedMinutes} min
        </motion.button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[10px] font-medium text-[#686B78]">
          <Sparkles className="h-3 w-3 text-[#FC8019]" />
          Open Google Maps or Apple Maps right after starting
        </p>
      </motion.div>
    </div>
  );
}
