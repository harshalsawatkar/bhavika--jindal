"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useFeedback } from "@/context/FeedbackContext";

export function IOSFeedbackOverlay() {
  const {
    toasts,
    banner,
    confirmModal,
    dismissToast,
    dismissBanner,
    closeConfirm,
  } = useFeedback();

  return (
    <>
      {/* 1. iOS Top Push Notification Banner */}
      <div className="pointer-events-none absolute left-3 right-3 top-14 z-[70] flex justify-center">
        <AnimatePresence>
          {banner && (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: -36, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -28, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 440, damping: 28 }}
              className="pointer-events-auto w-full max-w-sm rounded-[24px] bg-white/95 p-3.5 shadow-[0_20px_48px_rgba(15,23,42,0.24)] ring-1 ring-black/8 backdrop-blur-2xl"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                    banner.tone === "urgent"
                      ? "bg-[#E23744]"
                      : banner.tone === "checkin"
                      ? "bg-[#F59E0B]"
                      : banner.tone === "safe"
                      ? "bg-[#1BA672]"
                      : "bg-[#1B2A4A]"
                  }`}
                >
                  {banner.tone === "urgent" ? (
                    <AlertTriangle className="h-4 w-4" />
                  ) : banner.tone === "checkin" ? (
                    <Bell className="h-4 w-4" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
                      {banner.appLabel} · now
                    </span>
                    <button
                      type="button"
                      onClick={dismissBanner}
                      className="rounded-full p-0.5 text-[#686B78] hover:bg-black/5"
                      aria-label="Dismiss notification"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="font-display text-xs font-extrabold text-[#14171F]">
                    {banner.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#686B78]">
                    {banner.body}
                  </p>

                  {banner.actionLabel && banner.onAction && (
                    <button
                      type="button"
                      onClick={() => {
                        banner.onAction?.();
                        dismissBanner();
                      }}
                      className="mt-2 rounded-full bg-[#1BA672] px-3.5 py-1 font-display text-[11px] font-extrabold text-white shadow-xs active:scale-95"
                    >
                      {banner.actionLabel}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Floating Frosted Bottom Toast Pills */}
      <div className="pointer-events-none absolute bottom-24 left-4 right-4 z-[65] flex flex-col items-center gap-2">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              onClick={() => dismissToast(toast.id)}
              className={`pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-full px-4 py-2.5 shadow-[0_12px_28px_rgba(15,23,42,0.2)] ${
                toast.tone === "swiggy"
                  ? "bg-[#FC8019] text-white"
                  : toast.tone === "success"
                  ? "bg-[#1BA672] text-white"
                  : toast.tone === "warning"
                  ? "bg-[#F59E0B] text-white"
                  : toast.tone === "danger"
                  ? "bg-[#E23744] text-white"
                  : "ios-glass-dark text-white"
              }`}
            >
              {toast.tone === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : toast.tone === "swiggy" ? (
                <Sparkles className="h-4 w-4 shrink-0" />
              ) : toast.tone === "warning" || toast.tone === "danger" ? (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#FC8019]" />
              )}
              <div className="text-left">
                <p className="font-display text-xs font-bold leading-tight">
                  {toast.message}
                </p>
                {toast.subtitle && (
                  <p className="text-[10px] leading-tight text-white/85">
                    {toast.subtitle}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 3. iOS Spring Confirmation Modal */}
      <AnimatePresence>
        {confirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[80] flex items-center justify-center bg-black/40 p-6 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 8 }}
              transition={{ type: "spring", stiffness: 460, damping: 28 }}
              className="w-full max-w-xs rounded-[28px] bg-white p-5 text-center shadow-2xl"
            >
              <h3 className="font-display text-base font-extrabold text-[#14171F]">
                {confirmModal.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#686B78]">
                {confirmModal.message}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={closeConfirm}
                  className="flex-1 rounded-2xl bg-[#F4F5F7] py-2.5 font-display text-xs font-bold text-[#14171F] active:scale-95"
                >
                  {confirmModal.cancelLabel || "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmModal.onConfirm();
                    closeConfirm();
                  }}
                  className={`flex-1 rounded-2xl py-2.5 font-display text-xs font-bold text-white active:scale-95 ${
                    confirmModal.tone === "danger"
                      ? "bg-[#E23744]"
                      : "bg-[#FC8019]"
                  }`}
                >
                  {confirmModal.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
