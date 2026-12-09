"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Send, User, Users } from "lucide-react";

export function RsvpSection() {
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpStatus, setRsvpStatus] = useState<"attending" | "not_attending">("attending");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpEmail.trim()) return;
    setRsvpSubmitted(true);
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

      {rsvpSubmitted ? (
        <div className="bg-[#050911] border border-white/20 rounded-2xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-white mx-auto" />
          <h3 className="font-serif-editorial text-2xl text-white">
            Thank You, {rsvpName}!
          </h3>
          <p className="text-xs text-white/75 leading-relaxed">
            Your RSVP confirmation has been recorded and a copy has been sent to{" "}
            <span className="text-white font-medium underline">{rsvpEmail}</span>.
          </p>
          <button
            type="button"
            onClick={() => setRsvpSubmitted(false)}
            className="text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white underline pt-2 cursor-pointer"
          >
            Update Response
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-[#050911] border border-white/15 rounded-2xl p-6 space-y-4 shadow-xl"
        >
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

          <button
            type="submit"
            className="w-full bg-white text-[#08101e] hover:bg-white/90 font-semibold text-xs tracking-[0.22em] uppercase py-3.5 rounded-xl transition flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Confirm RSVP
          </button>
        </form>
      )}
    </section>
  );
}
