# de-pindot SPEC

## Summary

A bilingual (Filipino and English) typing trainer, live at https://de-pindot.vercel.app and installable as an offline app. Filipino is the default language. It serves people practising typing speed, students who study by typing out their notes, and elementary learners practising spelling on phones. Everything stays on the device: no accounts, analytics, AI calls or third-party requests.

Stack: plain JavaScript (one classic script, no framework or bundler), Tailwind CSS 3, self-hosted Lucide icons, static JSON word lists. Static files in `public/`, deployed on Vercel with a strict CSP. No server-side code.

This file was rebuilt on 2026-11-29 from `README.md`, `CLAUDE.md` and `TODO.md` after the original was lost in a history rewrite. It records what has shipped, not the original wording.

## Screens

All screens live in `public/index.html` as panels. The header has four buttons: Study, Progress, Settings and the theme toggle. The de-pindot name returns to a fresh typing test from any screen.

### Typing test (`#test-panel`)
- Timed or word-count tests in Filipino or English, with random words, a saved word list or a passage.
- Controls: test length, mode, language, practice content, restart and focus mode.
- A running test pauses when the app is hidden or, on touch screens, when the keyboard closes.

### Results (`#results-panel`)
- WPM, raw WPM, accuracy, Try again at the top, Enter starts a new test.
- A private, rule-based typing tip.
- Confetti and a "New personal best!" badge for a faster score at 80% accuracy or more.

### Practice content (`#content-dialog`)
- Choose random words, a word list or a passage. Create, update and delete custom lists and passages (10,000 characters per item, 2,000 words per list).

### Progress (`#progress-panel`)
- Summary of up to 50 recent sessions saved on this device, and Clear history.

### Study hub (`#study-panel`)
- Cards for the study tools: Dictation and Recall. New study tools get a card here and an entry in `studyPanelIds`.

### Dictation (`#dictation-panel`)
- Make a set of words in one language, with optional voice recordings (up to 10 seconds each). Practice by hearing each word and typing it. Results show up to three stars and the missed words.
- Ten built-in sample sets, five per language, with picture tiles.
- Sets and recordings live in IndexedDB (`de-pindot`, store `dictation-sets`).

### Recall (`#recall-panel`)
- Topics with notes and key terms. Practice by typing everything remembered, then see found and missed terms, with score history.
- Four built-in sample topics. Topics live in `localStorage` under `de-pindot-recall-topics`.

### Keyboard tester (`#keyboard-tester-panel`)
- Opened from Settings. Five layouts, held-key count, press duration and chatter detection. Only layout and threshold are saved.

### Settings menu
- Key sound, font, text size, accent color, Keyboard tester, Install app, Show guide.

### First-visit guide
- Language choice, then a step-by-step highlight of the controls (7 steps on a computer, 6 on a phone). Shown once per browser, replayable from Settings.

## User flows

1. **Quick test:** Visitor opens the site, types the shown words, sees results, and presses Enter for another test.
2. **Study notes:** Student saves a passage or Recall topic from their notes, types it out or blurts it from memory, and checks missed terms.
3. **Spelling practice:** A child (or parent) opens a Dictation sample or their own set, hears each word, types it, and reviews missed words.
4. **Offline use:** Visitor installs the app, opens it without a connection, and every feature still works from saved copies.

## States per screen

| Screen | Loading | Empty | Error |
|---|---|---|---|
| Typing test | The saved word list is used for the first words; the fresh list replaces it only if it differs. | Not applicable (built-in words always exist). | Word list unavailable: the built-in `wordBank` / `filipinoWordBank` fallback is used. |
| Progress | Not applicable. | No sessions yet: empty summary. | Corrupt or old sessions are dropped on load (`isValidSession`, `metricsVersion`). |
| Dictation | Sets load from IndexedDB. | No own sets: sample sets are shown. | No microphone or no device voice: sets still work with the device voice or read aloud; a Filipino set never uses an English voice. |
| Recall | Not applicable. | No own topics: sample topics are shown. | Invalid saved topics are skipped. |
| Any (storage blocked) | Not applicable. | Not applicable. | The `storage` wrapper keeps the app working without saving. |

Reduced motion (all screens): every animation, including confetti and the theme reveal, is turned off.

## Acceptance criteria

**Scoring**
- WPM, raw WPM and accuracy follow the formulas in `public/typing-core.js` and its unit tests.
- Pasted text and keyboard-suggestion replacements don't count as typing. Android composition is scored letter by letter.

**Language**
- Every interface string exists in both `language.en` and `language.fil` (enforced by a test).

**Privacy and security**
- No typing data, content or recordings leave the device.
- The app works under the CSP in `vercel.json`: no inline scripts or styles, no CDNs. Only the microphone is allowed by the Permissions-Policy.

**Accessibility and devices**
- axe-core WCAG A/AA passes on every screen in both themes.
- Touch targets are at least 44 px under `(pointer: coarse)`. Layout survives 200% text and phones upright and sideways.
- Everything works by keyboard. Escape closes menus and panels.

**Offline**
- The network-first service worker serves saved copies only when the network fails or takes more than four seconds.

## Out of scope (current)

- Accounts and sync (planned, not designed yet)
- Analytics, AI features on typing data, or any third-party request
- A server-side API (the FastAPI backend was dropped)

## M4 Launch prep

Items from the pre-launch audit (November 2026). Each needs the maintainer before it ships. Tracked in `TODO.md`.

### Changes per screen
- **Settings menu (NEW entry):** a Privacy notice, in Filipino and English.
- **404 (NEW):** `public/404.html`, in Filipino and English.
- **Link preview (CHANGED):** a 1200x630 image for `og:image` and `twitter:image`.

### Acceptance criteria

**Privacy notice**
- Reachable from the Settings menu, with no new header icon.
- Says that history, custom content, Recall topics, dictation sets and voice recordings stay in this browser and are never uploaded.
- Explains how to delete them: Clear history, deleting sets and topics, clearing site data.
- Mentions that Dictation is meant for children and recordings stay on the device.
- Legal wording is marked TODO(human) until the maintainer approves it (RA 10173 transparency).
- All strings in both languages. Covered by a Playwright test and the axe scan in both themes.

**404 page**
- Follows the CSP (no inline script or style), works in both themes, links back to `/`, passes axe at AA, checked by a Playwright test.

**Link preview image**
- Generated by a script like `scripts/build-icons.js` and committed under `public/icons/`.
- Used by `og:image` and `twitter:image`, with `twitter:card` set to `summary_large_image` and the width and height tags updated.
