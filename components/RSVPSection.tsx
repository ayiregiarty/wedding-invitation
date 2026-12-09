"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MessageSquareHeart,
  QrCode,
  Send,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";

interface RsvpApiResponse {
  reservationId?: string;
  matched: boolean;
  pendingApproval?: boolean;
  attending?: boolean;
  approvedGuestsCount?: number;
  emailSent?: boolean;
  qrToken?: string | null;
  status?: "pending_review" | "confirmed" | "declined" | "checked_in";
  message: string;
  error?: string;
}

export function RsvpSection() {
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpStatus, setRsvpStatus] = useState<"attending" | "not_attending">("attending");
  const [greetingMessage, setGreetingMessage] = useState("");
  const [relation, setRelation] = useState("Wedding Guest");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<RsvpApiResponse | null>(null);

  // Supabase Realtime listener for live status updates (e.g. when bride approves/declines in /dashboard)
  useEffect(() => {
    const reservationId = result?.reservationId;
    if (!reservationId) return;

    const channel = supabaseBrowser
      .channel(`reservation-live-${reservationId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "reservations",
          filter: `id=eq.${reservationId}`,
        },
        (payload) => {
          const updated = payload.new as {
            status?: "pending_review" | "confirmed" | "declined" | "checked_in";
            qr_token?: string | null;
            guests_count?: number;
          };

          setResult((prev) => {
            if (!prev) return prev;
            if (updated.status === "confirmed") {
              return {
                ...prev,
                status: "confirmed",
                pendingApproval: false,
                matched: true,
                qrToken: updated.qr_token ?? prev.qrToken,
                approvedGuestsCount: updated.guests_count ?? prev.approvedGuestsCount,
                message:
                  "Your reservation has been approved by the bride and your QR pass is ready!",
              };
            }
            if (updated.status === "declined") {
              return {
                ...prev,
                status: "declined",
                pendingApproval: false,
                message: "Thank you for reaching out. This reservation request was declined.",
              };
            }
            return prev;
          });
        }
      )
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, [result?.reservationId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpEmail.trim() || submitting) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: rsvpName.trim(),
          email: rsvpEmail.trim(),
          attending: rsvpStatus === "attending",
          guestsCount: rsvpStatus === "attending" ? Number(rsvpGuests) : 0,
          message: greetingMessage.trim(),
          relation: relation.trim() || "Wedding Guest",
        }),
      });

      const data: RsvpApiResponse = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit RSVP.");
      }

      setResult(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setErrorMsg(null);
    setGreetingMessage("");
  };

  return (
    <section className="px-6 py-16 bg-[#08101e] border-t border-white/10">
      <div className="text-center mb-8">
        <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
          Kindly Respond
        </p>
        <h2 className="font-serif-editorial text-3xl text-white">RSVP</h2>
        <p className="text-xs text-white/70 mt-2">
          Please confirm your attendance before 10 January 2027
        </p>
      </div>

      {result ? (
        <div className="bg-[#050911] border border-white/20 rounded-2xl p-8 text-center space-y-4 shadow-xl">
          {result.status === "declined" ? (
            <XCircle className="w-12 h-12 text-rose-300 mx-auto" />
          ) : result.pendingApproval ? (
            <Clock className="w-12 h-12 text-amber-300 mx-auto animate-pulse" />
          ) : (
            <CheckCircle2 className="w-12 h-12 text-emerald-300 mx-auto" />
          )}

          <h3 className="font-serif-editorial text-2xl text-white">
            {result.status === "declined"
              ? "Response Recorded"
              : result.pendingApproval
                ? "Pending Bride Approval"
                : `Thank You, ${rsvpName}!`}
          </h3>

          <p className="text-xs text-white/75 leading-relaxed max-w-sm mx-auto">
            {result.message}
          </p>

          {result.matched && result.attending && (
            <div className="bg-[#0b1526] border border-white/10 rounded-xl p-4 text-left space-y-2 text-xs">
              <div className="flex items-center justify-between text-white/70">
                <span>Confirmed Guests</span>
                <span className="font-semibold text-white">
                  {result.approvedGuestsCount ?? Number(rsvpGuests)} pax
                </span>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Confirmation Email</span>
                <span className="font-medium text-white">
                  {result.emailSent ? `Sent to ${rsvpEmail}` : "Email optional (QR generated)"}
                </span>
              </div>
              {result.qrToken && (
                <div className="pt-2 border-t border-white/10 space-y-1">
                  <p className="text-[10px] uppercase tracking-wider text-white/50 flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5" />
                    QR Pass Token (for reception check-in)
                  </p>
                  <p className="font-mono text-[11px] text-emerald-200 break-all bg-[#050911] p-2 rounded-lg border border-white/10">
                    {result.qrToken}
                  </p>
                </div>
              )}
            </div>
          )}

          {result.pendingApproval && (
            <p className="text-[11px] text-amber-200/80 bg-amber-400/10 border border-amber-300/20 rounded-xl p-3">
              Live status active: keep this screen open while testing approval in{" "}
              <span className="font-mono">/dashboard</span> to watch it update in real time.
            </p>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white underline pt-2 cursor-pointer"
          >
            Submit Another Response
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-[#050911] border border-white/15 rounded-2xl p-6 space-y-4 shadow-xl"
        >
          {errorMsg && (
            <div className="bg-red-500/15 border border-red-400/30 text-red-200 text-xs rounded-xl p-3">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[10px] tracking-[0.2em] uppercase text-white/70">
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-[#0b1526] border border-white/15 focus:border-white rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder:text-white/35 outline-none transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] tracking-[0.2em] uppercase text-white/70">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={rsvpEmail}
                onChange={(e) => setRsvpEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#0b1526] border border-white/15 focus:border-white rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder:text-white/35 outline-none transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] tracking-[0.2em] uppercase text-white/70">
              Will You Attend?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRsvpStatus("attending")}
                className={`py-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  rsvpStatus === "attending"
                    ? "bg-white text-[#08101e] border-white font-semibold"
                    : "bg-[#0b1526] text-white/70 border-white/15 hover:border-white/40"
                }`}
              >
                Joyfully Accept
              </button>
              <button
                type="button"
                onClick={() => setRsvpStatus("not_attending")}
                className={`py-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                  rsvpStatus === "not_attending"
                    ? "bg-white text-[#08101e] border-white font-semibold"
                    : "bg-[#0b1526] text-white/70 border-white/15 hover:border-white/40"
                }`}
              >
                Regretfully Decline
              </button>
            </div>
          </div>

          {rsvpStatus === "attending" && (
            <div className="space-y-1.5">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-white/70">
                Number of Guests
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={rsvpGuests}
                  onChange={(e) => setRsvpGuests(e.target.value)}
                  className="w-full bg-[#0b1526] border border-white/15 focus:border-white rounded-xl pl-10 pr-4 py-3 text-xs text-white outline-none transition"
                >
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="space-y-1.5">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-white/70">
                Relation
              </label>
              <input
                type="text"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                placeholder="Friend, Family..."
                className="w-full bg-[#0b1526] border border-white/15 focus:border-white rounded-xl px-3.5 py-3 text-xs text-white placeholder:text-white/35 outline-none transition"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-white/70">
                Wishes &amp; Greetings
              </label>
              <div className="relative">
                <MessageSquareHeart className="w-4 h-4 text-white/40 absolute left-3.5 top-3.5" />
                <textarea
                  rows={2}
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  placeholder="Write your wishes for the couple..."
                  className="w-full bg-[#0b1526] border border-white/15 focus:border-white rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-white/35 outline-none transition resize-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-white text-[#08101e] hover:bg-white/90 disabled:opacity-60 font-semibold text-xs tracking-[0.22em] uppercase py-3.5 rounded-xl transition flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Checking Guest List...
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                Confirm RSVP
              </>
            )}
          </button>
        </form>
      )}
    </section>
  );
}
