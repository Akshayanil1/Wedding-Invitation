"use client";

import { useEffect, useRef, useState } from "react";
import { invite } from "@/config/invite";

/**
 * Footer (P4) — ivory, top hairline.
 *
 * Centered stack: "C & P" monogram (Cormorant, champagne), names line
 * (Cormorant 24–32px), the config hashtag (Manrope caps, champagne —
 * deep champagne for AA contrast on ivory), then a "Share" pill:
 *   navigator.share({title, url}) when available; fallback = copy link
 *   via navigator.clipboard (try/catch), label switches to "Link copied"
 *   for 2s. Feedback is exposed through an aria-live="polite" region.
 * Small closing line: hairline + "28 · 02 · 2027" caps in ink-soft.
 * No social icons.
 */

// Derive "28 · 02 · 2027" from the configured date — never hardcoded.
function dateStamp(): string {
  const d = new Date(invite.wedding.dateISO);
  if (Number.isNaN(d.getTime())) return invite.wedding.label;
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const yy = d.getUTCFullYear();
  return `${dd} · ${mm} · ${yy}`;
}

export default function Footer() {
  const [status, setStatus] = useState<"idle" | "copied">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const flashCopied = () => {
    setStatus("copied");
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus("idle"), 2000);
  };

  const share = async () => {
    const url =
      typeof window !== "undefined" ? window.location.href : undefined;
    if (!url) return;
    const title = `${invite.couple.display} — Wedding`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User dismissed the share sheet — fall through to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flashCopied();
    } catch {
      // Clipboard unavailable (e.g. insecure origin) — silent no-op;
      // the label stays "Share" so no false feedback is announced.
    }
  };

  const label = status === "copied" ? "Link copied" : "Share";

  return (
    <footer className="border-t border-hairline bg-ivory">
      <div className="section-wide flex flex-col items-center gap-6 px-6 py-16 md:py-20">
        <span
          aria-hidden="true"
          className="font-display text-2xl italic text-champagne-deep md:text-3xl"
        >
          C&nbsp;&amp;&nbsp;P
        </span>
        <p className="text-center font-display text-[24px] leading-tight text-ink md:text-[32px]">
          {invite.couple.display}
        </p>
        <p className="font-sans text-[12px] uppercase tracking-[0.25em] text-[#8A6D3B] md:text-[13px]">
          {invite.couple.hashtag}
        </p>

        <button
          type="button"
          onClick={share}
          className="rounded-full border border-champagne px-7 py-2.5 font-sans text-[11px] uppercase tracking-[0.18em] text-[#8A6D3B] transition-colors duration-200 hover:bg-[#8A6D3B] hover:text-ivory md:text-xs"
        >
          {label}
        </button>

        {/* Live feedback region for screen readers (visually hidden). */}
        <span aria-live="polite" className="sr-only">
          {status === "copied" ? "Link copied to clipboard" : ""}
        </span>

        <div className="flex flex-col items-center gap-3 pt-2">
          <hr className="hairline w-16" />
          <span className="font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft">
            {dateStamp()}
          </span>
        </div>
      </div>
    </footer>
  );
}
