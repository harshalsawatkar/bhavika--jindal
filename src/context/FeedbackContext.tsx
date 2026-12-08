"use client";

import React, { createContext, useCallback, useContext, useState } from "react";

export type ToastTone = "default" | "success" | "warning" | "danger" | "swiggy";

export interface ToastItem {
  id: string;
  message: string;
  subtitle?: string;
  tone: ToastTone;
}

export interface IOSBannerItem {
  id: string;
  appLabel: string;
  title: string;
  body: string;
  tone: "info" | "safe" | "checkin" | "urgent";
  actionLabel?: string;
  onAction?: () => void;
}

export interface ConfirmModalConfig {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  onConfirm: () => void;
}

interface FeedbackContextValue {
  toasts: ToastItem[];
  banner: IOSBannerItem | null;
  confirmModal: ConfirmModalConfig | null;
  showToast: (message: string, tone?: ToastTone, subtitle?: string) => void;
  dismissToast: (id: string) => void;
  showIOSBanner: (item: Omit<IOSBannerItem, "id">) => void;
  dismissBanner: () => void;
  openConfirm: (config: ConfirmModalConfig) => void;
  closeConfirm: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [banner, setBanner] = useState<IOSBannerItem | null>(null);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalConfig | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "default", subtitle?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, subtitle, tone }]);
      if (typeof window !== "undefined") {
        window.setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3200);
      }
    },
    []
  );

  const dismissBanner = useCallback(() => {
    setBanner(null);
  }, []);

  const showIOSBanner = useCallback((item: Omit<IOSBannerItem, "id">) => {
    const id = `banner-${Date.now()}`;
    setBanner({ ...item, id });
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        setBanner((current) => (current?.id === id ? null : current));
      }, 5200);
    }
  }, []);

  const openConfirm = useCallback((config: ConfirmModalConfig) => {
    setConfirmModal(config);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmModal(null);
  }, []);

  return (
    <FeedbackContext.Provider
      value={{
        toasts,
        banner,
        confirmModal,
        showToast,
        dismissToast,
        showIOSBanner,
        dismissBanner,
        openConfirm,
        closeConfirm,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used inside FeedbackProvider");
  }
  return ctx;
}
