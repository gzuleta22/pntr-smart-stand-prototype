# PNTR Studio · Smart Counter Stand SaaS — interactive prototype

Clickable prototype of the PNTR Studio NFC/QR Smart Counter Stand SaaS, using the demo business **MIAMI FADE CO.** (all data is demo data).

**Live:** https://gzuleta22.github.io/pntr-smart-stand-prototype/

- **Customer Hub View** — what opens on a phone after tapping/scanning a stand (EN/ES, Google review, Pay Us with Zelle, Guest Wi‑Fi, booking, Instagram, vCard save, private feedback), with a demo simulator for stand / NFC‑vs‑QR / time of day.
- **Owner Dashboard View** — Overview KPIs + leaderboard, My Page live editor with phone preview, Reviews & Alerts, Stands / Domain / Billing.
- Both views share live state (persisted in localStorage; "Reset Demo" in the header).

Deep links: `#customer`, `#owner/overview`, `#owner/mypage`, `#owner/reviews`, `#owner/stands`.

## Develop
```
npm install
npm run dev     # local dev server
npm run build   # production build in dist/ (published on the gh-pages branch)
```
Built with React, Vite, Tailwind CSS and Lucide icons.
