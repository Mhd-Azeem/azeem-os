# WhatsApp CRM — Starter System (AZ TechNova)

Contacts, chats, follow-ups & broadcast lists. A self-contained static starter: vanilla HTML/CSS/JS, **no external CDN**,
works offline. Brand: black, neon lime green, white, silver. Mobile bottom tabs +
desktop sidebar. Demo data is saved in the browser (localStorage) and every sample
record is labelled **SAMPLE**.

**GitHub branch:** `system-whatsapp-crm` in repo `Mhd-Azeem/azeem-os`
(this folder is the root of that branch — see `../README.md` for push commands.
Pushing needs Azeem's approval first; nothing is pushed automatically.)

## Open it right now (demo mode)

```bash
cd system-whatsapp-crm
python3 -m http.server 8000
# open http://localhost:8000
```

Or open `index.html` directly in a browser.

**Temporary demo password: `azeem123`**

Change it immediately: Settings → Change password. This is only a demo password
for checking on your own device — never use it as a production password.

## Features

- Contacts with tags, pipeline stage, follow-up date and value (search, filter by stage, CSV, print)
- Conversation list (SAMPLE chats, unread counts, status)
- Follow-ups list (due date, done tick-box)
- Broadcast list builder: pick a tag, see matching contacts, copy the list and message (demo only — nothing is sent)
- Message templates with one-tap Copy for copy-paste into WhatsApp
- Pipeline board grouped by stage, with a button to move a contact to the next stage
- Dashboard stats, login, settings (change demo password, backup export/import, delete SAMPLE, reset)
- Clear notes in the app: WhatsApp API charges / hosting / domain are the client's side; SAMPLE price context Rs. 30,000 with advance pending
- Search/filter, Export CSV and Print on list screens
- Plain-English labels with short help text under each section

## Deploy to Cloudflare Pages (when Azeem approves)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Select repo `Mhd-Azeem/azeem-os` and branch `system-whatsapp-crm`.
3. Build settings: framework preset **None**, build command **(empty)**,
   output directory **`.`** (root).
4. Deploy. You get a `*.pages.dev` URL.

This deploys the demo as-is (localStorage per device). It is **not** production
until the steps below are done.

## Next steps to make it production

1. **Real auth** — replace the demo password with proper user accounts/roles
   (for example Cloudflare Pages Functions + signed session tokens, like Azeem OS).
2. **D1 database** — move records from localStorage to Cloudflare D1 so data is
   shared across devices and backed up (binding name `DB`).
3. **R2 storage** — store uploaded files/photos/documents in Cloudflare R2
   (binding name `BUCKET`) if this system needs uploads.
4. Replace all SAMPLE data with real data; delete samples in Settings.
5. Add real contact details only when the owner approves (no real phone numbers
   are stored in this starter).
6. Test on a phone-sized screen and verify live before calling it done.

## Files

- `index.html` — login + app shell
- `assets/styles.css` — black / neon lime / white / silver theme, responsive
- `assets/app.js` — all logic (shared AZ TechNova starter pattern + this system)
- `assets/icon.svg`, `manifest.json` — icon / installable web app metadata
