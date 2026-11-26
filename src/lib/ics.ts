// ---------------------------------------------------------------------------
// src/lib/ics.ts — pure ICS (RFC 5545) builder for "Add to calendar".
//
// buildICS() is side-effect free: same input, same output, safe to call on
// the server (no Date.now / Math.random). DTSTAMP is derived from the
// event start so the output stays deterministic.
// ---------------------------------------------------------------------------

export interface IcsEvent {
  /** SUMMARY — e.g. "Calvin & Pooja — Wedding". */
  title: string;
  /** DESCRIPTION (optional). */
  description?: string;
  /** LOCATION (optional). */
  location?: string;
  /** ISO-8601 start (DTSTART). */
  start: string;
  /** ISO-8601 end (DTEND). Defaults to start + 6h when omitted. */
  end?: string;
}

const CRLF = "\r\n";

/** Escape TEXT values (RFC 5545 §3.3): backslash, semicolon, comma;
 *  newlines → literal \n. */
function esc(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** 20270228T050000Z — UTC basic form (UTC Z suffix; DTSTART/DTEND must be
 *  UTC, which is why the offset-bearing config ISO is converted here). */
function toICSDateMs(ms: number): string {
  if (Number.isNaN(ms)) throw new Error("buildICS: invalid date value");
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

const encoder = new TextEncoder();

/** Fold lines >75 octets (RFC 5545 §3.1), byte-safe for multi-byte chars. */
function fold(line: string): string {
  if (encoder.encode(line).length <= 75) return line;
  const out: string[] = [];
  let rest = line;
  let continuation = false;
  while (rest.length > 0) {
    const budget = 75 - (continuation ? 1 : 0);
    let used = 0;
    let i = 0;
    while (i < rest.length) {
      const chLen = encoder.encode(rest[i]).length;
      if (used + chLen > budget) break;
      used += chLen;
      i += 1;
    }
    out.push((continuation ? " " : "") + rest.slice(0, i));
    rest = rest.slice(i);
    continuation = true;
  }
  return out.join(CRLF);
}

function field(name: string, value: string): string {
  return fold(`${name}:${value}`);
}

export function buildICS(cfg: IcsEvent): string {
  const startMs = Date.parse(cfg.start);
  if (Number.isNaN(startMs)) {
    throw new Error(`buildICS: invalid start date "${cfg.start}"`);
  }
  const endMs = cfg.end ? Date.parse(cfg.end) : startMs + 6 * 60 * 60 * 1000;
  if (Number.isNaN(endMs)) {
    throw new Error(`buildICS: invalid end date "${cfg.end ?? "(derived)"}"`);
  }
  if (endMs <= startMs) {
    throw new Error("buildICS: end must be strictly after start");
  }

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//wedding-invite//Calvin Pooja//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${startMs}@wedding-invite`,
    `DTSTAMP:${toICSDateMs(startMs)}`,
    field("SUMMARY", esc(cfg.title)),
  ];
  if (cfg.description) lines.push(field("DESCRIPTION", esc(cfg.description)));
  if (cfg.location) lines.push(field("LOCATION", esc(cfg.location)));
  lines.push(
    `DTSTART:${toICSDateMs(startMs)}`,
    `DTEND:${toICSDateMs(endMs)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  );
  return lines.join(CRLF) + CRLF;
}
