# YT Customizer (v0.1.0)

Local-first Chrome extension (Manifest V3, no build step) that customizes YouTube. No network access, no analytics.

## Install (development)
1. Open `chrome://extensions`, enable **Developer mode**.
2. **Load unpacked** → select this folder (the one containing `manifest.json`).
3. Open/reload a `https://www.youtube.com/` tab. Click the toolbar icon for quick toggles; **All settings…** for the rest.

Requires Chrome/Chromium 105+ (CSS `:has()`).

## Development
- Edit files, then press reload on the extension card and refresh the YouTube tab.
- Tests (Node 18+): `npm test` (runs `node --test tests/*.test.js`).
- Package: `npm run package` → `yt-customizer.zip`.

## Layout
- `manifest.json`, `background.js` (service worker: settings init/migration)
- `shared/settings.js` — schema, validation, storage (single source of truth for all controls)
- `content/` — `core.js` (module registry), `modules/*` (declutter, appearance, playback, shortcuts, health), `content.css`, `boot.js`
- `ui/`, `popup/`, `options/` — controls are generated from the schema
- `tests/`, `docs/SPEC.md`

## Features
Declutter: hide Shorts, comments, suggested videos, end cards, filter chips, home feed.
Appearance: accent color, square thumbnails, videos per row, custom logo (local image).
Playback: default speed, `]` faster / `[` slower / `\` reset, configurable step.
Data: export / import (validated) / reset. Popup shows a layout health indicator.

## Troubleshooting
- Nothing happens: reload the YouTube tab after installing/updating the extension.
- A feature stopped working after a YouTube update: the popup shows which layout anchor is missing; the CSS selectors in
  `content/content.css` are the first place to update.
- Logo not showing: image must be PNG/JPEG/WebP ≤ 140 KB.

## Known limitations
- Verified only by Node tests and syntax checks. **Not tested in a real browser** (no browser available here): the
  YouTube selectors (Shorts shelves, topbar logo slot, grid variable, thumbnail radius) are best-effort from public
  knowledge and need manual verification.
- `www.youtube.com` only (no m.youtube.com, YouTube Music, embeds). Not tested on Firefox/Safari.
- Hiding is cosmetic (CSS); content still loads in the background.
- Default speed re-applies to every new video; manual speed changes last until the next video loads.

## Manual test checklist
1. Fresh install: popup opens, toggles reflect defaults. 2. Toggle each Declutter option on home, search, watch page.
3. Navigate between pages without reloading; settings still apply. 4. Change default speed → current video changes.
5. Press `]`, `[`, `\` on a watch page; not while typing in search. 6. Pick accent color → progress bar recolors.
7. Upload logo, remove logo. 8. Export, change settings, import → restored. 9. Import a bad JSON → error shown.
10. Reset asks for confirmation. 11. Dark/light OS theme on popup/options. 12. Tab through controls with keyboard.
13. Check the service worker and page consoles for errors.

## Feature status
Implemented: everything listed under Features (code written, unit/integrity tests pass, browser behavior unverified).
Partially verified: YouTube-specific selectors. Not implemented: profiles, per-channel rules, quality lock, transcripts, i18n.
