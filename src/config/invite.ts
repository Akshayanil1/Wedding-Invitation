// ---------------------------------------------------------------------------
// src/config/invite.ts — SINGLE SOURCE OF TRUTH for every editable detail.
//
// Edit ONLY this file to change names, dates, venues, RSVP, music, photos.
// Every value marked `TODO` is a placeholder and must be replaced with the
// real details before the invitation is shared.
// ---------------------------------------------------------------------------

export interface Person {
  name: string;
  shortName: string;
  parents: string;
}

export interface Couple {
  groom: Person;
  bride: Person;
  display: string;
  hashtag: string;
}

export interface WeddingDate {
  /** ISO-8601 with offset. Must stay in the future (placeholder until real date). */
  dateISO: string;
  /** Human-readable label shown on the invitation, e.g. "Sunday, 28 February 2027". */
  label: string;
}

export interface InviteEvent {
  id: string;
  title: string;
  dateISO: string;
  timeLabel: string;
  venueName: string;
  address: string;
  mapUrl: string;
  description: string;
}

export interface Venue {
  name: string;
  address: string;
  mapUrl: string;
  /** Placeholder photo slot — the file does not exist yet; consumers must
   * handle missing images gracefully (spec §5.6 frame slot). */
  photo: string;
  /** "Get directions" target (map query or full maps URL). */
  directionsUrl: string;
}

export interface RsvpOption {
  id: string;
  label: string;
}

export interface Rsvp {
  /** International format, digits only, e.g. "919812345678". TODO placeholder. */
  whatsappNumber: string;
  /** Prefilled message text sent via the WhatsApp RSVP link. */
  message: string;
  /** Human-readable RSVP deadline label, e.g. "by 14 January 2027". */
  deadlineLabel: string;
  /** Section title (Cormorant). Empty = renders "RSVP". TODO placeholder. */
  heading: string;
  /** Maximum party size for the Guests select (1..maxGuests). */
  maxGuests: number;
  /** Radio options for "Will you come?" (spec §5.8). */
  options: RsvpOption[];
  /** Label above the optional note textarea (spec §5.8). */
  noteLabel: string;
  /** Label for the required "Your name" input (spec §5.8). */
  nameLabel: string;
  /** Google Apps Script web-app URL that stores RSVPs in the bound Sheet
   * (see google-apps-script/rsvp.gs and RSVP-SETUP.md). When empty the
   * form uses the WhatsApp flow only; on any submission failure it falls
   * back to WhatsApp too. */
  sheetEndpoint: string;
}

export interface Music {
  /** Path to a royalty-free background track the user drops into public/audio/. */
  src: string;
  note: string;
}

export interface HeroLines {
  /** Italic serif opening line (spec §5.1). */
  opening: string;
  /** Italic serif closing line (spec §5.1). */
  closing: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface DressCode {
  heading: string;
  subtitle: string;
  /** 2×2 fabric swatch labels (spec §5.3). */
  swatches: string[];
  /** Palette guidance chips — small dots + caps names (P4). */
  palette: ColorSwatch[];
}

export interface Letter {
  salutation: string;
  /** Personal paragraph — placeholder copy, replace with the couple's own words. */
  body: string;
  /** Sign-off line — stays in sync with couple.display. */
  closing: string;
}

export interface DetailCard {
  title: string;
  body: string;
}

/** A single gallery photo with an optional caption. */
export interface GalleryPhoto {
  src: string;
  caption: string;
}

/**
 * Photo slots. Empty strings = tonal placeholder — consumers must render an
 * elegant empty frame, never a broken-image glyph.
 * TODO: drop the real files into public/images/ and set these paths.
 */
export interface Photos {
  /** Hero portrait. TODO: drop public/images/hero.jpg and set "/images/hero.jpg". */
  hero: string;
  /** Couple portrait (Note / letter slot). TODO: drop public/images/couple.jpg. */
  couple: string;
  /** Venue photo. TODO: drop public/images/venue.jpg. */
  venue: string;
  /** Gallery grid. TODO: drop files into public/images/ and fill {src, caption}.
   * When empty the Gallery section is hidden entirely. */
  gallery: GalleryPhoto[];
}

/** Sticky nav links — anchor targets. */
export interface NavLinks {
  label: string;
  href: string;
}

/** "Add to calendar" payload (derived strings until the real details land). */
export interface Calendar {
  title: string;
  description: string;
  location: string;
}

export interface InviteConfig {
  couple: Couple;
  wedding: WeddingDate;
  hero: HeroLines;
  dressCode: DressCode;
  letter: Letter;
  /** Chronological day program (morning ceremony → late-night dance).
   *  Feeds the Program section (dark) and the Countdown end time. */
  events: InviteEvent[];
  /** Stacked detail cards (spec §5.7). */
  details: DetailCard[];
  venue: Venue;
  rsvp: Rsvp;
  music: Music;
  /** Photo slots (tonal placeholders until files are dropped in). */
  photos: Photos;
  /** Sticky nav links (Details / Venue / RSVP anchors). */
  nav: NavLinks[];
  /** Add-to-calendar payload for the Countdown section. */
  calendar: Calendar;
  /**
   * One-line "with the love of" parents line, shown above the names when
   * set. EMPTY = never render blanks — the Note section hides this slot
   * entirely while it is "".
   * TODO: replace with real details — e.g.
   * "With the love of the Jude and Dileepkumar families".
   */
  parents: string;
}

export const invite: InviteConfig = {
  couple: {
    groom: {
      name: "Calvin Jude",
      shortName: "Calvin",
      // TODO: replace with real details — groom's parents' names
      parents: "Son of Mr. ______ Jude and Mrs. ______ Jude",
    },
    bride: {
      name: "Pooja Dileepkumar",
      shortName: "Pooja",
      // TODO: replace with real details — bride's parents' names
      parents: "Daughter of Mr. ______ Dileepkumar and Mrs. ______ Dileepkumar",
    },
    display: "Calvin & Pooja",
    hashtag: "#CalvinWedsPooja",
  },

  wedding: {
    // Wedding date confirmed by user 2026-11-25 (28 Feb 2027 is a Sunday).
    dateISO: "2027-02-28T10:30:00+05:30",
    label: "Sunday, 28 February 2027",
  },

  // Hero lines (spec §5.1) — italic serif framing around the names.
  hero: {
    opening: "Together with their families",
    closing: "invite you to celebrate their wedding",
  },

  // Dress code section (spec §5.3).
  dressCode: {
    heading: "Dress code",
    subtitle: "Black tie, in fabrics that catch the candlelight",
    swatches: ["Satin", "Velvet", "Sequins", "Pearls"],
    // TODO: replace with real details — final palette guidance
    palette: [
      { name: "Ivory", hex: "#FAF7F2" },
      { name: "Champagne", hex: "#B8955A" },
      { name: "Espresso", hex: "#2A211B" },
      { name: "Bordeaux", hex: "#722F37" },
    ],
  },

  // Letter section (spec §5.4).
  letter: {
    salutation: "Dear family and friends",
    // TODO: replace with real details — the couple's own words
    body: "The candles are lit and the table is set. In this little letter we wanted to say the thing our families say most: thank you for being part of our story. This one evening is ours, but it belongs to everyone who has held us along the way. Come as you are, stay as long as you like, and let us pour you a glass.",
    // Stays in sync with couple.display.
    closing: "Calvin & Pooja",
  },

  // One chronological placeholder program for 28 February 2027 — the
  // Program section renders this in order; the Countdown derives the
  // celebration's end from the last event.
  events: [
    {
      id: "ceremony",
      title: "Ceremony",
      // TODO: replace with real details
      dateISO: "2027-02-28T10:30:00+05:30",
      // TODO: replace with real details
      timeLabel: "10:30 AM",
      // TODO: replace with real details
      venueName: "The Grand Palace Hall",
      // TODO: replace with real details
      address: "123 Celebration Avenue, Kochi, Kerala 682001",
      // TODO: replace with real details
      mapUrl: "https://maps.google.com/?q=Kochi",
      // TODO: replace with real details
      description: "We say our vows as the morning light comes in.",
    },
    {
      id: "reception",
      title: "Reception & Dinner",
      // TODO: replace with real details
      dateISO: "2027-02-28T19:00:00+05:30",
      // TODO: replace with real details
      timeLabel: "7:00 PM",
      // TODO: replace with real details
      venueName: "The Grand Palace Hall",
      // TODO: replace with real details
      address: "123 Celebration Avenue, Kochi, Kerala 682001",
      // TODO: replace with real details
      mapUrl: "https://maps.google.com/?q=Kochi",
      // TODO: replace with real details
      description: "A slow dinner under the lights, a glass for every toast.",
    },
    {
      id: "toasts",
      title: "Toasts",
      // TODO: replace with real details
      dateISO: "2027-02-28T21:00:00+05:30",
      // TODO: replace with real details
      timeLabel: "9:00 PM",
      // TODO: replace with real details
      venueName: "The Grand Palace Hall",
      // TODO: replace with real details
      address: "123 Celebration Avenue, Kochi, Kerala 682001",
      // TODO: replace with real details
      mapUrl: "https://maps.google.com/?q=Kochi",
      // TODO: replace with real details
      description: "A few words from the people who raised us.",
    },
    {
      id: "dancing",
      title: "Dancing",
      // TODO: replace with real details
      dateISO: "2027-02-28T23:30:00+05:30",
      // TODO: replace with real details
      timeLabel: "11:30 PM",
      // TODO: replace with real details
      venueName: "The Grand Palace Hall",
      // TODO: replace with real details
      address: "123 Celebration Avenue, Kochi, Kerala 682001",
      // TODO: replace with real details
      mapUrl: "https://maps.google.com/?q=Kochi",
      // TODO: replace with real details
      description: "The floor is yours — until the last candle burns low.",
    },
  ],

  // Stacked detail cards (spec §5.7) — placeholder copy, replace with real details.
  details: [
    {
      // TODO: replace with real details
      title: "Gifts",
      // TODO: replace with real details
      body: "Your presence is the only present we ask for. If you wish to honour us with a gift, a contribution towards our honeymoon fund will mean the world to us.",
    },
    {
      // TODO: replace with real details
      title: "An evening for grown ups",
      // TODO: replace with real details
      body: "This celebration is an adults-only affair. With so much to prepare, we humbly ask that children stay home in good company.",
    },
    {
      // TODO: replace with real details
      title: "Unplugged vows",
      // TODO: replace with real details
      body: "We will be far too busy to notice, so we kindly ask you to leave your phones at home — this night is for the eye and the heart, not the lens.",
    },
  ],

  venue: {
    // TODO: replace with real details
    name: "The Grand Palace Hall",
    // TODO: replace with real details
    address: "123 Celebration Avenue, Kochi, Kerala 682001",
    // TODO: replace with real details
    mapUrl: "https://maps.google.com/?q=Kochi",
    // TODO: replace with real details — drop the real photo into public/images/
    // and set this to "/images/venue.jpg". While empty, the section renders
    // an elegant empty frame instead of an <img>, so there is never a
    // broken-image glyph.
    photo: "",
    // TODO: replace with real details
    directionsUrl: "https://maps.google.com/?q=Kochi",
  },

  rsvp: {
    // TODO: replace with real details — WhatsApp number, international format, digits only
    whatsappNumber: "919999999999",
    message:
      "Namaste! We are Calvin & Pooja. We would be honoured to have you at our wedding on 28 February 2027. Kindly let us know if you can attend: ",
    // TODO: replace with real details
    deadlineLabel: "by 14 January 2027",
    // TODO: replace with real details — section title; empty renders "RSVP"
    heading: "",
    // TODO: adjust to the couple's actual seating
    maxGuests: 6,
    options: [
      { id: "yes", label: "Yes, with pleasure" },
      { id: "no", label: "Sadly, I can't come" },
      { id: "maybe", label: "Maybe — I'll confirm soon" },
    ],
    noteLabel: "A note for the couple",
    nameLabel: "Your name",
    // TODO: paste your Google Apps Script web-app URL here — see RSVP-SETUP.md
    sheetEndpoint: "",
  },

  music: {
    src: "/audio/bgm.mp3",
    note: "user will drop a royalty-free file here",
  },

  // Photo slots — empty = tonal placeholder, never a broken-image glyph.
  // TODO: replace with real details — drop real files into public/images/
  // and set these paths (e.g. "/images/hero.jpg").
  photos: {
    hero: "",
    couple: "",
    venue: "",
    gallery: [],
  },

  // Sticky nav — anchor targets.
  nav: [
    { label: "Details", href: "#details" },
    { label: "Venue", href: "#venue" },
    { label: "RSVP", href: "#rsvp" },
  ],

  // Add-to-calendar payload — derived strings, refreshed when real details land.
  calendar: {
    // TODO: replace with real details
    title: "Calvin & Pooja — Wedding",
    // TODO: replace with real details
    description:
      "The wedding of Calvin Jude and Pooja Dileepkumar. 10:30 AM ceremony, evening program to follow.",
    // TODO: replace with real details
    location: "The Grand Palace Hall, Kochi, Kerala",
  },

  // EMPTY on purpose — the Note section hides this slot entirely while it
  // is "". Never render blanks.
  // TODO: replace with real details
  parents: "",
};
