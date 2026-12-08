"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Globe,
  Presentation,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useFeedback } from "@/context/FeedbackContext";

type TargetRoute = "/" | "/app" | "/present";

export default function ShareableQRPage() {
  const { showToast } = useFeedback();
  const [baseUrl, setBaseUrl] = useState("https://walk-with-me.vercel.app");
  const [targetRoute, setTargetRoute] = useState<TargetRoute>("/");
  const [copied, setCopied] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const svgWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const cleanBase = baseUrl.trim().replace(/\/+$/, "");
  const fullUrl =
    targetRoute === "/" ? cleanBase || "/" : `${cleanBase}${targetRoute}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      showToast("Link copied to clipboard", "success");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Copy failed — select URL manually", "warning");
    }
  };

  const handleDownloadPng = () => {
    const qrCanvas = canvasWrapRef.current?.querySelector("canvas");
    if (!qrCanvas) return;

    // Compose a crisp, slide-ready branded QR poster PNG
    const out = document.createElement("canvas");
    out.width = 900;
    out.height = 1100;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#F4F5F7";
    ctx.fillRect(0, 0, out.width, out.height);

    // White rounded card
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(70, 70, 760, 960, 48);
    ctx.fill();

    // Header pill
    ctx.fillStyle = "#1B2A4A";
    ctx.beginPath();
    ctx.roundRect(270, 125, 360, 46, 23);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("WALK WITH ME · MVP", 450, 155);

    // Title
    ctx.fillStyle = "#14171F";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText("Scan to Open App", 450, 235);

    ctx.fillStyle = "#686B78";
    ctx.font = "22px sans-serif";
    ctx.fillText(
      targetRoute === "/"
        ? "Opens iOS-first Mobile App on phones · Website on PC"
        : targetRoute === "/app"
        ? "Direct Mobile App & PWA Install View"
        : "Dual iPhone Presenter Split-Screen",
      450,
      275
    );

    // QR Code centered
    ctx.drawImage(qrCanvas, 200, 325, 500, 500);

    // Footer URL
    ctx.fillStyle = "#FF5200";
    ctx.font = "bold 22px monospace";
    ctx.fillText(fullUrl.slice(0, 52), 450, 895);

    ctx.fillStyle = "#686B78";
    ctx.font = "19px sans-serif";
    ctx.fillText("Privacy-first student safety alongside your maps", 450, 955);

    const link = document.createElement("a");
    link.download = `walk-with-me-qr-${
      targetRoute === "/" ? "smart" : targetRoute.slice(1)
    }.png`;
    link.href = out.toDataURL("image/png");
    link.click();
    showToast("Downloaded high-res QR PNG", "success");
  };

  const handleDownloadSvg = () => {
    const svg = svgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `walk-with-me-qr-${
      targetRoute === "/" ? "smart" : targetRoute.slice(1)
    }.svg`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded vector QR SVG", "success");
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] px-4 py-8 text-[#14171F]">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Top Nav */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-display text-xs font-bold text-[#1B2A4A] shadow-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FC8019] to-[#FF5200] text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display text-sm font-extrabold text-[#1B2A4A]">
              Walk With Me · QR Studio
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div className="ios-card grid grid-cols-1 gap-8 p-6 md:grid-cols-12 md:p-8">
          {/* Left: QR Poster Preview */}
          <div className="flex flex-col items-center justify-center rounded-[28px] bg-[#F4F5F7] p-6 text-center md:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B2A4A] px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-white">
              <QrCode className="h-3 w-3 text-[#FC8019]" />
              Scan with Camera
            </span>

            <div
              ref={svgWrapRef}
              className="mt-4 rounded-[28px] bg-white p-5 shadow-md"
            >
              <QRCodeSVG
                value={fullUrl}
                size={220}
                fgColor="#1B2A4A"
                bgColor="#FFFFFF"
                level="M"
              />
            </div>

            {/* Hidden high-res canvas used for PNG export */}
            <div ref={canvasWrapRef} className="hidden">
              <QRCodeCanvas
                value={fullUrl}
                size={500}
                fgColor="#1B2A4A"
                bgColor="#FFFFFF"
                level="M"
                includeMargin={false}
              />
            </div>

            <p className="font-mono-tabular mt-4 max-w-full break-all text-[11px] font-bold text-[#FF5200]">
              {fullUrl}
            </p>
            <p className="mt-1 text-[11px] text-[#686B78]">
              {targetRoute === "/"
                ? "Smart link: opens Mobile App on phones, Website on laptops"
                : targetRoute === "/app"
                ? "Opens directly into the iOS-first Mobile App"
                : "Opens Dual iPhone Presenter Split-Screen"}
            </p>
          </div>

          {/* Right: Controls & Downloads */}
          <div className="flex flex-col justify-between space-y-5 md:col-span-6">
            <div className="space-y-4">
              <div>
                <h1 className="font-serif-editorial text-3xl leading-tight text-[#14171F]">
                  Share <span className="italic text-[#FF5200]">Walk With Me</span>{" "}
                  with one scan
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-[#686B78]">
                  Put this QR code on your presentation slides or printouts.
                  Anyone in the room can scan it to try the live MVP on their
                  phone immediately.
                </p>
              </div>

              {/* Destination Route Switcher */}
              <div>
                <p className="mb-2 font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
                  Choose QR Destination
                </p>
                <div className="space-y-2">
                  {[
                    {
                      route: "/" as const,
                      icon: Globe,
                      title: "Smart Adaptive Link (Recommended)",
                      sub: "Mobile App on phones · Product Website on desktop",
                    },
                    {
                      route: "/app" as const,
                      icon: Smartphone,
                      title: "Direct Mobile App (/app)",
                      sub: "Best for PWA Add-to-Home-Screen testing",
                    },
                    {
                      route: "/present" as const,
                      icon: Presentation,
                      title: "Dual Presenter Mode (/present)",
                      sub: "Side-by-side Student + Trusted Contact iPhones",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = targetRoute === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => setTargetRoute(item.route)}
                        className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                          active
                            ? "bg-[#1B2A4A] text-white shadow-sm"
                            : "bg-[#F4F5F7] text-[#14171F]"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-[#FC8019]" : "text-[#686B78]"
                          }`}
                        />
                        <div>
                          <p className="font-display text-xs font-extrabold">
                            {item.title}
                          </p>
                          <p
                            className={`text-[10px] ${
                              active ? "text-white/75" : "text-[#686B78]"
                            }`}
                          >
                            {item.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Base URL */}
              <div>
                <label className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#686B78]">
                  Deployed Domain (auto-detected)
                </label>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="font-mono-tabular mt-1 w-full rounded-2xl bg-[#F4F5F7] px-3.5 py-2.5 text-xs font-semibold text-[#14171F] focus:outline-none focus:ring-2 focus:ring-[#FC8019]"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleDownloadPng}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FC8019] to-[#FF5200] py-3.5 font-display text-xs font-extrabold text-white shadow-[0_10px_24px_rgba(252,128,25,0.3)]"
              >
                <Download className="h-4 w-4" />
                Download Slide-Ready QR (PNG)
              </motion.button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] py-2.5 font-display text-xs font-bold text-[#14171F]"
                >
                  <Download className="h-3.5 w-3.5 text-[#1B2A4A]" />
                  Vector SVG
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-1.5 rounded-full bg-[#F4F5F7] py-2.5 font-display text-xs font-bold text-[#14171F]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1BA672]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#FC8019]" /> Copy URL
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
