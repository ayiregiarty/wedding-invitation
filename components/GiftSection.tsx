"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Eye, EyeOff, Gift } from "lucide-react";

const ACCOUNTS = [
  {
    bank: "BCA (Bank Central Asia)",
    number: "6801038279",
    holder: "Eninta Berena",
  },
  {
    bank: "BCA (Bank Central Asia)",
    number: "4730416909",
    holder: "Lukas Tri Praptomo",
  },
];

export function GiftSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  return (
    <section
      ref={sectionRef}
      className="relative px-6 py-16 bg-[#050911] text-center overflow-hidden"
    >
      <div
        className={`absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-out ${
          isVisible ? "opacity-70 scale-100" : "opacity-0 scale-105"
        }`}
        style={{
          backgroundImage: `url('/images/background-4.jpg')`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#08101e]/70 via-[#050911]/60 to-[#050911]/85" />

      <div className="relative z-10 space-y-6">
        {/* Section Header */}
        <div
          className={`transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-[#10223d] border border-white/15 flex items-center justify-center mx-auto mb-3">
            <Gift className="w-4 h-4 text-white" />
          </div>
          <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-1">
            Wedding Gift
          </p>
          <h2 className="font-serif-editorial text-3xl text-white">
            Give For Us
          </h2>
          <p className="text-xs text-white/70 leading-relaxed mt-3 max-w-xs mx-auto">
            Your presence and prayers are the greatest gifts we could ask for. However,
            should you wish to honor us with a token of love, you may view our details
            below:
          </p>
        </div>

        {/* Toggle Show / Hide Bank Details Button */}
        <div
          style={{ transitionDelay: "200ms" }}
          className={`transition-all duration-1000 ease-out ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <button
            type="button"
            onClick={() => setShowAccounts((prev) => !prev)}
            aria-expanded={showAccounts}
            className="inline-flex items-center gap-2 bg-white text-[#08101e] hover:bg-white/90 text-xs font-semibold tracking-[0.2em] uppercase px-6 py-3 rounded-full transition-all duration-300 active:scale-95 cursor-pointer shadow-lg"
          >
            {showAccounts ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Hide Account Details
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                Show Account Details
              </>
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                showAccounts ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Collapsible Bank Account Cards */}
        <div
          className={`grid transition-all duration-500 ease-out ${
            showAccounts
              ? "grid-rows-[1fr] opacity-100 pt-1"
              : "grid-rows-[0fr] opacity-0 pointer-events-none"
          }`}
        >
          <div className="overflow-hidden space-y-3.5 text-left">
            {ACCOUNTS.map((acc) => {
              const isCopied = copiedKey === acc.number;

              return (
                <div
                  key={acc.number}
                  className="bg-gradient-to-br from-[#0e1d36]/95 to-[#08101e]/95 backdrop-blur-sm border border-white/15 hover:border-white/25 rounded-2xl p-5 flex items-center justify-between gap-3 transition-colors duration-300"
                >
                  <div className="space-y-1">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-white/60">
                      {acc.bank}
                    </p>
                    <p className="font-mono text-base font-semibold tracking-wider text-white">
                      {acc.number}
                    </p>
                    <p className="text-xs text-white/80">a.n. {acc.holder}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(acc.number, acc.number)}
                    className={`shrink-0 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-lg transition-all duration-300 active:scale-95 cursor-pointer ${
                      isCopied
                        ? "bg-[#e8e3da] text-[#08101e] scale-105"
                        : "bg-white text-[#08101e] hover:bg-white/90"
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
