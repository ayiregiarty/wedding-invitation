"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";

export interface GreetingItem {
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

export function GreetingsSection() {
  const [greetings, setGreetings] = useState<GreetingItem[]>(INITIAL_GREETINGS);
  const [wishName, setWishName] = useState("");
  const [wishRelation, setWishRelation] = useState("");
  const [wishMessage, setWishMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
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
  );
}
