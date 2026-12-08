"use client";

export function playSoftAlertTone(kind: "checkin" | "urgent" | "safe") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (freq: number, start: number, duration: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "urgent" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration + 0.02);
    };

    if (kind === "checkin") {
      playNote(587.33, 0, 0.16, 0.08);
      playNote(783.99, 0.15, 0.22, 0.08);
    } else if (kind === "urgent") {
      playNote(659.25, 0, 0.15, 0.12);
      playNote(523.25, 0.17, 0.15, 0.12);
      playNote(659.25, 0.34, 0.22, 0.12);
    } else {
      playNote(523.25, 0, 0.12, 0.07);
      playNote(659.25, 0.11, 0.12, 0.07);
      playNote(783.99, 0.22, 0.24, 0.08);
    }
  } catch {
    // Ignore audio context blocks prior to user gesture
  }
}

export function triggerHaptic(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported devices
    }
  }
}

export async function requestBrowserNotificationPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  try {
    const result = await Notification.requestPermission();
    return result === "granted";
  } catch {
    return false;
  }
}

export function sendBrowserNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, {
        body,
        icon: "/icons/icon-192.svg",
      });
    } catch {
      // Ignore mobile Safari notification edge cases
    }
  }
}
