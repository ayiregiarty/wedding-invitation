"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Heart } from "lucide-react";

export interface GreetingItem {
  id: string;
  name: string;
  relation: string;
  message: string;
  created_at: string;
}

const GREETINGS_PER_PAGE = 3;

function formatRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return "";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function GreetingsSection() {
  const [greetings, setGreetings] = useState<GreetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activePage, setActivePage] = useState(0);

  const [wishName, setWishName] = useState("");
  const [wishRelation, setWishRelation] = useState("");
  const [wishMessage, setWishMessage] = useState("");

  const loadGreetings = useCallback(async () => {
    try {
      const res = await fetch("/api/greetings", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load greetings.");
      setGreetings(data.greetings ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGreetings();
  }, [loadGreetings]);

  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => setSuccessMsg(null), 4000);
    return () => clearTimeout(timer);
  }, [successMsg]);

  const greetingPages = useMemo(() => {
    const pages: GreetingItem[][] = [];
    for (let i = 0; i < greetings.length; i += GREETINGS_PER_PAGE) {
      pages.push(greetings.slice(i, i + GREETINGS_PER_PAGE));
    }
    return pages;
  }, [greetings]);

  const totalPages = greetingPages.length;
  const safePageIndex = totalPages === 0 ? 0 : Math.min(activePage, totalPages - 1);
  const visibleGreetings = greetingPages[safePageIndex] ?? [];

  const handlePrevPage = () => {
    setActivePage((prev) => (prev <= 0 ? totalPages - 1 : prev - 1));
  };

  const handleNextPage = () => {
    setActivePage((prev) => (prev >= totalPages - 1 ? 0 : prev + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishName.trim() || !wishMessage.trim() || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/greetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: wishName.trim(),
          relation: wishRelation.trim() || "Wedding Guest",
          message: wishMessage.trim(),
        }),
      });

      const rawText = await res.text();
      let data: { error?: string; greeting?: GreetingItem } = {};

      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          throw new Error(
            `Server returned non-JSON (${res.status}): ${rawText.slice(0, 120)}`
          );
        }
      }

      if (!res.ok) {
        throw new Error(
          data.error || `Could not post your greeting (HTTP ${res.status}).`
        );
      }

      if (data.greeting) {
        setGreetings((prev) => [data.greeting!, ...prev]);
      } else {
        await loadGreetings();
      }

      setActivePage(0);
      setWishName("");
      setWishRelation("");
      setWishMessage("");
      setSuccessMsg("Thank you! Your greeting has been posted.");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to send greeting."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="px-6 py-16 bg-[#060b14] border-t border-white/10">
      <div className="text-center mb-8">
        <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
          Leave a Note
        </p>
        <h2 className="font-serif-editorial text-3xl text-white">
          Wedding Greetings
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#0b1629] border border-white/15 rounded-2xl p-5 space-y-3.5 mb-8"
      >
        {errorMsg && (
          <div className="bg-red-500/15 border border-red-400/30 text-red-200 text-xs rounded-xl px-3.5 py-2.5">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/15 border border-emerald-400/30 text-emerald-100 text-xs rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              {successMsg}
            </span>
            <button
              type="button"
              onClick={() => setSuccessMsg(null)}
              className="text-emerald-200/70 hover:text-emerald-100 text-[11px] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <input
          type="text"
          required
          value={wishName}
          onChange={(e) => setWishName(e.target.value)}
          placeholder="Your Name"
          className="w-full bg-[#050911] border border-white/15 focus:border-white rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
        />
        <input
          type="text"
          value={wishRelation}
          onChange={(e) => setWishRelation(e.target.value)}
          placeholder="Relation (e.g. College Friend, Family)"
          className="w-full bg-[#050911] border border-white/15 focus:border-white rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/40 outline-none"
        />
        <textarea
          rows={3}
          required
          value={wishMessage}
          onChange={(e) => setWishMessage(e.target.value)}
          placeholder="Write your prayers and best wishes for Eninta & Lukas..."
          className="w-full bg-[#050911] border border-white/15 focus:border-white rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-white/40 outline-none resize-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-white text-[#08101e] hover:bg-white/90 disabled:opacity-50 font-semibold text-xs tracking-[0.2em] uppercase py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Heart className="w-3.5 h-3.5" />
          {submitting ? "Sending..." : "Send Greeting"}
        </button>
      </form>

      {loading ? (
        <p className="text-xs text-white/50 text-center py-6">
          Loading greetings...
        </p>
      ) : greetings.length === 0 ? (
        <p className="text-xs text-white/50 text-center py-6">
          Be the first to leave a prayer and wish for Eninta &amp; Lukas.
        </p>
      ) : (
        <div className="space-y-5">
          {/* Active Slide (Max 5 Greetings) */}
          <div className="space-y-3">
            {visibleGreetings.map((item) => (
              <div
                key={item.id}
                className="bg-[#0b1526]/80 border border-white/10 rounded-xl p-4 space-y-1.5 transition-all duration-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-semibold text-white">
                      {item.name}
                    </h4>
                    <p className="text-[10px] text-white/50">{item.relation}</p>
                  </div>
                  <span className="text-[10px] text-white/40 shrink-0">
                    {formatRelativeTime(item.created_at)}
                  </span>
                </div>
                <p className="text-xs text-white/80 leading-relaxed pt-1">
                  {item.message}
                </p>
              </div>
            ))}
          </div>

          {/* Slideshow Controls & Pill Indicators (Shown when > 5 greetings) */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={handlePrevPage}
                aria-label="Previous greetings"
                className="w-8 h-8 rounded-full bg-[#0b1526] border border-white/20 text-white/80 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-2">
                {greetingPages.map((_, index) => {
                  const isActive = index === safePageIndex;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActivePage(index)}
                      aria-label={`Show greetings page ${index + 1}`}
                      aria-current={isActive ? "true" : "false"}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "w-6 bg-white"
                          : "w-2 bg-white/30 hover:bg-white/60"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNextPage}
                aria-label="Next greetings"
                className="w-8 h-8 rounded-full bg-[#0b1526] border border-white/20 text-white/80 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
