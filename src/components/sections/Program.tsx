"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { invite } from "@/config/invite";
import {
  revealPreset,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/**
 * Program (P3) — the ONE dark (night) section: bg-ink-deep, ivory text.
 *
 * Heading (tracked caps, champagne) + Cormorant title, then a VERTICAL
 * hairline timeline: a 1px champagne-soft line drawing down (scaleY,
 * origin top) with small hollow dots; rows = `invite.events` in
 * chronological order — time (Manrope caps, champagne), title (Cormorant
 * 28–36px, ivory), short note (≈0.7 ivory on ink-deep, AA ≈12:1).
 *
 * Motion (transform/opacity only, spec §7): rows stagger-reveal on scroll
 * (revealPreset, stagger .08), hairline draws on (1.2s); reduced-motion
 * settles rows and leaves the line fully drawn — static.
 */
export default function Program() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scope = ref.current;
        if (!scope) return;
        revealPreset(scope, ".p-item");
        const line = scope.querySelector(".p-line");
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              duration: 1.2,
              ease: "power2.out",
              scrollTrigger: {
                trigger: scope,
                start: "top 80%",
                markers: false,
                toggleActions: "play none none none",
              },
            }
          );
        }
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const scope = ref.current;
        if (!scope) return;
        settle(scope, ".p-item");
        const line = scope.querySelector(".p-line");
        if (line) gsap.set(line, { scaleY: 1, clearProps: "transform" });
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  return (
    <section id="program" ref={ref} className="section bg-ink-deep text-ivory">
      <div className="section-inner flex flex-col gap-8 py-20 md:gap-10 md:py-28">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="p-item font-sans text-[11px] uppercase tracking-[0.3em] text-champagne md:text-xs">
            The evening
          </span>
          <h2 className="p-item font-display text-4xl font-medium leading-tight md:text-5xl">
            Program
          </h2>
        </div>

        {/* Timeline — 1px champagne-soft hairline down the left, hollow
            dots on each row, generous vertical rhythm. */}
        <div className="relative mt-2">
          <span
            aria-hidden="true"
            className="p-line absolute left-[6px] top-1 h-full w-px origin-top bg-champagne/40 md:left-[7px]"
          />
          <ol className="space-y-10 md:space-y-12">
            {invite.events.map((event) => (
              <li
                key={event.id}
                className="p-item relative pl-8 md:pl-10"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-[3px] top-[6px] h-2 w-2 rounded-full border border-champagne bg-ink-deep md:left-[4px]"
                />
                <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-champagne md:text-xs">
                  {event.timeLabel}
                </p>
                <h3 className="mt-1 font-display text-[28px] leading-tight md:text-[36px]">
                  {event.title}
                </h3>
                <p className="mt-2 max-w-[46ch] font-sans text-sm leading-relaxed text-ivory/70">
                  {event.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
