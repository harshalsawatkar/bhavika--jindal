"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ShieldAlert } from "lucide-react";

interface HoldToSOSButtonProps {
  onTrigger: () => void;
  compact?: boolean;
}

export function HoldToSOSButton({
  onTrigger,
  compact = false,
}: HoldToSOSButtonProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!holding) {
      setProgress(0);
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }

    const start = Date.now();
    const duration = 900; // 0.9s crisp hold (plus instant tap fallback)
    timerRef.current = window.setInterval(() => {
      const pct = Math.min(1, (Date.now() - start) / duration);
      setProgress(pct);
      if (pct >= 1) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setHolding(false);
        onTrigger();
      }
    }, 30);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [holding, onTrigger]);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.93 }}
      transition={{ type: "spring", stiffness: 500, damping: 24 }}
      onPointerDown={() => setHolding(true)}
      onPointerUp={() => setHolding(false)}
      onPointerLeave={() => setHolding(false)}
      onDoubleClick={onTrigger}
      title="Hold 1s or double-tap for Emergency SOS"
      className={`relative flex items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[#E23744] font-display font-extrabold text-white shadow-[0_8px_20px_rgba(226,55,68,0.38)] ring-2 ring-white ${
        compact ? "h-12 px-4 text-xs" : "px-3.5 py-2 text-xs"
      }`}
    >
      {/* Progress fill */}
      <span
        className="absolute inset-y-0 left-0 bg-black/25 transition-none"
        style={{ width: `${Math.round(progress * 100)}%` }}
      />
      <ShieldAlert className="relative z-10 h-3.5 w-3.5" />
      <span className="relative z-10">
        {holding ? "Hold..." : "SOS"}
      </span>
    </motion.button>
  );
}
