"use client";

import React, { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

const TARGET_DATE = new Date("2027-01-23T10:00:00+07:00").getTime();

export function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateTimer = () => {
      const distance = TARGET_DATE - Date.now();

      if (distance <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="countdown"
      className="relative px-6 py-16 bg-gradient-to-b from-[#08101e] via-[#0d1b30] to-[#060b14] text-center"
    >
      <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
        Counting The Days
      </p>
      <h2 className="font-serif-editorial text-3xl text-white mb-2">
        Saturday, 23 January 2027
      </h2>
      <p className="text-xs text-white/70 tracking-widest uppercase mb-8">
        09:00 AM WIB Onwards
      </p>

      <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto mb-8">
        {[
          { label: "Days", value: timeLeft.days },
          { label: "Hours", value: timeLeft.hours },
          { label: "Mins", value: timeLeft.minutes },
          { label: "Secs", value: timeLeft.seconds },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-[#050911]/90 border border-white/15 rounded-xl py-4 px-2 shadow-lg"
          >
            <div className="font-serif-editorial text-3xl font-semibold text-white">
              {String(item.value).padStart(2, "0")}
            </div>
            <div className="text-[9px] tracking-[0.22em] uppercase text-white/60 mt-1">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      <a
        href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Eninta+%26+Lukas&dates=20270123T020000Z/20270123T080000Z&details=We+are+getting+married!&location=Grand+Ballroom+Hotel+Jakarta"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-white text-[#08101e] hover:bg-white/90 text-xs font-semibold tracking-[0.2em] uppercase px-6 py-3.5 rounded-full transition shadow-md"
      >
        <Calendar className="w-3.5 h-3.5" />
        Save to Calendar
      </a>
    </section>
  );
}
