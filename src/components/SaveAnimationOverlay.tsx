"use client";

import { useEffect, type CSSProperties } from "react";
import { playSaveSound } from "@/lib/utils/save-sound";

export type SaveOverlayStatus = "idle" | "saving" | "success";

interface SaveAnimationOverlayProps {
  status: SaveOverlayStatus;
  onFinish?: () => void;
  logoSrc?: string;
  savingText?: string;
  successText?: string;
  autoCloseMs?: number;
}

export default function SaveAnimationOverlay({
  status,
  onFinish,
  logoSrc = "/sentra/logo-bawaslu-lambang.png",
  savingText = "Menyimpan data...",
  successText = "Data Berhasil Disimpan!",
  autoCloseMs = 1600,
}: SaveAnimationOverlayProps) {
  useEffect(() => {
    if (status === "success") playSaveSound("success");
  }, [status]);

  useEffect(() => {
    if (status !== "success" || !onFinish) return;
    const timer = window.setTimeout(onFinish, autoCloseMs);
    return () => window.clearTimeout(timer);
  }, [status, onFinish, autoCloseMs]);

  if (status === "idle") return null;

  const isSuccess = status === "success";

  const particles = [
    { angle: 0, color: "#D31117", delay: "0ms" },
    { angle: 45, color: "#C48C27", delay: "40ms" },
    { angle: 90, color: "#D31117", delay: "20ms" },
    { angle: 135, color: "#C48C27", delay: "60ms" },
    { angle: 180, color: "#D31117", delay: "10ms" },
    { angle: 225, color: "#C48C27", delay: "50ms" },
    { angle: 270, color: "#D31117", delay: "30ms" },
    { angle: 315, color: "#C48C27", delay: "70ms" },
  ];

  return (
    <div
      className="fixed inset-0 z-[9999] flex select-none flex-col items-center justify-center overscroll-contain bg-slate-950/35 backdrop-blur-md animate-fadeIn"
      role="status"
      aria-live="polite"
      aria-label={isSuccess ? successText : savingText}
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden
          className={`absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-all duration-500 ${
            isSuccess
              ? "scale-125 bg-gradient-to-tr from-[#D31117]/40 via-[#C48C27]/40 to-emerald-400/40"
              : "scale-100 bg-gradient-to-tr from-[#D31117]/30 to-[#C48C27]/30 animate-pulse"
          }`}
        />

        {!isSuccess && (
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 grid h-44 w-44 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            <div className="col-start-1 row-start-1 h-44 w-44 rounded-full border-[3px] border-transparent border-t-[#D31117] border-r-[#D31117]/40 animate-spin" />
            <div className="col-start-1 row-start-1 h-36 w-36 rounded-full border-[3px] border-transparent border-b-[#C48C27] border-l-[#C48C27]/40 animate-spin-reverse" />
          </div>
        )}

        {isSuccess && (
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 grid h-44 w-44 -translate-x-1/2 -translate-y-1/2 place-items-center"
          >
            <div className="col-start-1 row-start-1 h-36 w-36 rounded-full border-2 border-[#C48C27] animate-shockwave" />
            <div
              className="col-start-1 row-start-1 h-36 w-36 rounded-full border-2 border-[#D31117] animate-shockwave"
              style={{ animationDelay: "150ms" }}
            />
            {particles.map((particle) => (
              <span
                key={particle.angle}
                className="col-start-1 row-start-1 h-2.5 w-2.5 rounded-full animate-particle"
                style={
                  {
                    backgroundColor: particle.color,
                    "--angle": `${particle.angle}deg`,
                    animationDelay: particle.delay,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}

        <div
          className={`relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-white/40 bg-white/85 shadow-2xl backdrop-blur-xl transition-transform duration-500 ${
            isSuccess ? "animate-popSuccess" : "animate-popIn"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            alt="Logo Bawaslu"
            className="h-24 w-24 object-contain drop-shadow-sm"
          />

          {isSuccess && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/70 to-transparent animate-shimmerSweep"
            />
          )}
        </div>

        {isSuccess && (
          <div
            aria-hidden
            className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white shadow-lg animate-badgePop"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        )}
      </div>

      <div className="mt-7 rounded-full border border-white/25 bg-slate-900/60 px-5 py-2 text-center shadow-lg backdrop-blur-md">
        <p className="text-sm font-semibold tracking-wide text-white">
          {isSuccess ? successText : savingText}
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes popIn {
          0% { transform: scale(0.6); opacity: 0; }
          70% { transform: scale(1.06); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes popSuccess {
          0% { transform: scale(0.9); }
          50% { transform: scale(1.12); }
          100% { transform: scale(1); }
        }
        @keyframes spinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes shockwave {
          0% { transform: scale(0.8); opacity: 0.9; }
          100% { transform: scale(2.1); opacity: 0; }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        @keyframes badgePop {
          0% { transform: scale(0) rotate(-30deg); opacity: 0; }
          70% { transform: scale(1.2) rotate(5deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes particle {
          0% {
            transform: rotate(var(--angle)) translateX(40px) scale(1);
            opacity: 1;
          }
          100% {
            transform: rotate(var(--angle)) translateX(105px) scale(0);
            opacity: 0;
          }
        }
        .animate-fadeIn { animation: fadeIn 0.25s ease-out forwards; }
        .animate-popIn { animation: popIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-popSuccess { animation: popSuccess 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-spin-reverse { animation: spinReverse 1.2s linear infinite; }
        .animate-shockwave { animation: shockwave 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-shimmerSweep { animation: shimmerSweep 0.75s ease-in-out 0.1s forwards; }
        .animate-badgePop { animation: badgePop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both; }
        .animate-particle { animation: particle 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        @media (prefers-reduced-motion: reduce) {
          .animate-fadeIn,
          .animate-popIn,
          .animate-popSuccess,
          .animate-spin-reverse,
          .animate-shockwave,
          .animate-shimmerSweep,
          .animate-badgePop,
          .animate-particle {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}
