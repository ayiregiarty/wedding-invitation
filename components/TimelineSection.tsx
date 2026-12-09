"use client";

import React, { useEffect, useRef, useState } from "react";
import { Clock, MapPin } from "lucide-react";

const EVENTS = [
  {
    time: "08:00 - 09:00 AM",
    title: "Holy Matrimony",
    desc: "Sacred vows exchange in the presence of immediate family and closest loved ones.",
    spot: "Main Chapel / Atrium",
  },
  {
    time: "09:30 AM - 12:00 PM",
    title: "Wedding Reception & Lunch",
    desc: "Warm welcome, celebratory toast, and curated dining experience at Remaja Kuring.",
    spot: "Main Dining Hall, Remaja Kuring",
  },
];

export function TimelineSection() {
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
      { threshold: 0.25 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="px-6 py-16 bg-[#08101e] overflow-hidden">
      {/* Section Header */}
      <div
        className={`text-center mb-10 transition-all duration-1000 ease-out ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        }`}
      >
        <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
          Order of Events
        </p>
        <h2 className="font-serif-editorial text-3xl text-white">
          Wedding Timeline
        </h2>
      </div>

      {/* Timeline Wrapper */}
      <div className="relative pl-6 space-y-6 ml-3">
        {/* Seamless Vertical Line Draw */}
        <div
          className={`absolute left-0 top-3 bottom-3 w-[1px] bg-gradient-to-b from-white/50 via-white/25 to-transparent origin-top transition-transform duration-1000 ease-out delay-200 ${
            isVisible ? "scale-y-100" : "scale-y-0"
          }`}
        />

        {EVENTS.map((event, idx) => (
          <div
            key={event.title}
            style={{ transitionDelay: `${idx * 250 + 300}ms` }}
            className={`relative transition-all duration-1000 ease-out ${
              isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-5"
            }`}
          >
            {/* Timeline Node */}
            <span
              style={{ transitionDelay: `${idx * 250 + 400}ms` }}
              className={`absolute -left-[31px] top-6 w-3.5 h-3.5 rounded-full bg-white ring-4 ring-[#08101e] transition-transform duration-700 ease-out ${
                isVisible ? "scale-100" : "scale-0"
              }`}
            />

            {/* Event Card */}
            <div className="bg-[#050911]/90 border border-white/10 hover:border-white/25 rounded-xl p-5 space-y-2.5 transition-colors duration-500">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.2em] uppercase text-white/80 bg-[#10223d] px-3 py-1 rounded-full">
                <Clock className="w-3 h-3" />
                {event.time}
              </div>

              <h3 className="font-serif-editorial text-2xl text-white">
                {event.title}
              </h3>

              <p className="text-xs text-white/70 leading-relaxed">
                {event.desc}
              </p>

              <div className="pt-1 flex items-center gap-1.5 text-[11px] text-white/55">
                <MapPin className="w-3 h-3 shrink-0" />
                <span>{event.spot}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
