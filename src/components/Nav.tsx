"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { invite } from "@/config/invite";
import MusicToggle from "@/components/MusicToggle";

/**
 * Nav (P2) — sticky post-hero bar.
 *
 * Fixed top bar, 56px tall: ivory/85 + backdrop-blur, 1px bottom hairline.
 * Hidden (translateY(-100%)) until the viewport has scrolled past ~80% of
 * the hero, then slides in (transform-only tween); reduced-motion →
 * instant show/hide (gsap.set). Visibility is hidden (not just
 * translated) while off-screen so it is unclickable / unfocusable.
 *
 * Content: monogram "C & P" (Cormorant, champagne) left; config.nav links
 * (Manrope 10–11px tracked caps; #details / #venue / #rsvp) center;
 * MusicToggle right. 360px mobile: compact single bar, links stay visible
 * (short labels, tighter tracking).
 *
 * Smooth anchor scroll comes from html scroll-behavior (globals.css);
 * anchor sections carry scroll-margin-top = nav height so targets clear
 * the bar. a11y: <nav aria-label="Primary">, focus-visible rings (global),
 * keyboard operable (plain links).
 */
export default function Nav() {
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const hero = document.getElementById("hero");
    if (!nav || !hero) return;

    const mm = gsap.matchMedia();
    const cleanup: Array<() => void> = [];
    let tween: gsap.core.Tween | null = null;
    let visible = false;

    const onScroll = (show: boolean, animate: boolean) => {
      if (show === visible) return;
      visible = show;
      if (!animate) {
        if (tween) {
          tween.kill();
          tween = null;
        }
        gsap.set(nav, {
          yPercent: show ? 0 : -100,
          visibility: show ? "visible" : "hidden",
        });
        return;
      }
      if (tween) tween.kill();
      tween = gsap.to(nav, {
        yPercent: show ? 0 : -100,
        duration: show ? 0.45 : 0.3,
        ease: show ? "power3.out" : "power2.out",
        onComplete: () => {
          if (!show) gsap.set(nav, { visibility: "hidden" });
        },
      });
      if (show) gsap.set(nav, { visibility: "visible" });
    };

    const listen = () => {
      const handler = () => {
        const threshold = hero.offsetHeight * 0.8;
        onScroll(window.scrollY >= threshold, true);
      };
      window.addEventListener("scroll", handler, { passive: true });
      cleanup.push(() => window.removeEventListener("scroll", handler));
      handler();
    };

    // Start hidden in both branches (SSR markup is hidden too, so there
    // is no flash before this effect runs).
    gsap.set(nav, { yPercent: -100, visibility: "hidden" });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      listen();
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      const handler = () => {
        const threshold = hero.offsetHeight * 0.8;
        onScroll(window.scrollY >= threshold, false);
      };
      window.addEventListener("scroll", handler, { passive: true });
      cleanup.push(() => window.removeEventListener("scroll", handler));
      handler();
    });

    return () => {
      cleanup.forEach((fn) => fn());
      if (tween) tween.kill();
      mm.revert();
    };
  }, []);

  return (
    <header
      ref={navRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-hairline bg-ivory/85 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-2 px-4 md:px-6">
        <a
          href="#hero"
          className="shrink-0 font-display text-xl font-medium leading-none text-champagne-deep md:text-[22px]"
          aria-label="Calvin and Pooja — back to top"
        >
          C &amp; P
        </a>

        <nav aria-label="Primary">
          <ul className="flex items-center gap-3 font-sans text-[10px] uppercase tracking-[0.18em] text-ink-soft md:gap-6 md:text-[11px] md:tracking-[0.22em]">
            {invite.nav.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="transition-colors duration-200 hover:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <span className="flex shrink-0 items-center">
          <MusicToggle />
        </span>
      </div>
    </header>
  );
}
