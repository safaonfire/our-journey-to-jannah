# Our Journey to Jannah ♡

A shared daily progress tracker for sixteen friends, with an individual checklist for each member and a group dashboard.

## Daily checklist

Every member's space is organized into two titled sections, in this order:

1. **Salat** — Fajr, Dhuhr, Asr, Maghrib and Isha.
2. **Adhkar** — SubhanAllah (33), Alhamdulillah (33), Lailahaellallah (33), Allahu Akbar (33), Astaghfirullah (100), Salat upon the Prophet ﷺ (100), Morning Adhkar, Evening Adhkar and Ayat Al-Kursi before sleep.

The tracker includes daily progress, a shared group dashboard, date selection and per-member history. Older nine-item Adhkar check-ins are preserved when loaded: the five new Salat checkboxes start unchecked.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm start
```

Open http://localhost:3000 in your browser.

## Important

The project stores shared progress in `data/progress.json` on the server. For multiple people to see the same progress, host the Node.js app on a server accessible to all group members. Do not use a temporary local server as the shared online link.
