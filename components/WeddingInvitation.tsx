"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  Gift,
  Copy,
  Check,
  Send,
  Heart,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Mail,
  User,
  Users,
  CheckCircle2,
} from "lucide-react";

interface GreetingItem {
  id: string;
  name: string;
  relation: string;
  message: string;
  timestamp: string;
}

const INITIAL_GREETINGS: GreetingItem[] = [
  {
    id: "1",
    name: "Clara & Daniel",
    relation: "Friends of the Bride",
    message:
      "Wishing Eninta and Lukas a lifetime filled with endless laughter, patience, and deep love. Counting down the days to celebrate with you both!",
    timestamp: "2 days ago",
  },
  {
    id: "2",
    name: "Michael Santoso",
    relation: "Colleague of the Groom",
    message:
      "Congratulations brother! May your marriage be blessed with joy, harmony, and wonderful adventures together.",
    timestamp: "5 days ago",
  },
];

export default function WeddingInvitation() {
  // Envelope Video States
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [envelopeState, setEnvelopeState] = useState<"closed" | "opening" | "opened">("closed");
  const [showContent, setShowContent] = useState(false);

  // Countdown State (Target: 23 January 2027, 10:00:00 WIB)
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Gift Copy State
  const [copiedBank, setCopiedBank] = useState<string | null>(null);

  // RSVP States
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpStatus, setRsvpStatus] = useState<"attending" | "not_attending">("attending");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Greetings States
  const [greetings, setGreetings] = useState<GreetingItem[]>(INITIAL_GREETINGS);
  const [wishName, setWishName] = useState("");
  const [wishRelation, setWishRelation] = useState("");
  const [wishMessage, setWishMessage] = useState("");

  // Countdown Effect
  useEffect(() => {
    const targetDate = new Date("2027-01-23T10:00:00+07:00").getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const distance = targetDate - now;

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

  // Handle Envelope Tap
  const handleOpenEnvelope = () => {
    if (envelopeState !== "closed") return;
    setEnvelopeState("opening");

    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {
        // Fallback if autoplay restriction interferes
        setEnvelopeState("opened");
        setShowContent(true);
      });
    }
  };

  // Monitor video timestamp so content fades in smoothly right when envelope opens (~3.4s)
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    if (videoRef.current.currentTime >= 3.4 && !showContent) {
      setShowContent(true);
    }
  };

  const handleVideoEnded = () => {
    setEnvelopeState("opened");
    setShowContent(true);
  };

  const handleReplayEnvelope = () => {
    setShowContent(false);
    setEnvelopeState("closed");
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  // Copy Account Number Helper
  const handleCopy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(label);
    setTimeout(() => setCopiedBank(null), 2200);
  };

  // RSVP Submit
  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim() || !rsvpEmail.trim()) return;
    setRsvpSubmitted(true);
  };

  // Greeting Submit
  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishName.trim() || !wishMessage.trim()) return;

    const newItem: GreetingItem = {
      id: Date.now().toString(),
      name: wishName.trim(),
      relation: wishRelation.trim() || "Wedding Guest",
      message: wishMessage.trim(),
      timestamp: "Just now",
    };

    setGreetings([newItem, ...greetings]);
    setWishName("");
    setWishRelation("");
    setWishMessage("");
  };

  return (
    /* Outer Desktop Wrapper: Keeps desktop locked to mobile width with ambient dark navy backdrop */
    <div className="min-h-screen w-full bg-[#04070d] flex justify-center items-start relative overflow-x-hidden">
      {/* Subtle Desktop Ambient Glow */}
      <div
        className="hidden sm:block fixed inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 30%, #162b49 0%, #04070d 70%)`,
        }}
      />

      {/* Mobile-Sized App Container (Max 430px even on Desktop) */}
      <main className="relative w-full max-w-[430px] min-h-screen bg-[#08101e] shadow-[0_0_60px_rgba(0,0,0,0.85)] border-x border-white/10 overflow-hidden">
        {/* =========================================================
            STAGE 1: OPENING ENVELOPE VIDEO LAYER
           ========================================================= */}
        <div
          className={`fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-[100dvh] z-50 transition-opacity duration-1000 ${
            showContent ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <video
            ref={videoRef}
            src="/images/opening-envelope.mp4"
            playsInline
            muted
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            className="w-full h-full object-cover"
          />

          {/* Interactive Tap Overlay on Wax Seal when closed */}
          {envelopeState === "closed" && (
            <button
              onClick={handleOpenEnvelope}
              aria-label="Open Wedding Invitation"
              className="absolute inset-0 w-full h-full flex flex-col items-center justify-between py-14 px-6 bg-black/15 hover:bg-black/5 transition-colors cursor-pointer group"
            >
              {/* Top Minimalist Header */}
              <div className="text-center space-y-1.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                <p className="text-[10px] tracking-[0.35em] uppercase text-white/80">
                  The Wedding Invitation
                </p>
                <h1 className="font-serif-editorial text-2xl tracking-wider text-white">
                  Eninta &amp; Lukas
                </h1>
              </div>

              {/* Center Wax Seal Pulse Hotspot */}
              <div className="relative flex items-center justify-center">
                <span className="absolute w-24 h-24 rounded-full border border-white/50 animate-ping opacity-60" />
                <span className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-[1px] border border-white/40 flex items-center justify-center group-hover:scale-105 transition-transform" />
              </div>

              {/* Bottom Prompt */}
              <div className="text-center space-y-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                <p className="text-xs tracking-[0.28em] uppercase text-white font-medium">
                  Tap the Seal to Open
                </p>
                <p className="text-[11px] text-white/70 tracking-widest">23 . 01 . 2027</p>
              </div>
            </button>
          )}
        </div>

        {/* =========================================================
            STAGE 2: SEAMLESS SCROLLABLE INVITATION CONTENT
           ========================================================= */}
        <div
          className={`transition-opacity duration-1000 ${
            showContent ? "opacity-100" : "opacity-0 h-[100dvh] overflow-hidden"
          }`}
        >
          {/* ---------------------------------------------------------
              1. HOMEPAGE / HERO SECTION
             --------------------------------------------------------- */}
          <section className="relative h-[100dvh] w-full flex flex-col justify-between items-center text-center px-6 py-12 overflow-hidden">
            {/* Pre-wedding Background Photo */}
            <div
              className="absolute inset-0 bg-cover bg-center scale-105 transition-transform duration-[12s] ease-out"
              style={{
                backgroundImage: `url('/images/background-1.jpg')`,
              }}
            />
            {/* Navy & Black Editorial Gradient Vignette */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#060b14]/80 via-[#0b192c]/45 to-[#08101e]" />

            {/* Top Header & Replay Envelope Trigger */}
            <div className="relative z-10 w-full flex items-center justify-between">
              <span className="text-[10px] tracking-[0.3em] uppercase text-white/75">
                Save The Date
              </span>
              <button
                onClick={handleReplayEnvelope}
                className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-white/80 hover:text-white bg-black/40 border border-white/20 px-3 py-1.5 rounded-full backdrop-blur-md transition"
              >
                <RotateCcw className="w-3 h-3" />
                Envelope
              </button>
            </div>

            {/* Center / Lower Couple Title */}
            <div className="relative z-10 my-auto space-y-4 pt-12">
              <p className="font-script-editorial text-4xl text-white/90">
                The Wedding of
              </p>
              <div className="space-y-1">
                <h1 className="font-serif-editorial text-4xl sm:text-[42px] font-medium tracking-wide text-white leading-tight">
                  Eninta Berena
                </h1>
                <p className="font-serif-editorial italic text-2xl text-white/80">&amp;</p>
                <h1 className="font-serif-editorial text-4xl sm:text-[42px] font-medium tracking-wide text-white leading-tight">
                  Lukas Tri Praptomo
                </h1>
              </div>

              <div className="pt-4 flex items-center justify-center gap-3">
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
              className="relative z-10 flex flex-col items-center gap-2 text-white/75 hover:text-white transition"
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

          {/* ---------------------------------------------------------
              2. COUNTDOWN TO THE DATE
             --------------------------------------------------------- */}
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

            {/* 4-Box Navy & White Countdown Grid */}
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

          {/* ---------------------------------------------------------
              3. LOCATION OF THE WEDDING
             --------------------------------------------------------- */}
          <section className="relative px-6 py-16 bg-[#060b14] text-center">
            {/* Subtle Dummy Photo Backdrop */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-15"
              style={{
                backgroundImage: `url('/images/remaja-kuring.jpeg')`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#060b14] via-transparent to-[#08101e]" />

            <div className="relative z-10">
              <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
                Venue &amp; Directions
              </p>
              <h2 className="font-serif-editorial text-3xl text-white mb-8">
                Wedding Location
              </h2>

              <div className="bg-[#0b1629]/90 backdrop-blur-md border border-white/15 rounded-2xl p-6 space-y-5 shadow-2xl">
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

                {/* Stylized Dark Map Preview Card */}
                <div className="relative h-36 w-full rounded-xl overflow-hidden border border-white/15 bg-[#050911]">
                  <img
                    src="/images/remaja-kuring-2.png"
                    alt="Venue Map Preview"
                    className="w-full h-full object-cover opacity-50 grayscale contrast-125"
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
            </div>
          </section>

          {/* ---------------------------------------------------------
              4. TIMELINE OF THE WEDDING
             --------------------------------------------------------- */}
          <section className="px-6 py-16 bg-[#08101e]">
            <div className="text-center mb-10">
              <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
                Order of Events
              </p>
              <h2 className="font-serif-editorial text-3xl text-white">
                Wedding Timeline
              </h2>
            </div>

            <div className="relative pl-6 border-l border-white/20 space-y-8 ml-3">
              {[
                {
                  time: "09:00 AM",
                  title: "Holy Matrimony",
                  desc: "Sacred vows exchange in the presence of immediate family and closest loved ones.",
                },
                {
                  time: "10:30 AM - 12:00 PM",
                  title: "Wedding Reception & Lunch",
                  desc: "Warm welcome, celebratory toast, and curated dining experience at Remaja Kuring.",
                },
              ].map((event, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline Node */}
                  <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-white ring-4 ring-[#08101e]" />

                  <div className="bg-[#050911] border border-white/10 rounded-xl p-5 space-y-2">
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
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ---------------------------------------------------------
              5. GIVE FOR US (WEDDING GIFT)
             --------------------------------------------------------- */}
          <section className="relative px-6 py-16 bg-[#050911] text-center overflow-hidden">
            {/* Dummy Floral/Editorial Photo Accent */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-10"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80')`,
              }}
            />

            <div className="relative z-10 space-y-6">
              <div>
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
                  should you wish to honor us with a token of love, you may do so below:
                </p>
              </div>

              {/* Bank Account Cards */}
              <div className="space-y-3.5 text-left">
                {[
                  {
                    bank: "BCA (Bank Central Asia)",
                    number: "8820192834",
                    holder: "Eninta Berena",
                  },
                  {
                    bank: "Bank Mandiri",
                    number: "1240098127345",
                    holder: "Lukas Tri Praptomo",
                  },
                ].map((acc) => (
                  <div
                    key={acc.bank}
                    className="bg-gradient-to-br from-[#0e1d36] to-[#08101e] border border-white/15 rounded-2xl p-5 flex items-center justify-between gap-3"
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
                      onClick={() => handleCopy(acc.bank, acc.number)}
                      className="shrink-0 flex items-center gap-1.5 bg-white text-[#08101e] hover:bg-white/90 text-[11px] font-semibold uppercase tracking-wider px-3.5 py-2 rounded-lg transition cursor-pointer"
                    >
                      {copiedBank === acc.bank ? (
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
                ))}
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------
              6. RSVP (WITH REQUIRED EMAIL INPUT)
             --------------------------------------------------------- */}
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
                  onClick={() => setRsvpSubmitted(false)}
                  className="text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white underline pt-2"
                >
                  Update Response
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleRsvpSubmit}
                className="bg-[#050911] border border-white/15 rounded-2xl p-6 space-y-4 shadow-xl"
              >
                {/* Full Name */}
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

                {/* Email Address (Required as requested) */}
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

                {/* Attendance Toggle */}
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

                {/* Number of Guests */}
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

          {/* ---------------------------------------------------------
              7. GREETINGS & WISHES WALL
             --------------------------------------------------------- */}
          <section className="px-6 py-16 bg-[#060b14] border-t border-white/10">
            <div className="text-center mb-8">
              <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
                Leave a Note
              </p>
              <h2 className="font-serif-editorial text-3xl text-white">
                Wedding Greetings
              </h2>
            </div>

            {/* Greeting Submission Form */}
            <form
              onSubmit={handleWishSubmit}
              className="bg-[#0b1629] border border-white/15 rounded-2xl p-5 space-y-3.5 mb-8"
            >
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
                className="w-full bg-white text-[#08101e] hover:bg-white/90 font-semibold text-xs tracking-[0.2em] uppercase py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" />
                Send Greeting
              </button>
            </form>

            {/* Greetings Feed */}
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {greetings.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#0b1526]/80 border border-white/10 rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-white">{item.name}</h4>
                      <p className="text-[10px] text-white/50">{item.relation}</p>
                    </div>
                    <span className="text-[10px] text-white/40">{item.timestamp}</span>
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed pt-1">
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ---------------------------------------------------------
              CLOSING FOOTER
             --------------------------------------------------------- */}
          <footer className="relative px-6 py-16 bg-[#04070d] text-center border-t border-white/10 overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-20"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=900&q=80')`,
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
        </div>
      </main>
    </div>
  );
}
