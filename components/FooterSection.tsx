"use client";

import React from "react";

export function FooterSection() {
  return (
    <footer className="relative px-6 py-16 bg-[#04070d] text-center border-t border-white/10 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center "
        style={{
          backgroundImage: `url('/images/background-3.jpg')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#04070d] via-[#04070d]/85 to-[#060b14]" />

      <div className="relative z-10 space-y-3">
        <p className="text-[10px] tracking-[0.3em] uppercase text-white/60">
          We Look Forward to Celebrating With You
        </p>
        <h2 className="font-serif-editorial text-3xl text-white">
          Eninta &amp; Lukas
        </h2>
        <p className="text-xs tracking-[0.25em] text-white/75">23 JANUARY 2027</p>
        <div className="pt-6">
          <p className="text-[10px] text-white/40 tracking-widest uppercase">
            Made with Love
          </p>
        </div>
      </div>
    </footer>
  );
}
