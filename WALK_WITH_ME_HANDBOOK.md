# Walk With Me — Product, Engineering & Demo Playbook

> **Privacy-first student journey safety alongside Google Maps and Apple Maps — built iOS-first with Swiggy-inspired consumer clarity, morphing Dynamic Island Live Activities, and zero institutional surveillance.**

---

## Index

1. [Product Vision & Core Principle](#1-product-vision--core-principle)
2. [Complete Feature Inventory & Deliberate v1 Exclusions](#2-complete-feature-inventory--deliberate-v1-exclusions)
3. [Tech Stack & Design System ("What Is Used")](#3-tech-stack--design-system-what-is-used)
4. [Architecture & Engineering Breakdown ("How It Is Built")](#4-architecture--engineering-breakdown-how-it-is-built)
5. [End-to-End User & Presenter Walkthrough (With Screenshots)](#5-end-to-end-user--presenter-walkthrough-with-screenshots)
6. [Investor & Professor Pitch Playbook (Section 6 Validation)](#6-investor--professor-pitch-playbook-section-6-validation)
7. [Local Setup, Mobile PWA Installation & Vercel Deployment](#7-local-setup-mobile-pwa-installation--vercel-deployment)

---

## 1. Product Vision & Core Principle

**Walk With Me** is a mobile student safety companion that works **alongside** existing turn-by-turn navigation apps (`Google Maps` and `Apple Maps`) rather than attempting to replace them.

- **Core Privacy Principle**: *The institution pays for access — not access to student data.*
- **One Platform, Two Pathways**:
  - **School Pathway (Ages 15–17)**: Age-appropriate onboarding requiring explicit Parent/Guardian involvement & consent and school safeguarding acknowledgements (institutional email alone is never treated as sufficient consent).
  - **University Pathway (Ages 18–25)**: Institutional email eligibility check with full adult student autonomy and voluntary trusted-contact sharing.
- **Adaptive Delivery**:
  - Opened on a **mobile phone (`< 768px`) or installed PWA**: Launches directly into the full-screen iOS-first mobile application.
  - Opened on a **desktop / laptop browser (`≥ 768px`)**: Presents the Walk With Me Product Website with an interactive iPhone 16 Pro hardware simulator, a scannable mobile QR code, and 1-click access to **Dual Presenter Mode (`/present`)**.

![Desktop Product Website and Interactive iPhone 16 Pro](docs/screenshots/01-desktop-website.png)

---

## 2. Complete Feature Inventory & Deliberate v1 Exclusions

### Core Implemented MVP Features
| Feature Area | Capability |
| :--- | :--- |
| **Dual-Pathway Onboarding** | Interactive **School (15–17)** guardian consent & safeguarding flow and **University (18–25)** campus OTP eligibility check, plus a 1-tap **Demo Skip** for live pitches. |
| **Map-First Journey Setup** | Full-bleed OpenStreetMap/Leaflet map with floating frosted-glass search pill (OpenStreetMap Nominatim search + regional quick campus chips), duration selector (`10m–30m`), check-in frequency (`5m`, `10m`, `Demo 20s`), and grace period configuration. |
| **Temporary Contact Sharing** | Student-selected trusted contacts (guardians, flatmates, friends). Live map sharing toggles on per journey and auto-terminates upon arrival. |
| **Maps Handoff (Not Replacement)** | 1-tap deep links to **Google Maps** (`travelmode=walking`) and **Apple Maps** (`dirflg=w`) while Walk With Me continues check-in timers alongside navigation. |
| **Dynamic Island & iOS Feedback** | Morphing **iPhone Dynamic Island** Live Activity showing live countdowns and 1-tap check-in actions, **iOS top push notification banners**, frosted-glass **bottom toast pills**, spring-animated confirmation popups, Web Audio soft chimes, and haptic vibration. |
| **Timed Check-Ins & Escalation** | Scheduled *"I'm Okay"* prompts with `+5m` extend option. Missed check-ins trigger a configurable grace countdown before notifying the selected trusted contact. |
| **Hold-for-SOS Emergency Support** | Press-and-hold (or double-tap) SOS button preventing accidental triggers; surfaces live GPS pin copy, 1-tap `tel:`, `sms:`, and WhatsApp pin alerts, and region-matched emergency numbers (**UK `999`/`111`**, **India `112`/`1091`**, **US `911`/`988`**). |
| **Slide-to-Arrive Auto-Revocation** | Tactile iOS **Slide to Confirm Safe Arrival** gesture immediately ends temporary sharing, logs an on-device summary, and locks the Trusted Contact's live map. |
| **Institutional Privacy Overview** | Demonstrates aggregated-only reporting (active seats, safe arrival rate, comfort score) while explicitly blocking individual student routes and logs. |
| **Dual Presenter & Pitch Mode** | Side-by-side Student iPhone & Trusted Contact iPhone synced in real time, plus a 1-click **Auto-Play Pitch Story** and live **MVP Validation Scorecard**. |

### Deliberately Excluded from v1 (Strictly Enforced)
- No AI-based threat detection
- No facial recognition
- No automatic police dispatch (all emergency calls are student-initiated)
- No community-generated danger reports
- No replacement for Google Maps / Apple Maps
- No continuous background student surveillance
- No institutional dashboards showing individual student journeys

---

## 3. Tech Stack & Design System ("What Is Used")

### Core Libraries & Platform
- **Framework**: Next.js `15.5.29` (App Router, TypeScript `5.9.3`)
- **UI & Styling**: React `19`, Tailwind CSS `v4` (`@tailwindcss/postcss`)
- **Motion & Physics**: `framer-motion` (`12.43.0`) for Apple-style spring sheets (`stiffness: 320–500, damping: 24–32`), tactile button press scales, and Dynamic Island layout transitions
- **Maps & Geocoding**: `leaflet` (`1.9.4`) + OpenStreetMap standard street tiles (`tile.openstreetmap.org`) + OpenStreetMap Nominatim search API (zero API keys required)
- **Icons & QR Code**: `lucide-react` (`0.475.0`) + `qrcode.react` (`4.2.0`)
- **PWA**: Web App Manifest (`public/manifest.json`), service worker (`public/sw.js`), custom SVG app icons (`public/icons/icon-192.svg`, `icon-512.svg`)

### 4-Voice Typography System
| Role | Font Family | Where Used |
| :--- | :--- | :--- |
| **Editorial Display** | `Instrument Serif` | Hero headlines, onboarding greetings, destination titles, arrival celebration |
| **Consumer UI & CTAs** | `Outfit` | Swiggy-style bold buttons, status pills, Dynamic Island labels, section headers |
| **Clean Body & Settings** | `Plus Jakarta Sans` | Helper copy, privacy explanations, iOS grouped inset rows |
| **Tabular Telemetry** | `JetBrains Mono` | Live countdown clocks (`4:58`), ETA badges, OTP inputs, GPS coordinates, scorecard stats |

### Swiggy-Vibrant High-Contrast iOS Palette
- **Primary Consumer Accent**: `#FC8019` (Swiggy Orange) → `#FF5200` (Warm Coral)
- **Institutional & Trust Navy**: `#1B2A4A`
- **Safe / On Track / Arrived**: `#1BA672`
- **Check-In & Grace Reminders (exclusive)**: `#F59E0B` → `#EA580C`
- **Emergency SOS & Escalation (strictly reserved)**: `#E23744`
- **Canvas & Translucent Materials**: `#F4F5F7` canvas, borderless `#FFFFFF` elevated sheets (`24px–32px` radius), and `backdrop-filter: blur(22px) saturate(180%)` frosted glass overlays.

---

## 4. Architecture & Engineering Breakdown ("How It Is Built")

### Application & Sync Architecture

```mermaid
flowchart LR
    Website["/ Desktop Website"] --> App["/app Mobile PWA"]
    Website --> Present["/present Dual iPhone Presenter"]
    Present -->|"BroadcastChannel + localStorage"| Track["/track/[id] Trusted Contact View"]
    App -->|"Real-Time Sync"| Track
```

### Journey State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Active: Start Walk With Me
    Active --> CheckInDue: Check-in timer reaches 0 (or Demo trigger)
    CheckInDue --> Active: Student taps "I'm Okay"
    CheckInDue --> GracePeriod: No response in prompt window
    GracePeriod --> Active: Student cancels alert
    GracePeriod --> Escalated: Grace expires -> Contact alerted
    Active --> SOS: Hold-for-SOS triggered
    CheckInDue --> SOS: Hold-for-SOS triggered
    GracePeriod --> SOS: Hold-for-SOS triggered
    Escalated --> SOS: Hold-for-SOS triggered
    SOS --> Active: Student marks safe
    Active --> Arrived: Slide to Confirm Arrival
    Arrived --> Idle: Temporary sharing auto-revoked
```

### Key Source Files
- **State & Sync Engine**: [`src/context/WalkWithMeContext.tsx`](src/context/WalkWithMeContext.tsx), [`src/context/FeedbackContext.tsx`](src/context/FeedbackContext.tsx), [`src/types/walkwithme.ts`](src/types/walkwithme.ts), [`src/data/regions.ts`](src/data/regions.ts)
- **iOS Hardware & Tactile Components**: [`src/components/ios/IPhoneFrame.tsx`](src/components/ios/IPhoneFrame.tsx), [`src/components/ios/DynamicIsland.tsx`](src/components/ios/DynamicIsland.tsx), [`src/components/ios/IOSFeedbackOverlay.tsx`](src/components/ios/IOSFeedbackOverlay.tsx), [`src/components/ios/SlideToArrive.tsx`](src/components/ios/SlideToArrive.tsx), [`src/components/ios/HoldToSOSButton.tsx`](src/components/ios/HoldToSOSButton.tsx)
- **Core App Views**: [`src/components/app/MobileAppShell.tsx`](src/components/app/MobileAppShell.tsx), [`src/components/onboarding/OnboardingFlow.tsx`](src/components/onboarding/OnboardingFlow.tsx), [`src/components/journey/JourneySetupView.tsx`](src/components/journey/JourneySetupView.tsx), [`src/components/journey/ActiveJourneyView.tsx`](src/components/journey/ActiveJourneyView.tsx), [`src/components/journey/ArrivalSummaryModal.tsx`](src/components/journey/ArrivalSummaryModal.tsx), [`src/components/sos/EmergencySOSScreen.tsx`](src/components/sos/EmergencySOSScreen.tsx)
- **Contacts, Privacy & Investor Tools**: [`src/components/contacts/TrustedContactsView.tsx`](src/components/contacts/TrustedContactsView.tsx), [`src/components/privacy/PrivacyAndInstitutionalView.tsx`](src/components/privacy/PrivacyAndInstitutionalView.tsx), [`src/components/investor/MVPScorecardDrawer.tsx`](src/components/investor/MVPScorecardDrawer.tsx), [`src/components/track/TrustedContactLiveView.tsx`](src/components/track/TrustedContactLiveView.tsx), [`src/app/present/page.tsx`](src/app/present/page.tsx)

---

## 5. End-to-End User & Presenter Walkthrough (With Screenshots)

### Step 1: Dual-Pathway Onboarding
Open `/app` (or `/` on a phone). Choose your emergency region (`UK`, `IN`, or `US`) and select either **School Pathway (15–17)** (with guardian consent & safeguarding) or **University Pathway (18–25)** (with campus email code `4829`). Presenters can tap **Demo Skip** in the top-right pill to jump straight to Journey Setup.

![Mobile Onboarding Flow](docs/screenshots/02-mobile-onboarding.png)

### Step 2: Map-First Journey Setup
Search any destination in the floating frosted search pill or tap a quick regional campus chip (e.g., *Senate House Library · 8m*). Pick walk duration, check-in cadence, and trusted contact bubbles, then tap **Start Walk With Me**.

![Map-First Swiggy Journey Setup](docs/screenshots/03-journey-setup.png)

### Step 3: Active Walk, Maps Handoff & Dynamic Island
During an active walk:
- The **Dynamic Island** morphs into a Live Activity pill displaying your check-in countdown.
- Tap **Google Maps** or **Apple Maps** inside the navy banner to open turn-by-turn walking directions while Walk With Me remains active.
- Open **Contact View** or use **Dual iPhone Presenter (`/present`)** to watch the Trusted Contact iPhone update live.

![Active Walk Screen](docs/screenshots/04-active-walk.png)

![Dual iPhone Presenter Mode](docs/screenshots/05-dual-presenter.png)

### Step 4: Scheduled Check-Ins & Missed Check-In Escalation
When a scheduled check-in fires (or when triggered from the **Demo** drawer / Presenter bar):
- The **Dynamic Island** expands with a 1-tap **"I'm Okay"** pill, an **iOS Push Notification Banner** drops down from the top, and an amber action card appears.
- If missed, the grace timer counts down before escalating to the Trusted Contact iPhone.

![Check-In Live Activity and Dual Sync](docs/screenshots/06-checkin-live-activity.png)

### Step 5: Student-Controlled Emergency SOS
Press and hold (or double-tap) the **SOS** pill to open **Emergency Support**:
- Displays exact `JetBrains Mono` GPS coordinates with a **Copy Pin** toast action.
- Provides 1-tap Call, SMS Pin, and WhatsApp Pin actions for your trusted contact, plus region-matched emergency numbers (`999`/`111` UK, `112`/`1091` India, `911`/`988` US). **Never dispatches police automatically.**

![Emergency SOS Screen on Dual Presenter](docs/screenshots/07-emergency-sos.png)

### Step 6: Slide to Confirm Safe Arrival & Auto-Revocation
Slide the green **Slide to confirm safe arrival** bar:
- Temporary live location sharing shuts off immediately.
- The **Trusted Contact iPhone** immediately locks its map and confirms *"arrived safely — Temporary sharing ended automatically"*.
- Students can submit a quick 1–5 MVP Tester Rating that updates the Section 6 Scorecard live.

![Arrival Confirmation and Automatic Sharing Revocation](docs/screenshots/08-arrival-revocation.png)

---

## 6. Investor & Professor Pitch Playbook (Section 6 Validation)

When presenting on a laptop or projector, open **`/present`**:
1. Click **Auto-Play Pitch Story** in the top presenter bar to run an automated 24-second end-to-end walkthrough across both iPhones with live narration captions.
2. Click **Scorecard** to display the live **MVP Success Scorecard**, tracking the exact Section 6 targets from `BRAND PRODUCT MANAGMENT.md` (≥80% journey completion, check-in usefulness, comfort rating, and emergency/escalation comprehension).

![MVP Success Scorecard](docs/screenshots/09-mvp-scorecard.png)

---

## 7. Local Setup, Mobile PWA Installation & Vercel Deployment

### Run Locally
```powershell
pnpm install
pnpm dev
```
- Desktop Product Website: `http://localhost:3000`
- Direct Mobile App View: `http://localhost:3000/app`
- Dual iPhone Presenter Mode: `http://localhost:3000/present`
- Trusted Contact Live Link: `http://localhost:3000/track/live`

### Deploy to Vercel (Zero Environment Variables Required)
1. Push this repository to GitHub (Git is already initialized in `d:\Projects\Bhavika`).
2. Import the repository in [Vercel](https://vercel.com) — Vercel automatically detects Next.js and `pnpm-lock.yaml` and runs `pnpm build`.
3. Alternatively, deploy directly from your terminal with `npx vercel`.

### Install on iPhone / Android for Live Mobile Demos
- **iPhone (Safari)**: Open your Vercel `/app` URL → tap **Share** → **Add to Home Screen**.
- **Android (Chrome)**: Open your Vercel `/app` URL → tap **⋮ Menu** → **Install App**.
