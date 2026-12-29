# Coinda

Two savings challenges: ₹1 lakh in 100 days, or a year where day 1 is ₹1, day 2 is ₹2, up to ₹365.
Put cash in a box at home, tick a square here. Both can run at the same time.
A React app that installs on a phone and works offline. No backend, no login.

Live at https://coinda.pages.dev

## Work on it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev          # http://localhost:5173, updates as you edit
npm run lint         # code style
npm test             # automatic tests
npm run build        # makes the finished app in dist/
npm run preview      # opens the finished app, with offline use
```

## Where things are

- `src/App.tsx` holds the record and every action. `src/views/` has the screens, `src/components/` the parts they share.
- `src/lib/` has the challenges and their squares, dates, saving on the phone, backup and reminder.
- `src/style.css` has all app colours at the top, one set for each time of day.

The scene above the panda follows the clock. Everything else follows the phone's light or dark setting.
The two pixel fonts come from Google Fonts and are kept for offline use after the first visit.

## Going online

Merging to `main` runs `.github/workflows/deploy.yml`: it checks, tests and builds the app, then puts `dist/` on Cloudflare Pages.
Branches and pull requests are only checked, never put online. If a check fails, the live app stays as it was.

The GitHub repo needs two secrets: `CLOUDFLARE_API_TOKEN` (only the "Cloudflare Pages: Edit" permission) and `CLOUDFLARE_ACCOUNT_ID`.

## Please keep

Each person's record is saved only in their own browser (localStorage, keys `coinda.v1` and `coinda.year.v1`).
- Do not change those keys, the square amounts or their order once people use the app.
- Keep the web address the same: a new address starts with an empty record.
