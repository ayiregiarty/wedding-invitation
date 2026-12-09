"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, RotateCcw, Sparkles } from "lucide-react";

interface HeroSectionProps {
  isActive: boolean;
  onReplayEnvelope: () => void;
}

export function HeroSection({ isActive, onReplayEnvelope }: HeroSectionProps) {
  const [revealText, setRevealText] = useState(false);

  useEffect(() => {
    if (!isActive) {
      setRevealText(false);
      return;
    }

    // Brief pause after reveal so the user sees the photo first
    const timer = setTimeout(() => {
      setRevealText(true);
    }, 650);

    return () => clearTimeout(timer);
  }, [isActive]);

  return (
    <>
      <section className="relative h-[100dvh] w-full flex flex-col justify-between items-center text-center px-6 py-12 overflow-hidden">
        {/* Pre-wedding Background Photo */}
        <div
          className={`absolute inset-0 bg-cover bg-center transition-transform duration-[7000ms] ease-out ${
            revealText ? "scale-100" : "scale-110"
          }`}
          style={{
            backgroundImage: `url('/images/background-2.jpg')`,
          }}
        />

        {/* Navy & Black Editorial Gradient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060b14]/80 via-[#0b192c]/45 to-[#08101e]" />

        {/* Top Header & Replay Envelope Trigger */}
        <div
          className={`relative z-10 w-full flex items-center justify-between transition-all duration-1000 ease-out delay-700 ${
            revealText ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
          }`}
        >
          <span className="text-[10px] tracking-[0.3em] uppercase text-white/75">
            Save The Date
          </span>
          <button
            type="button"
            onClick={onReplayEnvelope}
            className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-white/80 hover:text-white bg-black/40 border border-white/20 px-3 py-1.5 rounded-full backdrop-blur-md transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Envelope
          </button>
        </div>

        {/* Center Couple Title */}
        <div className="relative z-10 my-auto space-y-4 pt-12">
          <p
            className={`font-script-editorial text-4xl text-white/90 transition-all duration-1000 ease-out ${
              revealText ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
            }`}
          >
            The Wedding of
          </p>

          <div
            className={`space-y-1 transition-all duration-1000 ease-out delay-300 ${
              revealText ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
            }`}
          >
            <h1 className="font-serif-editorial text-4xl sm:text-[42px] font-medium tracking-wide text-white leading-tight">
              Eninta Berena
            </h1>
            <p className="font-serif-editorial italic text-2xl text-white/80">&amp;</p>
            <h1 className="font-serif-editorial text-4xl sm:text-[42px] font-medium tracking-wide text-white leading-tight">
              Lukas Tri Praptomo
            </h1>
          </div>

          <div
            className={`pt-4 flex items-center justify-center gap-3 transition-all duration-1000 ease-out delay-500 ${
              revealText ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
            }`}
          >
            <span className="h-[1px] w-10 bg-white/40" />
            <p className="text-xs tracking-[0.32em] uppercase text-white font-medium">
              23 January 2027
            </p>
            <span className="h-[1px] w-10 bg-white/40" />
          </div>
        </div>

        {/* Scroll Down Cue */}
        <a
          href="#countdown"
          className={`relative z-10 flex flex-col items-center gap-2 text-white/75 hover:text-white transition-all duration-1000 ease-out delay-1000 ${
            revealText ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
          }`}
        >
          <span className="text-[10px] tracking-[0.3em] uppercase">Scroll Down</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* Seamless Divider Quote */}
      <section className="px-8 py-14 bg-[#08101e] text-center border-t border-white/5">
        <Sparkles className="w-4 h-4 mx-auto mb-4 text-white/60" />
        <p className="font-serif-editorial italic text-lg leading-relaxed text-white/90">
          &ldquo;Together with our families, we joyfully invite you to share in the
          beginning of our forever.&rdquo;
        </p>
      </section>
    </>
  );
}