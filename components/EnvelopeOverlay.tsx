"use client";

import React from "react";

interface EnvelopeOverlayProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isClosed: boolean;
  isHidden: boolean;
  onOpen: () => void;
  onTimeUpdate: () => void;
  onEnded: () => void;
}

export function EnvelopeOverlay({
  videoRef,
  isClosed,
  isHidden,
  onOpen,
  onTimeUpdate,
  onEnded,
}: EnvelopeOverlayProps) {
  return (
    <div
      className={`fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-[100dvh] z-50 transition-opacity duration-1000 ${
        isHidden ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <video
        ref={videoRef}
        src="/images/opening-envelope-2.mp4"
        playsInline
        muted
        preload="auto"
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        className="w-full h-full object-cover"
      />

      {isClosed && (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open Wedding Invitation"
          className="absolute inset-0 w-full h-full flex flex-col items-center justify-between py-14 px-6 bg-black/15 hover:bg-black/5 transition-colors cursor-pointer group"
        >
          <div className="text-center space-y-1.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            <p className="text-[10px] tracking-[0.35em] uppercase text-white/80">
              The Wedding Invitation
            </p>
            <h1 className="font-serif-editorial text-2xl tracking-wider text-white">
              Eninta &amp; Lukas
            </h1>
          </div>

          <div className="relative flex items-center justify-center">
            <span className="absolute w-24 h-24 rounded-full border border-white/50 animate-ping opacity-60" />
            <span className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-[1px] border border-white/40 flex items-center justify-center group-hover:scale-105 transition-transform" />
          </div>

          <div className="text-center space-y-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            <p className="text-xs tracking-[0.28em] uppercase text-white font-medium">
              Tap the Seal to Open
            </p>
            <p className="text-[11px] text-white/70 tracking-widest">23 . 01 . 2027</p>
          </div>
        </button>
      )}
    </div>
  );
}