"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { invite } from "@/config/invite";
import {
  revealPreset,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/**
 * Note (P3) — the letter, ivory.
 *
 * Tracked-caps label ("Our note") → optional parents line (rendered ONLY
 * while `invite.parents` is non-empty — never blanks) → salutation lead-in
 * (Cormorant italic) → body (Cormorant Garamond, 20–23px / 1.6, max-w 62ch)
 * → closing names (Cormorant italic, deep champagne).
 *
 * Colour note: the bright champagne token (#B8955A) is ≈2.6:1 on ivory —
 * fails AA at every size — so the closing uses a deep champagne (#8A6D3B,
 * ≈4.5:1 on ivory) that reads as the same accent family.
 *
 * Motion (transform/opacity only, spec §7): revealPreset (scroll reveal,
 * stagger .08) on enter; reduced-motion settles to final state.
 */
export default function Note() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (ref.current) revealPreset(ref.current, ".n-item");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (ref.current) settle(ref.current, ".n-item");
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  const parents = invite.parents.trim();

  return (
    <section
      id="note"
      ref={ref}
      className="grain flex items-center px-6 py-20 md:py-28"
    >
      <div className="section-inner flex flex-col items-center gap-6 text-center md:gap-8">
        <span className="n-item font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
          Our note
        </span>

        {parents && (
          <p className="n-item max-w-[48ch] font-sans text-[11px] uppercase leading-relaxed tracking-[0.2em] text-ink-soft md:text-xs">
            {parents}
          </p>
        )}

        <p className="n-item font-display text-2xl italic leading-snug text-ink md:text-[28px]">
          {invite.letter.salutation}
        </p>

        <p className="n-item max-w-[62ch] font-display text-[20px] leading-[1.6] text-ink md:text-[23px]">
          {invite.letter.body}
        </p>

        <p className="n-item font-display text-2xl italic md:text-[28px] text-[#8A6D3B]">
          {invite.letter.closing}
        </p>
      </div>
    </section>
  );
}
