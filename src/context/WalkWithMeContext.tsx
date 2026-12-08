"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_CONTACTS_BY_PATHWAY,
  REGION_CONFIGS,
} from "@/data/regions";
import {
  GeoPoint,
  JourneyEvent,
  JourneyHistoryItem,
  JourneySession,
  MVPScorecard,
  PathwayType,
  RegionCode,
  TrustedContact,
  UserProfile,
} from "@/types/walkwithme";
import {
  playSoftAlertTone,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
  triggerHaptic,
} from "@/utils/audioAndNotify";
import { useFeedback } from "@/context/FeedbackContext";

const STORAGE_KEY = "wwm_state_v2";
const CHANNEL_NAME = "walk-with-me-sync-v2";

interface PersistedState {
  profile: UserProfile;
  contacts: TrustedContact[];
  journey: JourneySession | null;
  history: JourneyHistoryItem[];
  scorecard: MVPScorecard;
  updatedAt: number;
}

function createInitialProfile(
  pathway: PathwayType = "university",
  region: RegionCode = "UK",
  onboardingComplete = false
): UserProfile {
  const regionCfg = REGION_CONFIGS[region];
  return {
    name: pathway === "school" ? "Ananya Sharma" : "Riya Sharma",
    ageBracket: pathway === "school" ? "15-17" : "18-25",
    pathway,
    institutionName:
      pathway === "school"
        ? regionCfg.schoolSampleName
        : regionCfg.universitySampleName,
    institutionalEmail:
      pathway === "school"
        ? "ananya.s@camdensixthform.edu"
        : "riya.sharma@university.ac.uk",
    emailVerified: pathway === "university",
    guardianConsent: {
      guardianName: "Priya Sharma",
      guardianPhone: "+44 7700 900123",
      consentGranted: pathway === "school",
      safeguardingAck: pathway === "school",
    },
    region,
    onboardingComplete,
    defaultCheckInMinutes: 5,
    defaultGraceSeconds: 60,
  };
}

function makeDefaultState(): PersistedState {
  return {
    profile: createInitialProfile("university", "UK", false),
    contacts: DEFAULT_CONTACTS_BY_PATHWAY.university,
    journey: null,
    history: [
      {
        id: "hist-sample-1",
        destinationLabel: "Senate House Library",
        startedAt: Date.now() - 1000 * 60 * 60 * 18,
        endedAt: Date.now() - 1000 * 60 * 60 * 17.8,
        durationMinutes: 11,
        checkInsCompleted: 2,
        hadEscalation: false,
        hadSOS: false,
      },
    ],
    scorecard: {
      journeysStarted: 1,
      arrivalsCompleted: 1,
      checkInsConfirmed: 2,
      escalationsTested: 0,
      sosTested: 0,
      mapsHandoffs: 1,
      feedbackRatings: [5],
    },
    updatedAt: 0,
  };
}

function makeEvent(
  type: JourneyEvent["type"],
  title: string,
  detail: string
): JourneyEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    type,
    title,
    detail,
  };
}

export interface StartJourneyInput {
  origin?: GeoPoint;
  destination: GeoPoint;
  estimatedMinutes: number;
  checkInIntervalSeconds: number;
  gracePeriodSeconds: number;
  selectedContactIds: string[];
  shareLiveLocation: boolean;
  simulatedWalkEnabled: boolean;
}

interface WalkWithMeContextValue {
  hydrated: boolean;
  profile: UserProfile;
  contacts: TrustedContact[];
  journey: JourneySession | null;
  history: JourneyHistoryItem[];
  scorecard: MVPScorecard;
  regionConfig: (typeof REGION_CONFIGS)[RegionCode];
  liveGpsPosition: { lat: number; lng: number } | null;
  gpsPermissionError: string | null;

  completeOnboarding: (profileUpdate: Partial<UserProfile>, firstContact?: TrustedContact) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  setRegion: (region: RegionCode) => void;
  switchPathway: (pathway: PathwayType) => void;
  resetOnboarding: () => void;
  quickDemoSetup: (pathway?: PathwayType) => void;

  addContact: (contact: Omit<TrustedContact, "id" | "avatarInitials" | "avatarColor">) => void;
  updateContact: (id: string, patch: Partial<TrustedContact>) => void;
  removeContact: (id: string) => void;

  startJourney: (input: StartJourneyInput) => void;
  confirmCheckIn: () => void;
  extendJourneyMinutes: (minutes: number) => void;
  markMapsOpened: (provider: "Google Maps" | "Apple Maps") => void;
  triggerSOS: () => void;
  resolveSOS: () => void;
  completeArrival: () => void;
  submitArrivalFeedback: (score: number) => void;
  dismissArrival: () => void;
  clearHistory: () => void;

  fastForwardToCheckIn: () => void;
  simulateMissedCheckIn: () => void;
  simulateEscalation: () => void;
  toggleSimulatedWalk: () => void;
  requestLiveGps: () => void;
}

const WalkWithMeContext = createContext<WalkWithMeContextValue | null>(null);

const AVATAR_PALETTE = ["#1B2A4A", "#FC8019", "#0F766E", "#4F46E5", "#0369A1"];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function WalkWithMeProvider({ children }: { children: React.ReactNode }) {
  const { showToast, showIOSBanner, dismissBanner } = useFeedback();
  const [state, setState] = useState<PersistedState>(makeDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const [liveGpsPosition, setLiveGpsPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [gpsPermissionError, setGpsPermissionError] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const instanceIdRef = useRef<string>(
    `tab-${Math.random().toString(36).slice(2, 9)}`
  );
  const checkInDueAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed && parsed.profile) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore corrupt storage
    }
    setHydrated(true);

    if ("BroadcastChannel" in window) {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = bc;
      bc.onmessage = (event) => {
        if (
          event.data &&
          event.data.sender !== instanceIdRef.current &&
          event.data.payload
        ) {
          setState(event.data.payload as PersistedState);
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as PersistedState;
          if (parsed && parsed.profile) {
            setState(parsed);
          }
        } catch {
          // Ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      channelRef.current?.close();
    };
  }, []);

  const commitState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setState((prev) => {
        const next = {
          ...updater(prev),
          updatedAt: Date.now(),
        };
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore quota errors
          }
          channelRef.current?.postMessage({
            sender: instanceIdRef.current,
            payload: next,
          });
        }
        return next;
      });
    },
    []
  );

  const requestLiveGps = useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGpsPermissionError("Geolocation unavailable in this browser.");
      showToast("GPS unavailable — using simulated route", "warning");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsPermissionError(null);
        setLiveGpsPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        showToast("Live Phone GPS locked", "success");
      },
      (err) => {
        setGpsPermissionError(err.message || "Location permission declined");
        showToast("GPS declined — indoor simulated walk active", "warning");
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, [showToast]);

  const journeyId = state.journey?.id;
  const journeyStatus = state.journey?.status;
  const journeySimulated = state.journey?.simulatedWalkEnabled;

  useEffect(() => {
    if (!hydrated || !journeyId || !journeyStatus) return;
    if (
      journeyStatus === "arrived" ||
      journeyStatus === "idle" ||
      journeySimulated
    ) {
      return;
    }
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLiveGpsPosition(coords);
        setGpsPermissionError(null);
        commitState((prev) => {
          if (!prev.journey || prev.journey.simulatedWalkEnabled) return prev;
          return {
            ...prev,
            journey: {
              ...prev.journey,
              currentPosition: coords,
              gpsSource: "gps",
            },
          };
        });
      },
      () => {
        // Silently retain simulated/last position indoors
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [hydrated, journeyId, journeyStatus, journeySimulated, commitState]);

  const confirmCheckIn = useCallback(() => {
    checkInDueAtRef.current = null;
    dismissBanner();
    playSoftAlertTone("safe");
    triggerHaptic(60);
    showToast("Safety check-in confirmed", "success", "Next timer reset");
    commitState((prev) => {
      if (!prev.journey) return prev;
      const now = Date.now();
      return {
        ...prev,
        scorecard: {
          ...prev.scorecard,
          checkInsConfirmed: prev.scorecard.checkInsConfirmed + 1,
        },
        journey: {
          ...prev.journey,
          status: "active",
          nextCheckInAt: now + prev.journey.checkInIntervalSeconds * 1000,
          graceEndsAt: null,
          checkInsCompleted: prev.journey.checkInsCompleted + 1,
          events: [
            ...prev.journey.events,
            makeEvent(
              "checkin_ok",
              "Check-in confirmed: I'm Okay",
              "Student confirmed safe. Next check-in timer reset."
            ),
          ],
        },
      };
    });
  }, [commitState, dismissBanner, showToast]);

  // 1-second timer & live notifications
  useEffect(() => {
    if (!hydrated || !journeyId || !journeyStatus) return;
    const activeStatuses = ["active", "checkin_due", "grace_period", "escalated"];
    if (!activeStatuses.includes(journeyStatus)) return;

    const timer = window.setInterval(() => {
      const now = Date.now();
      commitState((prev) => {
        const j = prev.journey;
        if (!j || !activeStatuses.includes(j.status)) return prev;

        let nextStatus = j.status;
        let nextGraceEndsAt = j.graceEndsAt;
        const nextEvents = [...j.events];
        let nextScorecard = prev.scorecard;
        let changed = false;

        let nextProgress = j.progressRatio;
        let nextPosition = j.currentPosition;
        if (j.simulatedWalkEnabled && j.status !== "escalated") {
          const totalDurationMs = Math.max(j.estimatedMinutes * 60 * 1000, 60000);
          const step = 1000 / Math.min(totalDurationMs, 150000);
          nextProgress = Math.min(0.96, j.progressRatio + step);
          nextPosition = {
            lat: j.origin.lat + (j.destination.lat - j.origin.lat) * nextProgress,
            lng: j.origin.lng + (j.destination.lng - j.origin.lng) * nextProgress,
          };
          changed = true;
        }

        if (j.status === "active" && now >= j.nextCheckInAt) {
          nextStatus = "checkin_due";
          checkInDueAtRef.current = now;
          nextEvents.push(
            makeEvent(
              "checkin_due",
              "Safety check-in prompt sent",
              "Waiting for student to confirm everything is okay."
            )
          );
          playSoftAlertTone("checkin");
          triggerHaptic([120, 80, 120]);
          sendBrowserNotification(
            "Walk With Me — Safety Check-In",
            "Tap 'I'm Okay' to confirm everything is alright."
          );
          showIOSBanner({
            appLabel: "WALK WITH ME",
            title: "Timed Safety Check-In",
            body: `Walking to ${j.destination.label}. Tap to confirm you're okay.`,
            tone: "checkin",
            actionLabel: "I'm Okay",
            onAction: confirmCheckIn,
          });
          changed = true;
        }

        if (j.status === "checkin_due") {
          if (!checkInDueAtRef.current) checkInDueAtRef.current = now;
          const promptWindowMs = j.checkInIntervalSeconds <= 35 ? 10000 : 20000;
          if (now - checkInDueAtRef.current >= promptWindowMs) {
            nextStatus = "grace_period";
            nextGraceEndsAt = now + j.gracePeriodSeconds * 1000;
            nextEvents.push(
              makeEvent(
                "checkin_missed",
                "Check-in missed — reminder sent",
                `Grace period (${j.gracePeriodSeconds}s) started before notifying trusted contact.`
              )
            );
            playSoftAlertTone("urgent");
            triggerHaptic([200, 100, 200]);
            showIOSBanner({
              appLabel: "SAFETY REMINDER",
              title: "Missed Check-In — Grace Period Active",
              body: `Confirm within ${j.gracePeriodSeconds}s before alerting your contact.`,
              tone: "urgent",
              actionLabel: "Cancel Alert",
              onAction: confirmCheckIn,
            });
            changed = true;
          }
        }

        if (
          j.status === "grace_period" &&
          j.graceEndsAt !== null &&
          now >= j.graceEndsAt
        ) {
          nextStatus = "escalated";
          nextScorecard = {
            ...prev.scorecard,
            escalationsTested: prev.scorecard.escalationsTested + 1,
          };
          const contactNames = prev.contacts
            .filter((c) => j.selectedContactIds.includes(c.id))
            .map((c) => c.name)
            .join(", ");
          nextEvents.push(
            makeEvent(
              "escalated",
              "Trusted contact alerted",
              `Grace period ended. Alert & last location shared with ${
                contactNames || "trusted contact"
              }.`
            )
          );
          playSoftAlertTone("urgent");
          triggerHaptic([300, 120, 300, 120, 300]);
          showIOSBanner({
            appLabel: "ESCALATION SENT",
            title: "Trusted Contact Notified",
            body: `${contactNames || "Your contact"} received your live status & last pin.`,
            tone: "urgent",
          });
          changed = true;
        }

        if (!changed) return prev;

        return {
          ...prev,
          scorecard: nextScorecard,
          journey: {
            ...j,
            status: nextStatus,
            graceEndsAt: nextGraceEndsAt,
            progressRatio: nextProgress,
            currentPosition: nextPosition,
            events: nextEvents,
          },
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [hydrated, journeyId, journeyStatus, commitState, confirmCheckIn, showIOSBanner]);

  const completeOnboarding = useCallback(
    (profileUpdate: Partial<UserProfile>, firstContact?: TrustedContact) => {
      void requestBrowserNotificationPermission();
      const pathway = profileUpdate.pathway ?? state.profile.pathway;
      showToast(
        pathway === "school"
          ? "Guardian safeguarding enabled"
          : "University eligibility verified",
        "success"
      );
      showIOSBanner({
        appLabel: "WALK WITH ME",
        title: "Welcome aboard — You're in control",
        body: "Start a walk anytime. Institutions never see your personal routes.",
        tone: "safe",
      });
      commitState((prev) => {
        const nextPathway = profileUpdate.pathway ?? prev.profile.pathway;
        const region = profileUpdate.region ?? prev.profile.region;
        const nextProfile: UserProfile = {
          ...prev.profile,
          ...profileUpdate,
          pathway: nextPathway,
          region,
          ageBracket: nextPathway === "school" ? "15-17" : "18-25",
          onboardingComplete: true,
        };

        let nextContacts =
          nextPathway === "school"
            ? DEFAULT_CONTACTS_BY_PATHWAY.school
            : DEFAULT_CONTACTS_BY_PATHWAY.university;
        if (firstContact) {
          nextContacts = [
            firstContact,
            ...nextContacts.filter((c) => c.phone !== firstContact.phone),
          ];
        }

        return {
          ...prev,
          profile: nextProfile,
          contacts: nextContacts,
        };
      });
    },
    [commitState, showIOSBanner, showToast, state.profile.pathway]
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      showToast("Preferences updated", "success");
      commitState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
        },
      }));
    },
    [commitState, showToast]
  );

  const setRegion = useCallback(
    (region: RegionCode) => {
      const cfg = REGION_CONFIGS[region];
      showToast(
        `${cfg.flag} Switched to ${cfg.name}`,
        "swiggy",
        `Emergency SOS ${cfg.emergencyNumber} · ${cfg.secondaryNumber}`
      );
      commitState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          region,
          institutionName:
            prev.profile.pathway === "school"
              ? cfg.schoolSampleName
              : cfg.universitySampleName,
        },
      }));
    },
    [commitState, showToast]
  );

  const switchPathway = useCallback(
    (pathway: PathwayType) => {
      showToast(
        pathway === "school"
          ? "Switched to School Pathway (15–17)"
          : "Switched to University Pathway (18–25)",
        "default"
      );
      commitState((prev) => {
        const cfg = REGION_CONFIGS[prev.profile.region];
        const nextProfile: UserProfile = {
          ...prev.profile,
          pathway,
          ageBracket: pathway === "school" ? "15-17" : "18-25",
          institutionName:
            pathway === "school" ? cfg.schoolSampleName : cfg.universitySampleName,
          guardianConsent:
            pathway === "school"
              ? {
                  ...prev.profile.guardianConsent,
                  consentGranted: true,
                  safeguardingAck: true,
                }
              : prev.profile.guardianConsent,
        };
        return {
          ...prev,
          profile: nextProfile,
          contacts:
            pathway === "school"
              ? DEFAULT_CONTACTS_BY_PATHWAY.school
              : DEFAULT_CONTACTS_BY_PATHWAY.university,
        };
      });
    },
    [commitState, showToast]
  );

  const resetOnboarding = useCallback(() => {
    dismissBanner();
    showToast("Onboarding reset for demo", "default");
    commitState((prev) => ({
      ...prev,
      journey: null,
      profile: {
        ...prev.profile,
        onboardingComplete: false,
      },
    }));
  }, [commitState, dismissBanner, showToast]);

  const quickDemoSetup = useCallback(
    (pathway: PathwayType = "university") => {
      void requestBrowserNotificationPermission();
      showToast("Quick Demo ready", "swiggy", "Try starting a walk below");
      commitState((prev) => ({
        ...prev,
        profile: createInitialProfile(pathway, prev.profile.region, true),
        contacts:
          pathway === "school"
            ? DEFAULT_CONTACTS_BY_PATHWAY.school
            : DEFAULT_CONTACTS_BY_PATHWAY.university,
      }));
    },
    [commitState, showToast]
  );

  const addContact = useCallback(
    (contact: Omit<TrustedContact, "id" | "avatarInitials" | "avatarColor">) => {
      showToast(`Added ${contact.name}`, "success");
      commitState((prev) => {
        const newItem: TrustedContact = {
          ...contact,
          id: `contact-${Date.now()}`,
          avatarInitials: getInitials(contact.name),
          avatarColor: AVATAR_PALETTE[prev.contacts.length % AVATAR_PALETTE.length],
        };
        const updated = contact.isDefault
          ? prev.contacts.map((c) => ({ ...c, isDefault: false }))
          : prev.contacts;
        return {
          ...prev,
          contacts: [newItem, ...updated],
        };
      });
    },
    [commitState, showToast]
  );

  const updateContact = useCallback(
    (id: string, patch: Partial<TrustedContact>) => {
      if (patch.isDefault) {
        showToast("Default trusted contact updated", "success");
      }
      commitState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => {
          if (c.id === id) {
            const nextName = patch.name ?? c.name;
            return {
              ...c,
              ...patch,
              avatarInitials: getInitials(nextName),
            };
          }
          if (patch.isDefault) {
            return { ...c, isDefault: false };
          }
          return c;
        }),
      }));
    },
    [commitState, showToast]
  );

  const removeContact = useCallback(
    (id: string) => {
      showToast("Contact removed", "default");
      commitState((prev) => ({
        ...prev,
        contacts: prev.contacts.filter((c) => c.id !== id),
      }));
    },
    [commitState, showToast]
  );

  const startJourney = useCallback(
    (input: StartJourneyInput) => {
      void requestBrowserNotificationPermission();
      checkInDueAtRef.current = null;
      const now = Date.now();
      const regionCfg = REGION_CONFIGS[state.profile.region];
      const origin =
        input.origin ??
        (liveGpsPosition
          ? {
              lat: liveGpsPosition.lat,
              lng: liveGpsPosition.lng,
              label: "Current Location",
            }
          : regionCfg.defaultOrigin);

      const session: JourneySession = {
        id: `wwm-${now.toString(36)}`,
        status: "active",
        origin,
        currentPosition: { lat: origin.lat, lng: origin.lng },
        destination: input.destination,
        startedAt: now,
        estimatedMinutes: input.estimatedMinutes,
        checkInIntervalSeconds: input.checkInIntervalSeconds,
        gracePeriodSeconds: input.gracePeriodSeconds,
        nextCheckInAt: now + input.checkInIntervalSeconds * 1000,
        graceEndsAt: null,
        selectedContactIds: input.selectedContactIds,
        shareLiveLocation: input.shareLiveLocation,
        simulatedWalkEnabled: input.simulatedWalkEnabled,
        gpsSource:
          liveGpsPosition && !input.simulatedWalkEnabled ? "gps" : "simulated",
        progressRatio: 0.08,
        checkInsCompleted: 0,
        mapsOpenedCount: 0,
        arrivedAt: null,
        feedbackScore: null,
        events: [
          makeEvent(
            "started",
            `Journey started to ${input.destination.label}`,
            input.shareLiveLocation
              ? "Temporary location sharing active for selected contacts only."
              : "Check-in timer active (live map hidden by student)."
          ),
        ],
      };

      playSoftAlertTone("safe");
      triggerHaptic(50);
      showIOSBanner({
        appLabel: "LIVE ACTIVITY STARTED",
        title: `Walking to ${input.destination.label}`,
        body: input.shareLiveLocation
          ? "Temporary sharing is live. Tap Google Maps anytime for directions."
          : "Safety check-ins active in background.",
        tone: "safe",
      });
      commitState((prev) => ({
        ...prev,
        scorecard: {
          ...prev.scorecard,
          journeysStarted: prev.scorecard.journeysStarted + 1,
        },
        journey: session,
      }));
    },
    [commitState, liveGpsPosition, showIOSBanner, state.profile.region]
  );

  const extendJourneyMinutes = useCallback(
    (minutes: number) => {
      checkInDueAtRef.current = null;
      dismissBanner();
      showToast(`Added +${minutes} min to ETA`, "success");
      commitState((prev) => {
        if (!prev.journey) return prev;
        const now = Date.now();
        return {
          ...prev,
          journey: {
            ...prev.journey,
            status: "active",
            estimatedMinutes: prev.journey.estimatedMinutes + minutes,
            nextCheckInAt: now + prev.journey.checkInIntervalSeconds * 1000,
            graceEndsAt: null,
            events: [
              ...prev.journey.events,
              makeEvent(
                "checkin_ok",
                `Journey extended by ${minutes} min`,
                "Student updated arrival estimate and confirmed okay."
              ),
            ],
          },
        };
      });
    },
    [commitState, dismissBanner, showToast]
  );

  const markMapsOpened = useCallback(
    (provider: "Google Maps" | "Apple Maps") => {
      showToast(
        `${provider} opened`,
        "swiggy",
        "Walk With Me stays active alongside navigation"
      );
      commitState((prev) => {
        if (!prev.journey) return prev;
        return {
          ...prev,
          scorecard: {
            ...prev.scorecard,
            mapsHandoffs: prev.scorecard.mapsHandoffs + 1,
          },
          journey: {
            ...prev.journey,
            mapsOpenedCount: prev.journey.mapsOpenedCount + 1,
            events: [
              ...prev.journey.events,
              makeEvent(
                "maps_opened",
                `Turn-by-turn opened in ${provider}`,
                "Walk With Me remains active alongside external navigation."
              ),
            ],
          },
        };
      });
    },
    [commitState, showToast]
  );

  const triggerSOS = useCallback(() => {
    playSoftAlertTone("urgent");
    triggerHaptic([350, 100, 350, 100, 350]);
    showIOSBanner({
      appLabel: "EMERGENCY SUPPORT",
      title: "SOS Controls Ready",
      body: "Direct call & GPS pin actions surfaced. No auto police dispatch.",
      tone: "urgent",
    });
    commitState((prev) => {
      if (!prev.journey) {
        const cfg = REGION_CONFIGS[prev.profile.region];
        const pos = liveGpsPosition ?? {
          lat: cfg.defaultOrigin.lat,
          lng: cfg.defaultOrigin.lng,
        };
        const defaultIds = prev.contacts
          .filter((c) => c.isDefault)
          .map((c) => c.id);
        const now = Date.now();
        return {
          ...prev,
          scorecard: {
            ...prev.scorecard,
            sosTested: prev.scorecard.sosTested + 1,
          },
          journey: {
            id: `wwm-sos-${now.toString(36)}`,
            status: "sos",
            origin: { ...pos, label: "Current Location" },
            currentPosition: pos,
            destination: { ...pos, label: "Emergency Support" },
            startedAt: now,
            estimatedMinutes: 10,
            checkInIntervalSeconds: 300,
            gracePeriodSeconds: 60,
            nextCheckInAt: now + 300000,
            graceEndsAt: null,
            selectedContactIds:
              defaultIds.length > 0
                ? defaultIds
                : prev.contacts.slice(0, 1).map((c) => c.id),
            shareLiveLocation: true,
            simulatedWalkEnabled: false,
            gpsSource: liveGpsPosition ? "gps" : "simulated",
            progressRatio: 0,
            checkInsCompleted: 0,
            mapsOpenedCount: 0,
            arrivedAt: null,
            feedbackScore: null,
            events: [
              makeEvent(
                "sos_triggered",
                "Emergency SOS opened",
                "Student has direct access to call/message contacts and regional emergency numbers."
              ),
            ],
          },
        };
      }
      return {
        ...prev,
        scorecard: {
          ...prev.scorecard,
          sosTested: prev.scorecard.sosTested + 1,
        },
        journey: {
          ...prev.journey,
          status: "sos",
          shareLiveLocation: true,
          events: [
            ...prev.journey.events,
            makeEvent(
              "sos_triggered",
              "Emergency SOS triggered",
              "Quick-call & emergency location sharing surfaced. Student retains full control."
            ),
          ],
        },
      };
    });
  }, [commitState, liveGpsPosition, showIOSBanner]);

  const resolveSOS = useCallback(() => {
    checkInDueAtRef.current = null;
    dismissBanner();
    playSoftAlertTone("safe");
    showToast("Marked safe — SOS closed", "success");
    commitState((prev) => {
      if (!prev.journey) return prev;
      const now = Date.now();
      return {
        ...prev,
        journey: {
          ...prev.journey,
          status: "active",
          nextCheckInAt: now + prev.journey.checkInIntervalSeconds * 1000,
          graceEndsAt: null,
          events: [
            ...prev.journey.events,
            makeEvent(
              "sos_resolved",
              "Student marked safe",
              "Emergency SOS screen closed; normal journey safety tracking resumed."
            ),
          ],
        },
      };
    });
  }, [commitState, dismissBanner, showToast]);

  const completeArrival = useCallback(() => {
    checkInDueAtRef.current = null;
    playSoftAlertTone("safe");
    triggerHaptic([80, 60, 120]);
    showIOSBanner({
      appLabel: "ARRIVED SAFELY",
      title: "Temporary Sharing Ended",
      body: "Your live location link is now locked for all trusted contacts.",
      tone: "safe",
    });
    commitState((prev) => {
      if (!prev.journey) return prev;
      const now = Date.now();
      const durationMin = Math.max(
        1,
        Math.round((now - prev.journey.startedAt) / 60000)
      );
      const historyItem: JourneyHistoryItem = {
        id: prev.journey.id,
        destinationLabel: prev.journey.destination.label,
        startedAt: prev.journey.startedAt,
        endedAt: now,
        durationMinutes: durationMin,
        checkInsCompleted: prev.journey.checkInsCompleted,
        hadEscalation: prev.journey.events.some((e) => e.type === "escalated"),
        hadSOS: prev.journey.events.some((e) => e.type === "sos_triggered"),
      };

      return {
        ...prev,
        history: [historyItem, ...prev.history].slice(0, 15),
        scorecard: {
          ...prev.scorecard,
          arrivalsCompleted: prev.scorecard.arrivalsCompleted + 1,
        },
        journey: {
          ...prev.journey,
          status: "arrived",
          shareLiveLocation: false,
          progressRatio: 1,
          currentPosition: {
            lat: prev.journey.destination.lat,
            lng: prev.journey.destination.lng,
          },
          arrivedAt: now,
          events: [
            ...prev.journey.events,
            makeEvent(
              "arrived",
              `Arrived safely at ${prev.journey.destination.label}`,
              "Student confirmed arrival."
            ),
            makeEvent(
              "sharing_ended",
              "Temporary location sharing ended",
              "Live location access for trusted contacts was immediately revoked."
            ),
          ],
        },
      };
    });
  }, [commitState, showIOSBanner]);

  const submitArrivalFeedback = useCallback(
    (score: number) => {
      showToast(`Rated ${score}/5 — added to MVP Scorecard`, "success");
      commitState((prev) => {
        if (!prev.journey) return prev;
        return {
          ...prev,
          scorecard: {
            ...prev.scorecard,
            feedbackRatings: [...prev.scorecard.feedbackRatings, score],
          },
          journey: {
            ...prev.journey,
            feedbackScore: score,
          },
        };
      });
    },
    [commitState, showToast]
  );

  const dismissArrival = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      journey: null,
    }));
  }, [commitState]);

  const clearHistory = useCallback(() => {
    showToast("Local journey log cleared", "default");
    commitState((prev) => ({
      ...prev,
      history: [],
    }));
  }, [commitState, showToast]);

  const fastForwardToCheckIn = useCallback(() => {
    checkInDueAtRef.current = Date.now();
    playSoftAlertTone("checkin");
    triggerHaptic([120, 80, 120]);
    showIOSBanner({
      appLabel: "WALK WITH ME",
      title: "Scheduled Safety Check-In Due",
      body: "Tap 'I'm Okay' to confirm you're safe on your walk.",
      tone: "checkin",
      actionLabel: "I'm Okay",
      onAction: confirmCheckIn,
    });
    commitState((prev) => {
      if (!prev.journey || prev.journey.status === "arrived") return prev;
      return {
        ...prev,
        journey: {
          ...prev.journey,
          status: "checkin_due",
          nextCheckInAt: Date.now(),
          graceEndsAt: null,
          events: [
            ...prev.journey.events,
            makeEvent(
              "checkin_due",
              "Safety check-in prompt sent",
              "Demo triggered scheduled check-in prompt."
            ),
          ],
        },
      };
    });
  }, [commitState, confirmCheckIn, showIOSBanner]);

  const simulateMissedCheckIn = useCallback(() => {
    playSoftAlertTone("urgent");
    triggerHaptic([200, 100, 200]);
    showIOSBanner({
      appLabel: "MISSED CHECK-IN",
      title: "Reminder Sent · Grace Timer Started",
      body: "Respond before the timer ends or your trusted contact will be alerted.",
      tone: "urgent",
      actionLabel: "I'm Safe",
      onAction: confirmCheckIn,
    });
    commitState((prev) => {
      if (!prev.journey || prev.journey.status === "arrived") return prev;
      const now = Date.now();
      const demoGrace = Math.min(prev.journey.gracePeriodSeconds, 20);
      return {
        ...prev,
        journey: {
          ...prev.journey,
          status: "grace_period",
          gracePeriodSeconds: demoGrace,
          graceEndsAt: now + demoGrace * 1000,
          events: [
            ...prev.journey.events,
            makeEvent(
              "checkin_missed",
              "Check-in missed — reminder sent",
              `Grace period (${demoGrace}s) running before trusted contact alert.`
            ),
          ],
        },
      };
    });
  }, [commitState, confirmCheckIn, showIOSBanner]);

  const simulateEscalation = useCallback(() => {
    playSoftAlertTone("urgent");
    triggerHaptic([300, 120, 300]);
    showIOSBanner({
      appLabel: "ESCALATION ALERT",
      title: "Trusted Contact Notified",
      body: "Grace period ended — alert & last location sent to your selected contact.",
      tone: "urgent",
    });
    commitState((prev) => {
      if (!prev.journey || prev.journey.status === "arrived") return prev;
      const contactNames = prev.contacts
        .filter((c) => prev.journey!.selectedContactIds.includes(c.id))
        .map((c) => c.name)
        .join(", ");
      return {
        ...prev,
        scorecard: {
          ...prev.scorecard,
          escalationsTested: prev.scorecard.escalationsTested + 1,
        },
        journey: {
          ...prev.journey,
          status: "escalated",
          graceEndsAt: Date.now(),
          events: [
            ...prev.journey.events,
            makeEvent(
              "escalated",
              "Trusted contact alerted",
              `Grace period elapsed. Alert & live status surfaced to ${
                contactNames || "trusted contact"
              }.`
            ),
          ],
        },
      };
    });
  }, [commitState, showIOSBanner]);

  const toggleSimulatedWalk = useCallback(() => {
    commitState((prev) => {
      if (!prev.journey) return prev;
      const nextSim = !prev.journey.simulatedWalkEnabled;
      showToast(
        nextSim ? "Simulated walk enabled" : "Switched to live GPS",
        "default"
      );
      return {
        ...prev,
        journey: {
          ...prev.journey,
          simulatedWalkEnabled: nextSim,
          gpsSource: nextSim ? "simulated" : "gps",
        },
      };
    });
  }, [commitState, showToast]);

  return (
    <WalkWithMeContext.Provider
      value={{
        hydrated,
        profile: state.profile,
        contacts: state.contacts,
        journey: state.journey,
        history: state.history,
        scorecard: state.scorecard,
        regionConfig: REGION_CONFIGS[state.profile.region],
        liveGpsPosition,
        gpsPermissionError,
        completeOnboarding,
        updateProfile,
        setRegion,
        switchPathway,
        resetOnboarding,
        quickDemoSetup,
        addContact,
        updateContact,
        removeContact,
        startJourney,
        confirmCheckIn,
        extendJourneyMinutes,
        markMapsOpened,
        triggerSOS,
        resolveSOS,
        completeArrival,
        submitArrivalFeedback,
        dismissArrival,
        clearHistory,
        fastForwardToCheckIn,
        simulateMissedCheckIn,
        simulateEscalation,
        toggleSimulatedWalk,
        requestLiveGps,
      }}
    >
      {children}
    </WalkWithMeContext.Provider>
  );
}

export function useWalkWithMe() {
  const ctx = useContext(WalkWithMeContext);
  if (!ctx) {
    throw new Error("useWalkWithMe must be used inside WalkWithMeProvider");
  }
  return ctx;
}
