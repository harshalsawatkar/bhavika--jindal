"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight } from "lucide-react";

interface SlideToArriveProps {
  onComplete: () => void;
  label?: string;
}

export function SlideToArrive({
  onComplete,
  label = "Slide to confirm safe arrival",
}: SlideToArriveProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handlePointerMove = (clientX: number) => {
    if (!trackRef.current || completed) return;
    const rect = trackRef.current.getBoundingClientRect();
    const usable = rect.width - 52;
    const raw = (clientX - rect.left - 26) / Math.max(usable, 1);
    const clamped = Math.max(0, Math.min(1, raw));
    setProgress(clamped);
    if (clamped >= 0.88) {
      setCompleted(true);
      setProgress(1);
      setDragging(false);
      onComplete();
    }
  };

  return (
    <div
      ref={trackRef}
      onPointerMove={(e) => dragging && handlePointerMove(e.clientX)}
      onPointerUp={() => {
        if (!completed) setProgress(0);
        setDragging(false);
      }}
      onPointerLeave={() => {
        if (!completed) setProgress(0);
        setDragging(false);
      }}
      className="relative flex h-13 w-full select-none items-center overflow-hidden rounded-full bg-[#1BA672] p-1 shadow-[0_10px_24px_rgba(27,166,114,0.32)]"
    >
      {/* Fill shimmer */}
      <div
        className="absolute inset-y-0 left-0 bg-white/15 transition-all"
        style={{ width: `${Math.round(progress * 100)}%` }}
      />

      <span className="pointer-events-none w-full text-center font-display text-xs font-extrabold tracking-wide text-white">
        {completed ? "Arrived Safely!" : label}
      </span>

      {/* Draggable iOS Knob */}
      <motion.button
        type="button"
        aria-label={label}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onClick={() => {
          // Also allow quick click/double-tap accessibility for desktop testers
          if (progress < 0.1) {
            onComplete();
          }
        }}
        animate={{
          x: progress * 220,
          scale: dragging ? 1.06 : 1,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
        className="relative z-10 flex h-11 w-11 shrink-0 cursor-grab items-center justify-center rounded-full bg-white text-[#1BA672] shadow-md active:cursor-grabbing"
      >
        {completed ? (
          <Check className="h-5 w-5" />
        ) : (
          <ChevronRight className="h-5 w-5" />
        )}
      </motion.button>
    </div>
  );
}
