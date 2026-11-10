        lucide.createIcons();

        const wordBank = [
            "about", "above", "accept", "account", "action", "active", "actual", "adapt", "address", "adjust",
            "advice", "after", "again", "agent", "agree", "ahead", "allow", "almost", "alone", "along",
            "already", "always", "amount", "answer", "appear", "approach", "around", "artist", "aspect", "attack",
            "author", "avoid", "aware", "basic", "become", "before", "begin", "benefit", "better", "between",
            "beyond", "binary", "border", "build", "button", "calculate", "camera", "capital", "capture", "careful",
            "career", "center", "change", "chapter", "choice", "circle", "client", "cloud", "code", "common",
        ];
        const wordDisplay = document.getElementById("word-display");
        const typingFrame = document.getElementById("typing-frame");
        const typingViewport = document.getElementById("typing-viewport");
        const typingInput = document.getElementById("typing-input");
        const typingInputSentinel = "\u200B";
        const modeToggle = document.getElementById("mode-toggle");
        const durationSetting = document.getElementById("duration-setting");
        const wordCountSetting = document.getElementById("word-count-setting");
        const themeToggle = document.getElementById("theme-toggle");
        const languageToggle = document.getElementById("language-toggle");
        const settingsContainer = document.getElementById("settings-container");
        const settingsToggle = document.getElementById("settings-toggle");
        const settingsMenu = document.getElementById("settings-menu");
        const fontSetting = document.getElementById("font-setting");
        const textSizeSetting = document.getElementById("text-size-setting");
        const accentSetting = document.getElementById("accent-setting");
        const keySoundToggle = document.getElementById("key-sound-toggle");
        const keySoundStatus = document.getElementById("key-sound-status");
        const practiceContentPicker = document.getElementById("practice-content-picker");
        const practiceContentToggle = document.getElementById("practice-content-toggle");
        const practiceContentMenu = document.getElementById("practice-content-menu");
        const practiceContentSelection = document.getElementById("practice-content-selection");
        const contentDialog = document.getElementById("content-dialog");
        const contentLoadSelect = document.getElementById("content-load-select");
        const contentTypeInput = document.getElementById("content-type-input");
        const contentNameInput = document.getElementById("content-name-input");
        const contentTextInput = document.getElementById("content-text-input");
        const contentEditorStatus = document.getElementById("content-editor-status");
        const contentDeleteButton = document.getElementById("content-delete-button");
        const focusToggle = document.getElementById("focus-toggle");
        const focusExit = document.getElementById("focus-exit");
        const testPanel = document.getElementById("test-panel");
        const resultsPanel = document.getElementById("results-panel");
        const progressPanel = document.getElementById("progress-panel");
        const progressToggle = document.getElementById("progress-toggle");
        const progressFilter = document.getElementById("progress-language-filter");
        const durations = [15, 30, 60, 120];
        const wordCounts = [10, 25, 50, 100];
        const initialWordBuffer = 30;
        const sessionHistoryKey = "de-pindot-session-history";
        const maxSessionHistory = 50;
        const customContentKey = "de-pindot-custom-content";
        const maxCustomContentChars = 10000;
        const maxCustomListWords = 2000;
        const language = {
            en: {
                name: "English",
                nextLanguage: "Filipino",
                switchLanguage: "Switch language to",
                switchToLight: "Switch to light mode",
                switchToDark: "Switch to dark mode",
                settings: "Settings",
                fontFamily: "Font family",
                typingSize: "Typing text size",
                accentColor: "Accent color",
                soundOn: "Mute key sound",
                soundOff: "Enable key sound",
                keySoundUnavailable: "Could not play the keyboard sound.",
                practiceContent: "Practice content",
                randomContent: "Random words",
                customList: "My word list",
                customPassage: "Passage",
                chooseContent: "Choose saved content",
                noSavedContent: "No saved content",
                passageInstructions: "Type the passage in order, preserving punctuation and capitalization. It ends when you finish the last word.",
                manageContent: "Manage custom content",
                contentDialogTitle: "Custom practice content",
                contentDialogDescription: "Your lists and passages stay in this browser.",
                loadContent: "Load saved content",
                newContent: "Create new",
                contentType: "Content type",
                contentName: "Name",
                wordListType: "Word list",
                passageType: "Passage",
                wordListText: "Words (separate with spaces or new lines)",
                passageText: "Passage text (up to 10,000 characters)",
                saveContent: "Save",
                deleteContent: "Delete",
                cancel: "Cancel",
                contentNameRequired: "Enter a name for this content.",
                contentTextRequired: "Enter some words or passage text.",
                contentTooLong: "Keep custom content to 10,000 characters or fewer.",
                tooManyWords: "A word list can contain up to 2,000 words.",
                contentSaved: "Custom content saved in this browser.",
                contentDeleted: "Custom content deleted.",
                confirmDeleteContent: "Delete this saved content?",
                contentStorageError: "Could not save this content in the browser.",
                savedContentLimit: "You can save up to 50 custom items in this browser.",
                focusEnter: "Enter focus mode",
                focusExit: "Exit focus mode",
                coachingTitle: "Typing tip",
                coachSlowDown: "Try slowing down a little and focus on accuracy. Speed will come with practice.",
                coachAccuracy: "Good pace. Aim for fewer mistakes before trying to type faster.",
                coachBuildSpeed: "Your accuracy is strong. Try gradually increasing your speed while keeping it steady.",
                coachKeepPracticing: "Nice work. Keep practicing at a comfortable pace to build consistency.",
                coachProtectAccuracy: "Your speed increased, but accuracy fell compared with your recent tests. Slow down slightly to regain control.",
                coachSpeedUp: "Your accuracy is holding steady. Try a little more speed on your next test.",
                coachBalanced: "Great balance of speed and accuracy. Keep it up!",
                fontMono: "Monospace",
                fontSans: "Sans serif",
                fontSerif: "Serif",
                sizeSmall: "Small",
                sizeMedium: "Medium",
                sizeLarge: "Large",
                colorTeal: "Teal",
                colorSunflower: "Sunflower",
                colorBlue: "Blue",
                colorViolet: "Violet",
                wpm: "WPM",
                wpmFull: "Words per minute",
                rawWpm: "Raw WPM",
                rawWpmHelp: "All character keypresses per minute, including mistakes and corrected characters.",
                netWpmHelp: "Correct character keypresses per minute; each character is one-fifth of a standard word.",
                peakWpm: "Peak WPM (2s)",
                noPeak: "—",
                charactersTyped: "Characters typed",
                errorRate: "Error rate",
                speedOverTime: "Typing speed over time",
                chartSpeed: "2-second speed",
                chartAverage: "Average",
                chartPeak: "Peak",
                chartSeconds: "Seconds",
                chartDescription: (peak, average) => peak === null
                    ? `Typing speed chart. Average ${average} words per minute. At least two seconds of typing are needed to calculate peak speed.`
                    : `Typing speed in complete two-second intervals. Average ${average} words per minute, peak ${peak}.`,
                chartNoData: "Type for at least 2 seconds to see interval speed.",
                secondsShort: "s",
                accuracy: "Accuracy",
                timeLeft: "Time",
                elapsed: "Elapsed",
                second: "second",
                seconds: "seconds",
                words: "words",
                wordsToType: "Words to type",
                timedMode: "Timed mode",
                wordMode: "Word-count mode",
                switchToTime: "Switch to timed mode",
                switchToWords: "Switch to word-count mode",
                changeDuration: (value) => `Change duration, currently ${value} seconds`,
                changeWordCount: (value) => `Change word count, currently ${value} words`,
                restart: "Restart test",
                instructionsTime: "Type the displayed words, then press Space to continue. The timer starts with your first key press.",
                instructionsWords: (count) => `Type all ${count} words. Press Space after each word; testing ends when you finish the last word.`,
                resultsTitle: "Test complete",
                errors: "Errors",
                wordsCompleted: "Words completed",
                time: "Time",
                tryAgain: "Try again",
                progress: "View progress",
                progressTitle: "Your progress",
                progressDescription: "Your completed tests are saved only in this browser.",
                progressFilter: "Language",
                allLanguages: "All",
                sessions: "Sessions",
                personalBest: "Personal best",
                averageSpeed: "Average speed",
                bestAccuracy: "Best accuracy",
                recentSpeed: "Recent speed",
                recentSessions: "Recent sessions",
                progressEmpty: "Complete a test to start tracking your progress.",
                progressNoSessions: "No sessions for this language yet.",
                clearHistory: "Clear history",
                confirmClearHistory: "Clear all locally saved typing sessions?",
                historyCleared: "Local session history cleared.",
                historyClearError: "Could not clear local session history.",
                progressBack: "Back to test",
                oldest: "Oldest",
                latest: "Latest",
                progressChartDescription: (count) => `Typing speed across the last ${count} completed sessions.`,
                sessionMode: (session) => session.mode === "time"
                    ? `${session.duration} sec`
                    : `${session.targetWordCount} words`,
                localSaved: "Session saved on this device only.",
                historySaveError: "This session is shown, but could not be saved in this browser.",
                footer: "A local word list keeps the test fast and available offline.",
                wordListLoading: "Loading the English word list...",
                wordListOnline: (count) => `Using the English word list (${count.toLocaleString()} words).`,
                wordListCached: (count) => `Using the cached English word list (${count.toLocaleString()} words).`,
                wordListFallback: (count) => `Using the offline English word list (${count} words); the server list could not be loaded.`,
            },
            fil: {
                name: "Filipino",
                nextLanguage: "English",
                switchLanguage: "Palitan ang wika sa",
                switchToLight: "Lumipat sa maliwanag na tema",
                switchToDark: "Lumipat sa madilim na tema",
                settings: "Mga setting",
                fontFamily: "Uri ng font",
                typingSize: "Laki ng teksto sa pagta-type",
                accentColor: "Kulay ng accent",
                soundOn: "I-mute ang tunog ng pagta-type",
                soundOff: "I-on ang tunog ng pagta-type",
                keySoundUnavailable: "Hindi mapatugtog ang tunog ng keyboard.",
                practiceContent: "Pagpraktisan",
                randomContent: "Random na mga salita",
                customList: "Aking listahan ng salita",
                customPassage: "Talata",
                chooseContent: "Pumili ng naka-save na teksto",
                noSavedContent: "Walang naka-save na teksto",
                passageInstructions: "I-type ang talata ayon sa pagkakasunod-sunod at panatilihin ang bantas at malaki/maliit na letra. Matatapos ito sa huling salita.",
                manageContent: "Ayusin ang sariling teksto",
                contentDialogTitle: "Sariling teksto para sa ensayo",
                contentDialogDescription: "Sa browser na ito lang mananatili ang iyong mga listahan at talata.",
                loadContent: "Magbukas ng naka-save na teksto",
                newContent: "Gumawa ng bago",
                contentType: "Uri ng teksto",
                contentName: "Pangalan",
                wordListType: "Listahan ng salita",
                passageType: "Talata",
                wordListText: "Mga salita (paghiwalayin gamit ang espasyo o bagong linya)",
                passageText: "Teksto ng talata (hanggang 10,000 karakter)",
                saveContent: "I-save",
                deleteContent: "Burahin",
                cancel: "Kanselahin",
                contentNameRequired: "Maglagay ng pangalan para sa teksto.",
                contentTextRequired: "Maglagay ng mga salita o teksto ng talata.",
                contentTooLong: "Hanggang 10,000 karakter lang ang puwede sa sariling teksto.",
                tooManyWords: "Hanggang 2,000 salita lang ang puwede sa isang listahan.",
                contentSaved: "Naka-save ang sariling teksto sa browser na ito.",
                contentDeleted: "Nabura na ang sariling teksto.",
                confirmDeleteContent: "Burahin ang naka-save na teksto?",
                contentStorageError: "Hindi ma-save ang teksto sa browser na ito.",
                savedContentLimit: "Hanggang 50 sariling teksto lang ang puwedeng i-save sa browser na ito.",
                focusEnter: "Pumasok sa focus mode",
                focusExit: "Lumabas sa focus mode",
                coachingTitle: "Tip sa pagta-type",
                coachSlowDown: "Subukang bumagal nang kaunti at pagtuunan ang kawastuhan. Bibilis ka rin sa pagsasanay.",
                coachAccuracy: "Maganda ang bilis. Bawasan muna ang mga mali bago subukang bumilis.",
                coachBuildSpeed: "Maganda ang kawastuhan. Unti-unting bilisan habang pinananatili ito.",
                coachKeepPracticing: "Magaling. Magpatuloy sa komportableng bilis para maging mas tuloy-tuloy.",
                coachProtectAccuracy: "Bumilis ka pero bumaba ang kawastuhan kumpara sa mga nakaraang pagsusulit. Bawasan nang kaunti ang bilis para mas makontrol.",
                coachSpeedUp: "Nananatiling maayos ang kawastuhan. Subukang bumilis nang kaunti sa susunod.",
                coachBalanced: "Maganda ang balanse ng bilis at kawastuhan. Ipagpatuloy!",
                fontMono: "Monospace",
                fontSans: "Sans serif",
                fontSerif: "Serif",
                sizeSmall: "Maliit",
                sizeMedium: "Katamtaman",
                sizeLarge: "Malaki",
                colorTeal: "Teal",
                colorSunflower: "Sunflower",
                colorBlue: "Asul",
                colorViolet: "Lila",
                wpm: "SKM",
                wpmFull: "Salita kada minuto",
                rawWpm: "Kabuuang SKM",
                rawWpmHelp: "Lahat ng na-type na karakter kada minuto, kasama ang mga mali at inayos na karakter.",
                netWpmHelp: "Tamang karakter kada minuto; katumbas ng ikalimang bahagi ng isang karaniwang salita ang bawat karakter.",
                peakWpm: "Pinakamataas na SKM (2s)",
                noPeak: "—",
                charactersTyped: "Mga na-type na karakter",
                errorRate: "Bahagdan ng mali",
                speedOverTime: "Bilis ng pagta-type sa paglipas ng oras",
                chartSpeed: "Bilis kada 2 segundo",
                chartAverage: "Karaniwan",
                chartPeak: "Pinakamataas",
                chartSeconds: "Segundo",
                chartDescription: (peak, average) => peak === null
                    ? `Tsart ng bilis ng pagta-type. Karaniwang ${average} salita kada minuto. Kailangan ng hindi bababa sa dalawang segundong pagta-type para makuha ang pinakamataas na bilis.`
                    : `Bilis ng pagta-type sa kumpletong dalawang-segundong pagitan. Karaniwang ${average} salita kada minuto, pinakamataas na ${peak}.`,
                chartNoData: "Mag-type nang hindi bababa sa 2 segundo para makita ang bilis kada pagitan.",
                secondsShort: "s",
                accuracy: "Kawastuhan",
                timeLeft: "Oras",
                elapsed: "Lumipas",
                second: "segundo",
                seconds: "segundo",
                words: "salita",
                wordsToType: "Mga salitang ita-type",
                timedMode: "May takdang oras",
                wordMode: "Bilang ng salita",
                switchToTime: "Lumipat sa mode na may oras",
                switchToWords: "Lumipat sa mode na bilang ng salita",
                changeDuration: (value) => `Palitan ang oras, kasalukuyang ${value} segundo`,
                changeWordCount: (value) => `Palitan ang bilang ng salita, kasalukuyang ${value}`,
                restart: "Ulitin ang pagsusulit",
                instructionsTime: "I-type ang mga salitang nakikita at pindutin ang Space para magpatuloy. Magsisimula ang oras sa unang letra.",
                instructionsWords: (count) => `I-type ang ${count} salita. Pindutin ang Space pagkatapos ng bawat salita; matatapos kapag na-type na ang lahat.`,
                resultsTitle: "Tapos na!",
                errors: "Mga mali",
                wordsCompleted: "Mga natapos na salita",
                time: "Oras",
                tryAgain: "Subukan muli",
                progress: "Tingnan ang progreso",
                progressTitle: "Iyong progreso",
                progressDescription: "Sa browser na ito lamang naka-save ang iyong mga pagsusulit.",
                progressFilter: "Wika",
                allLanguages: "Lahat",
                sessions: "Mga sesyon",
                personalBest: "Pinakamataas",
                averageSpeed: "Karaniwang bilis",
                bestAccuracy: "Pinakamataas na kawastuhan",
                recentSpeed: "Kamakailang bilis",
                recentSessions: "Mga kamakailang sesyon",
                progressEmpty: "Kumpletuhin ang pagsusulit para masubaybayan ang progreso.",
                progressNoSessions: "Wala pang sesyon sa wikang ito.",
                clearHistory: "Burahin ang kasaysayan",
                confirmClearHistory: "Burahin ang lahat ng lokal na naka-save na sesyon?",
                historyCleared: "Nabura na ang lokal na kasaysayan ng sesyon.",
                historyClearError: "Hindi mabura ang lokal na kasaysayan ng sesyon.",
                progressBack: "Bumalik sa pagsusulit",
                oldest: "Pinakaluma",
                latest: "Pinakabago",
                progressChartDescription: (count) => `Bilis ng pagta-type sa huling ${count} natapos na sesyon.`,
                sessionMode: (session) => session.mode === "time"
                    ? `${session.duration} segundo`
                    : `${session.targetWordCount} salita`,
                localSaved: "Sa device na ito lamang naka-save ang sesyon.",
                historySaveError: "Ipinapakita ang sesyon pero hindi ito na-save sa browser na ito.",
                footer: "Gumagamit ng lokal na listahan ng salita para mabilis at puwedeng gamitin offline.",
                wordListLoading: "Kinukuha ang listahan ng mga salitang Filipino...",
                wordListOnline: (count) => `Ginagamit ang listahang Filipino (${count.toLocaleString()} salita).`,
                wordListCached: (count) => `Ginagamit ang naka-cache na listahang Filipino (${count.toLocaleString()} salita).`,
                wordListFallback: (count) => `Ginagamit ang lokal na listahan (${count} salita); hindi makuha ang listahan sa server.`,
            }
        };
        const filipinoWordBank = [
            "ako", "aking", "akin", "alam", "alamin", "alaga", "anak", "araw", "asawa", "atin",
            "ating", "ayon", "babae", "bago", "bahay", "bakit", "bala", "balita", "bansa", "bantay",
            "bata", "batang", "bayani", "bayan", "baybay", "bilang", "bili", "buhay", "bukas", "buwan",
            "daan", "dahan", "dahil", "dalawa", "dapat", "dami", "dangal", "dati", "dinig", "dito",
            "diyan", "doon", "dulo", "dumi", "duyan", "gabi", "galing", "gamot", "ganda", "ganito",
            "ganoon", "gawa", "gawin", "ginto", "gising", "guro", "gusto", "haba", "habang", "halaga",
            "araw-araw", "iba-iba", "isa-isa", "sama-sama", "sari-sari", "taun-taon", "pag-asa", "pag-ibig", "mag-aaral", "nag-aaral",
            "balik-bayan", "kapit-bisig",
        ];
        const wordBanks = { en: wordBank, fil: filipinoWordBank };
        let activeWordBank = filipinoWordBank;
        let currentLanguage = "fil";
        let sessionHistory = loadSessionHistory();
        let customContent = loadCustomContent();
        let previousPanelId = "test-panel";
        let activePanelId = "test-panel";
        let contentMode = ["random", "list", "passage"].includes(localStorage.getItem("de-pindot-content-mode"))
            ? localStorage.getItem("de-pindot-content-mode")
            : "random";
        let selectedCustomContentId = localStorage.getItem("de-pindot-selected-content") || "";
        let editingCustomContentId = null;
        let focusMode = false;
        const isLocalFrontend = ["localhost", "127.0.0.1"].includes(window.location.hostname)
            && window.location.port === "5500";
        const apiBaseUrl = (window.DEPINDOT_API_BASE_URL
            || (window.location.protocol === "file:" || isLocalFrontend
                ? "http://127.0.0.1:8000"
                : window.location.origin))
            .replace(/\/+$/, "");

        let currentWordIndex = 0;
        let currentCharIndex = 0;
        let correctChars = 0;
        let totalCharsTyped = 0;
        let errors = 0;
        let completedWords = 0;
        let speedSamples = [];
        let lastSpeedSampleTime = 0;
        let lastSpeedSampleChars = 0;
        const displaySettings = { font: "mono", textSize: "medium", accent: "teal" };
        let keySoundEnabled = localStorage.getItem("de-pindot-key-sound") === "true";
        const keySoundPlayers = [];
        let nextKeySoundPlayer = 0;
        let keySoundContext = null;
        let keySoundBuffer = null;
        let keySoundBufferPromise = null;
        let startTime = null;
        let timerInterval = null;
        let isPlaying = false;
        let isFinished = false;
        let mode = "time";
        let duration = 30;
        let targetWordCount = 25;
        let scrollAnimationFrame = null;
        let targetScrollLeft = 0;
        let lastScrollFrameTime = 0;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

        function cycleValue(values, currentValue) {
            return values[(values.indexOf(currentValue) + 1) % values.length];
        }

        function updateModeControls() {
            const text = language[currentLanguage];
            const isWordMode = mode === "words";
            const modeLabel = isWordMode ? text.wordMode : text.timedMode;
            const usesWordCount = isWordMode && contentMode !== "passage";
            modeToggle.setAttribute("aria-label", isWordMode ? text.switchToTime : text.switchToWords);
            modeToggle.title = modeLabel;
            modeToggle.setAttribute("aria-pressed", String(isWordMode));
            modeToggle.querySelector(".time-mode-icon").classList.toggle("hidden", isWordMode);
            modeToggle.querySelector(".word-mode-icon").classList.toggle("hidden", !isWordMode);
            document.getElementById("duration-value").textContent = `${duration} ${duration === 1 ? text.second : text.seconds}`;
            document.getElementById("duration-compact").textContent = `${duration}s`;
            document.getElementById("word-count-value").textContent = `${targetWordCount} ${text.words}`;
            document.getElementById("word-count-compact").textContent = String(targetWordCount);
            durationSetting.setAttribute("aria-label", text.changeDuration(duration));
            durationSetting.title = text.changeDuration(duration);
            wordCountSetting.setAttribute("aria-label", text.changeWordCount(targetWordCount));
            wordCountSetting.title = text.changeWordCount(targetWordCount);
            durationSetting.classList.toggle("hidden", isWordMode);
            durationSetting.classList.toggle("flex", !isWordMode);
            wordCountSetting.classList.toggle("hidden", !usesWordCount);
            wordCountSetting.classList.toggle("flex", usesWordCount);
        }

        function getSelectedCustomContent() {
            return customContent.find((item) => item.id === selectedCustomContentId && item.type === contentMode) || null;
        }

        function updateContentControls() {
            const text = language[currentLanguage];
            const available = customContent.filter((item) => item.type === contentMode);
            if (!available.some((item) => item.id === selectedCustomContentId) && available.length > 0) {
                selectedCustomContentId = available[0].id;
                localStorage.setItem("de-pindot-selected-content", selectedCustomContentId);
            } else if (available.length === 0) {
                selectedCustomContentId = "";
            }
            const selected = getSelectedCustomContent();
            practiceContentSelection.textContent = contentMode === "random"
                ? text.randomContent
                : selected?.title || (contentMode === "list" ? text.customList : text.customPassage);
            practiceContentToggle.setAttribute("aria-label", `${text.practiceContent}: ${practiceContentSelection.textContent}`);
            practiceContentToggle.title = `${text.practiceContent}: ${practiceContentSelection.textContent}`;
            practiceContentToggle.disabled = isPlaying;
            renderContentPicker();
            typingInput.disabled = contentMode !== "random" && !selected;
            updatePracticeInstructions();
        }

        function renderContentPicker() {
            const text = language[currentLanguage];
            practiceContentMenu.replaceChildren();
            const randomButton = document.createElement("button");
            randomButton.type = "button";
            randomButton.className = "w-full rounded-md px-3 py-2 text-left text-sm hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-300";
            randomButton.textContent = text.randomContent;
            randomButton.addEventListener("click", () => selectPracticeContent("random"));
            practiceContentMenu.appendChild(randomButton);

            for (const type of ["list", "passage"]) {
                const heading = document.createElement("p");
                heading.className = "px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-zinc-400";
                heading.textContent = type === "list" ? text.customList : text.customPassage;
                practiceContentMenu.appendChild(heading);
                const items = customContent.filter((item) => item.type === type);
                if (items.length === 0) {
                    const empty = document.createElement("p");
                    empty.className = "px-3 py-2 text-sm text-zinc-500";
                    empty.textContent = text.noSavedContent;
                    practiceContentMenu.appendChild(empty);
                }
                for (const item of items) {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "w-full truncate rounded-md px-3 py-2 text-left text-sm hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-300";
                    button.textContent = item.title;
                    button.setAttribute("aria-pressed", String(contentMode === type && selectedCustomContentId === item.id));
                    button.addEventListener("click", () => {
                        selectedCustomContentId = item.id;
                        localStorage.setItem("de-pindot-selected-content", item.id);
                        selectPracticeContent(type);
                    });
                    practiceContentMenu.appendChild(button);
                }
            }

            const manageButton = document.createElement("button");
            manageButton.type = "button";
            manageButton.className = "mt-2 flex w-full items-center gap-2 rounded-md border-t border-zinc-700 px-3 py-3 text-left text-sm text-emerald-300 hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-300";
            manageButton.textContent = text.manageContent;
            manageButton.addEventListener("click", () => {
                practiceContentMenu.classList.add("hidden");
                practiceContentToggle.setAttribute("aria-expanded", "false");
                openContentEditor();
            });
            practiceContentMenu.appendChild(manageButton);
        }

        function selectPracticeContent(type) {
            contentMode = type;
            localStorage.setItem("de-pindot-content-mode", contentMode);
            practiceContentMenu.classList.add("hidden");
            practiceContentToggle.setAttribute("aria-expanded", "false");
            updateModeControls();
            updateContentControls();
            resetTest();
        }

        function updatePracticeInstructions() {
            const text = language[currentLanguage];
            const selected = getSelectedCustomContent();
            const instructions = contentMode === "random"
                ? (mode === "time" ? text.instructionsTime : text.instructionsWords(targetWordCount))
                : !selected
                    ? text.noSavedContent
                    : contentMode === "passage"
                        ? text.passageInstructions
                        : (mode === "time" ? text.instructionsTime : text.instructionsWords(targetWordCount));
            document.getElementById("instructions").textContent = instructions;
        }

        function setConfigControlsDisabled(disabled) {
            for (const control of [modeToggle, durationSetting, wordCountSetting, languageToggle, practiceContentToggle, focusToggle]) {
                control.disabled = disabled;
            }
        }

        function updateKeySoundToggle() {
            const text = language[currentLanguage];
            const iconIsOn = keySoundEnabled;
            keySoundToggle.querySelector(".sound-on-icon").classList.toggle("hidden", !iconIsOn);
            keySoundToggle.querySelector(".sound-off-icon").classList.toggle("hidden", iconIsOn);
            keySoundToggle.setAttribute("aria-pressed", String(keySoundEnabled));
            keySoundToggle.setAttribute("aria-label", keySoundEnabled ? text.soundOn : text.soundOff);
            keySoundToggle.title = keySoundEnabled ? text.soundOn : text.soundOff;
        }

        function setFocusMode(enabled) {
            focusMode = enabled;
            document.body.classList.toggle("focus-mode", enabled);
            focusExit.classList.toggle("hidden", !enabled);
            focusToggle.setAttribute("aria-label", enabled ? language[currentLanguage].focusExit : language[currentLanguage].focusEnter);
            focusToggle.title = enabled ? language[currentLanguage].focusExit : language[currentLanguage].focusEnter;
            if (enabled) {
                typingInput.focus();
                requestAnimationFrame(() => {
                    if (focusMode) centerCurrentWord();
                });
            } else {
                focusToggle.focus();
            }
        }

        function setTheme(isLight) {
            document.body.classList.toggle("light-mode", isLight);
            const text = language[currentLanguage];
            themeToggle.setAttribute("aria-label", isLight ? text.switchToDark : text.switchToLight);
            themeToggle.title = isLight ? text.switchToDark : text.switchToLight;
            localStorage.setItem("de-pindot-theme", isLight ? "light" : "dark");
        }

        function transitionTheme(isLight) {
            const startViewTransition = document.startViewTransition;
            if (!startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                delete document.documentElement.dataset.themeTransition;
                setTheme(isLight);
                applyDisplaySettings();
                renderProgress();
                return;
            }

            const buttonBounds = themeToggle.getBoundingClientRect();
            const x = buttonBounds.left + buttonBounds.width / 2;
            const y = buttonBounds.top + buttonBounds.height / 2;
            const radius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
            );
            document.documentElement.style.setProperty("--theme-reveal-x", `${x}px`);
            document.documentElement.style.setProperty("--theme-reveal-y", `${y}px`);
            document.documentElement.style.setProperty("--theme-reveal-radius", `${radius}px`);
            document.documentElement.dataset.themeTransition = isLight ? "to-light" : "to-dark";

            const transition = startViewTransition.call(document, () => {
                setTheme(isLight);
                applyDisplaySettings();
                renderProgress();
            });
            themeToggle.disabled = true;
            transition.finished.then(() => {
                themeToggle.disabled = false;
                delete document.documentElement.dataset.themeTransition;
            }, () => {
                themeToggle.disabled = false;
                delete document.documentElement.dataset.themeTransition;
            });
        }

        function applyDisplaySettings(save = false) {
            typingFrame.classList.remove("font-mono", "font-sans", "font-serif");
            typingFrame.classList.add(`font-${displaySettings.font}`);
            document.body.dataset.textSize = displaySettings.textSize;
            document.body.dataset.accent = displaySettings.accent;
            fontSetting.value = displaySettings.font;
            textSizeSetting.value = displaySettings.textSize;
            accentSetting.value = displaySettings.accent;

            if (save) {
                localStorage.setItem("de-pindot-font", displaySettings.font);
                localStorage.setItem("de-pindot-text-size", displaySettings.textSize);
                localStorage.setItem("de-pindot-accent", displaySettings.accent);
            }

            if (isFinished) {
                renderSpeedChart(
                    Number(document.getElementById("result-time").dataset.seconds),
                    Number(document.getElementById("result-wpm").textContent),
                    document.getElementById("result-peak-wpm").dataset.value === ""
                        ? null
                        : Number(document.getElementById("result-peak-wpm").dataset.value)
                );
            }
        }

        function loadDisplaySettings() {
            const font = localStorage.getItem("de-pindot-font");
            const textSize = localStorage.getItem("de-pindot-text-size");
            const accent = localStorage.getItem("de-pindot-accent");
            displaySettings.font = ["mono", "sans", "serif"].includes(font) ? font : "mono";
            displaySettings.textSize = ["small", "medium", "large"].includes(textSize) ? textSize : "medium";
            displaySettings.accent = ["teal", "sunflower", "blue", "violet"].includes(accent) ? accent : "teal";
            applyDisplaySettings();
        }

        function prepareKeySoundPlayers() {
            if (keySoundPlayers.length > 0) return;
            for (let index = 0; index < 4; index++) {
                const player = new Audio();
                player.preload = "auto";
                player.volume = 0.35;
                player.src = new URL("key-press.wav", document.baseURI).href;
                player.load();
                keySoundPlayers.push(player);
            }
        }

        function prepareKeySoundAudio(activate = false) {
            prepareKeySoundPlayers();
            const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
            if (window.location.protocol === "file:" || !AudioContextConstructor) return;

            try {
                if (!keySoundContext || keySoundContext.state === "closed") {
                    keySoundContext = new AudioContextConstructor();
                }
                if (activate && keySoundContext.state !== "running") {
                    keySoundContext.resume().catch((error) => {
                        console.warn("Could not activate keyboard audio:", error);
                    });
                }
                if (keySoundBufferPromise) return;

                const soundUrl = new URL("key-press.wav", document.baseURI);
                keySoundBufferPromise = fetch(soundUrl)
                    .then((response) => {
                        if (!response.ok) throw new Error(`Keyboard sound request failed with HTTP ${response.status}.`);
                        return response.arrayBuffer();
                    })
                    .then((audioData) => keySoundContext.decodeAudioData(audioData))
                    .then((buffer) => {
                        keySoundBuffer = buffer;
                    })
                    .catch((error) => {
                        console.warn("Could not prepare keyboard audio; using the media-player fallback:", error);
                    });
            } catch (error) {
                console.warn("Could not prepare Web Audio; using the media-player fallback:", error);
            }
        }

        function playWebAudioKeySound() {
            if (!keySoundContext || keySoundContext.state !== "running" || !keySoundBuffer) return false;
            try {
                const source = keySoundContext.createBufferSource();
                const gain = keySoundContext.createGain();
                source.buffer = keySoundBuffer;
                gain.gain.value = 0.35;
                source.connect(gain);
                gain.connect(keySoundContext.destination);
                source.start();
                return true;
            } catch (error) {
                console.warn("Could not play the keyboard sound with Web Audio:", error);
                return false;
            }
        }

        function playKeySound() {
            if (!keySoundEnabled) return;
            if (playWebAudioKeySound()) return;

            try {
                prepareKeySoundPlayers();
                const player = keySoundPlayers[nextKeySoundPlayer];
                nextKeySoundPlayer = (nextKeySoundPlayer + 1) % keySoundPlayers.length;
                player.currentTime = 0;
                const playback = player.play();
                if (playback) {
                    playback.catch((error) => {
                        keySoundEnabled = false;
                        localStorage.setItem("de-pindot-key-sound", "false");
                        keySoundStatus.textContent = language[currentLanguage].keySoundUnavailable;
                        updateKeySoundToggle();
                        console.error("Could not play the keyboard sound:", error);
                    });
                }
            } catch (error) {
                keySoundEnabled = false;
                localStorage.setItem("de-pindot-key-sound", "false");
                keySoundStatus.textContent = language[currentLanguage].keySoundUnavailable;
                updateKeySoundToggle();
                console.error("Could not play the keyboard sound:", error);
            }
        }

        function positionSettingsMenu() {
            if (window.matchMedia("(max-width: 639px)").matches) {
                const headerBottom = document.querySelector("header").getBoundingClientRect().bottom;
                settingsMenu.style.setProperty("--settings-menu-top", `${Math.ceil(headerBottom + 8)}px`);
            } else {
                settingsMenu.style.removeProperty("--settings-menu-top");
            }
        }

        function isValidWordList(payload, expectedLanguage) {
            return payload !== null
                && typeof payload === "object"
                && payload.language === expectedLanguage
                && Number.isInteger(payload.version)
                && payload.version > 0
                && Array.isArray(payload.words)
                && payload.words.length > 0
                && payload.words.length <= 10000
                && payload.words.every((word) => typeof word === "string" && /^[a-z]+(?:-[a-z]+)*$/i.test(word));
        }

        function setWordListStatus(languageCode, source) {
            if (languageCode !== currentLanguage) return;
            const text = language[currentLanguage];
            const count = wordBanks[languageCode].length;
            const message = source === "online"
                ? text.wordListOnline(count)
                : source === "cached"
                    ? text.wordListCached(count)
                    : source === "loading"
                        ? text.wordListLoading
                        : text.wordListFallback(count);
            document.getElementById("wordlist-status").textContent = message;
        }

        function loadCachedWordBank(languageCode) {
            const cacheKey = `de-pindot-wordlist-${languageCode}`;
            const cachedJson = localStorage.getItem(cacheKey);
            if (!cachedJson) return false;

            let cachedList;
            try {
                cachedList = JSON.parse(cachedJson);
            } catch (error) {
                console.error(`Cached ${languageCode} word list is invalid JSON:`, error);
                localStorage.removeItem(cacheKey);
                return false;
            }
            if (!isValidWordList(cachedList, languageCode)) {
                console.error(`Cached ${languageCode} word list has an invalid format.`);
                localStorage.removeItem(cacheKey);
                return false;
            }

            wordBanks[languageCode] = [...new Set(cachedList.words)];
            if (currentLanguage === languageCode) activeWordBank = wordBanks[languageCode];
            setWordListStatus(languageCode, "cached");
            return true;
        }

        async function loadWordBank(languageCode) {
            const cacheKey = `de-pindot-wordlist-${languageCode}`;
            const hasCachedList = loadCachedWordBank(languageCode);
            if (!hasCachedList) setWordListStatus(languageCode, "loading");

            try {
                const response = await fetch(`${apiBaseUrl}/api/words/${languageCode}`, { cache: "no-cache" });
                if (!response.ok) {
                    throw new Error(`Word list request failed with HTTP ${response.status}.`);
                }
                const wordList = await response.json();
                if (!isValidWordList(wordList, languageCode)) {
                    throw new Error(`The ${languageCode} word list has an invalid format.`);
                }

                wordBanks[languageCode] = [...new Set(wordList.words)];
                if (currentLanguage === languageCode) activeWordBank = wordBanks[languageCode];
                try {
                    localStorage.setItem(cacheKey, JSON.stringify({
                        language: wordList.language,
                        version: wordList.version,
                        words: wordBanks[languageCode]
                    }));
                } catch (error) {
                    console.warn(`Could not cache the ${languageCode} word list:`, error);
                }
                setWordListStatus(languageCode, "online");
                return true;
            } catch (error) {
                console.error(`Could not load the ${languageCode} word list:`, error);
                setWordListStatus(languageCode, hasCachedList ? "cached" : "fallback");
                return false;
            }
        }

        function randomWord() {
            const selected = getSelectedCustomContent();
            const words = contentMode === "list" && selected
                ? selected.text.trim().split(/\s+/)
                : activeWordBank;
            return words[Math.floor(Math.random() * words.length)];
        }

        function parseCustomWords(text) {
            return text.trim().split(/\s+/).filter(Boolean);
        }

        function isValidCustomContent(item) {
            return item !== null
                && typeof item === "object"
                && typeof item.id === "string"
                && item.id.length > 0
                && typeof item.title === "string"
                && item.title.trim().length > 0
                && ["list", "passage"].includes(item.type)
                && typeof item.text === "string"
                && item.text.trim().length > 0
                && item.text.length <= maxCustomContentChars
                && (item.type !== "list" || parseCustomWords(item.text).length <= maxCustomListWords);
        }

        function loadCustomContent() {
            try {
                const stored = localStorage.getItem(customContentKey);
                if (!stored) return [];
                const parsed = JSON.parse(stored);
                if (!Array.isArray(parsed)) {
                    console.error("Saved custom practice content has an invalid format.");
                    return [];
                }
                const valid = parsed.filter(isValidCustomContent);
                if (valid.length !== parsed.length) {
                    console.warn("Invalid saved custom practice content was ignored.");
                }
                return valid;
            } catch (error) {
                console.error("Could not load custom practice content:", error);
                return [];
            }
        }

        function saveCustomContent() {
            try {
                localStorage.setItem(customContentKey, JSON.stringify(customContent));
                return true;
            } catch (error) {
                console.error("Could not save custom practice content:", error);
                return false;
            }
        }

        function updateContentDialogOptions(selectedId = "") {
            const text = language[currentLanguage];
            contentLoadSelect.replaceChildren();
            const newOption = document.createElement("option");
            newOption.value = "";
            newOption.textContent = text.newContent;
            contentLoadSelect.appendChild(newOption);
            for (const item of customContent) {
                const option = document.createElement("option");
                option.value = item.id;
                option.textContent = `${item.title} (${item.type === "list" ? text.wordListType : text.passageType})`;
                contentLoadSelect.appendChild(option);
            }
            contentLoadSelect.value = selectedId;
            contentDeleteButton.disabled = selectedId === "";
            contentDeleteButton.classList.toggle("opacity-50", selectedId === "");
        }

        function loadContentIntoEditor(contentId) {
            const item = customContent.find((candidate) => candidate.id === contentId);
            editingCustomContentId = item?.id || null;
            contentTypeInput.value = item?.type || (contentMode === "passage" ? "passage" : "list");
            contentNameInput.value = item?.title || "";
            contentTextInput.value = item?.text || "";
            document.getElementById("content-text-label").textContent = contentTypeInput.value === "list"
                ? language[currentLanguage].wordListText
                : language[currentLanguage].passageText;
            contentDeleteButton.disabled = !item;
            contentDeleteButton.classList.toggle("opacity-50", !item);
            contentEditorStatus.textContent = "";
        }

        function openContentEditor() {
            updateContentDialogOptions();
            loadContentIntoEditor("");
            contentDialog.showModal();
        }

        function saveContentFromEditor(event) {
            event.preventDefault();
            const text = language[currentLanguage];
            const title = contentNameInput.value.trim();
            const contentText = contentTextInput.value.trim();
            const type = contentTypeInput.value;
            if (!title) {
                contentEditorStatus.textContent = text.contentNameRequired;
                contentNameInput.focus();
                return;
            }
            if (!contentText) {
                contentEditorStatus.textContent = text.contentTextRequired;
                contentTextInput.focus();
                return;
            }
            if (contentText.length > maxCustomContentChars) {
                contentEditorStatus.textContent = text.contentTooLong;
                contentTextInput.focus();
                return;
            }
            if (type === "list" && parseCustomWords(contentText).length > maxCustomListWords) {
                contentEditorStatus.textContent = text.tooManyWords;
                contentTextInput.focus();
                return;
            }
            if (!editingCustomContentId && customContent.length >= 50) {
                contentEditorStatus.textContent = text.savedContentLimit;
                return;
            }

            const item = {
                id: editingCustomContentId || newContentId(),
                title,
                type,
                text: contentText
            };
            const previousContent = customContent;
            customContent = [item, ...customContent.filter((candidate) => candidate.id !== item.id)];
            if (!saveCustomContent()) {
                customContent = previousContent;
                contentEditorStatus.textContent = text.contentStorageError;
                return;
            }

            editingCustomContentId = item.id;
            selectedCustomContentId = item.id;
            contentMode = type;
            localStorage.setItem("de-pindot-selected-content", item.id);
            localStorage.setItem("de-pindot-content-mode", contentMode);
            updateContentDialogOptions(item.id);
            updateContentControls();
            resetTest();
            contentDialog.close();
        }

        function deleteContentFromEditor() {
            const text = language[currentLanguage];
            if (!editingCustomContentId || !window.confirm(text.confirmDeleteContent)) return;
            const previousContent = customContent;
            customContent = customContent.filter((item) => item.id !== editingCustomContentId);
            if (!saveCustomContent()) {
                customContent = previousContent;
                contentEditorStatus.textContent = text.contentStorageError;
                return;
            }
            if (selectedCustomContentId === editingCustomContentId) {
                selectedCustomContentId = "";
                localStorage.removeItem("de-pindot-selected-content");
            }
            editingCustomContentId = null;
            if (!customContent.some((item) => item.type === contentMode)) {
                contentMode = "random";
                localStorage.setItem("de-pindot-content-mode", contentMode);
            }
            updateContentDialogOptions();
            loadContentIntoEditor("");
            updateContentControls();
            resetTest();
            contentEditorStatus.textContent = text.contentDeleted;
        }

        function getPracticeWords() {
            const selected = getSelectedCustomContent();
            if (!selected) return [];
            return parseCustomWords(selected.text);
        }

        function getCoachingTip(session, previousSessions) {
            const text = language[session.language];
            if (session.accuracy < 85) return text.coachSlowDown;
            if (session.accuracy < 93) return text.coachAccuracy;

            const comparable = previousSessions.filter((previous) =>
                previous.language === session.language
                && previous.mode === session.mode
                && (previous.contentMode || "random") === session.contentMode
            ).slice(0, 5);
            if (comparable.length >= 3) {
                const averageWpm = comparable.reduce((total, previous) => total + previous.wpm, 0) / comparable.length;
                const averageAccuracy = comparable.reduce((total, previous) => total + previous.accuracy, 0) / comparable.length;
                if (session.accuracy < averageAccuracy - 4) return text.coachProtectAccuracy;
                if (session.accuracy >= averageAccuracy - 1 && session.wpm < averageWpm * 0.9) return text.coachSpeedUp;
                if (session.accuracy >= averageAccuracy - 1 && session.wpm >= averageWpm * 1.05) return text.coachBalanced;
            }

            if (session.accuracy >= 98) return text.coachBuildSpeed;
            return text.coachKeepPracticing;
        }

        function newContentId() {
            return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        }

        function isValidSession(session) {
            return session !== null
                && typeof session === "object"
                && typeof session.id === "string"
                && Number.isFinite(Date.parse(session.timestamp))
                && Number.isFinite(session.elapsedSeconds)
                && session.elapsedSeconds > 0
                && ["en", "fil"].includes(session.language)
                && ["time", "words"].includes(session.mode)
                && Number.isFinite(session.duration)
                && session.duration > 0
                && Number.isInteger(session.targetWordCount)
                && session.targetWordCount > 0
                && Number.isInteger(session.wpm)
                && session.wpm >= 0
                && Number.isInteger(session.accuracy)
                && session.accuracy >= 0
                && session.accuracy <= 100
                && Number.isInteger(session.errors)
                && session.errors >= 0
                && Number.isInteger(session.wordsCompleted)
                && session.wordsCompleted >= 0
                && Number.isInteger(session.rawWpm)
                && session.rawWpm >= 0;
        }

        function loadSessionHistory() {
            try {
                const storedHistory = localStorage.getItem(sessionHistoryKey);
                if (!storedHistory) return [];
                const parsedHistory = JSON.parse(storedHistory);
                if (!Array.isArray(parsedHistory)) {
                    console.error("Saved session history has an invalid format.");
                    return [];
                }
                const validSessions = parsedHistory.filter(isValidSession);
                if (validSessions.length !== parsedHistory.length) {
                    console.warn("Invalid entries in saved session history were ignored.");
                }
                return validSessions.slice(0, maxSessionHistory);
            } catch (error) {
                console.error("Could not load local session history:", error);
                return [];
            }
        }

        function saveSessionHistory() {
            try {
                localStorage.setItem(sessionHistoryKey, JSON.stringify(sessionHistory));
                return true;
            } catch (error) {
                console.error("Could not save local session history:", error);
                return false;
            }
        }

        function setActivePanel(panelId) {
            if (panelId !== "progress-panel") {
                previousPanelId = panelId;
            }
            activePanelId = panelId;
            document.body.classList.toggle("showing-results", panelId === "results-panel");
            testPanel.classList.toggle("hidden", panelId !== "test-panel");
            resultsPanel.classList.toggle("hidden", panelId !== "results-panel");
            progressPanel.classList.toggle("hidden", panelId !== "progress-panel");
        }

        function createSvgElement(tag, attributes = {}) {
            const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
            for (const [name, value] of Object.entries(attributes)) {
                element.setAttribute(name, String(value));
            }
            return element;
        }

        function renderProgressChart(sessions) {
            const chart = document.getElementById("progress-chart");
            const emptyMessage = document.getElementById("progress-empty");
            chart.replaceChildren();
            chart.classList.toggle("hidden", sessions.length === 0);
            emptyMessage.classList.toggle("hidden", sessions.length > 0);
            emptyMessage.textContent = sessions.length > 0
                ? ""
                : sessionHistory.length > 0
                    ? language[currentLanguage].progressNoSessions
                    : language[currentLanguage].progressEmpty;
            if (sessions.length === 0) return;

            const oldestFirst = sessions.slice(0, 10).reverse();
            const chartWidth = 640;
            const chartHeight = 220;
            const left = 44;
            const right = 18;
            const top = 14;
            const bottom = 34;
            const plotWidth = chartWidth - left - right;
            const plotHeight = chartHeight - top - bottom;
            const maxSpeed = Math.max(10, Math.ceil(Math.max(...oldestFirst.map((session) => session.wpm)) / 10) * 10);
            const textColor = document.body.classList.contains("light-mode") ? "#71717a" : "#a1a1aa";
            const gridColor = document.body.classList.contains("light-mode") ? "#e4e4e7" : "#3f3f46";

            for (const tick of [0, maxSpeed / 2, maxSpeed]) {
                const y = top + plotHeight * (1 - tick / maxSpeed);
                chart.appendChild(createSvgElement("line", {
                    x1: left, y1: y, x2: chartWidth - right, y2: y,
                    stroke: gridColor, "stroke-width": 1
                }));
                const label = createSvgElement("text", {
                    x: left - 8, y: y + 4, fill: textColor, "font-size": 11, "text-anchor": "end"
                });
                label.textContent = String(Math.round(tick));
                chart.appendChild(label);
            }

            const points = oldestFirst.map((session, index) => {
                const x = oldestFirst.length === 1
                    ? left + plotWidth / 2
                    : left + (plotWidth * index) / (oldestFirst.length - 1);
                const y = top + plotHeight * (1 - session.wpm / maxSpeed);
                return { x, y, session };
            });
            chart.appendChild(createSvgElement("polyline", {
                points: points.map(({ x, y }) => `${x},${y}`).join(" "),
                fill: "none",
                stroke: "var(--app-accent)",
                "stroke-width": 3,
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
            }));

            for (const { x, y, session } of points) {
                const point = createSvgElement("circle", {
                    cx: x, cy: y, r: 4, fill: "var(--app-accent)", stroke: document.body.classList.contains("light-mode") ? "#fff" : "#18181b", "stroke-width": 2
                });
                point.appendChild(createSvgElement("title"));
                point.firstChild.textContent = `${session.wpm} ${language[session.language].wpm} · ${session.accuracy}%`;
                chart.appendChild(point);
            }

            const oldestLabel = createSvgElement("text", {
                x: left, y: chartHeight - 8, fill: textColor, "font-size": 11, "text-anchor": "start"
            });
            oldestLabel.textContent = language[currentLanguage].oldest;
            chart.appendChild(oldestLabel);
            const latestLabel = createSvgElement("text", {
                x: chartWidth - right, y: chartHeight - 8, fill: textColor, "font-size": 11, "text-anchor": "end"
            });
            latestLabel.textContent = language[currentLanguage].latest;
            chart.appendChild(latestLabel);
            chart.setAttribute("aria-label", language[currentLanguage].progressChartDescription(oldestFirst.length));
        }

        function renderRecentSessions(sessions) {
            const list = document.getElementById("progress-session-list");
            list.replaceChildren();
            const dateFormatter = new Intl.DateTimeFormat(
                currentLanguage === "fil" ? "fil-PH" : "en-US",
                { dateStyle: "medium", timeStyle: "short" }
            );

            for (const session of sessions.slice(0, 10)) {
                const row = document.createElement("article");
                row.className = "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-700/70 bg-zinc-900/30 p-3";

                const description = document.createElement("div");
                description.className = "min-w-0";
                const date = document.createElement("p");
                date.className = "text-sm font-semibold";
                date.textContent = dateFormatter.format(new Date(session.timestamp));
                const details = document.createElement("p");
                details.className = "mt-1 text-xs text-zinc-400";
                details.textContent = `${language[session.language].name} · ${language[session.language].sessionMode(session)} · ${language[currentLanguage].errors}: ${session.errors} · ${language[currentLanguage].wordsCompleted}: ${session.wordsCompleted}`;
                description.append(date, details);

                const stats = document.createElement("p");
                stats.className = "text-right text-sm";
                stats.textContent = `${session.wpm} ${language[session.language].wpm} · ${session.accuracy}% ${language[currentLanguage].accuracy}`;
                row.append(description, stats);
                list.appendChild(row);
            }
        }

        function renderProgress() {
            const selectedLanguage = progressFilter.value;
            const sessions = sessionHistory.filter((session) => selectedLanguage === "all" || session.language === selectedLanguage);
            const bestSpeed = sessions.length > 0 ? Math.max(...sessions.map((session) => session.wpm)) : 0;
            const averageSpeed = sessions.length > 0
                ? Math.round(sessions.reduce((total, session) => total + session.wpm, 0) / sessions.length)
                : 0;
            const bestAccuracy = sessions.length > 0 ? Math.max(...sessions.map((session) => session.accuracy)) : 0;

            document.getElementById("progress-sessions").textContent = String(sessions.length);
            document.getElementById("progress-best").textContent = `${bestSpeed} ${language[currentLanguage].wpm}`;
            document.getElementById("progress-average").textContent = `${averageSpeed} ${language[currentLanguage].wpm}`;
            document.getElementById("progress-accuracy").textContent = `${bestAccuracy}%`;
            document.getElementById("progress-clear-button").disabled = sessionHistory.length === 0;
            document.getElementById("progress-status").textContent = "";
            renderProgressChart(sessions);
            renderRecentSessions(sessions);
        }

        function updateLanguage() {
            const text = language[currentLanguage];
            document.documentElement.lang = currentLanguage === "fil" ? "fil" : "en";
            document.getElementById("settings-title").textContent = text.settings;
            settingsToggle.setAttribute("aria-label", text.settings);
            settingsToggle.title = text.settings;
            updateKeySoundToggle();
            focusToggle.setAttribute("aria-label", text.focusEnter);
            focusToggle.title = text.focusEnter;
            focusExit.setAttribute("aria-label", text.focusExit);
            focusExit.title = text.focusExit;
            document.getElementById("font-setting-label").textContent = text.fontFamily;
            document.getElementById("text-size-setting-label").textContent = text.typingSize;
            document.getElementById("accent-setting-label").textContent = text.accentColor;
            document.getElementById("content-dialog-title").textContent = text.contentDialogTitle;
            document.getElementById("content-dialog-description").textContent = text.contentDialogDescription;
            document.getElementById("content-load-label").textContent = text.loadContent;
            document.getElementById("content-type-label").textContent = text.contentType;
            document.getElementById("content-name-label").textContent = text.contentName;
            document.getElementById("content-text-label").textContent = contentTypeInput.value === "list" ? text.wordListText : text.passageText;
            contentTypeInput.options[0].textContent = text.wordListType;
            contentTypeInput.options[1].textContent = text.passageType;
            document.getElementById("content-save-button").textContent = text.saveContent;
            contentDeleteButton.textContent = text.deleteContent;
            document.getElementById("content-cancel-button").textContent = text.cancel;
            updateContentDialogOptions(contentLoadSelect.value);
            for (const option of settingsMenu.querySelectorAll("option[data-label]")) {
                option.textContent = text[option.dataset.label];
            }
            const englishLanguageLabel = document.getElementById("language-en-full");
            const filipinoLanguageLabel = document.getElementById("language-fil-full");
            englishLanguageLabel.textContent = language.en.name;
            filipinoLanguageLabel.textContent = language.fil.name;
            languageToggle.dataset.language = currentLanguage;
            englishLanguageLabel.setAttribute("aria-current", String(currentLanguage === "en"));
            filipinoLanguageLabel.setAttribute("aria-current", String(currentLanguage === "fil"));
            document.getElementById("language-en-short").setAttribute("aria-current", String(currentLanguage === "en"));
            document.getElementById("language-fil-short").setAttribute("aria-current", String(currentLanguage === "fil"));
            languageToggle.setAttribute("aria-label", `${text.switchLanguage} ${text.nextLanguage}`);
            languageToggle.title = `${text.switchLanguage} ${text.nextLanguage}`;
            const wpmLabel = document.getElementById("wpm-label");
            wpmLabel.textContent = text.wpm;
            wpmLabel.title = text.wpmFull;
            document.getElementById("accuracy-label").textContent = text.accuracy;
            document.getElementById("timer-label").textContent = mode === "time" ? text.timeLeft : text.elapsed;
            document.getElementById("results-title").textContent = text.resultsTitle;
            progressToggle.setAttribute("aria-label", text.progress);
            progressToggle.title = text.progress;
            document.getElementById("progress-title").textContent = text.progressTitle;
            document.getElementById("progress-description").textContent = text.progressDescription;
            document.getElementById("progress-filter-label").textContent = text.progressFilter;
            progressFilter.options[0].textContent = text.allLanguages;
            progressFilter.options[1].textContent = language.en.name;
            progressFilter.options[2].textContent = language.fil.name;
            document.getElementById("progress-sessions-label").textContent = text.sessions;
            document.getElementById("progress-best-label").textContent = text.personalBest;
            document.getElementById("progress-average-label").textContent = text.averageSpeed;
            document.getElementById("progress-accuracy-label").textContent = text.bestAccuracy;
            document.getElementById("progress-chart-title").textContent = text.recentSpeed;
            document.getElementById("progress-recent-title").textContent = text.recentSessions;
            document.getElementById("progress-empty").textContent = text.progressEmpty;
            document.getElementById("progress-clear-button").textContent = text.clearHistory;
            document.getElementById("progress-back-button").textContent = text.progressBack;
            document.getElementById("result-wpm-label").textContent = text.wpm;
            document.getElementById("coaching-title").textContent = text.coachingTitle;
            document.getElementById("result-wpm-label").title = text.netWpmHelp;
            document.getElementById("result-raw-wpm-label").textContent = text.rawWpm;
            document.getElementById("result-raw-wpm-label").title = text.rawWpmHelp;
            document.getElementById("result-peak-wpm-label").textContent = text.peakWpm;
            document.getElementById("result-characters-label").textContent = text.charactersTyped;
            document.getElementById("result-error-rate-label").textContent = text.errorRate;
            document.getElementById("result-chart-title").textContent = text.speedOverTime;
            document.getElementById("result-chart-speed-label").textContent = text.chartSpeed;
            document.getElementById("result-chart-average-label").textContent = text.chartAverage;
            document.getElementById("result-chart-peak-label").textContent = text.chartPeak;
            document.getElementById("result-accuracy-label").textContent = text.accuracy;
            document.getElementById("result-errors-label").textContent = text.errors;
            document.getElementById("result-words-label").textContent = text.wordsCompleted;
            document.getElementById("result-time-label").textContent = text.time;
            document.getElementById("results-restart-label").textContent = text.tryAgain;
            document.getElementById("restart-button").setAttribute("aria-label", text.restart);
            document.getElementById("restart-button").title = text.restart;
            document.getElementById("results-restart-button").setAttribute("aria-label", text.tryAgain);
            document.getElementById("typing-viewport").setAttribute("aria-label", text.wordsToType);
            document.getElementById("wordlist-status").textContent = text.footer;
            updateModeControls();
            updateContentControls();
            setTheme(document.body.classList.contains("light-mode"));
            renderProgress();
        }

        function createWord(word) {
            const wordSpan = document.createElement("span");
            wordSpan.className = "word inline-block whitespace-nowrap";
            for (const char of word) {
                const charSpan = document.createElement("span");
                charSpan.className = "char text-zinc-500";
                charSpan.textContent = char;
                wordSpan.appendChild(charSpan);
            }
            return wordSpan;
        }

        function loadWords() {
            wordDisplay.replaceChildren();
            currentWordIndex = 0;
            if (contentMode !== "random" && !getSelectedCustomContent()) {
                updateCursor({ smooth: false });
                return;
            }
            const passageWords = contentMode === "passage" ? getPracticeWords() : [];
            const wordCount = contentMode === "passage"
                ? passageWords.length
                : mode === "words"
                    ? targetWordCount
                    : initialWordBuffer;
            for (let i = 0; i < wordCount; i++) {
                wordDisplay.appendChild(createWord(contentMode === "passage" ? passageWords[i] : randomWord()));
            }
            updateCursor({ smooth: false });
        }

        function scrollToPosition(position, smooth = true) {
            const maxScroll = typingViewport.scrollWidth - typingViewport.clientWidth;
            targetScrollLeft = Math.max(0, Math.min(position, maxScroll));
            if (!smooth || prefersReducedMotion.matches) {
                if (scrollAnimationFrame !== null) {
                    cancelAnimationFrame(scrollAnimationFrame);
                    scrollAnimationFrame = null;
                }
                typingViewport.scrollLeft = targetScrollLeft;
                return;
            }

            if (scrollAnimationFrame === null) {
                lastScrollFrameTime = performance.now();
                scrollAnimationFrame = requestAnimationFrame(animateScroll);
            }
        }

        function animateScroll(timestamp) {
            const elapsed = timestamp - lastScrollFrameTime;
            lastScrollFrameTime = timestamp;
            const progress = 1 - Math.exp(-elapsed / 55);
            const distance = targetScrollLeft - typingViewport.scrollLeft;
            if (Math.abs(distance) < 0.5) {
                typingViewport.scrollLeft = targetScrollLeft;
                scrollAnimationFrame = null;
                return;
            }

            typingViewport.scrollLeft += distance * progress;
            scrollAnimationFrame = requestAnimationFrame(animateScroll);
        }

        function updateCursor({ centerCursor = true, smooth = true } = {}) {
            const words = wordDisplay.children;
            let activeChar = null;
            for (let w = 0; w < words.length; w++) {
                const chars = words[w].children;
                for (let c = 0; c < chars.length; c++) {
                    chars[c].classList.remove("border-l-2", "border-emerald-400", "bg-zinc-800");
                    if (w === currentWordIndex && c === currentCharIndex) {
                        chars[c].classList.add("border-l-2", "border-emerald-400", "bg-zinc-800");
                        activeChar = chars[c];
                    }
                }
            }

            if (!activeChar && words.length > 0) {
                activeChar = words[currentWordIndex]?.lastElementChild;
            }
            if (!activeChar || !centerCursor) return;

            const viewportRect = typingViewport.getBoundingClientRect();
            const charRect = activeChar.getBoundingClientRect();
            const centerX = viewportRect.left + typingViewport.clientLeft + typingViewport.clientWidth / 2;
            scrollToPosition(typingViewport.scrollLeft + charRect.left - centerX, smooth);
        }

        function centerCurrentWord() {
            const word = wordDisplay.children[currentWordIndex];
            if (!word) return;

            const viewportRect = typingViewport.getBoundingClientRect();
            const wordRect = word.getBoundingClientRect();
            const centerX = viewportRect.left + typingViewport.clientLeft + typingViewport.clientWidth / 2;
            scrollToPosition(
                typingViewport.scrollLeft + wordRect.left + wordRect.width / 2 - centerX,
                false
            );
        }

        function elapsedSeconds() {
            return startTime === null ? 0 : (Date.now() - startTime) / 1000;
        }

        function currentAccuracy() {
            return totalCharsTyped === 0 ? 100 : Math.round((correctChars / totalCharsTyped) * 100);
        }

        function currentWpm(seconds) {
            return seconds <= 0 ? 0 : Math.round((correctChars / 5) / (Math.max(seconds, 1) / 60));
        }

        function recordSpeedSample(elapsed) {
            const interval = elapsed - lastSpeedSampleTime;
            if (interval < 2) return;

            const intervalCorrectChars = correctChars - lastSpeedSampleChars;
            speedSamples.push({
                time: elapsed,
                wpm: Math.round((intervalCorrectChars / 5) / (interval / 60))
            });
            lastSpeedSampleTime = elapsed;
            lastSpeedSampleChars = correctChars;
        }

        function renderSpeedChart(elapsed, averageWpm, peakWpm) {
            const chart = document.getElementById("result-wpm-chart");
            const svgNamespace = "http://www.w3.org/2000/svg";
            const chartHeight = 250;
            const left = 54;
            const right = 624;
            const top = 18;
            const bottom = 202;
            const chartDuration = Math.max(elapsed, 1);
            const isLight = document.body.classList.contains("light-mode");
            const lineColor = getComputedStyle(document.body).getPropertyValue("--app-accent").trim() || (isLight ? "#a16207" : "#34d399");
            const peakColor = getComputedStyle(document.body).getPropertyValue("--app-accent-hover").trim() || (isLight ? "#854d0e" : "#6ee7b7");
            const textColor = isLight ? "#52525b" : "#a1a1aa";
            const gridColor = isLight ? "#e4e4e7" : "#3f3f46";
            const maxWpm = Math.max(4, Math.ceil((Math.max(peakWpm || 0, averageWpm) * 1.2) / 4) * 4);
            const yForWpm = (wpm) => bottom - (Math.min(wpm, maxWpm) / maxWpm) * (bottom - top);
            const xForTime = (time) => left + (Math.min(time, chartDuration) / chartDuration) * (right - left);
            chart.replaceChildren();
            chart.setAttribute("aria-label", language[currentLanguage].chartDescription(peakWpm, averageWpm));

            const addSvgElement = (name, attributes, text) => {
                const element = document.createElementNS(svgNamespace, name);
                for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
                if (text !== undefined) element.textContent = text;
                chart.appendChild(element);
                return element;
            };

            const defs = addSvgElement("defs", {});
            const gradient = document.createElementNS(svgNamespace, "linearGradient");
            gradient.id = "speed-area-gradient";
            gradient.setAttribute("x1", "0");
            gradient.setAttribute("x2", "0");
            gradient.setAttribute("y1", "0");
            gradient.setAttribute("y2", "1");
            for (const [offset, opacity] of [["0%", "0.28"], ["100%", "0.02"]]) {
                const stop = document.createElementNS(svgNamespace, "stop");
                stop.setAttribute("offset", offset);
                stop.setAttribute("stop-color", lineColor);
                stop.setAttribute("stop-opacity", opacity);
                gradient.appendChild(stop);
            }
            defs.appendChild(gradient);

            addSvgElement("text", {
                x: 8,
                y: (top + bottom) / 2,
                fill: textColor,
                "font-size": 11,
                "text-anchor": "middle",
                transform: `rotate(-90 8 ${(top + bottom) / 2})`
            }, language[currentLanguage].wpm);
            for (let index = 0; index <= 4; index++) {
                const y = bottom - ((bottom - top) * index / 4);
                const value = Math.round(maxWpm * index / 4);
                addSvgElement("line", {
                    x1: left,
                    y1: y,
                    x2: right,
                    y2: y,
                    stroke: gridColor,
                    "stroke-width": 1
                });
                addSvgElement("text", {
                    x: left - 10,
                    y: y + 4,
                    fill: textColor,
                    "font-size": 11,
                    "text-anchor": "end"
                }, String(value));
            }

            document.getElementById("result-chart-average-label").textContent = `${language[currentLanguage].chartAverage} ${averageWpm}`;
            document.getElementById("result-chart-peak-label").textContent = `${language[currentLanguage].chartPeak} ${peakWpm ?? language[currentLanguage].noPeak}`;

            const timeTickCount = chartDuration >= 4 ? 4 : 2;
            for (let index = 0; index <= timeTickCount; index++) {
                const time = chartDuration * index / timeTickCount;
                const x = xForTime(time);
                addSvgElement("line", {
                    x1: x,
                    y1: top,
                    x2: x,
                    y2: bottom,
                    stroke: gridColor,
                    "stroke-width": 1,
                    "stroke-dasharray": index === 0 || index === timeTickCount ? "0" : "2 5"
                });
                addSvgElement("text", {
                    x,
                    y: bottom + 20,
                    fill: textColor,
                    "font-size": 11,
                    "text-anchor": index === 0 ? "start" : index === timeTickCount ? "end" : "middle"
                }, `${Number(time.toFixed(chartDuration < 5 ? 1 : 0))}${language[currentLanguage].secondsShort}`);
            }

            const samples = speedSamples;
            const stepPoints = [];
            let previousTime = 0;
            for (const sample of samples) {
                stepPoints.push([xForTime(previousTime), yForWpm(sample.wpm)]);
                stepPoints.push([xForTime(sample.time), yForWpm(sample.wpm)]);
                previousTime = sample.time;
            }
            const linePoints = stepPoints.map(([x, y]) => `${x},${y}`).join(" ");
            if (samples.length > 0) {
                const areaPoints = `${left},${bottom} ${linePoints} ${xForTime(previousTime)},${bottom}`;
                addSvgElement("polygon", {
                    points: areaPoints,
                    fill: "url(#speed-area-gradient)"
                });
            } else {
                addSvgElement("text", {
                    x: (left + right) / 2,
                    y: (top + bottom) / 2,
                    fill: textColor,
                    "font-size": 13,
                    "text-anchor": "middle"
                }, language[currentLanguage].chartNoData);
            }
            addSvgElement("line", {
                x1: left,
                y1: yForWpm(averageWpm),
                x2: right,
                y2: yForWpm(averageWpm),
                stroke: textColor,
                "stroke-width": 1.5,
                "stroke-dasharray": "5 5",
                opacity: 0.8
            });
            if (samples.length > 0) {
                addSvgElement("polyline", {
                    points: linePoints,
                    fill: "none",
                    stroke: lineColor,
                    "stroke-width": 3.5,
                    "stroke-linecap": "square",
                    "stroke-linejoin": "round"
                });
                const peakSample = samples.reduce((highest, sample) => sample.wpm > highest.wpm ? sample : highest, samples[0]);
                const peakX = xForTime(peakSample.time);
                const peakY = yForWpm(peakSample.wpm);
                addSvgElement("circle", {
                    cx: peakX,
                    cy: peakY,
                    r: 5,
                    fill: peakColor,
                    stroke: isLight ? "#fff" : "#18181b",
                    "stroke-width": 2
                });
            }
            addSvgElement("text", {
                x: right,
                y: chartHeight - 4,
                fill: textColor,
                "font-size": 11,
                "text-anchor": "end"
            }, language[currentLanguage].chartSeconds);
        }

        function updateStats() {
            const elapsed = elapsedSeconds();
            const displayElapsed = mode === "time" ? Math.min(elapsed, duration) : elapsed;
            recordSpeedSample(displayElapsed);
            document.getElementById("wpm").textContent = currentWpm(displayElapsed);
            document.getElementById("accuracy").textContent = currentAccuracy();

            if (mode === "time") {
                document.getElementById("timer-label").textContent = language[currentLanguage].timeLeft;
                document.getElementById("timer").textContent = formatTimerStat(Math.max(0, duration - Math.floor(elapsed)));
                if (isPlaying && elapsed >= duration) {
                    finishTest();
                }
            } else {
                document.getElementById("timer-label").textContent = language[currentLanguage].elapsed;
                document.getElementById("timer").textContent = formatTime(elapsed);
            }
        }

        function formatTimerStat(seconds) {
            const wholeSeconds = Math.floor(seconds);
            const minutes = Math.floor(wholeSeconds / 60);
            const minuteDisplay = minutes === 0 ? "00" : String(minutes);
            return `${minuteDisplay}:${String(wholeSeconds % 60).padStart(2, "0")}`;
        }

        function formatTime(seconds) {
            const wholeSeconds = Math.floor(seconds);
            const minutes = Math.floor(wholeSeconds / 60);
            return `${String(minutes).padStart(2, "0")}:${String(wholeSeconds % 60).padStart(2, "0")}`;
        }

        function startTest() {
            if (isPlaying || isFinished) return;
            if (contentMode !== "random" && !getSelectedCustomContent()) return;
            isPlaying = true;
            setConfigControlsDisabled(true);
            progressToggle.disabled = true;
            startTime = Date.now();
            timerInterval = setInterval(updateStats, 100);
            updateStats();
        }

        function advanceWord() {
            completedWords++;
            currentWordIndex++;
            currentCharIndex = 0;
            if (contentMode === "passage" && currentWordIndex >= getPracticeWords().length) {
                finishTest();
                return;
            }
            if (mode === "time" && contentMode !== "passage" && wordDisplay.children.length - currentWordIndex <= 10) {
                for (let i = 0; i < initialWordBuffer; i++) {
                    wordDisplay.appendChild(createWord(randomWord()));
                }
            }
            updateCursor();
        }

        function finishTest() {
            if (isFinished) return;
            isFinished = true;
            isPlaying = false;
            clearInterval(timerInterval);

            const elapsed = mode === "time"
                ? Math.max(Math.min(elapsedSeconds(), duration), 1)
                : Math.max(elapsedSeconds(), 1);
            recordSpeedSample(elapsed);
            const finalWpm = currentWpm(elapsed);
            const finalAccuracy = currentAccuracy();
            const rawWpm = Math.round((totalCharsTyped / 5) / (elapsed / 60));
            const peakWpm = speedSamples.length > 0
                ? Math.max(...speedSamples.map((sample) => sample.wpm))
                : null;
            const session = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                timestamp: new Date().toISOString(),
                elapsedSeconds: elapsed,
                language: currentLanguage,
                mode,
                contentMode,
                duration,
                targetWordCount,
                wpm: finalWpm,
                accuracy: finalAccuracy,
                errors,
                wordsCompleted: completedWords,
                rawWpm
            };
            const coachingTip = getCoachingTip(session, sessionHistory);
            sessionHistory.unshift(session);
            sessionHistory = sessionHistory.slice(0, maxSessionHistory);
            const sessionSaved = saveSessionHistory();
            setConfigControlsDisabled(false);
            progressToggle.disabled = false;
            document.getElementById("wpm").textContent = finalWpm;
            document.getElementById("accuracy").textContent = finalAccuracy;
            document.getElementById("timer").textContent = mode === "time" ? formatTimerStat(0) : formatTime(elapsed);
            document.getElementById("result-wpm").textContent = finalWpm;
            document.getElementById("result-accuracy").textContent = finalAccuracy;
            document.getElementById("result-errors").textContent = errors;
            document.getElementById("result-words").textContent = completedWords;
            document.getElementById("result-raw-wpm").textContent = rawWpm;
            document.getElementById("result-peak-wpm").textContent = peakWpm ?? language[currentLanguage].noPeak;
            document.getElementById("result-peak-wpm").dataset.value = peakWpm === null ? "" : String(peakWpm);
            document.getElementById("result-characters").textContent = totalCharsTyped;
            document.getElementById("result-error-rate").textContent = totalCharsTyped === 0
                ? "0"
                : Math.round((errors / totalCharsTyped) * 100);
            document.getElementById("coaching-title").textContent = language[currentLanguage].coachingTitle;
            document.getElementById("coaching-tip").textContent = coachingTip;
            renderSpeedChart(elapsed, finalWpm, peakWpm);
            document.getElementById("result-time").textContent = formatTime(elapsed);
            document.getElementById("result-time").dataset.seconds = elapsed;
            document.getElementById("backend-status").textContent = sessionSaved
                ? language[currentLanguage].localSaved
                : language[currentLanguage].historySaveError;
            if (focusMode) setFocusMode(false);
            setActivePanel("results-panel");
            renderProgress();
        }

        function resetTest() {
            clearInterval(timerInterval);
            currentWordIndex = 0;
            currentCharIndex = 0;
            correctChars = 0;
            totalCharsTyped = 0;
            errors = 0;
            completedWords = 0;
            speedSamples = [];
            lastSpeedSampleTime = 0;
            lastSpeedSampleChars = 0;
            startTime = null;
            isPlaying = false;
            isFinished = false;
            setConfigControlsDisabled(false);
            progressToggle.disabled = false;
            scrollToPosition(0, false);
            const text = language[currentLanguage];
            document.getElementById("timer-label").textContent = mode === "time" ? text.timeLeft : text.elapsed;
            document.getElementById("timer").textContent = mode === "time" ? formatTimerStat(duration) : "00:00";
            document.getElementById("wpm").textContent = "0";
            document.getElementById("accuracy").textContent = "100";
            updateModeControls();
            updatePracticeInstructions();
            setActivePanel("test-panel");
            loadWords();
        }

        function processTypingKey(key, shouldPlaySound = true) {
            if (isFinished) return;
            const currentWord = wordDisplay.children[currentWordIndex];
            if (!currentWord) return;
            const charSpans = currentWord.children;

            if (shouldPlaySound && (key === " " || key === "Backspace" || key.length === 1)) {
                playKeySound();
            }

            if (!isPlaying && key.length === 1 && key !== " ") {
                startTest();
            }

            if (key === " ") {
                if (currentCharIndex >= charSpans.length) {
                    if (mode === "words" && completedWords + 1 >= targetWordCount) {
                        completedWords++;
                        finishTest();
                    } else {
                        advanceWord();
                    }
                }
                return;
            }

            if (key === "Backspace") {
                if (currentCharIndex > 0) {
                    currentCharIndex--;
                    if (charSpans[currentCharIndex]) {
                        charSpans[currentCharIndex].className = "char text-zinc-500";
                    }
                    updateCursor();
                }
                return;
            }

            if (key.length !== 1) return;

            totalCharsTyped++;
            if (currentCharIndex < charSpans.length) {
                const charSpan = charSpans[currentCharIndex];
                if (key === charSpan.textContent) {
                    charSpan.className = "char text-emerald-400";
                    correctChars++;
                } else {
                    charSpan.className = "char bg-rose-500/20 text-rose-500";
                    errors++;
                }
            } else {
                errors++;
            }
            currentCharIndex++;
            updateCursor();
            updateStats();

            const passageComplete = contentMode === "passage"
                && currentWordIndex + 1 >= getPracticeWords().length;
            const wordCountComplete = mode === "words"
                && contentMode !== "passage"
                && completedWords + 1 >= targetWordCount;
            if (currentCharIndex === charSpans.length && (passageComplete || wordCountComplete)) {
                completedWords++;
                finishTest();
            }
        }

        function resetTypingInput() {
            typingInput.value = typingInputSentinel;
            typingInput.setSelectionRange(typingInputSentinel.length, typingInputSentinel.length);
        }

        resetTypingInput();
        typingFrame.addEventListener("pointerdown", () => {
            typingInput.focus();
            if (typingInput.value.length === 0) resetTypingInput();
            if (keySoundEnabled) {
                prepareKeySoundAudio(true);
            }
        });
        typingInput.addEventListener("beforeinput", (event) => {
            if (event.inputType === "deleteContentBackward") {
                event.preventDefault();
                processTypingKey("Backspace");
                resetTypingInput();
            } else if (event.inputType === "insertLineBreak" || event.inputType === "insertParagraph") {
                event.preventDefault();
            }
        });
        typingInput.addEventListener("input", (event) => {
            if (event.isComposing) return;
            const inputType = event.inputType || "";
            const typedText = typingInput.value.replace(typingInputSentinel, "");
            resetTypingInput();

            if (inputType.startsWith("delete")) {
                return;
            }

            for (const character of typedText) {
                processTypingKey(character, inputType !== "insertFromPaste");
            }
        });

        window.addEventListener("keydown", (event) => {
            if (contentDialog.open && event.key === "Escape") return;
            if (event.key === "Escape" && !practiceContentMenu.classList.contains("hidden")) {
                practiceContentMenu.classList.add("hidden");
                practiceContentToggle.setAttribute("aria-expanded", "false");
                practiceContentToggle.focus();
                return;
            }
            if (event.key === "Escape" && !settingsMenu.classList.contains("hidden")) {
                settingsMenu.classList.add("hidden");
                settingsToggle.setAttribute("aria-expanded", "false");
                settingsToggle.focus();
                return;
            }
            if (event.key === "Escape" && focusMode) {
                setFocusMode(false);
                return;
            }
            if (event.target instanceof HTMLElement && ["SELECT", "BUTTON", "INPUT", "TEXTAREA"].includes(event.target.tagName)) return;
            if (event.ctrlKey || event.metaKey || event.altKey || isFinished) return;
            if ([" ", "Backspace"].includes(event.key)) event.preventDefault();
            processTypingKey(event.key);
        });

        function resetFromControl(event) {
            resetTest();
            event.currentTarget.blur();
        }

        document.getElementById("restart-button").addEventListener("click", resetFromControl);
        document.getElementById("results-restart-button").addEventListener("click", resetFromControl);
        keySoundToggle.addEventListener("click", () => {
            keySoundEnabled = !keySoundEnabled;
            localStorage.setItem("de-pindot-key-sound", String(keySoundEnabled));
            keySoundStatus.textContent = "";
            updateKeySoundToggle();
            if (keySoundEnabled) {
                prepareKeySoundAudio(true);
            }
        });
        focusToggle.addEventListener("click", () => setFocusMode(!focusMode));
        focusExit.addEventListener("click", () => setFocusMode(false));
        practiceContentToggle.addEventListener("click", () => {
            const opening = practiceContentMenu.classList.contains("hidden");
            if (opening) renderContentPicker();
            practiceContentMenu.classList.toggle("hidden", !opening);
            practiceContentToggle.setAttribute("aria-expanded", String(opening));
        });
        document.getElementById("content-form").addEventListener("submit", saveContentFromEditor);
        document.getElementById("content-load-select").addEventListener("change", (event) => {
            loadContentIntoEditor(event.currentTarget.value);
        });
        contentTypeInput.addEventListener("change", () => {
            document.getElementById("content-text-label").textContent = contentTypeInput.value === "list"
                ? language[currentLanguage].wordListText
                : language[currentLanguage].passageText;
        });
        contentDeleteButton.addEventListener("click", deleteContentFromEditor);
        document.getElementById("content-dialog-close").addEventListener("click", () => contentDialog.close());
        document.getElementById("content-cancel-button").addEventListener("click", () => contentDialog.close());
        contentDialog.addEventListener("click", (event) => {
            if (event.target === contentDialog) contentDialog.close();
        });
        progressToggle.addEventListener("click", () => {
            if (activePanelId === "progress-panel") {
                setActivePanel(previousPanelId);
            } else {
                setActivePanel("progress-panel");
                renderProgress();
            }
        });
        document.getElementById("progress-back-button").addEventListener("click", () => {
            setActivePanel(previousPanelId);
            progressToggle.focus();
        });
        progressFilter.addEventListener("change", renderProgress);
        document.getElementById("progress-clear-button").addEventListener("click", () => {
            if (!window.confirm(language[currentLanguage].confirmClearHistory)) return;
            try {
                localStorage.removeItem(sessionHistoryKey);
                sessionHistory = [];
                renderProgress();
                document.getElementById("progress-status").textContent = language[currentLanguage].historyCleared;
            } catch (error) {
                console.error("Could not clear local session history:", error);
                document.getElementById("progress-status").textContent = language[currentLanguage].historyClearError;
            }
        });
        window.addEventListener("storage", (event) => {
            if (event.key !== sessionHistoryKey) return;
            if (event.newValue === null) {
                sessionHistory = [];
            } else {
                try {
                    const parsedHistory = JSON.parse(event.newValue);
                    if (!Array.isArray(parsedHistory)) {
                        console.error("Updated session history has an invalid format.");
                        return;
                    }
                    sessionHistory = parsedHistory.filter(isValidSession).slice(0, maxSessionHistory);
                } catch (error) {
                    console.error("Could not read updated local session history:", error);
                    return;
                }
            }
            renderProgress();
        });
        themeToggle.addEventListener("click", () => {
            transitionTheme(!document.body.classList.contains("light-mode"));
        });
        settingsToggle.addEventListener("click", () => {
            const isOpening = settingsMenu.classList.contains("hidden");
            if (isOpening) positionSettingsMenu();
            settingsMenu.classList.toggle("hidden", !isOpening);
            settingsToggle.setAttribute("aria-expanded", String(isOpening));
        });
        window.addEventListener("resize", () => {
            if (!settingsMenu.classList.contains("hidden")) positionSettingsMenu();
        });
        document.addEventListener("pointerdown", (event) => {
            if (!practiceContentPicker.contains(event.target)) {
                practiceContentMenu.classList.add("hidden");
                practiceContentToggle.setAttribute("aria-expanded", "false");
            }
            if (!settingsContainer.contains(event.target)) {
                settingsMenu.classList.add("hidden");
                settingsToggle.setAttribute("aria-expanded", "false");
            }
        });
        fontSetting.addEventListener("change", () => {
            displaySettings.font = fontSetting.value;
            applyDisplaySettings(true);
        });
        textSizeSetting.addEventListener("change", () => {
            displaySettings.textSize = textSizeSetting.value;
            applyDisplaySettings(true);
        });
        accentSetting.addEventListener("change", () => {
            displaySettings.accent = accentSetting.value;
            applyDisplaySettings(true);
        });
        languageToggle.addEventListener("click", async (event) => {
            const languageButton = event.currentTarget;
            currentLanguage = currentLanguage === "fil" ? "en" : "fil";
            localStorage.setItem("de-pindot-language", currentLanguage);
            activeWordBank = wordBanks[currentLanguage];
            updateLanguage();
            resetTest();
            const requestedLanguage = currentLanguage;
            const loaded = await loadWordBank(requestedLanguage);
            if (loaded && currentLanguage === requestedLanguage && !isPlaying && !isFinished) {
                resetTest();
            }
            languageButton.blur();
        });
        modeToggle.addEventListener("click", (event) => {
            mode = mode === "time" ? "words" : "time";
            resetFromControl(event);
        });
        durationSetting.addEventListener("click", (event) => {
            duration = cycleValue(durations, duration);
            resetFromControl(event);
        });
        wordCountSetting.addEventListener("click", (event) => {
            targetWordCount = cycleValue(wordCounts, targetWordCount);
            resetFromControl(event);
        });
        currentLanguage = localStorage.getItem("de-pindot-language") === "en" ? "en" : "fil";
        setTheme(localStorage.getItem("de-pindot-theme") === "light");
        loadDisplaySettings();
        loadCachedWordBank(currentLanguage);
        activeWordBank = wordBanks[currentLanguage];
        prepareKeySoundAudio();
        updateLanguage();
        resetTest();
        const initialLanguage = currentLanguage;
        loadWordBank(initialLanguage).then((loaded) => {
            if (loaded && currentLanguage === initialLanguage && !isPlaying && !isFinished) {
                resetTest();
            }
        });
