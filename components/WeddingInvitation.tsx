"use client";

import React, { useRef, useState } from "react";
import { EnvelopeOverlay } from "./EnvelopeOverlay";
import { HeroSection } from "./HeroSection";
import { CountdownSection } from "./CountdownSection";
import { LocationSection } from "./LocationSection";
import { TimelineSection } from "./TimelineSection";
import { GiftSection } from "./GiftSection";
import { RsvpSection } from "./RSVPSection";
import { GreetingsSection } from "./GreetingSection";
import { FooterSection } from "./FooterSection";
import { GallerySection } from "./GallerySection";
import {
  BackgroundMusic,
  type BackgroundMusicHandle,
} from "./BackgroundMusic";

export default function WeddingInvitation() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const musicRef = useRef<BackgroundMusicHandle | null>(null);
  const [envelopeState, setEnvelopeState] = useState<
    "closed" | "opening" | "opened"
  >("closed");
  const [showContent, setShowContent] = useState(false);

  const revealInvitationAndMusic = () => {
    setShowContent(true);
    musicRef.current?.play();
  };

  const handleOpenEnvelope = () => {
    if (envelopeState !== "closed") return;
    setEnvelopeState("opening");

    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {
        setEnvelopeState("opened");
        revealInvitationAndMusic();
      });
    } else {
      setEnvelopeState("opened");
      revealInvitationAndMusic();
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    if (videoRef.current.currentTime >= 3.0 && !showContent) {
      revealInvitationAndMusic();
    }
  };

  const handleVideoEnded = () => {
    setEnvelopeState("opened");
    if (!showContent) {
      revealInvitationAndMusic();
    }
  };

  const handleReplayEnvelope = () => {
    musicRef.current?.pause();
    setShowContent(false);
    setEnvelopeState("closed");
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#04070d] flex justify-center items-start relative overflow-x-hidden">
      <div
        className="hidden sm:block fixed inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 30%, #162b49 0%, #04070d 70%)`,
        }}
      />

      <main className="relative w-full max-w-[430px] min-h-screen bg-[#08101e] shadow-[0_0_60px_rgba(0,0,0,0.85)] border-x border-white/10 overflow-hidden">
        <EnvelopeOverlay
          videoRef={videoRef}
          isClosed={envelopeState === "closed"}
          isHidden={showContent}
          onOpen={handleOpenEnvelope}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
        />

        <div
          className={`transition-opacity duration-1000 ${
            showContent ? "opacity-100" : "opacity-0 h-[100dvh] overflow-hidden"
          }`}
        >
          <HeroSection
            isActive={showContent}
            onReplayEnvelope={handleReplayEnvelope}
          />
          <CountdownSection />
          <GallerySection />
          <LocationSection />
          <TimelineSection />
          <GiftSection />
          <RsvpSection />
          <GreetingsSection />
          <FooterSection />
        </div>

        <BackgroundMusic ref={musicRef} src="/audio/bensound-love.mp3" volume={0.3} />
      </main>
    </div>
  );
}
