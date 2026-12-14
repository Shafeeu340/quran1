# Little Ayah – Quran for Kids

A calm, professional Progressive Web App (PWA) for gentle Quran practice with young children.

**Live site:** https://shafeeu340.github.io/quran1/

## Features
- Touch any Arabic word to hear its clear pronunciation
- Listen to full ayahs with active word highlighting
- Beautiful, calm Mushaf-inspired layout with soft colors
- Progress garden that grows with consistent practice (no rankings or pressure)
- Resume exactly where the child left off
- Arabic + English interface
- Installable as a home-screen app (PWA)
- Offline support after first visit for previously loaded content

## Deploy to GitHub Pages (exact steps for this site)

1. Create a **public** repository named `quran1` under the account `shafeeu340`.
2. Upload **all files** in this package to the **root** of the `quran1` repository (not inside any subfolder).
3. Go to **Settings → Pages**.
4. Under **Build and deployment**:
   - Source: Deploy from a branch
   - Branch: `main`
   - Folder: `/(root)`
5. Save and wait 1–3 minutes.
6. The site will be live at: **https://shafeeu340.github.io/quran1/**

### After going live
- Open the link on a phone → menu → “Add to Home Screen” to install it as a real app.
- First load requires internet (Quran text + audio). Subsequent visits work offline for content already viewed.
- When you update the files, users may need to refresh once or clear site data if the service worker is cached.

## Files included
- `index.html` / `404.html` – Full app (404 enables clean client-side routing)
- `manifest.webmanifest` – PWA configuration
- `sw.js` – Service worker for offline shell + caching
- App icons (192px, 512px, maskable)
- This README

## Notes
- Quran text is fetched from public APIs.
- Audio is streamed from free, publicly available sources.
- This is a production-ready prebuilt bundle optimized for GitHub Pages project sites.

Built for calm, focused learning. 🌿


## Offline Download
A floating **⬇ Download for Offline** button appears on the site.
- Tap it once to download all Quran text (114 surahs) for offline use.
- Progress is shown. It retries failed requests automatically.
- After it finishes, the app works offline for reading and previously loaded audio.
- Full audio is streamed on demand and cached when played (to keep download size reasonable).
