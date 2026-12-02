# Sidelines Barbershop — website

Veteran-owned, sports-themed barbershop in Saco, ME. Built by [Real Easy Sites](https://getrealeasysites.com).

- Node 20 + Express + SQLite (better-sqlite3)
- Booking goes to their Booksy page; the site's own form is a message inbox (gift cards, group cuts, merch, questions).
- Shop inbox at `/admin` (password only).

## Run locally
```
npm install
ADMIN_PASSWORD=changeme node server.js
```

## Environment
| Var | What |
|---|---|
| `ADMIN_PASSWORD` | Shop inbox password. Login is disabled until this is set. |
| `SESSION_SECRET` | Signs the login cookie (Render generates one). |
| `NOTIFY_EMAIL` + `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`/`SMTP_FROM` | Optional email alert for each new message. |
| `DB_PATH` | Optional path to a persistent disk for the SQLite file. |

## Media
- `public/media/hero.mp4` — 9s slow-mo loop cut from the shop's promo video (text-free shots only). Plays full-screen on phones and inside the "Sidelines TV" jumbotron on desktop.
- `public/media/hero-bg.mp4` — blurred wide copy used behind the hero on desktop.
