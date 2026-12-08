export type PathwayType = "school" | "university";
export type RegionCode = "UK" | "IN" | "US";

export type JourneyStatus =
  | "idle"
  | "active"
  | "checkin_due"
  | "grace_period"
  | "escalated"
  | "sos"
  | "arrived";

export interface GeoPoint {
  lat: number;
  lng: number;
  label: string;
  address?: string;
}

export interface GuardianConsent {
  guardianName: string;
  guardianPhone: string;
  consentGranted: boolean;
  safeguardingAck: boolean;
}

export interface UserProfile {
  name: string;
  ageBracket: "15-17" | "18-25";
  pathway: PathwayType;
  institutionName: string;
  institutionalEmail: string;
  emailVerified: boolean;
  guardianConsent: GuardianConsent;
  region: RegionCode;
  onboardingComplete: boolean;
  defaultCheckInMinutes: number;
  defaultGraceSeconds: number;
}

export interface TrustedContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  avatarInitials: string;
  avatarColor: string;
  isGuardian: boolean;
  isDefault: boolean;
}

export interface JourneyEvent {
  id: string;
  timestamp: number;
  type:
    | "started"
    | "maps_opened"
    | "checkin_ok"
    | "checkin_due"
    | "checkin_missed"
    | "escalated"
    | "sos_triggered"
    | "sos_resolved"
    | "arrived"
    | "sharing_ended";
  title: string;
  detail: string;
}

export interface JourneySession {
  id: string;
  status: JourneyStatus;
  origin: GeoPoint;
  currentPosition: { lat: number; lng: number };
  destination: GeoPoint;
  startedAt: number;
  estimatedMinutes: number;
  checkInIntervalSeconds: number;
  gracePeriodSeconds: number;
  nextCheckInAt: number;
  graceEndsAt: number | null;
  selectedContactIds: string[];
  shareLiveLocation: boolean;
  simulatedWalkEnabled: boolean;
  gpsSource: "gps" | "simulated";
  progressRatio: number; // 0 to 1
  checkInsCompleted: number;
  mapsOpenedCount: number;
  arrivedAt: number | null;
  feedbackScore: number | null;
  events: JourneyEvent[];
}

export interface JourneyHistoryItem {
  id: string;
  destinationLabel: string;
  startedAt: number;
  endedAt: number;
  durationMinutes: number;
  checkInsCompleted: number;
  hadEscalation: boolean;
  hadSOS: boolean;
}

export interface MVPScorecard {
  journeysStarted: number;
  arrivalsCompleted: number;
  checkInsConfirmed: number;
  escalationsTested: number;
  sosTested: number;
  mapsHandoffs: number;
  feedbackRatings: number[];
}

export interface RegionPresetDestination {
  id: string;
  label: string;
  subtitle: string;
  lat: number;
  lng: number;
  estimatedMinutes: number;
  tag: string;
}

export interface RegionConfig {
  code: RegionCode;
  name: string;
  flag: string;
  emergencyNumber: string;
  emergencyLabel: string;
  secondaryNumber: string;
  secondaryLabel: string;
  campusSecurityNumber: string;
  campusSecurityLabel: string;
  schoolSampleName: string;
  universitySampleName: string;
  safeguardingNote: string;
  defaultOrigin: GeoPoint;
  presets: RegionPresetDestination[];
}
