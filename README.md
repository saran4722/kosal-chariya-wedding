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
endpoint: set `WISHES_API_URL` in the wishes script inside `index.html` (see the
`WISHES STORAGE — CONFIGURATION` comment there for the full step-by-step, including a
ready-to-paste Google Apps Script for a Google Sheet).

| Situation | Behaviour |
| --- | --- |
| `WISHES_API_URL` empty | Wishes live in this browser only (`localStorage`) |
| Endpoint configured | List is fetched on load; new wishes are POSTed, then the list refreshes |
| Offline / endpoint down | Falls back to the local cache, the guest still sees their card, and unsynced wishes are queued and uploaded on the next successful load |

Rendering is always `textContent`-based, so guest input can never inject markup.

## Deploy

GitHub Pages serves `main` → `/ (root)`, so `index.html` must stay at the repository root.
