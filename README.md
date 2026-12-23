# Azeem OS v2 — Advanced Personal System

A private personal system for Azeem / AZ TechNova. Built only with **GitHub + Cloudflare**:
Cloudflare Pages (frontend + Functions API), D1 (database), R2 (document vault).
No build step — vanilla HTML/CSS/JS.

Brand: black, neon lime green, white, silver. Mobile bottom tabs (scrollable) + desktop sidebar.
Installable PWA with offline shell. Plain-English labels everywhere (Money In, Money Out,
Who owes me) with short help text under each section and friendly empty states.

This is Azeem's **main original** data version: real clients, projects, invoice,
tasks, goals and reels (no example records). It uses a fresh localStorage key
(`azeem_os_data_v3_original`) so phones load the original data instead of the
old example data. Temporary password `azeem123`; same Cloudflare env vars.

## Open it right now (demo mode)

Demo mode works without Cloudflare. Data is saved in your browser (localStorage)
with Azeem's main original data loaded.

```bash
cd azeem-os
python3 -m http.server 8000
# open http://localhost:8000
```

Or open `index.html` directly in a browser (PWA/service worker need http/https).

**Temporary demo password: `azeem123`**

Change it immediately: Settings → Change demo password.
This is only a demo password for your own device — never use it as the production password.

## Features

1. **Dashboard** — Money In / Money Out / profit, who owes you, active projects, tasks due, reel views/shares, charts
2. **Money In & Out** — income/expense entries (stored as `income`/`expense`), categories, who-owes-me list
3. **Clients & Leads (CRM)** — pipeline status in plain words, follow-up dates, notes, copy-paste WhatsApp templates
4. **Projects** — just asked → price sent → waiting for advance → building → delivering → waiting for balance → support, deadline, progress %, price/advance/balance
5. **Invoices** — auto number, quantity × rate totals, advance/balance, print / save-as-PDF view
6. **Tasks & Goals** — priorities, due dates, done checkboxes, goal progress
7. **Calendar** (v2) — month grid + agenda list of tasks due, client follow-ups, project deadlines and scheduled content; previous/next month, today highlighted, click an item to open its section
8. **Content (Reels)** — @ai.videosgen + @aztechnovacom ideas, captions/hashtags copy-paste, schedule list, views/likes/shares/follows, chart
9. **Documents** — private vault, upload to R2 in production, metadata in demo, search, categories
10. **Learning & Life** — English practice log, driving licence checklist (Class A + B1), habits with streaks, journal
11. **Reports** (v2) — monthly profit report, client report (value/status/follow-up), content report by account (views/likes/shares/follows); each with **Print** and **Export CSV** (download)
12. **Search** (v2) — one search across clients, projects, tasks, invoices, content, documents, journal, learning, money and goals; grouped results, click to open
13. **Reminders** — bell in the top bar with a count badge; overdue tasks, follow-ups due, advance pending, deadlines, scheduled content; click a reminder to open that section; weekly summary generator
14. **Help** (v2) — how-to for every module in simple words, command examples, keyboard shortcuts, and a button to reopen the welcome checklist
15. **Welcome checklist** (v2) — first-run tour with tick-boxes and Go buttons; dismissible, remembered on the device, reopenable from Help/Settings
16. **Quick-add + button** (v2) — floating button (or press `n`): Money In, Money Out, Task, Client, Project, Content idea; opens the right form prefilled and focused
17. **Undo delete** (v2) — deleting shows a toast with an **Undo** button for a few seconds instead of a confirm popup
18. **Friendly validation** (v2) — required fields, amount/rate/quantity must be more than 0, progress 0–100, real dates only; invalid entries are not saved and the error is explained in simple words
19. **Command bar** — rule-based, no AI key needed:
    - `add expense 2500 food` · `add income 10000 website`
    - `add money in 5000 portfolio` · `add money out 1500 internet`
    - `task call client tomorrow` · `remind me check reels tomorrow`
    - `add client Name` · `add project Name` · `search Halid`
    - `weekly summary` · `who owes`
20. **Settings** — profile, dark/light/auto theme, accent colour, font size, density, language (English/Tamil/Sinhala key headings), currency, package prices, invoice prefix, reminders, content defaults, privacy mode (hide money), auto-lock, password, export/import, CSV export, reset to original data, clear all data, storage usage, about
21. **PWA** — manifest + service worker (cache `azeem-os-v2`), offline shell, installable

### Keyboard shortcuts (computer)

Shortcuts pause while you are typing in a box.

| Keys | What it does |
|---|---|
| `/` | Open Search and start typing |
| `n` | Open the quick-add (+) menu |
| `?` | Open Help |
| `Esc` | Close menus / reminders panel / welcome tour |
| `Alt+1` … `Alt+9`, `Alt+0` | Go to Dashboard, Money, Clients, Projects, Invoices, Tasks, Calendar, Content, Documents, Learning & Life |

## Desktop (EXE) and Android (APK)

Three versions of Azeem OS v2 are provided. All work offline in demo mode with
temporary password `azeem123` (change it in Settings).

### Web version (`azeem-os-web.zip`)
Unzip, then `python3 -m http.server 8000` inside the folder and open
http://localhost:8000 — or deploy this folder to Cloudflare Pages (steps below).

### Windows EXE version (`azeem-os-exe.zip`)
1. Unzip `azeem-os-exe.zip` on a Windows 10/11 64-bit PC.
2. Open the `AzeemOS-win32-x64` folder and double-click `AzeemOS.exe`
   (keep the exe inside its folder with the DLL files).
3. If Windows SmartScreen appears (app is unsigned): **More info → Run anyway**.
4. Login with temporary password `azeem123`, then change it in Settings.
Data is stored on that PC under `%APPDATA%\Azeem OS\`.

### Android APK version (`AzeemOS.apk`)
1. Copy `AzeemOS.apk` to the Android phone and tap it to install.
2. If Android blocks it: allow **Install unknown apps** for your browser/file
   manager (Settings → Apps → Special access → Install unknown apps), then retry.
3. Open **Azeem OS**, login with temporary password `azeem123`, change it in Settings.
The APK is debug-signed (installs and runs normally; not Play Store-ready).
Data stays on the phone.

## Go live: GitHub + Cloudflare (about 5 minutes, your approvals needed)

Nothing here is deployed automatically. Azeem must approve GitHub writes and connect Cloudflare.

### 1. GitHub repo
1. Create a new **private** repo on GitHub, e.g. `azeem-os`.
2. Upload/push this folder's contents to it (or approve Muse to push via the connected GitHub).

### 2. Cloudflare Pages
1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Select the `azeem-os` repo.
3. Build settings: framework preset **None**, build command **(empty)**, output directory **`.`** (root).
4. Deploy. You get a `*.pages.dev` URL.

### 3. D1 database (binding name must be `DB`)
1. Cloudflare → Storage & Databases → D1 → Create database: `azeem-os-db`.
2. Pages project → Settings → Bindings → Add D1 database: variable name `DB`, database `azeem-os-db`.
3. Optional: run `schema.sql` in the D1 console (the API also auto-creates its table).
4. Redeploy.

### 4. R2 bucket (binding name must be `BUCKET`)
1. Cloudflare → R2 → Create bucket: `azeem-os-documents`.
2. Pages project → Settings → Bindings → Add R2 bucket: variable name `BUCKET`, bucket `azeem-os-documents`.
3. Redeploy.

### 5. Environment variables (production password)
Pages project → Settings → Environment variables (Production):
- `AZEEM_OS_PASSWORD` = a strong password only you know (never type it in chat)
- `SESSION_SECRET` = a long random string

Redeploy after adding. Login then checks the production password and issues a
signed (HMAC) session token valid 7 days. Demo password stops applying in connected mode.

### Wrangler alternative
`wrangler.toml` is included. Replace the D1 `database_id` placeholder, then:
```bash
wrangler d1 create azeem-os-db
wrangler r2 bucket create azeem-os-documents
wrangler d1 execute azeem-os-db --file=./schema.sql --remote
wrangler pages secret put AZEEM_OS_PASSWORD
wrangler pages secret put SESSION_SECRET
wrangler pages deploy .
```

## Data & safety notes

- This is the main original data. WhatsApp CRM for Halid: Rs. 30,000 total,
  **Rs. 10,000 advance pending — not received**, Rs. 20,000 balance.
- No phone numbers are stored for Nithin. No location is posted anywhere.
- Layout fits phone widths with no sideways page scrolling; light theme is in Settings → Appearance.
- Export a JSON backup regularly (Settings). Demo data lives only in that browser.
- Keep the GitHub repo private. Never commit `.dev.vars`, `.env`, or real passwords.

## Files

- `index.html`, `assets/styles.css`, `assets/app.js` — frontend
- `functions/api/[[path]].js` — Cloudflare Pages Functions API (auth, CRUD, R2 upload)
- `schema.sql` — D1 schema
- `wrangler.toml` — bindings config
- `manifest.json`, `sw.js`, `assets/icon.svg` — PWA
- `tests/v2.test.js` — headless Node tests: `node tests/v2.test.js` (views, totals, reminders, commands, search, reports/CSV, validation, undo, fake-DOM smoke)
