# Coinda

Save ₹1 lakh in 100 days: put cash in a box at home, tick a square here.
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
- `src/lib/` has the squares, dates, saving on the phone, backup and reminder.
- `src/style.css` has all app colours at the top, one set for each time of day.
- `src/art.ts` and `public/icons/` are made from the design board by `python3 tools/art.py`.
- `design/` has the design board files.

The scene above the panda follows the clock. Everything else follows the phone's light or dark setting.
The two pixel fonts come from Google Fonts and are kept for offline use after the first visit.

## Going online

Merging to `main` runs `.github/workflows/deploy.yml`: it checks, tests and builds the app, then puts `dist/` on Cloudflare Pages.
Branches and pull requests are only checked, never put online. If a check fails, the live app stays as it was.

The GitHub repo needs two secrets: `CLOUDFLARE_API_TOKEN` (only the "Cloudflare Pages: Edit" permission) and `CLOUDFLARE_ACCOUNT_ID`.

## Please keep

Each person's record is saved only in their own browser (localStorage, key `coinda.v1`).
- Do not change that key, the square amounts or their order once people use the app.
- Keep the web address the same: a new address starts with an empty record.
