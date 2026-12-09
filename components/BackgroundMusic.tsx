"use client";

import React, {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

export interface BackgroundMusicHandle {
  play: () => void;
  pause: () => void;
}

interface BackgroundMusicProps {
  ref?: React.Ref<BackgroundMusicHandle>;
  src?: string;
  volume?: number;
}

export function BackgroundMusic({
  ref,
  src = "/audio/wedding-song.mp3",
  volume = 0.5,
}: BackgroundMusicProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.min(1, Math.max(0, volume));
  }, [volume]);

  const startMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch((err) => {
        console.error("Audio playback failed:", err);
        setIsPlaying(false);
      });
  };

  const pauseMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  };

  useImperativeHandle(ref, () => ({
    play: startMusic,
    pause: pauseMusic,
  }));

  const toggleMusic = () => {
    if (isPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  };

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseMusic();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        preload="auto"
        onError={(e) =>
          console.error("Audio file load error:", e.currentTarget.error)
        }
      />

      <button
        type="button"
        onClick={toggleMusic}
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#0b1629]/90 border border-white/20 px-3.5 py-2.5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur-md hover:border-white/40 transition cursor-pointer"
      >
        {isPlaying ? (
          <>
            <Volume2 className="w-4 h-4 text-white animate-pulse" />
            <Pause className="w-3.5 h-3.5 text-white/75" />
          </>
        ) : (
          <>
            <VolumeX className="w-4 h-4 text-white/60" />
            <Play className="w-3.5 h-3.5 text-white/75" />
          </>
        )}
      </button>
    </>
  );
}
