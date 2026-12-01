/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  សារជូនពរ · Wedding wishes endpoint  —  Google Sheet + Apps Script Web App
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  This makes the wishes on
 *  https://saran4722.github.io/kosal-chariya-wedding/
 *  shared: every visitor reads the full list and every wish is appended to a
 *  Google Sheet.
 *
 *  SETUP (about 5 minutes)
 *  ───────────────────────
 *  1. Create a Google Sheet. Rename its first tab to  Wishes.
 *     Leave it empty — the script writes the header row by itself:
 *         A1 name | B1 message | C1 time
 *     Copy the sheet id from its URL:
 *         docs.google.com/spreadsheets/d/<THIS_LONG_ID>/edit
 *
 *  2. Go to https://script.google.com  →  New project.
 *     Delete the sample code, paste this whole file, and set SHEET_ID below.
 *
 *  3. Deploy  →  New deployment  →  gear icon  →  Web app
 *         Description     : wedding wishes (any text)
 *         Execute as      : Me
 *         Who has access  : Anyone          ← required, so guests can read
 *     →  Deploy  →  Authorize access (choose your account, allow the scopes).
 *     Copy the Web app URL; it ends in  /exec  and looks like
 *         https://script.google.com/macros/s/AKfycb…/exec
 *
 *  4. Paste that URL into index.html → the wishes script → the config block:
 *         var WISHES_API_URL = 'https://script.google.com/macros/s/…/exec';
 *     Commit + push. GitHub Pages then serves the shared wishes to everyone.
 *
 *  5. If you edit this script later: Deploy → Manage deployments → edit the
 *     existing deployment → Version: New version → Deploy. The /exec URL
 *     stays the same.
 *
 *  API CONTRACT (what index.html calls)
 *  ────────────────────────────────────
 *     GET  /exec
 *          → 200 [{"name":"…","message":"…","time":"2026-12-01T09:30:00.000Z"}, …]
 *            (newest wish first)
 *     POST /exec   body: {"name":"…","message":"…","time":"2026-12-01T…Z"}
 *          → 200 {"ok":true,"wish":{"name":…,"message":…,"time":…}}
 *            Any body is accepted because index.html posts as text/plain,
 *            which avoids the CORS preflight Apps Script cannot answer.
 *
 *  Notes
 *  ─────
 *  • The response is plain JSON via ContentService.MimeType.JSON, so the page
 *    can parse it directly; Apps Script's googleusercontent.com redirect sends
 *    Access-Control-Allow-Origin: *, so the browser fetch succeeds.
 *  • A lock serialises appends, so two guests submitting at the same moment
 *    cannot overwrite each other's row.
 *  • Nothing here is secret: the sheet itself can stay private/unshared, since
 *    all reads and writes go through this web app.
 */

var SHEET_ID = 'PASTE_YOUR_SPREADSHEET_ID';  // ← the id from the sheet URL
var TAB      = 'Wishes';                     // ← tab name in that sheet
var HEADER   = ['name', 'message', 'time'];
var MAX_NAME    = 60;                        // characters kept from the name
var MAX_MESSAGE = 500;                       // characters kept from the message

/* ── HTTP entry points ───────────────────────────────────────────────────── */

/** GET → the whole list as a JSON array, newest first. */
function doGet() {
  return jsonOutput(readAll());
}

/** POST → append one wish and echo it back. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);                    // serialise concurrent submits
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var name    = clip(body.name, MAX_NAME);
    var message = clip(body.message, MAX_MESSAGE);
    if (!message) {
      return jsonOutput({ ok: false, error: 'message is empty' });
    }
    var time = toIso(body.time);
    sheet().appendRow([name, message, time]);
    return jsonOutput({ ok: true, wish: { name: name, message: message, time: time } });
  } catch (err) {
    return jsonOutput({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

/* ── sheet helpers ──────────────────────────────────────────────────────── */

/** The Wishes tab, created with its header row the first time it is needed. */
function sheet() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
    return sh;
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADER);
    sh.setFrozenRows(1);
  }
  return sh;
}

/** All wishes, newest first. Rows without a message are skipped. */
function readAll() {
  var values = sheet().getDataRange().getValues();   // row 0 = header
  var out = [];
  for (var i = 1; i < values.length; i++) {
    var message = clip(values[i][1], MAX_MESSAGE);
    if (!message) continue;
    out.push({
      name: clip(values[i][0], MAX_NAME),
      message: message,
      time: toIso(values[i][2])
    });
  }
  out.sort(function (a, b) {
    return (Date.parse(b.time) || 0) - (Date.parse(a.time) || 0);
  });
  return out;
}

/* ── small utilities ───────────────────────────────────────────────────── */

/** A cell (or a request value) as trimmed, length-capped, control-free text. */
function clip(value, max) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, max);
}

/** Any date-ish value as a full ISO 8601 string. */
function toIso(value) {
  if (value instanceof Date && !isNaN(value.getTime())) return value.toISOString();
  var d = new Date(String(value === null || value === undefined ? '' : value));
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

/** JSON out, with the content type the page expects. */
function jsonOutput(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
