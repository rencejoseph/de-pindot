# de-pindot

## Word lists

English and Filipino vocabulary is stored in versioned JSON files:

- `backend/wordlists/en.json`
- `backend/wordlists/fil.json`

Each file contains a language code, a list version, and its words. The backend serves them from:

- `GET /api/words/en`
- `GET /api/words/fil`

The browser caches fetched lists in `localStorage` and falls back to a smaller built-in list if the API is unavailable. The saved copy is used for the first words shown; each list is downloaded once per visit (the other language is preloaded in the background), and the words are redrawn only if the downloaded list differs from the saved one, so switching language or reloading never flashes a second set of words. Bump the JSON `version` when publishing list changes so clients can refresh their cache.
These are project-maintained lists of common everyday words (about 1,550 English and 1,130 Filipino words), not a complete dictionary or a third-party word corpus. Entries must be lowercase letters from any alphabet, optionally joined by hyphens (`araw-araw`); the app drops anything else, and an API test fails on it. Review Filipino spelling and usage when adding entries.

## Navigation and test settings

The header has four buttons, the same on phones and computers: **Study** (the study tools: Dictation and Recall), **Progress**, **Settings**, and the **sun/moon** button that switches between dark and light mode with a reveal animation from the button. Settings holds the **Key sound** switch, the font, text size and accent color, the **Keyboard tester**, and **Show guide**. The Study button stays highlighted while any study screen is open, and closing a study tool returns to the typing test.

Click or tap the **de-pindot** name in the header to go back to a fresh typing test from any screen; it closes menus, panels and focus mode. Changing the test length or switching between timed and word-count tests keeps the words already shown (adding or removing words to fit); **Restart**, a language change, or new practice content draws new words.

On touch screens, buttons don't keep a hover highlight after being tapped, and focus rings appear only when navigating with a keyboard.

Panels, menus, study screens and new words fade in with a slight rise (about 0.2 s) instead of snapping; only opacity and transform are animated. All of it, and the other motion in the app, is turned off when the system's "reduce motion" setting is on.

When a test ends, the results screen puts **Try again** at the top, next to the title, and press **Enter** to start a new test (Space doesn't, so a reflexive space after the last word won't skip your results). The whole results screen fits a laptop window (1280×720 and up) without scrolling; on phones, Try again, the main numbers and the typing tip fit on the first screen, the on-screen keyboard closes, and the chart and detailed numbers follow below.

## How scores are calculated

The formulas live in `public/typing-core.js` and have unit tests.

- **WPM**: correct characters on screen, plus the spaces after correctly typed words, divided by 5, per minute. Letters typed correctly and then deleted don't count, so correcting mistakes can't raise your speed.
- **Raw WPM**: every character key press, including spaces and mistakes, divided by 5, per minute.
- **Accuracy**: correct key presses divided by all key presses, rounded down, so any mistake shows below 100%.
- Times under one second count as one second. Timed tests use the browser's monotonic clock, so changing the system clock mid-test has no effect.
- Pasted or dragged-in text, and words replaced by a phone keyboard's suggestions, don't count as typing.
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

1. **Make a set.** Name it, choose Filipino or English, and type each word with its correct spelling; that is the answer key. Press **Enter** in a word to move to the next one. Optionally tap the microphone beside a word to record yourself saying it (up to 10 seconds, so a sentence using the word also fits).
2. **Practice.** For recorded words, the app plays the recording and **Play again** repeats it. For words without a recording, someone reads them aloud in person; the start screen has a collapsed **For the reader** list of the words in order. Shuffling is offered only when every word is recorded, so a live reader's order always matches the screen.
3. **Check.** The learner types the word and presses **Enter**. Capital letters and extra spaces are ignored; everything else, including ñ and hyphens, must match. A correct answer moves on by itself. A wrong one shows the correct spelling with the missed letters marked, above the answer box so a phone keyboard can't cover it.
4. **Review.** Results list the missed words, with **Practice missed words** to drill only those. The set keeps its last 20 full-set scores; practicing only missed words doesn't change them.

**Sample sets** are ready to use without any setup: five in Filipino (body parts, colors, animals, school things, days of the week) and five in English (colors, animals, school things, tricky words, days of the week). The samples in the interface language are listed first, and the other language's samples are folded away below them. Practice a sample directly, with someone reading the words aloud, or tap **Add** to copy it into your sets, where you can record your own voice for each word or change the words. Samples themselves never change, and practicing one directly doesn't save a score. They are defined in `sampleSetData` in `public/dictation.js`.

Sets and recordings are stored in this browser's IndexedDB database (`de-pindot`, store `dictation-sets`). They are never uploaded, and clearing the site's data removes them. A set holds up to 100 words of up to 60 characters each. Recording needs microphone permission; on Vercel the `Permissions-Policy` header allows the microphone for this site only, and the CSP allows `blob:` media so recordings can play. Where recording isn't available, sets still work in read-aloud mode. Dictation can't be opened while a typing test is running.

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

## Run locally

Build the self-hosted Tailwind stylesheet after installing the Node.js LTS release:

```powershell
npm install
npm run build
```

In one terminal at the repository root, start the FastAPI server:

```powershell
backend\venv\Scripts\python -m uvicorn backend.main:app --reload
```

In a second terminal, serve the frontend over HTTP:

```powershell
python -m http.server 5500 --directory public
```

Open `http://localhost:5500`. The backend allows cross-origin word-list requests only from `http://localhost:5500` and `http://127.0.0.1:5500` by default during local development. Opening the HTML directly as a `file:` URL is no longer the supported development workflow. The app still works with its built-in word list if the API is offline.

## Testing

The project has two test suites:

- `tests/api` uses pytest to check the word-list API: responses, duplicate or malformed words, security headers and CORS.
- `tests/unit` uses Node's built-in test runner on `public/typing-core.js`: WPM, raw WPM, accuracy, text normalization and word-list validation.
- `tests/e2e` uses Playwright to drive the app in Chromium. It covers the first-visit guide, loading the word lists and the fallback, complete tests in English and Filipino, mistakes and backspace, restart, a custom study passage, phone-keyboard input, matching English and Filipino interface strings, dictation (creating, editing and deleting sets, live and recorded practice using Chromium's fake microphone, missed-word practice, phone layout), regression tests for every issue from the November 2026 QA review, and an axe-core WCAG A/AA scan of every screen in both themes.

Activate the virtual environment, then install the test tools once:

```powershell
backend\venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
npx playwright install chromium
```

Then, with the environment still active, build the stylesheet and run both suites:

```powershell
npm run build
npm test
```

Playwright starts the frontend and API servers itself. If you already have them running on ports 5500 and 8000, it reuses them instead. It runs the servers with `python` on Windows and `python3` elsewhere; set the `PYTHON` environment variable to use a different interpreter.

GitHub Actions runs the same checks on every push to `master` and every pull request (`.github/workflows/ci.yml`). If the end-to-end tests fail there, the run's **playwright-report** artifact contains screenshots and error details.

## Security configuration

The score-submission endpoint was removed; scores and custom practice content remain local to the browser. The API has no cross-origin access by default on Vercel because the frontend and API are same-origin. For a separately hosted frontend, set `DEPINDOT_CORS_ORIGINS` on the API deployment to a comma-separated list of exact origins (scheme, hostname, and port), for example `https://typing.example.com`, and add the API's exact HTTPS origin to the frontend's `connect-src` directive in `vercel.json`. Do not use wildcard origins.

Vercel applies a restrictive Content Security Policy and standard security headers. Tailwind CSS is compiled during deployment, and the Lucide script is self-hosted, so the policy needs no inline-script or third-party script exceptions. It permits inline style attributes only for the app's runtime theme transition and popup positioning; no inline style blocks are used. The API also returns defensive headers. Keep external scripts and styles self-hosted or explicitly integrity-pinned if dependencies are added later.

## Deployment

### Vercel

The repository is arranged for a single Vercel project:

- `main.py` exposes the FastAPI application as a Vercel Python entrypoint.
- `requirements.txt` pins the Python runtime dependencies to exact versions.
- `public\index.html` is served as the static frontend.
- `public\app.js` and `src\input.css` hold the external frontend script and Tailwind source stylesheet.
- `public\typing-core.js` holds the pure scoring and text rules shared by the app and the unit tests.
- `public\dictation.js` and `public\recall.js` hold the two study tools; they load before `app.js`, which creates them.
- `npm run build` compiles Tailwind to `public\styles.css`. The compiled file is committed so the deployment always has it; rebuild and commit it whenever `src\input.css`, `public\index.html`, `public\app.js` or `public\dictation.js` change. CI fails if it is out of date.
- `public\vendor\lucide.min.js` is the pinned, self-hosted Lucide script.
- `public\favicon.svg` is the browser-tab icon.
- `backend\wordlists` contains the JSON files used by the API.

To deploy, import this GitHub repository into Vercel and keep the project root at the repository root. Vercel builds the stylesheet with `npm run build`, serves the frontend and FastAPI API on the same origin, and applies the headers in `vercel.json`. The app uses that same-origin API automatically; no `DEPINDOT_API_BASE_URL` or CORS configuration is needed for the default deployment.

Pushes to the connected production branch create production deployments; other branches and pull requests get preview deployments. Test `/`, `/api/words/en`, and `/api/words/fil` on the deployment before sharing it. Check the Vercel usage limits and configure firewall or rate-limit rules before a public launch.

For local development, the `backend\venv\Scripts\python -m uvicorn backend.main:app --reload` command above remains the recommended server.