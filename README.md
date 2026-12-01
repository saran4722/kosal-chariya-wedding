# សិរីមង្គលអាពាហ៍ពិពាហ៍ · Kosal & Chariya

A single-page Khmer digital wedding invitation for **ង៉ែត កុសល & ហ៊ាង ចរិយា** — Sunday, 10 January 2027.

**Live:** https://saran4722.github.io/kosal-chariya-wedding/

## What's inside

| File | Purpose |
| --- | --- |
| `index.html` | The whole invitation — inline CSS + JS, photos embedded as base64 |
| `song.mp3` | Background music (streamed, `./song.mp3`) |
| `Image/` | Original photo sources (the page itself embeds them as base64) |
| `soumages-book-opening.mp3` | Original page-turn sound (also embedded inline) |
| `apps-script/wishes.gs` | Paste-ready Google Apps Script that stores guest wishes in a Google Sheet (see below) |

## Features

- Pastel blush & ivory floral theme with antique-gold Khmer ornaments
- Portrait-only cover slideshow with a 10-second crossfade
- Cloud portal transition on **បើកសំបុត្រអញ្ជើញ**
- Music button (top-right) with a golden progress ring
- Live countdown in Khmer numerals
- Aligned two-column parents' names, staggered letter reveal
- Gallery with a distinct entrance animation per photo + lightbox
- Floating butterflies, fully responsive (mobile → desktop card framing)

## Local preview

```bash
py -m http.server 8000
# then open http://127.0.0.1:8000/
```

Music needs to be served over HTTP (not `file://`) so the audio element can stream.

## Guest wishes (សារជូនពរ)

Out of the box, wishes are stored per browser in `localStorage` — safe, but only the
guest who wrote one sees it. To let **every visitor** read every wish, connect a shared
Google Sheet endpoint. It takes about five minutes:

1. **Sheet** — create a Google Sheet, rename its first tab to `Wishes`, leave it empty.
   Copy the id from `docs.google.com/spreadsheets/d/<THIS_ID>/edit`.
2. **Script** — https://script.google.com → New project → paste the whole of
   [`apps-script/wishes.gs`](apps-script/wishes.gs) → set `SHEET_ID` to the id from step 1.
3. **Deploy** — Deploy → New deployment → gear icon → Web app, with
   **Execute as: Me** and **Who has access: Anyone** → Deploy → Authorize → copy the
   URL ending in `/exec` (shape: `https://script.google.com/macros/s/AKfycb…/exec`).
4. **Wire it up** — in `index.html`, the wishes script, set
   `var WISHES_API_URL = '<that /exec URL>';` (the block above it says
   `★ CONFIG SPOT ★`), then commit and push.

Afterwards, changes to the Apps Script only need
*Deploy → Manage deployments → Edit → Version: New version* — the `/exec` URL stays put.

| Situation | Behaviour |
| --- | --- |
| `WISHES_API_URL` empty | Wishes live in this browser only (`localStorage`) |
| Endpoint configured | List is fetched on load; new wishes are POSTed, then the list refreshes |
| Offline / endpoint down / endpoint replies `ok:false` | Falls back to the local cache, the guest still sees their card, and the wish is queued and retried on the next successful load |

The endpoint contract is `GET` → `[{name, message, time}, …]` (newest first) and
`POST {name, message, time}`; the page posts as `text/plain` so the browser skips the
CORS preflight Apps Script cannot answer. Rendering is always `textContent`-based, so
guest input can never inject markup.

## Deploy

GitHub Pages serves `main` → `/ (root)`, so `index.html` must stay at the repository root.
