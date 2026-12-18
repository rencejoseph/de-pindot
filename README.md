# de-pindot

[![CI](https://github.com/rencejoseph/de-pindot/actions/workflows/ci.yml/badge.svg)](https://github.com/rencejoseph/de-pindot/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A typing trainer and study tool in Filipino and English. It works offline, installs like an app, and keeps everything on your device.

**Try it: [de-pindot.vercel.app](https://de-pindot.vercel.app)**

![de-pindot on a computer running a 15-word Filipino typing test that ends at 129 WPM, 99% accuracy and a new personal best, next to an iPhone showing the Study tools: Dictation and Recall](docs/screenshots/hero.gif)

*Pindot* is Filipino for "press" or "tap". Most typing trainers are English-only, so I built one where Filipino is the default and studying is part of the app: you can type out your notes, practise recalling them from memory, or give a child a spelling test on a phone.

## Highlights

- **Typing tests** in Filipino or English (timed or by word count), on random words, your own word lists or passages, with local progress history and personal bests.
- **Study tools:** Dictation (spelling practice with the device voice or your own recordings) and Recall (type what you remember about a topic, then see which key terms you got and which you missed).
- **Works on phones:** Android keyboards that compose whole words are scored letter by letter, touch targets are at least 44 px, and the layout survives 200% text and landscape mode.
- **Accessible:** every screen passes an automated WCAG 2.1 AA scan (axe-core) in both light and dark themes, works fully by keyboard, and respects reduced motion.
- **Private and secure:** no backend, no accounts, no analytics. A strict Content Security Policy blocks inline and third-party scripts, and all assets are self-hosted.
- **Offline-ready:** an installable app with a network-first service worker.
- **Tested:** Node unit tests for scoring and matching, Playwright end-to-end tests (including one regression test per past bug), and CI on every push, with a cross-browser smoke test in Firefox and WebKit.

## Tech and decisions

Plain JavaScript with no framework or bundler, Tailwind CSS, and static JSON word lists, deployed on Vercel. Scoring and text rules are pure functions in [`public/typing-core.js`](public/typing-core.js), so they can be unit-tested without a browser. [DECISIONS.md](DECISIONS.md) explains the main trade-offs (for example, why the original FastAPI backend was dropped in favour of static files), and [SPEC.md](SPEC.md) describes every screen. Colours, spacing and components come from a small design system (tokens for both themes, shared buttons, cards and headings), described in [DESIGN.md](DESIGN.md).

---

# Details

## Word lists

English and Filipino vocabulary lives in versioned JSON files, served as ordinary static files next to the page:

- `public/wordlists/en.json`
- `public/wordlists/fil.json`

Each file contains a language code, a list version, and its words. The browser caches fetched lists in `localStorage` and falls back to a smaller built-in list if they can't be loaded. The saved copy is used for the first words shown; each list is downloaded once per visit (the other language is preloaded in the background), and the words are redrawn only if the downloaded list differs from the saved one, so switching language or reloading never flashes a second set of words. Bump the JSON `version` when publishing list changes so clients can refresh their cache.

These are project-maintained lists of common everyday words (about 1,550 English and 1,130 Filipino words), not a complete dictionary or a third-party word corpus. Entries must be lowercase letters from any alphabet, optionally joined by hyphens (`araw-araw`); the app drops anything else, and a unit test fails on it. Review Filipino spelling and usage when adding entries.

## Navigation and test settings

The header has four buttons, the same on phones and computers: **Study** (the study tools: Dictation and Recall), **Progress**, **Settings**, and the **sun/moon** button that switches between dark and light mode with a short reveal animation from the button (tapping it again mid-animation switches straight back). On a first visit the app uses the device's light or dark setting and follows it until you pick a theme with that button. Settings holds the **Key sound** switch, the font, text size and accent color (emerald by default, or sunflower, blue or violet, remembered separately for each theme), the **Keyboard tester**, **Privacy** (a notice in English and Filipino saying what is stored on the device, that nothing is uploaded, how Dictation handles children's voice recordings, how to delete your data, and who runs de-pindot with an email and GitHub issues link for privacy questions), and **Show guide**. The Study button stays highlighted while any study screen is open, and closing a study tool returns to the typing test.

Click or tap the **de-pindot** name in the header to go back to a fresh typing test from any screen; it closes menus, panels and focus mode. Changing the test length or switching between timed and word-count tests keeps the words already shown (adding or removing words to fit); **Restart**, a language change, or new practice content draws new words.

On touch screens, buttons don't keep a hover highlight after being tapped, focus rings appear only when navigating with a keyboard, and every button is at least 44 × 44 px. Menus stay inside the screen and scroll on their own when they are taller than the space below them, and every screen opens at its top. With large text (up to 200%) or a very narrow window, the header buttons and the controls row wrap onto more lines instead of being cut off.

On a phone held sideways, the instructions and word-list line are hidden and the typing area is shorter, and while typing only the countdown, Restart and the words remain, so the words stay above the on-screen keyboard.

A running test **pauses** when you switch to another app or tab or lock the screen, and on touch screens when the keyboard is closed by tapping elsewhere: the clock stops and a "Paused" note appears over the words. Tap the words or keep typing to continue; time spent paused isn't counted, so a test is never finished (and saved) while nobody is typing.

The interface text uses the device's system font; the words you type use the font chosen in Settings (monospace by default). On computers, the typing area sits in the upper part of the window. When the system asks for more contrast, the control bar, typing box, cards and menus get clearer borders.

Panels, menus, study screens and new words fade in with a slight rise (about 0.2 s) instead of snapping; Study and Progress grow out of the top-right corner, where their buttons are. Only opacity and transform are animated. Bounce is kept for celebrations (a new personal best, a right Dictation answer); everything else settles without overshoot. The app also has app-like touches:
- buttons press in slightly under a finger and ease back out;
- changing the test length rolls the number to its new value (up for longer, down when it wraps back to 15), the timed/word-count icon cross-fades and the instructions below the controls fade in with the new wording, and toolbar icons fade to their hover colour under a mouse;
- lists and cards slide in one after another, and cards lift under the mouse;
- the settings gear turns as its menu opens, and the sun or moon spins in when the theme changes;
- each correctly typed word gives a tiny bounce;
- typing results rise in one number at a time;
- in Dictation, Play again pulses while a word is being said, and a wrong answer shakes the answer box.

Confetti celebrates a **new personal best**: a faster speed than every earlier test of the same kind (language, timed or word count, same length, random words) with at least 80% accuracy, shown with a "New personal best!" badge. It also celebrates every right Dictation answer (a small burst) and a perfect Dictation set (a full burst).

All of it, and the other motion in the app, is turned off when the system's "reduce motion" setting is on.

When a test ends, the results screen puts **Try again** at the top, next to the title, and press **Enter** to start a new test (Space doesn't, so a reflexive space after the last word won't skip your results). The whole results screen fits a laptop window (1280×720 and up), and phones held upright down to iPhone SE size, without scrolling; the on-screen keyboard closes when results appear.

## How scores are calculated

The formulas live in `public/typing-core.js` and have unit tests.

- **WPM**: correct characters on screen, plus the spaces after correctly typed words, divided by 5, per minute. Letters typed correctly and then deleted don't count, so correcting mistakes can't raise your speed.
- **Raw WPM**: every character key press, including spaces and mistakes, divided by 5, per minute.
- **Accuracy**: correct key presses divided by all key presses, rounded down, so any mistake shows below 100%.
- Times under one second count as one second. Timed tests use the browser's monotonic clock, so changing the system clock mid-test has no effect.
- Pasted or dragged-in text, and words replaced by a phone keyboard's suggestions, don't count as typing.
- Phone keyboards that build up a word before committing it (Gboard, Samsung Keyboard and most Android keyboards) are scored letter by letter as the word is built: letters colour as you type, the timer starts on the first letter, and a typo you fix before pressing Space still counts as a mistake, as on a computer.
- Curly quotes, long dashes, ellipses and non-breaking spaces in custom passages are converted to the plain characters a keyboard types, so text pasted from Word, Google Docs or a PDF can be typed exactly.

Sessions are saved with a `metricsVersion`. Sessions from before November 2026, when WPM left out spaces and counted deleted letters, are removed when history loads, because their scores aren't comparable.

## Local session history

Completed typing sessions are saved in the browser's `localStorage` on the current device, with up to 50 recent sessions retained. The progress screen summarizes speed, accuracy, errors, and completed words; it is not tied to an account or synchronized between browsers or devices. Use **Clear history** on the progress screen to remove the locally saved sessions.

The **Key sound** switch in Settings plays a short, trimmed keyboard recording while typing. It uses Web Audio, which starts within a few milliseconds of a key press; the audio engine is woken on your first tap, click or key press (and again after the app comes back from the background), and a sound that can't start promptly is skipped rather than played late. On phone keyboards that build up a word before committing it, each key press clicks as it happens, not all at once when the word is committed. It is off by default; your choice is saved in this browser.

## Custom practice and focus mode

Open the practice-content popup in the test controls to choose random words, a saved word list, or a passage. Use **Manage custom content** in the popup to create, save, update, or delete lists and passages. Word lists are sampled randomly; passages are typed in order with their punctuation and capitalization. Custom content is kept in this browser and limited to 10,000 characters per item and 2,000 words per list.

Use the expand button in the test controls to enter focus mode. It hides the surrounding interface while keeping the test active. Press **Escape** or use the floating exit button to leave focus mode.

The results page offers a private, rule-based typing tip based on accuracy and, when enough comparable history exists, recent sessions in the same language, test mode, and content type. It does not send typing data to an AI service.

## First-visit guide

On the first visit, the app asks whether to use English or Filipino, then a short guide highlights the controls in turn: the typing area, the test settings, language and restart, dictation, the keyboard tester, and progress and settings. On phones and tablets without a keyboard or mouse, the keyboard tester step is skipped (7 steps on a computer, 6 on a phone). Use **Next**, **Back**, or the arrow keys to move through it, and **Skip** or **Escape** to close it. It is shown once per browser; **Show guide** in the settings menu replays it, starting again with the language choice.

## Dictation

**Study → Dictation** opens dictation practice, for spelling words you hear, like a classroom spelling test.

1. **Make a set.** Name it, choose Filipino or English, and type each word with its correct spelling; that is the answer key. Press **Enter** in a word to move to the next one. Tap the speaker beside a word to hear how the device voice will say it. Recording is optional: tap the microphone to record yourself saying the word (up to 10 seconds, so a sentence using the word also fits), for example if the device voice says it wrongly or has no voice for the language.
2. **Practice.** Each word is said for the learner, and **Play again** repeats it: its recording if it has one, otherwise the **device's own voice** (the browser's speech synthesis). **Slower** (a snail icon beside Stop during practice, and a switch on the start screen) says the words at a slower pace, for younger learners; the device voice drops from 0.9× to 0.6× speed and recordings play at 0.75×, and the choice is remembered on this device. Words with neither a recording nor a voice are read aloud by someone in person; the start screen then has a collapsed **For the reader** list of the words in order. Shuffling is offered only when every word can be said by the app, so a live reader's order always matches the screen.
3. **Check.** The learner types the word and presses **Enter**. A row of dots shows progress through the set (green for right, amber for missed), and a right answer gets a star and a cheer ("Great job!", "Magaling!"). Capital letters and extra spaces are ignored; everything else, including ñ and hyphens, must match. A correct answer moves on by itself. A wrong one shows the correct spelling with the missed letters marked, above the answer box so a phone keyboard can't cover it.
4. **Review.** Results show up to three stars (all right, or at least 90%, earns three), a headline and the score, then list the missed words, with **Practice missed words** to drill only those. The set keeps its last 20 full-set scores; practicing only missed words doesn't change them.

**Sample sets** are ready to use without any setup, each with a coloured picture tile (a palette for colours, a paw for animals, a backpack for school things, and so on) so younger learners can find them without reading every title: five in Filipino (body parts, colors, animals, school things, days of the week) and five in English (colors, animals, school things, tricky words, days of the week). The samples in the interface language are listed first, and the other language's samples are folded away below them. Practice a sample directly, with the device voice saying the words, or tap **Add** to copy it into your sets, where you can change the words or record your own voice for each word. Samples themselves never change, and practicing one directly doesn't save a score. They are defined in `sampleSetData` in `public/dictation.js`.

Sets and recordings are stored in this browser's IndexedDB database (`de-pindot`, store `dictation-sets`). They are never uploaded, and clearing the site's data removes them. A set holds up to 100 words of up to 60 characters each. Recording needs microphone permission; on Vercel the `Permissions-Policy` header allows the microphone for this site only, and the CSP allows `blob:` media so recordings can play. Where recording isn't available, sets still work with the device voice or read aloud. Dictation can't be opened while a typing test is running.

**Which voices are used.** Only voices that run on the device are used (`localService`): some browsers, such as Chrome on a computer, also offer online voices that send the text to a server, and nothing typed in de-pindot leaves the device. A Filipino set is only ever said by a Filipino (Tagalog) voice, never an English one, which would mispronounce the words. Most Android phones have a Filipino voice; iPhones, iPads, Windows and Mac usually don't (iOS has no Filipino voice under Settings → Accessibility → Spoken Content → Voices). There, the start screen says the device has no Filipino voice and offers recording your own voice or reading the words aloud. English voices are available almost everywhere.

## Recall

**Study → Recall** is "blurting" practice: type everything you remember about a topic, then compare it with your notes. Producing material from memory (retrieval practice) helps retention far more than copying it.

1. **Make a topic.** Give it a name, choose Filipino or English, and paste or type your notes (up to 10,000 characters). Text can come from a PDF, or from a photo of handwritten notes via Google Lens or Live Text. As you type, the app suggests **key terms**: words that aren't everyday words (they aren't in the typing word lists or their forms) are suggested first and preselected. Tap any suggestion to include or leave it out, or add your own, including several-word terms like "water vapor". A topic has up to 40 key terms.
2. **Practice.** The notes are shown, with key terms highlighted, until you tap **Hide notes and start**. Then type everything you remember, in your own words and in any order. A word count and timer show how long you've spent.
3. **Check.** Each key term is marked as recalled or missed. Matching ignores capitals and accents and accepts other forms of a word: English plurals and endings (*planets*, *evaporated*), longer words sharing most of their beginning (*evaporates* for *evaporation*), and common Filipino forms (*kumain*, *kinain* and *kakain* for *kain*; prefixes like *mag-* and *nag-*). A several-word term needs all its words. If the app misses a term you did remember, tap **I got this** to count it.
4. **Review.** Results show your notes with found terms underlined in the accent color and missed ones in red, next to what you wrote, plus your score history for the topic (for example *4/8 → 6/8 → 8/8*). **Try again** starts over from the notes.

Four **sample topics** are included: *Mga Bahagi ng Halaman* and *Mga Anyong Lupa* in Filipino, *The Water Cycle* and *The Solar System* in English. Practice one directly (no score is saved) or tap **Add** to copy it into your topics and change it.

Topics and scores (the last 20 per topic) are saved in this browser's `localStorage` under `de-pindot-recall-topics`, up to 50 topics. The matching rules live in `public/typing-core.js` (`findRecalledTerms`, `wordsMatch`, `suggestKeyTerms`) and have unit tests.

## Keyboard tester

**Settings → Keyboard tester** opens a tester for checking a physical keyboard. Choose a full-size, TKL, 75%, 65%, or 60% layout, then press keys to see which ones the browser reports, how many are held at once, and how long each press lasts. A key is flagged for possible chatter when it is pressed again within the chosen threshold (40 ms by default) of being released. The tester is unavailable while a test is running. Press **Escape** once to move to the tester controls and twice quickly to close it. Only the layout and threshold choices are saved in this browser; keystrokes are never stored or sent anywhere. Some keys, such as Fn and certain OS shortcuts, cannot be detected by a web page.

## Install as an app

de-pindot can be installed like an app, with its own icon, full screen without browser bars, and working **offline** once it has been opened.

- **Android (Chrome) and desktop (Chrome, Edge):** Settings → **Install app**, or the browser's own install button. The row appears only when the browser offers installation.
- **iPhone and iPad (Safari):** Settings → **Install app** shows the steps: tap Share, then **Add to Home Screen**. On iPhone and iPad the home-screen app keeps its own saved data, separate from Safari, so history, dictation sets and Recall topics saved in Safari don't carry over.

The pieces:

- `public/manifest.webmanifest` describes the app: name, icons, colors, full-screen display. The splash screen and status bar are dark, matching the default theme; the browser's theme color follows the app's light and dark mode.
- `public/sw.js` is the service worker. It is **network first**: requests go to the network as usual and a copy of each response is kept, used only when the network fails or takes more than four seconds. Online users always get the latest version, with no update step. Bump `CACHE_NAME` only to discard every saved copy; add new app files to `APP_SHELL` so they're available offline straight after the first visit.
- Icons are drawn by `scripts/build-icons.js` (a "d" and a "p" sharing one stem, like yin and yang, on a teal keycap) and committed in `public/icons/`: 192 and 512 px, a maskable version Android can crop to any shape, the 180 px iPhone/iPad icon, and the SVG favicon. Run `node scripts/build-icons.js` after changing the design.
- Page padding includes the safe areas, so content clears the iPhone notch and home indicator in the installed app. Installed apps also ask the browser to keep their storage persistent.

## Run locally

Install the Node.js LTS release, then:

```bash
npm install
npm run build
npm run serve
```

Open `http://localhost:5500`. `npm run serve` (`scripts/serve.js`) serves `public/` with the same security headers as the production site, including the Content Security Policy, so local behaviour matches production. The app is entirely static: there is no server-side code.

## Testing

The project has two test suites:

- `tests/unit` uses Node's built-in test runner on `public/typing-core.js` (WPM, raw WPM, accuracy, text normalization, word-list validation, Recall matching) and on the word lists themselves (shape, duplicates, malformed words). It also checks that the markup and scripts use design tokens rather than fixed palette colours, and that every token has a value in both themes.
- `tests/e2e` uses Playwright to drive the app in Chromium, served by `scripts/serve.js` under the production Content Security Policy. It covers the first-visit guide, loading the word lists and the fallback, complete tests in English and Filipino, input handling on desktop and phones (including Android-style word composition), dictation and Recall, the installable app (manifest, icons, offline use, the Install row), regression tests for past issues, cross-device layout (phones upright and sideways, 200% text, touch target sizes, menus and pausing), key sound timing, and an axe-core WCAG A/AA scan of every screen in both themes.
- `tests/e2e/browsers.spec.js` is a smoke test of every screen that CI also runs in Firefox and WebKit (Safari's engine, on desktop and as an iPhone). To run it locally, install those browsers and set `CROSS_BROWSER=1`: `npx playwright install firefox webkit`, then `CROSS_BROWSER=1 npx playwright test --project=firefox --project=webkit --project=webkit-iphone`.

Install the browser once, then build and run everything:

```bash
npx playwright install chromium
npm run build
npm test
```

Playwright starts `scripts/serve.js` on port 5500 itself, or reuses one already running there. The offline service worker is blocked in tests except in `tests/e2e/pwa.spec.js`, so other tests always see the network.

GitHub Actions runs the same checks on every push to `master` and every pull request (`.github/workflows/ci.yml`), plus the Firefox and WebKit smoke test in a separate job that is reported but doesn't yet block merging. If the end-to-end tests fail there, the run's **playwright-report** artifact contains screenshots and error details.

## Security configuration

There is no server-side code: scores, custom content, dictation sets and Recall topics stay in the browser. Vercel applies a restrictive Content Security Policy and standard security headers (`vercel.json`). Tailwind CSS is compiled during the build and the Lucide script is self-hosted, so the policy needs no inline-script or third-party script exceptions. It permits inline style attributes only for the app's runtime theme transition and popup positioning; no inline style blocks are used. Media may come from `blob:` URLs (dictation recordings), and the `Permissions-Policy` allows only the microphone. Keep external scripts and styles self-hosted if dependencies are added later.

## Deployment

### Vercel

The site is static files in `public/`, deployed as a single Vercel project:

- `public/index.html` is the page; `public/app.js`, `public/typing-core.js`, `public/dictation.js` and `public/recall.js` are its scripts, and `src/input.css` is the Tailwind source.
- `npm run build` compiles Tailwind to `public/styles.css`. The compiled file is committed so the deployment always has it; rebuild and commit it whenever `src/input.css`, `public/index.html`, `public/404.html`, `public/app.js`, `public/dictation.js` or `public/recall.js` change. CI fails if it is out of date.
- `public/wordlists/` holds the word lists, `public/vendor/lucide-icons.js` the self-hosted icons (only the ~30 Lucide icons the app uses, 12 KB instead of the full 358 KB library; regenerate it with `npm run build:icons` after adding an icon, which a unit test checks), and `public/icons/`, `public/manifest.webmanifest` and `public/sw.js` the installable app.

To deploy, import this GitHub repository into Vercel and keep the project root at the repository root. Vercel builds the stylesheet with `npm run build`, serves `public/`, and applies the headers in `vercel.json`. Pushes to the production branch create production deployments; other branches and pull requests get preview deployments.
