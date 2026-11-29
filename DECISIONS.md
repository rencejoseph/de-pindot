# Decisions

Entries dated 2026-11-29 were rebuilt from `CLAUDE.md`, `README.md` and the portfolio spec after the original file was lost in a history rewrite. Their original dates are unknown.

- [ACTIVE] 2026-11-29: Filipino is the default language, and every interface string lives in both `language.en` and `language.fil` in `app.js`, enforced by a matching-keys test, because the app is bilingual and a missing string would show blank text.
- [ACTIVE] 2026-11-29: Drop the FastAPI backend and serve the word lists as static JSON in `public/wordlists/`, because it removes cold starts and the Python runtime and makes full offline use possible.
- [ACTIVE] 2026-11-29: Plain JavaScript in one classic script with no framework or bundler, with pure scoring and text rules in `typing-core.js` so they can be unit-tested without a DOM.
- [ACTIVE] 2026-11-29: Nothing leaves the device. History, custom content and settings live in `localStorage` under `de-pindot-` keys, with no analytics, third-party requests or AI calls on typing data unless the maintainer agrees first.
- [ACTIVE] 2026-11-29: All storage access goes through the `storage` wrapper in `app.js`, because browsers that block site data throw on any access and the app must keep working without saving.
- [ACTIVE] 2026-11-29: Everything read back from storage is validated (`isValidSession`, `isValidCustomContent`, `isValidSet`), because saved data can be old or corrupt and must never break startup.
- [ACTIVE] 2026-11-29: Dictation sets live in IndexedDB, not `localStorage`, because recordings are Blobs. Recall topics are plain text, so they use `localStorage` through `app.storage`.
- [ACTIVE] 2026-11-29: Dictation uses only on-device voices (`localService`), and a Filipino set is only said by a Filipino voice, because online voices send the text to a server and an English voice mispronounces Filipino words.
- [ACTIVE] 2026-11-29: Built-in sample sets and topics live in code and are copied into storage only when the user adds one, so samples never change.
- [ACTIVE] 2026-11-29: Strict CSP and Permissions-Policy in `vercel.json`: no inline scripts or styles, no CDN assets, self-hosted vendor files with their licence, `blob:` media for recordings, and only the microphone allowed. `scripts/serve.js` sends the same headers so local behaviour matches production.
- [ACTIVE] 2026-11-29: Lucide icons are a generated subset in `public/vendor/lucide-icons.js`, checked by a unit test, because the full library is 358 KB and the app uses about 30 icons.
- [ACTIVE] 2026-11-29: The compiled `public/styles.css` is committed and CI checks it is up to date, so every deployment has the stylesheet.
- [ACTIVE] 2026-11-29: The service worker is network-first and uses saved copies only offline or after four seconds, so online users always get the latest version with no update step.
- [ACTIVE] 2026-11-29: The header has exactly four buttons (Study, Progress, Settings, theme toggle). New study tools get a Study hub card and new preferences go in Settings. The theme toggle stays in the header because its reveal animation starts from the button.
- [ACTIVE] 2026-11-29: Hover styles live inside `@media (hover: hover)` and focus rings use `focus-visible:`, because tapped buttons otherwise stay highlighted on phones and rings would show after a tap.
- [ACTIVE] 2026-11-29: Phone typing goes through the hidden `#typing-input` (`input` and `beforeinput`), not `keydown`, and Android composition updates are scored letter by letter, because Android keyboards send whole words as compositions.
- [ACTIVE] 2026-11-29: Scoring changes that make old sessions incomparable bump `metricsVersion`, and older sessions are dropped on load. Version 2 (November 2026) counts spaces after correct words and ignores deleted letters.
- [ACTIVE] 2026-11-29: Word list changes bump the list `version`, so browsers refresh their cached copy.
- [ACTIVE] 2026-11-29: Commits, pull requests, code and docs carry no AI attribution.
