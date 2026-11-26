"use client";

import { useEffect, useRef, useState } from "react";
import { invite } from "@/config/invite";

/**
 * Floating music toggle (spec §5.9 [ADDITION]).
 *
 * Fixed bottom-right (16px inset; 24px ≥768px), 44×44 circle, 1px champagne
 * hairline on ivory/85 + backdrop-blur 4px, inline SVG note + two sound-wave
 * strokes (waves animate ONLY while playing). Editorial redesign styling.
 *
 * Graceful when the file is missing (it is at launch): the toggle renders
 * ONLY after the audio fires `canplaythrough`; on `error`/404 it renders
 * nothing at all (no dead UI). No autoplay — a click toggles play/pause.
 * `aria-label` + `aria-pressed`; all listeners cleaned up on unmount.
 */
export default function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onReady = () => setReady(true);
    const onError = () => {
      setFailed(true);
      setReady(false);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);

    audio.addEventListener("canplaythrough", onReady);
    audio.addEventListener("error", onError);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    return () => {
      audio.removeEventListener("canplaythrough", onReady);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch(() => {
        /* Autoplay policies / transient failures: stay paused, no crash. */
      });
    } else {
      audio.pause();
    }
  };

  return (
    <>
      {/* Single stable <audio> — stays mounted (hidden) so it is never
          remounted when the button appears, preserving loaded state. */}
      <audio ref={audioRef} src={invite.music.src} loop className="hidden" />

      {/* No track (failed/404 or not yet ready) → render nothing else (no dead UI). */}
      {!failed && ready && (
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause background music" : "Play background music"}
        aria-pressed={playing}
        title={playing ? "Pause music" : "Play music"}
        className="fixed right-4 bottom-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-champagne bg-ivory/85 text-ink shadow-[0_4px_16px_rgba(42,33,27,0.12)] backdrop-blur-[4px] transition-transform duration-150 active:scale-[.94] md:right-6 md:bottom-6"
      >
        <svg
          viewBox="0 0 44 44"
          className={`h-7 w-7 ${playing ? "mt-on" : ""}`}
          aria-hidden="true"
        >
          {/* Note */}
          <g fill="currentColor">
            <path d="M18.6 11.2 L29 9.4 v2.1 l-2.2 .36 v13.1 a5.4 5.4 0 1 1 -3.2 -4.93 Z" />
            <circle cx="17.9" cy="28.4" r="3.4" />
          </g>
          {/* Two sound-wave strokes — animate only while playing */}
          <g
            fill="none"
            stroke="var(--color-champagne)"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path className="mt-wave" d="M32.5 16.5 C 34.5 19.5, 34.5 24.5, 32.5 27.5" />
            <path className="mt-wave mt-wave-2" d="M36 13.5 C 39.5 18.5, 39.5 26.5, 36 30.5" />
          </g>
        </svg>

      </button>
      )}

      {/* Scoped keyframes (own file — globals.css is not editable here). */}
      <style>{`
        .mt-wave { transform-origin: center; transform-box: fill-box; }
        @keyframes mt-wave {
          0%, 100% { transform: scaleY(0.45); opacity: .35; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        .mt-on .mt-wave { animation: mt-wave 1s ease-in-out infinite; }
        .mt-on .mt-wave-2 { animation-delay: .22s; }
        @media (prefers-reduced-motion: reduce) {
          .mt-on .mt-wave { animation: none; opacity: .8; }
        }
      `}</style>
    </>
  );
}
