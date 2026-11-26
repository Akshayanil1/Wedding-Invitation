// ---------------------------------------------------------------------------
// google-apps-script/rsvp.gs — RSVP web app for the wedding e-invitation.
//
// Setup (5 minutes): see RSVP-SETUP.md in the project root.
//  1. Create a Google Sheet (this script stores into its FIRST sheet).
//  2. Extensions → Apps Script → paste this file.
//  3. Deploy → New deployment → type: Web app →
//       Execute as: Me / Who has access: Anyone → Deploy.
//  4. Copy the /exec URL into src/config/invite.ts → rsvp.sheetEndpoint.
//
// The site POSTs JSON: {name, guests, reply, note, ts, website (honeypot)}.
// ---------------------------------------------------------------------------

/** Browser check — open the /exec URL in a tab, expect {ok:true}. */
function doGet() {
  return json_({ ok: true, service: "rsvp" });
}

/** Web-app handler — stores one RSVP row, or silently drops bots. */
function doPost(e) {
  try {
    var p = JSON.parse(e.postData.contents);

    // Honeypot filled → bot. Acknowledge, but do not store.
    if (p.website && String(p.website).trim() !== "") return json_({ ok: true });

    var sheet = SpreadsheetApp.getActive().getSheets()[0];

    // First row ever → header.
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Name", "Guests", "Reply", "Note"]);
    }

    // Row: [server timestamp, name, guests, reply, note].
    sheet.appendRow([
      new Date(),
      String(p.name || ""),
      String(p.guests || ""),
      String(p.reply || ""),
      String(p.note || ""),
    ]);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** ContentService JSON helper — text/plain is safe for cross-origin fetch. */
function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
