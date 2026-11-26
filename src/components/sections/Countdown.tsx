"use client";

import { useEffect, useMemo, useState } from "react";
import { invite } from "@/config/invite";
import { buildICS } from "@/lib/ics";

/**
 * Countdown (P2) — client-only, hydration-safe.
 *
 * Target = config.wedding.dateISO (UTC-normalized at mount; Date.now /
 * tick state is gated to the client, so SSR markup is a neutral
 * em-dash placeholder and never drifts). After mount, ticks every 1s
 * (clearInterval on unmount).
 *
 * Layout: an editorial row of four units (days / hrs / min / sec) — big
 * Cormorant Garamond numerals, Manrope tracked-caps labels, 1px
 * hairline separators. Not boxes, not cards.
 *
 * Target passed → replaces the row with a calm line ("Married —
 * 28 February 2027", derived from config.wedding.label).
 *
 * Add-to-calendar row: two hairline pill buttons —
 *  · "Add to calendar (.ics)" — client Blob download of buildICS()
 *    (BEGIN:VCALENDAR/VEVENT, UTC timestamps, SUMMARY/DESCRIPTION/LOCATION)
 *  · "Google Calendar" — calendar.google.com/calendar/render?action=TEMPLATE
 *    with encoded text / dates / details / location (_blank, rel noopener)
 *
 * a11y: numerals aria-hidden; a visually-hidden static sentence carries
 * the same information to screen readers.
 */
export default function Countdown() {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const targetMs = useMemo(
    () => Date.parse(invite.wedding.dateISO),
    []
  );

  const remaining =
    nowMs !== null && !Number.isNaN(targetMs)
      ? Math.max(0, targetMs - nowMs)
      : null;

  const units = remaining !== null ? splitUnits(remaining) : null;
  const passed = remaining !== null && remaining === 0;

  return (
    <section
      id="countdown"
      className="section flex items-center px-6"
    >
      <div className="section-inner flex flex-col items-center gap-6 text-center">
        <span className="font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
          The big day
        </span>

        {units ? (
          /* Editorial unit row — hairline separators, no boxes/cards. */
          <div
            className="flex items-baseline justify-center"
            aria-hidden="true"
          >
            {UNITS.map((u, i) => {
              const value = units[u.key];
              return (
                <span
                  key={u.key}
                  className="flex items-baseline"
                >
                  {i > 0 && (
                    <span
                      className="mx-2 h-10 w-px translate-y-1 bg-hairline md:mx-4"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex flex-col items-center gap-1 px-1 md:px-3">
                    <span className="font-display text-[clamp(40px,7vw,72px)] font-medium leading-none tabular-nums text-ink">
                      {String(value).padStart(2, "0")}
                    </span>
                    <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-ink-soft md:text-[11px]">
                      {u.label}
                    </span>
                  </span>
                </span>
              );
            })}
          </div>
        ) : (
          /* SSR / pre-mount neutral placeholder — em-dashes, same layout. */
          <div className="flex items-baseline justify-center" aria-hidden="true">
            {UNITS.map((u, i) => (
              <span key={u.key} className="flex items-baseline">
                {i > 0 && (
                  <span className="mx-2 h-10 w-px translate-y-1 bg-hairline md:mx-4" />
                )}
                <span className="flex flex-col items-center gap-1 px-1 md:px-3">
                  <span className="font-display text-[clamp(40px,7vw,72px)] font-medium leading-none text-ink">
                    —
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-ink-soft md:text-[11px]">
                    {u.label}
                  </span>
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Calm line when the date has passed (rendered instead of the
            row's digits only — units stay — actually replaces the row). */}
        {passed && (
          <p className="font-display text-2xl italic text-ink md:text-3xl">
            Married — {invite.wedding.label.replace(/^.\s+/, "")}
          </p>
        )}

        {/* Screen-reader summary — static (no live-region churn). */}
        <p className="sr-only">
          {passed
            ? `The wedding has taken place: ${invite.wedding.label}.`
            : `Counting down to the wedding of ${invite.couple.display} on ${invite.wedding.label}.`}
        </p>

        <AddToCalendar />
      </div>
    </section>
  );
}

/** days / hrs / min / sec — the unit row (SSR + CSR share this shape). */
const UNITS = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Min" },
  { key: "seconds", label: "Sec" },
] as const;

type UnitRow = (typeof UNITS)[number]["key"];

function splitUnits(ms: number): Record<UnitRow, number> {
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** Add-to-calendar row — two hairline pill buttons (client actions). */
function AddToCalendar() {
  const startMs = Date.parse(invite.wedding.dateISO);
  // Event end: config end if present (last event), else start + 6h.
  const endMs =
    invite.events.length > 0
      ? Date.parse(invite.events[invite.events.length - 1].dateISO) +
        6 * 60 * 60 * 1000
      : startMs + 6 * 60 * 60 * 1000;

  const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(
    buildICS({
      title: invite.calendar.title,
      description: invite.calendar.description,
      location: invite.calendar.location,
      start: invite.wedding.dateISO,
      end: new Date(endMs).toISOString(),
    })
  )}`;
  const icsFilename = `calvin-and-pooja-wedding.ics`;

  const googleHref =
    "https://calendar.google.com/calendar/render?action=TEMPLATE&" +
    [
      `text=${encodeURIComponent(invite.calendar.title)}`,
      `dates=${encodeURIComponent(
        gcalStamp(startMs) + "/" + gcalStamp(endMs)
      )}`,
      `details=${encodeURIComponent(invite.calendar.description)}`,
      `location=${encodeURIComponent(invite.calendar.location)}`,
    ].join("&");

  return (
    <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
      <a
        href={icsHref}
        download={icsFilename}
        className="rounded-full border border-hairline px-5 py-2 font-sans text-[11px] uppercase tracking-[0.18em] text-ink transition-colors duration-200 hover:border-champagne hover:text-champagne-deep md:text-xs"
      >
        Add to calendar (.ics)
      </a>
      <a
        href={googleHref}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-hairline px-5 py-2 font-sans text-[11px] uppercase tracking-[0.18em] text-ink transition-colors duration-200 hover:border-champagne hover:text-champagne-deep md:text-xs"
      >
        Google Calendar
      </a>
    </div>
  );
}

/** UTC basic form for Google Calendar dates (e.g. 20270228T050000Z). */
function gcalStamp(ms: number): string {
  return new Date(ms)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}
