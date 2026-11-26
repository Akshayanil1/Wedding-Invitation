# RSVP guest list — 5-minute setup

This wires the invitation form to a **Google Sheet** so guest replies land in a
spreadsheet. It's **free** — no credit card, no backend, no server to host.
(While `rsvp.sheetEndpoint` is empty, the form uses only the WhatsApp flow,
and any submission failure automatically falls back to WhatsApp too.)

## 1. Create the sheet

1. Go to <https://sheets.google.com> → **Blank spreadsheet**.
2. (Optional) Rename it, e.g. "RSVP — Calvin & Pooja". Leave the first sheet
   empty — the script writes the header row itself on the first reply.

## 2. Add the script

1. In the sheet: **Extensions → Apps Script** (opens in a new tab).
2. Delete the boilerplate and paste the contents of
   [`google-apps-script/rsvp.gs`](google-apps-script/rsvp.gs).
3. **Save** (⌘/Ctrl+S).

## 3. Deploy as a web app

1. Click **Deploy → New deployment** (the pencil icon).
2. **Select type: Web app**.
3. Fill in:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone` ← important, so the site can post to it.
4. **Deploy** → authorise the script (Google shows a one-time consent screen —
   the script only touches *this* spreadsheet; it cannot read your other
   files).
5. Copy the **Web app URL** — it ends in `/exec`.

## 4. Point the invitation at it

Paste the URL into `src/config/invite.ts`:

```ts
rsvp: {
  // …
  sheetEndpoint: "https://script.google.com/macros/s/…/exec", // ← paste here
}
```

That's the only code change needed. (If you later edit `rsvp.gs`, re-deploy
via **Deploy → Manage deployments → ✎ → new version** so the old URL keeps
working.)

## 5. Test

1. **Browser check** — open the `/exec` URL in a tab. You should see
   `{"ok":true,"service":"rsvp"}`.
2. **Real submission** — fill in the invitation form (name, option, note) and
   press **Send my reply**. You should see the gold
   *"Reply received — thank you!"* state, and a new row appears in the sheet:
   `Timestamp | Name | Reply | Note` (timestamp is the server's time).

## Notes

- **Free forever** — Google Sheets/Apps Script have no cost.
- **Private by default** — replies are visible only to people who can open the
  spreadsheet (you, and anyone you share it with). Guests never see each
  other's replies.
- Bots are filtered: a filled hidden "website" field is acknowledged but never
  stored.
- If the web app is unreachable (offline, wrong URL, quota), the form never
  claims success — it opens WhatsApp instead and says so.
