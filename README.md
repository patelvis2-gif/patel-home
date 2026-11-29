# Patel Home

Shared board for V, Angela, and Angela's assistant: today's tasks, dinners, kids' schedule, and time away. Anyone can check things off, and it shows who did it and when.

## How it's built

- `index.html` is the whole app. GitHub Pages hosts it.
- `manifest.webmanifest` and the `.png` icons give it a home screen icon and make it open full screen like an app.
- `sync/Code.gs` is a small Google Apps Script that stores the board's data as one **encrypted** file in V's Google Drive.
- Everything is encrypted on the phone with the family passcode before it leaves. The public URL and the Drive file show nothing readable without the passcode.

## Setup (done Nov 28, 2026)

The sync script is deployed as the "Untitled project" Apps Script in patelvis2@gmail.com, and SYNC_URL in index.html points to it. The steps below are kept for reference.

## One-time setup (reference)

1. Go to **script.google.com**, then **New project**. Name it "Patel Home Sync".
2. Delete what's in `Code.gs` and paste in the contents of `sync/Code.gs`. Save.
3. Click **Deploy**, then **New deployment**, then the gear icon, then **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access**. Google will warn that the app isn't verified. Click **Advanced**, then **Go to Patel Home Sync**, then **Allow**. (It's your own script.)
4. Copy the **Web app URL** (it ends in `/exec`).
5. In `index.html`, paste it into `const SYNC_URL = "";` near the top of the script.
6. Open the GitHub Pages link and pick a family passcode. **The first passcode anyone saves becomes the passcode**, so open it yourself first.
7. Share the link and passcode with Angela and the assistant. On iPhone, tap Share and then **Add to Home Screen** so it opens like an app.

## Changing the passcode

In the Apps Script editor, run `resetBoard` once. This wipes the board. Then open the site and enter the new passcode.
