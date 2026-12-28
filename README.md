# Coinda

Save ₹1 lakh in 100 days: put cash in a box at home, tick a square here.
A plain website that installs like an app. No build step, no backend, no login.

- `app/` is the whole website. Upload the contents of this folder to any HTTPS host.
- `app/style.css` has all app colours at the top, one set for each time of day.
- `app/art.js` and `app/icons/` are made from the design board by `python3 tools/art.py`.
- `design/` has the design board files.
- `tools/serve.ps1` is a Windows test server.
- `tools/phone.ps1` lets phones on the same Wi-Fi open the app for testing.

The scene above the panda follows the clock. Everything else follows the phone's light or dark setting.
The two pixel fonts come from Google Fonts and are kept for offline use after the first visit.

Test it from Ubuntu: `python3 -m http.server 8123 --directory app`, then open http://localhost:8123

Each person's record is saved only in their own browser (localStorage, key `coinda.v1`).
Do not change the square amounts or their order in `app/app.js` once people use it.
Keep the web address the same too: a new address starts with an empty record.

## Going online

Merging to `main` runs `.github/workflows/deploy.yml`: it runs `node tools/check.mjs`, then puts `app/` on Cloudflare Pages.
Pull requests are only checked. If a check fails, the live app stays as it was.

The GitHub repo needs two secrets: `CLOUDFLARE_API_TOKEN` (only the "Cloudflare Pages: Edit" permission) and `CLOUDFLARE_ACCOUNT_ID`.
