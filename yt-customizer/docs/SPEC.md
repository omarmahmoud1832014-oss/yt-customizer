# Internal spec & research notes (not for publication)

## Research method and limits
Tools available: public web search only. No browser automation, no access to Reddit/Discord APIs, no Chrome. Two
searches were run (extension listings; GitHub issues on layout breakage). Search results were thin: mostly store
listings and a handful of GitHub issue threads. **No claim below is a statistic**; findings are qualitative and the
rest are labelled hypotheses.

## Observed (from sources retrieved)
1. **Layout changes break extensions repeatedly.** Issues in Return YouTube Dislike (#1043, #801, #944), YouTube Redux
   (#74) and YouTube Alchemy (#43) describe features failing after YouTube UI updates, and users waiting on patches.
2. **Users want a visible signal when an extension has stopped working** (one commenter in #944 asked for an icon on the
   dislike button when the extension is broken).
3. **Extensions conflict with each other** (Redux layout changes shifting the search bar; code-charity/youtube #213).
4. **Feature-heavy extensions** (100+ toggles, "Tweaks for YouTube", ImprovedTube) exist; some use paid tiers.
   Minimalist-style extensions focus on hiding Shorts/suggestions.

## Hypotheses (unverified)
- Hiding Shorts / comments / suggestions is a frequent request. Speed shortcuts and default speed are common.
- Users distrust broad permissions.

## Priority matrix
| Pri | Feature | Why |
|-----|---------|-----|
| P0 | Settings schema + validation, live apply, per-module error isolation, health indicator | Addresses #1/#2; integrity |
| P1 | Declutter toggles (Shorts, comments, suggestions, end cards, chips, home feed) | Core value, CSS-only = robust |
| P1 | Default speed + `] [ \` shortcuts | Core playback value |
| P2 | Accent color, square thumbnails, grid columns, custom logo | Customization |
| P2 | Export/import/reset | Data control |
| P3 | Not built: per-channel rules, quality locking, profiles, transcript export, i18n | Needs evidence + more maintenance |

## Architecture decisions
- MV3, no build step, plain JS: smallest attack surface and easiest to load unpacked. TypeScript deferred until the
  module count justifies a build.
- Features are `data-ytx-*` attributes on `<html>` + a static stylesheet: no MutationObservers, no polling, works across
  SPA navigation without re-injection. Playback uses one capture-phase `loadedmetadata` listener.
- Each module is registered in `YTX` and run inside try/catch; one failure cannot stop the others.
- Permissions: `storage` + host `https://www.youtube.com/*`. No `tabs`, no `activeTab`, no remote code, no network.
- Data: one local object (`ytxSettings`, `chrome.storage.local`). Never transmitted.
- Messaging: popup→content `ytx:health` only; content script rejects senders other than this extension.
