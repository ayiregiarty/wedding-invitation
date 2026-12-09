"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Shirt } from "lucide-react";

const DRESS_CODE_COLORS = [
  { name: "Maroon", hex: "#72131b" },
  { name: "Midnight Navy", hex: "#122136" },
  { name: "Olive Moss", hex: "#353d26" },
  { name: "Warm Ivory", hex: "#e8e3da" },
];

export function LocationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative px-6 py-16 bg-[#060b14] text-center overflow-hidden"
    >
      <div
        className={`absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-out ${
          isVisible ? "opacity-15 scale-100" : "opacity-0 scale-105"
        }`}
        style={{
          backgroundImage: `url('/images/remaja-kuring.jpeg')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060b14] via-transparent to-[#08101e]" />

      <div className="relative z-10 space-y-6">
        {/* Section Header */}
        <div
          className={`transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
            Venue &amp; Attire
          </p>
          <h2 className="font-serif-editorial text-3xl text-white">
            Wedding Location
          </h2>
        </div>

        {/* Venue Card */}
        <div
          style={{ transitionDelay: "180ms" }}
          className={`bg-[#0b1629]/90 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-5 shadow-2xl transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
        >
          <div className="w-11 h-11 rounded-full bg-white text-[#08101e] flex items-center justify-center mx-auto">
            <MapPin className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h3 className="font-serif-editorial text-2xl text-white">
              Remaja Kuring, Serpong
            </h3>
            <p className="text-xs text-white/75 leading-relaxed">
              Jl. Ciater Bar. No.27, Ciater, Kec. Serpong
              <br />
              Kota Tangerang Selatan, Banten 15310
            </p>
          </div>

          <div className="relative h-36 w-full rounded-xl overflow-hidden border border-white/15 bg-[#050911] group">
            <img
              src="/images/remaja-kuring-2.png"
              alt="Venue Map Preview"
              className="w-full h-full object-cover opacity-50 grayscale contrast-125 transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-[#08101e]/40 flex items-center justify-center">
              <span className="bg-black/80 text-white text-[10px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full border border-white/20 flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-white" />
                Main Atrium
              </span>
            </div>
          </div>

          <a
            href="https://maps.app.goo.gl/PDrw3M5m1Q2biLYz7"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-white text-[#08101e] hover:bg-white/90 text-xs font-semibold tracking-[0.2em] uppercase py-3.5 rounded-xl transition"
          >
            <MapPin className="w-3.5 h-3.5" />
            Open Google Maps
          </a>
        </div>

        {/* Dress Code Card */}
        <div
          style={{ transitionDelay: "360ms" }}
          className={`bg-[#0b1629]/90 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-5 shadow-2xl transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-[#10223d] border border-white/15 text-white flex items-center justify-center mx-auto">
            <Shirt className="w-4 h-4" />
          </div>

          <div className="space-y-1.5">
            <p className="text-[10px] tracking-[0.3em] uppercase text-white/60">
              Dress Code
            </p>
            <h3 className="font-serif-editorial text-2xl text-white">
              Formal &amp; Semi-Formal
            </h3>
            <p className="text-xs text-white/70 leading-relaxed max-w-xs mx-auto">
              We kindly invite our guests to wear attire inspired by our wedding color palette:
            </p>
          </div>

          {/* 4 Color Swatches */}
          <div className="grid grid-cols-4 gap-3 pt-1">
            {DRESS_CODE_COLORS.map((color, idx) => (
              <div
                key={color.name}
                style={{ transitionDelay: `${idx * 100 + 500}ms` }}
                className={`flex flex-col items-center gap-2 transition-all duration-700 ease-out ${
                  isVisible
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-75 translate-y-2"
                }`}
              >
                <span
                  className="w-12 h-12 rounded-full border border-white/25 shadow-inner ring-4 ring-white/5"
                  style={{ backgroundColor: color.hex }}
                  aria-label={color.name}
                />
                <span className="text-[10px] tracking-wider text-white/75 leading-tight">
                  {color.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
