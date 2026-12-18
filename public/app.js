        lucide.createIcons();

        // Celebration confetti: coloured pieces burst from a point (an
        // element's centre, or the top middle of the screen) and fall away.
        // Skipped when the system asks for reduced motion. Pieces are
        // decorative and removed once their animation ends.
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        function celebrate({ from = null, pieces = 60 } = {}) {
            if (reducedMotion.matches) return;
            const colors = ["#34d399", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa", "#f87171"];
            let x = window.innerWidth / 2;
            let y = window.innerHeight * 0.25;
            if (from) {
                const box = from.getBoundingClientRect();
                x = box.left + box.width / 2;
                y = box.top + box.height / 2;
            }
            const layer = document.createElement("div");
            layer.className = "confetti";
            layer.setAttribute("aria-hidden", "true");
            for (let i = 0; i < pieces; i++) {
                const piece = document.createElement("span");
                const angle = Math.random() * Math.PI * 2;
                const distance = 60 + Math.random() * (from ? 90 : 220);
                piece.style.setProperty("--x0", `${x}px`);
                piece.style.setProperty("--y0", `${y}px`);
                piece.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
                piece.style.setProperty("--dy", `${Math.sin(angle) * distance * 0.6 + 140 + Math.random() * 160}px`);
                piece.style.setProperty("--spin", `${Math.round(Math.random() * 720 - 360)}deg`);
                piece.style.setProperty("--color", colors[i % colors.length]);
                piece.style.setProperty("--delay", `${Math.round(Math.random() * 120)}ms`);
                piece.style.setProperty("--duration", `${900 + Math.round(Math.random() * 600)}ms`);
                if (i % 3 === 0) piece.classList.add("is-round");
                layer.appendChild(piece);
            }
            document.body.appendChild(layer);
            setTimeout(() => layer.remove(), 1900);
        }

        // The page is exactly one window tall (body min-height in input.css).
        // In an installed iPhone app with the "default" status bar, iOS 26
        // sizes 100vh and 100dvh as if the page also covered the status bar,
        // so the page was taller than the screen and scrolled. The window's
        // real inner height is right everywhere, so CSS uses it when set.
        function updateAppHeight() {
            document.documentElement.style.setProperty("--app-height", `${window.innerHeight}px`);
        }
        updateAppHeight();
        window.addEventListener("resize", updateAppHeight);
        window.addEventListener("pageshow", updateAppHeight);

        // Every localStorage access goes through this wrapper. Browsers that
        // block site data throw on any access, and a full quota throws on
        // writes; the app should keep working (without saving) in both cases.
        const storage = {
            get(key) {
                try {
                    return localStorage.getItem(key);
                } catch {
                    return null;
                }
            },
            set(key, value) {
                try {
                    localStorage.setItem(key, value);
                    return true;
                } catch (error) {
                    console.warn(`Could not save ${key}:`, error);
                    return false;
                }
            },
            remove(key) {
                try {
                    localStorage.removeItem(key);
                    return true;
                } catch (error) {
                    console.warn(`Could not remove ${key}:`, error);
                    return false;
                }
            },
        };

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
        const pauseNotice = document.getElementById("pause-notice");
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
        const privacyDialog = document.getElementById("privacy-dialog");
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
        const keyboardTesterPanel = document.getElementById("keyboard-tester-panel");
        const homeLink = document.getElementById("home-link");
        const dictationPanel = document.getElementById("dictation-panel");
        const studyToggle = document.getElementById("study-toggle");
        const studyPanel = document.getElementById("study-panel");
        // Panels shown in place of the typing test. Closing one returns to the
        // last non-overlay panel (the test or its results).
        const recallPanel = document.getElementById("recall-panel");
        const overlayPanelIds = ["progress-panel", "keyboard-tester-panel", "study-panel", "dictation-panel", "recall-panel"];
        const studyPanelIds = ["study-panel", "dictation-panel", "recall-panel"];
        const dictationClose = document.getElementById("dictation-close");
        const keyboardTesterToggle = document.getElementById("keyboard-tester-toggle");
        const keyboardTesterClose = document.getElementById("keyboard-tester-close");
        const keyboardTesterBoard = document.getElementById("keyboard-board");
        const keyboardLayoutSelect = document.getElementById("keyboard-layout-select");
        const keyboardChatterThreshold = document.getElementById("keyboard-chatter-threshold");
        const keyboardHeatmapToggle = document.getElementById("keyboard-heatmap-toggle");
        const keyboardTesterContent = document.getElementById("keyboard-tester-content");
        const keyboardTesterMobileNote = document.getElementById("keyboard-tester-mobile-note");
        const keyboardTesterReset = document.getElementById("keyboard-tester-reset");
        const keyboardCapture = document.getElementById("keyboard-capture");
        const keyboardTesterLive = document.getElementById("keyboard-tester-live");
        const keyboardChatterList = document.getElementById("keyboard-chatter-list");
        const keyboardChatterThresholdValue = document.getElementById("keyboard-chatter-threshold-value");
        const keyboardLayoutKey = "de-pindot-keyboard-layout";
        const keyboardChatterThresholdKey = "de-pindot-keyboard-chatter-threshold";
        const tourSeenKey = "de-pindot-tour-seen";
        const durations = [15, 30, 60, 120];
        const initialWordBuffer = 30;
        const sessionHistoryKey = "de-pindot-session-history";
        const maxSessionHistory = 50;
        // Version 2 (Nov 2026): WPM counts spaces and no longer counts letters
        // that were deleted. Sessions saved with the old formula aren't
        // comparable, so they are removed when history loads.
        const metricsVersion = 2;
        const customContentKey = "de-pindot-custom-content";
        const maxCustomContentChars = 10000;
        const maxCustomListWords = 2000;
        const wordListTimeoutMs = 8000;
        const language = {
            en: {
                name: "English",
                nextLanguage: "Filipino",
                switchLanguage: "Switch language to",
                settings: "Settings",
                fontFamily: "Font family",
                typingSize: "Typing text size",
                accentColor: "Accent color",
                keySoundUnavailable: "Could not play the keyboard sound.",
                practiceContent: "Practice content",
                randomContent: "Random words",
                customList: "My word list",
                customPassage: "Passage",
                chooseContent: "Choose saved content",
                noSavedContent: "No saved content",
                passageInstructions: "Type the passage in order, preserving punctuation and capitalization. It ends when you finish the last word.",
                manageContent: "Manage custom content",
                privacy: "Privacy",
                privacyTitle: "Your data stays on this device",
                privacyClose: "Close",
                privacyStoredHeading: "What is stored",
                privacyStoredText: "Your typing history, settings, custom word lists and passages, Recall topics, and Dictation sets and voice recordings are saved only in this browser, on this device. They are never uploaded. There are no accounts, no analytics, no ads and no third-party requests, and your typing is never sent to an AI service.",
                privacyChildrenHeading: "Dictation and children",
                privacyChildrenText: "Dictation is meant for children practising spelling. A voice recording is made only when someone taps the microphone, and it stays on this device. The voice that reads words aloud is a voice already on the device.",
                privacyDeleteHeading: "How to delete your data",
                privacyDeleteText: "Use Clear history on the Progress screen. Use the delete buttons for custom word lists and passages, Dictation sets and Recall topics. To remove everything at once, clear this site's data in your browser's settings.",
                privacyDeleteIos: "On iPhone and iPad, an app added to the Home Screen keeps its own data, separate from Safari.",
                privacyContactHeading: "Who runs de-pindot",
                privacyContactText: "de-pindot is made and run by Rence Joseph Cadsawan. For questions about your privacy or your data, send an email or open an issue on GitHub.",
                privacyContactIssues: "GitHub issues",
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
                colorEmerald: "Emerald",
                colorSunflower: "Sunflower",
                colorBlue: "Blue",
                colorViolet: "Violet",
                wpm: "WPM",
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
                wordsToType: "Words to type",
                typingInputLabel: "Type the displayed words",
                timedMode: "Timed mode",
                wordMode: "Word-count mode",
                switchToTime: "Switch to timed mode",
                switchToWords: "Switch to word-count mode",
                changeDuration: (value) => `Change duration, currently ${value} seconds`,
                changeWordCount: (value) => `Change word count, currently ${value} words`,
                restart: "Restart test",
                instructionsTime: "Type the displayed words, then press Space to continue. The timer starts with your first key press.",
                testPaused: "Paused. Tap the words or keep typing to continue.",
                instructionsWords: (count) => `Type all ${count} words. Press Space after each word; testing ends when you finish the last word.`,
                resultsTitle: "Test complete",
                errors: "Errors",
                wordsCompleted: "Words completed",
                time: "Time",
                tryAgain: "Try again",
                tryAgainShortcut: "Try again (Enter)",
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
                keyboardTester: "Keyboard tester",
                closeKeyboardTester: "Close keyboard tester",
                keyboardTesterDescription: "Press physical keys to see what this browser reports. Keystrokes stay in this page.",
                keyboardTesterMobile: "This device appears to be touch-only. Open the tester on a device with a physical keyboard.",
                keyboardLayout: "Keyboard layout",
                layoutFull: "Full-size (104 / ANSI)",
                layoutTkl: "TKL (87)",
                layout75: "75%",
                layout65: "65%",
                layout60: "60%",
                chatterThreshold: "Chatter threshold",
                heatmap: "Press-count heatmap",
                resetKeyboardTester: "Reset",
                currentlyHeld: "Currently held keys",
                heldRollover: "Held / max simultaneous keys",
                maximumHeld: "Maximum",
                browserReported: "Browser-reported, not hardware-exact",
                lastKeyPressed: "Last key pressed (code · key)",
                holdDurations: "Hold duration (last · average)",
                testedKeys: "Keys pressed",
                noKeysPressed: "No keys pressed yet",
                keyCount: (count) => `${count} distinct keys pressed`,
                chatterTitle: "Possible key chatter",
                chatterExplanation: "Chatter is an unintended extra press. A key is flagged when its next keydown follows its previous keyup within the selected threshold. Browser timing is approximate.",
                chatterNone: "No possible chatter detected.",
                chatterFlag: (code, count, gap) => `${code}: ${count} quick repeat${count === 1 ? "" : "s"}; shortest gap ${gap} ms`,
                testerLimitations: "Some keys and shortcuts cannot be captured by a web page, including Win/Cmd, PrtSc, Fn, and Ctrl+W.",
                escapeAgain: "Press Escape again quickly to close the tester.",
                chatterAnnouncement: (code, gap) => `Possible chatter detected for ${code}, with a ${gap} millisecond gap.`,
                keyboardTesterResetStatus: "Keyboard tester stats reset.",
                holdDurationValue: (last, average) => `Last ${last} · avg ${average}`,
                keyboardCaptureArea: "Keyboard test area. Press any key to test it. Press Escape to move to the controls, then press it again quickly to close the tester.",
                showTour: "Show guide",
                tourNext: "Next",
                tourBack: "Back",
                tourSkip: "Skip",
                tourDone: "Done",
                tourStep: (current, total) => `${current} of ${total}`,
                tourLanguageChoiceTitle: "Choose your language",
                study: "Study",
                recall: "Recall",
                closeRecall: "Close recall practice",
                recallDescription: "Type everything you remember about a topic, then compare it with your notes. Topics are saved on this device only.",
                recallTopicsHeading: "Your topics",
                recallNewTopic: "New topic",
                recallEmpty: "No topics yet. Paste your notes for a topic, or start from a sample below.",
                recallTermCount: (count) => (count === 1 ? "1 key term" : `${count} key terms`),
                recallLastScore: (recalled, total) => `last ${recalled}/${total}`,
                recallEditTopic: (title) => `Edit ${title}`,
                recallPracticeTopic: (title) => `Practice ${title}`,
                recallSamplesHeading: "Sample topics",
                recallSamplesHelp: "Try recall with a ready-made topic, or add one to your topics to change it.",
                recallOtherSamples: (languageName, count) => `Samples in ${languageName} (${count})`,
                recallAddSampleLabel: (title) => `Add ${title} to my topics`,
                recallPracticeSample: (title) => `Practice the sample topic ${title}`,
                recallSampleAdded: (title) => `Added “${title}” to your topics.`,
                recallEditorNew: "New recall topic",
                recallEditorEdit: "Edit recall topic",
                recallTitleLabel: "Topic",
                recallTitlePlaceholder: "e.g. The water cycle",
                recallNotesLabel: "Your notes",
                recallNotesHelp: "Paste or type what you want to remember. You can copy text from a PDF, or from a photo of your notes with Google Lens or Live Text.",
                recallTermsLabel: "Key terms",
                recallTermsHelp: "The app looks for these in what you remember. Tap a word to include it or leave it out, or add your own below.",
                recallTermsEmpty: "Suggestions appear here as you add notes.",
                recallSelectedCount: (count) => `${count} selected`,
                recallAddTermLabel: "Add a key term (one or more words)",
                recallNeedTitle: "Give the topic a name.",
                recallNeedNotes: "Add your notes.",
                recallNeedTerms: "Choose at least one key term.",
                recallTooManyTerms: (max) => `A topic can have up to ${max} key terms.`,
                recallTopicLimit: "You can save up to 50 topics.",
                recallStorageError: "Couldn't save on this device. Try freeing up some storage.",
                recallSaved: (title) => `Saved “${title}”.`,
                recallDeleted: "Topic deleted.",
                recallDeleteConfirm: (title) => `Delete “${title}”?`,
                recallDelete: "Delete topic",
                recallReadFirst: "Read your notes. When you're ready, hide them and type everything you remember.",
                recallStart: "Hide notes and start",
                recallBackToTopics: "Back to topics",
                recallPrompt: (count) => `Type everything you remember about this topic, in your own words. There ${count === 1 ? "is 1 key term" : `are ${count} key terms`} to find.`,
                recallAnswerLabel: "What you remember",
                recallAnswerPlaceholder: "Start typing. The order doesn't matter.",
                recallStats: (words, time) => `${words} ${words === 1 ? "word" : "words"} · ${time}`,
                recallCheck: "Check",
                recallNeedAnswer: "Type what you remember first.",
                recallScore: (recalled, total) => `You recalled ${recalled} of ${total} key terms`,
                recallAllFound: "You found every key term. Excellent!",
                recallKeepGoing: "Read your notes again, paying attention to the missed terms, then try again.",
                recallHistory: (list) => `Your scores: ${list}`,
                recallFoundHeading: "Recalled",
                recallMissedHeading: "Missed",
                recallGotIt: "I got this",
                recallGotItLabel: (term) => `Count “${term}” as recalled`,
                recallNotesHeading: "Your notes",
                recallAnswerHeading: "What you wrote",
                recallTryAgain: "Try again",
                openStudy: "Open study tools",
                closeStudy: "Close study tools",
                studyDescription: "Learn by typing. Everything you make here stays on this device.",
                studyDictationText: "Listen to a word, then spell it. Good for weekly spelling lists.",
                studyRecallText: "Type everything you remember about a topic, then see which key terms you got.",
                studyPassagesHint: "Tip: to type out your own notes word for word, save them as a passage in the practice content menu on the typing screen.",
                keySoundLabel: "Key sound",
                installApp: "Install app",
                installIosHelp: "In Safari, tap the Share button, then Add to Home Screen. On iPhone and iPad, the home-screen app keeps its own saved data, separate from Safari.",
                switchToLight: "Switch to light mode",
                switchToDark: "Switch to dark mode",
                keyboardTesterLabel: "Keyboard tester",
                tourStudyTitle: "Study tools",
                tourStudyText: "Learn by typing: Dictation for spelling words you hear, and Recall for typing out what you remember about a topic.",
                tourWelcomeTitle: "Welcome to de-pindot",
                tourWelcomeText: "Practice typing in English and Filipino, and study by typing: drill spelling with dictation, or recall what you know about a topic. This short guide shows where everything is.",
                tourTypingTitle: "Just start typing",
                tourTypingText: "Type the words here and press Space after each one. The timer starts with your first key.",
                tourControlsTitle: "Set up your test",
                tourControlsText: "Choose a timed or word-count test and its length, practice with your own word lists or notes, or hide everything else with focus mode.",
                tourLanguageRestartTitle: "Language and restart",
                tourLanguageRestartText: "Switch between English and Filipino. Restart gives you new words; while you type, it's the only control left.",
                tourMoreTitle: "Progress and settings",
                tourMoreText: "See how your speed changes over time, and switch between dark and light mode. Settings has the key sound, text options, the keyboard tester, and this guide.",
                homeLabel: "de-pindot: back to a new typing test",
                resultsAnnouncement: (wpm, accuracy) => `Test finished: ${wpm} WPM, ${accuracy}% accuracy.`,
                resultsNewBest: (previous) => `New personal best! Up from ${previous} WPM.`,
                dictationTapToPlay: "Tap Play again to hear the word.",
                dictation: "Dictation",
                closeDictation: "Close dictation practice",
                dictationDescription: "Practice spelling by typing words you hear. Sets and recordings are saved on this device only.",
                dictationSetsHeading: "Your sets",
                dictationNewSet: "New set",
                dictationLoading: "Loading your sets…",
                dictationEmpty: "No sets yet. Create one with the words to practice, such as this week's spelling list, or start from a sample set below.",
                dictationSamplesHeading: "Sample sets",
                dictationSamplesHelp: "Ready-made lists to try. Practice one right away, and the device's voice says each word. Add one to your sets to change the words or record your own voice.",
                dictationAddSample: "Add",
                dictationOtherSamples: (languageName, count) => `Samples in ${languageName} (${count})`,
                dictationAddSampleLabel: (title) => `Add ${title} to my sets`,
                dictationPracticeSample: (title) => `Practice the sample set ${title}`,
                dictationSampleAdded: (title) => `Added “${title}” to your sets. You can change the words, or tap the microphone beside a word to record your own voice, then save.`,
                dictationStorageUnavailable: "This browser can't save dictation sets. Private browsing may be blocking it.",
                dictationWordCount: (count) => (count === 1 ? "1 word" : `${count} words`),
                dictationMissedCount: (count) => (count === 1 ? "1 word to practice again" : `${count} words to practice again`),
                dictationAllRecorded: "all recorded",
                dictationNoneRecorded: "read aloud in person",
                dictationVoiceRead: "said by the device voice",
                dictationSomeRecorded: (recorded, total) => `${recorded} of ${total} recorded`,
                dictationLastScore: (correct, total) => `last score ${correct}/${total}`,
                dictationEdit: "Edit",
                dictationEditSet: (title) => `Edit ${title}`,
                dictationPractice: "Practice",
                dictationPracticeSet: (title) => `Practice ${title}`,
                dictationEditorNew: "New dictation set",
                dictationEditorEdit: "Edit dictation set",
                dictationTitleLabel: "Set name",
                dictationTitlePlaceholder: "e.g. Week 5 spelling",
                dictationLanguageLabel: "Language",
                dictationWordsLabel: "Words",
                dictationEditorHelp: "Type each word with its correct spelling. During practice, the device's voice says each word; tap the speaker to hear how it will sound. Recording is optional: tap the microphone to record your own voice instead, for example if the device voice says a word wrongly or has no voice for this language. Without either, someone reads the word aloud in person.",
                dictationEditorHelpNoMic: "Type each word with its correct spelling. During practice, the device's voice says each word; tap the speaker to hear how it will sound. If the device has no voice for this language, someone reads the words aloud in person. Recording isn't available in this browser.",
                dictationWordLabel: (number) => `Word ${number}`,
                dictationAddWord: "Add word",
                dictationRecord: "Record word",
                dictationRecordWord: (word) => `Record ${word}`,
                dictationStopRecording: "Stop recording",
                dictationPlayRecording: "Play recording",
                dictationPlayWord: (word) => `Play recording of ${word}`,
                dictationHearVoice: "Hear the device voice",
                dictationHearWord: (word) => `Hear the device voice say ${word}`,
                dictationRemoveWord: (number) => `Remove word ${number}`,
                dictationRecordingNow: "Recording… tap the stop button when you're done.",
                dictationRecorded: (word) => (word ? `Recorded “${word}”.` : "Recorded."),
                dictationMicDenied: "Microphone access is blocked. Allow it in your browser settings to record words.",
                dictationMicUnavailable: "Recording isn't available in this browser. Someone can still read the words aloud during practice.",
                dictationNeedTitle: "Give the set a name.",
                dictationNeedWords: "Add at least one word.",
                dictationTooManyWords: (max) => `A set can have up to ${max} words.`,
                dictationSaveError: "Couldn't save on this device. Try again, or free up some storage.",
                dictationSaved: (title) => `Saved “${title}”.`,
                dictationDeleted: "Set deleted.",
                dictationDeleteConfirm: (title) => `Delete “${title}” and its recordings?`,
                dictationSave: "Save",
                dictationCancel: "Cancel",
                dictationDelete: "Delete set",
                dictationStartAudio: "The app will say each word. Type what you hear, then press Enter.",
                dictationStartLive: "Have someone read each word aloud, in order. Type what you hear, then press Enter.",
                dictationStartMixed: "The app will say the recorded words. For the others, have someone read the word aloud. Type what you hear, then press Enter.",
                dictationReaderList: "For the reader: words in order",
                dictationReaderListHelp: "Keep these hidden from the learner.",
                dictationShuffle: "Shuffle the words",
                dictationSlowerLabel: "Say the words slower",
                dictationNoVoice: (languageName) => `This device has no ${languageName} voice, so the app can't say these words by itself. Have someone read them aloud, or add the set to your sets and record your own voice for each word.`,
                dictationNoVoiceSet: (languageName) => `This device has no ${languageName} voice, so the app can't say the words without a recording. Have someone read them aloud, or edit the set and record your own voice for each word.`,
                dictationStart: "Start",
                dictationProgress: (number, total) => `Word ${number} of ${total}`,
                dictationQuit: "Stop",
                dictationPlayAgain: "Play again",
                dictationListenAudio: "Listen, then type the word.",
                dictationListenLive: (number) => `Listen for word ${number}, then type it.`,
                dictationAnswerLabel: "Your answer",
                dictationCheck: "Check",
                dictationNext: "Next",
                dictationFinish: "See results",
                dictationCorrect: "Correct!",
                dictationCheers: ["Great job!", "You got it!", "Awesome!", "Well done!", "Super!"],
                dictationIncorrect: "Almost! The correct spelling is:",
                dictationYouTyped: (answer) => `You typed: ${answer}`,
                dictationScore: (correct, total) => `${correct} of ${total} correct`,
                dictationHeadline: (correct, total) => (correct === total ? "Perfect!" : correct >= total * 0.8 ? "Great job!" : correct >= total * 0.5 ? "Good work!" : "Nice try!"),
                dictationStars: (count) => (count === 1 ? "1 of 3 stars" : `${count} of 3 stars`),
                dictationAllCorrect: "Every word spelled correctly. Great job!",
                dictationKeepGoing: "Practice the words you missed, then try the whole set again.",
                dictationMissedHeading: "Words to practice",
                dictationPracticeMissed: "Practice missed words",
                dictationPracticeAgain: "Practice the whole set",
                dictationBackToSets: "Back to sets",
            },
            fil: {
                name: "Filipino",
                nextLanguage: "English",
                switchLanguage: "Palitan ang wika sa",
                settings: "Mga setting",
                fontFamily: "Uri ng font",
                typingSize: "Laki ng teksto sa pagta-type",
                accentColor: "Kulay ng accent",
                keySoundUnavailable: "Hindi mapatugtog ang tunog ng keyboard.",
                practiceContent: "Pagpraktisan",
                randomContent: "Random na mga salita",
                customList: "Aking listahan ng salita",
                customPassage: "Talata",
                chooseContent: "Pumili ng naka-save na teksto",
                noSavedContent: "Walang naka-save na teksto",
                passageInstructions: "I-type ang talata ayon sa pagkakasunod-sunod at panatilihin ang bantas at malaki/maliit na letra. Matatapos ito sa huling salita.",
                manageContent: "Ayusin ang sariling teksto",
                privacy: "Privacy",
                privacyTitle: "Nasa device mo lang ang iyong data",
                privacyClose: "Isara",
                privacyStoredHeading: "Ano ang sine-save",
                privacyStoredText: "Ang iyong kasaysayan ng pag-type, mga setting, sariling listahan ng salita at talata, mga paksa sa Recall, at mga set at voice recording sa Dictation ay sine-save lang sa browser na ito, sa device na ito. Hindi ito kailanman ina-upload. Walang account, walang analytics, walang ads at walang koneksyon sa ibang website, at hindi kailanman ipinapadala sa AI ang iyong pag-type.",
                privacyChildrenHeading: "Dictation at mga bata",
                privacyChildrenText: "Ang Dictation ay para sa mga batang nagsasanay ng baybay. May voice recording lang kapag may pumindot sa mikropono, at nananatili ito sa device na ito. Ang boses na bumabasa ng mga salita ay boses na nasa device na mismo.",
                privacyDeleteHeading: "Paano burahin ang iyong data",
                privacyDeleteText: "Pindutin ang Burahin ang kasaysayan sa screen ng Progress. Gamitin ang mga button ng pagbura para sa sariling listahan ng salita at talata, mga set sa Dictation at mga paksa sa Recall. Para mabura ang lahat nang sabay, i-clear ang data ng site na ito sa settings ng iyong browser.",
                privacyDeleteIos: "Sa iPhone at iPad, may sariling data ang app na idinagdag sa Home Screen, hiwalay sa Safari.",
                privacyContactHeading: "Sino ang nagpapatakbo ng de-pindot",
                privacyContactText: "Ang de-pindot ay ginawa at pinapatakbo ni Rence Joseph Cadsawan. Para sa mga tanong tungkol sa iyong privacy o data, mag-email o magbukas ng issue sa GitHub.",
                privacyContactIssues: "Mga issue sa GitHub",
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
                colorEmerald: "Esmeralda",
                colorSunflower: "Sunflower",
                colorBlue: "Asul",
                colorViolet: "Lila",
                wpm: "SKM",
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
                wordsToType: "Mga salitang ita-type",
                typingInputLabel: "I-type ang mga salitang nakikita",
                timedMode: "May takdang oras",
                wordMode: "Bilang ng salita",
                switchToTime: "Lumipat sa mode na may oras",
                switchToWords: "Lumipat sa mode na bilang ng salita",
                changeDuration: (value) => `Palitan ang oras, kasalukuyang ${value} segundo`,
                changeWordCount: (value) => `Palitan ang bilang ng salita, kasalukuyang ${value}`,
                restart: "Ulitin ang pagsusulit",
                instructionsTime: "I-type ang mga salitang nakikita at pindutin ang Space para magpatuloy. Magsisimula ang oras sa unang letra.",
                testPaused: "Naka-pause. I-tap ang mga salita o mag-type ulit para magpatuloy.",
                instructionsWords: (count) => `I-type ang ${count} salita. Pindutin ang Space pagkatapos ng bawat salita; matatapos kapag na-type na ang lahat.`,
                resultsTitle: "Tapos na!",
                errors: "Mga mali",
                wordsCompleted: "Mga natapos na salita",
                time: "Oras",
                tryAgain: "Subukan muli",
                tryAgainShortcut: "Subukan muli (Enter)",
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
                keyboardTester: "Tester ng keyboard",
                closeKeyboardTester: "Isara ang tester ng keyboard",
                keyboardTesterDescription: "Pindutin ang mga pisikal na key para makita ang natatanggap ng browser. Mananatili sa page na ito ang mga pindot.",
                keyboardTesterMobile: "Mukhang touch-only ang device na ito. Buksan ang tester sa device na may pisikal na keyboard.",
                keyboardLayout: "Layout ng keyboard",
                layoutFull: "Buong laki (104 / ANSI)",
                layoutTkl: "TKL (87)",
                layout75: "75%",
                layout65: "65%",
                layout60: "60%",
                chatterThreshold: "Hangganan ng chatter",
                heatmap: "Heatmap ng bilang ng pindot",
                resetKeyboardTester: "I-reset",
                currentlyHeld: "Mga kasalukuyang nakapindot na key",
                heldRollover: "Nakapindot / pinakamaraming sabay na key",
                maximumHeld: "Pinakamarami",
                browserReported: "Ayon sa browser, hindi eksaktong sukat ng hardware",
                lastKeyPressed: "Huling pinindot na key (code · key)",
                holdDurations: "Tagal ng pagpindot (huli · katamtaman)",
                testedKeys: "Mga napindot na key",
                noKeysPressed: "Wala pang napipindot na key",
                keyCount: (count) => `${count} magkakaibang key ang napindot`,
                chatterTitle: "Posibleng key chatter",
                chatterExplanation: "Ang chatter ay hindi sinasadyang dagdag na pagpindot. Mamamarkahan ang key kapag sumunod ang panibagong keydown sa naunang keyup nito sa loob ng napiling pagitan. Tantiya lamang ang oras ng browser.",
                chatterNone: "Walang nakitang posibleng chatter.",
                chatterFlag: (code, count, gap) => `${code}: ${count} mabilis na ulit; pinakamaikling pagitan: ${gap} ms`,
                testerLimitations: "May mga key at shortcut na hindi makukuha ng web page, gaya ng Win/Cmd, PrtSc, Fn, at Ctrl+W.",
                escapeAgain: "Pindutin agad muli ang Escape para isara ang tester.",
                chatterAnnouncement: (code, gap) => `May posibleng chatter sa ${code}, na may pagitan na ${gap} millisecond.`,
                keyboardTesterResetStatus: "Na-reset ang istatistika ng keyboard tester.",
                holdDurationValue: (last, average) => `Huli ${last} · katamtaman ${average}`,
                keyboardCaptureArea: "Lugar ng pagsubok ng keyboard. Pindutin ang anumang key para subukan ito. Pindutin ang Escape para pumunta sa mga kontrol, at pindutin itong muli agad para isara ang tester.",
                showTour: "Ipakita ang gabay",
                tourNext: "Susunod",
                tourBack: "Bumalik",
                tourSkip: "Laktawan",
                tourDone: "Tapos",
                tourStep: (current, total) => `${current} sa ${total}`,
                tourLanguageChoiceTitle: "Pumili ng wika",
                study: "Mag-aral",
                recall: "Pag-alala",
                closeRecall: "Isara ang pagsasanay sa pag-alala",
                recallDescription: "I-type ang lahat ng naaalala mo tungkol sa isang paksa, saka ihambing ito sa iyong mga tala. Sa device na ito lang naka-save ang mga paksa.",
                recallTopicsHeading: "Ang mga paksa mo",
                recallNewTopic: "Bagong paksa",
                recallEmpty: "Wala pang paksa. I-paste ang iyong mga tala para sa isang paksa, o magsimula sa isang halimbawa sa ibaba.",
                recallTermCount: (count) => `${count} mahalagang salita`,
                recallLastScore: (recalled, total) => `huli ${recalled}/${total}`,
                recallEditTopic: (title) => `I-edit ang ${title}`,
                recallPracticeTopic: (title) => `Magsanay sa ${title}`,
                recallSamplesHeading: "Mga halimbawang paksa",
                recallSamplesHelp: "Subukan ang pag-alala gamit ang isang handang paksa, o idagdag ito sa mga paksa mo para baguhin.",
                recallOtherSamples: (languageName, count) => `Mga halimbawa sa ${languageName} (${count})`,
                recallAddSampleLabel: (title) => `Idagdag ang ${title} sa mga paksa ko`,
                recallPracticeSample: (title) => `Magsanay sa halimbawang paksa na ${title}`,
                recallSampleAdded: (title) => `Naidagdag ang “${title}” sa mga paksa mo.`,
                recallEditorNew: "Bagong paksa sa pag-alala",
                recallEditorEdit: "I-edit ang paksa",
                recallTitleLabel: "Paksa",
                recallTitlePlaceholder: "hal. Mga bahagi ng halaman",
                recallNotesLabel: "Ang iyong mga tala",
                recallNotesHelp: "I-paste o i-type ang gusto mong matandaan. Puwede mong kopyahin ang teksto mula sa PDF, o mula sa larawan ng iyong mga tala gamit ang Google Lens o Live Text.",
                recallTermsLabel: "Mahahalagang salita",
                recallTermsHelp: "Hahanapin ito ng app sa naaalala mo. Pindutin ang salita para isama o alisin ito, o magdagdag ng sarili mo sa ibaba.",
                recallTermsEmpty: "Lalabas dito ang mga mungkahi habang nagdadagdag ka ng tala.",
                recallSelectedCount: (count) => `${count} ang napili`,
                recallAddTermLabel: "Magdagdag ng mahalagang salita (isa o higit pang salita)",
                recallNeedTitle: "Bigyan ng pangalan ang paksa.",
                recallNeedNotes: "Idagdag ang iyong mga tala.",
                recallNeedTerms: "Pumili ng kahit isang mahalagang salita.",
                recallTooManyTerms: (max) => `Hanggang ${max} mahalagang salita lang ang puwede sa isang paksa.`,
                recallTopicLimit: "Hanggang 50 paksa lang ang puwedeng i-save.",
                recallStorageError: "Hindi ma-save sa device na ito. Subukang magbakante ng storage.",
                recallSaved: (title) => `Na-save ang “${title}”.`,
                recallDeleted: "Nabura ang paksa.",
                recallDeleteConfirm: (title) => `Burahin ang “${title}”?`,
                recallDelete: "Burahin ang paksa",
                recallReadFirst: "Basahin ang iyong mga tala. Kapag handa ka na, itago ang mga ito at i-type ang lahat ng naaalala mo.",
                recallStart: "Itago ang tala at magsimula",
                recallBackToTopics: "Bumalik sa mga paksa",
                recallPrompt: (count) => `I-type ang lahat ng naaalala mo tungkol sa paksang ito, sa sarili mong mga salita. May ${count} mahalagang salitang hahanapin.`,
                recallAnswerLabel: "Ang naaalala mo",
                recallAnswerPlaceholder: "Magsimulang mag-type. Hindi mahalaga ang pagkakasunod-sunod.",
                recallStats: (words, time) => `${words} salita · ${time}`,
                recallCheck: "Suriin",
                recallNeedAnswer: "I-type muna ang naaalala mo.",
                recallScore: (recalled, total) => `Naalala mo ang ${recalled} sa ${total} mahalagang salita`,
                recallAllFound: "Nakuha mo ang lahat ng mahahalagang salita. Napakahusay!",
                recallKeepGoing: "Basahin muli ang iyong mga tala, lalo na ang mga hindi nakuha, saka subukang muli.",
                recallHistory: (list) => `Ang mga iskor mo: ${list}`,
                recallFoundHeading: "Naalala",
                recallMissedHeading: "Hindi nakuha",
                recallGotIt: "Nakuha ko ito",
                recallGotItLabel: (term) => `Ibilang ang “${term}” bilang naalala`,
                recallNotesHeading: "Ang iyong mga tala",
                recallAnswerHeading: "Ang isinulat mo",
                recallTryAgain: "Subukang muli",
                openStudy: "Buksan ang mga gamit sa pag-aaral",
                closeStudy: "Isara ang mga gamit sa pag-aaral",
                studyDescription: "Matuto habang nagta-type. Sa device na ito lang naka-save ang lahat ng gagawin mo rito.",
                studyDictationText: "Pakinggan ang salita, saka ito baybayin. Bagay sa lingguhang listahan ng mga salita.",
                studyRecallText: "I-type ang lahat ng naaalala mo tungkol sa isang paksa, saka tingnan kung aling mahahalagang salita ang nakuha mo.",
                studyPassagesHint: "Payo: para i-type nang buo ang sarili mong mga tala, i-save ang mga ito bilang talata sa menu ng pagpapraktisan sa screen ng pagta-type.",
                keySoundLabel: "Tunog ng pagta-type",
                installApp: "I-install ang app",
                installIosHelp: "Sa Safari, pindutin ang Share button, saka ang Add to Home Screen. Sa iPhone at iPad, may sariling naka-save na data ang app sa home screen, hiwalay sa Safari.",
                switchToLight: "Lumipat sa maliwanag na tema",
                switchToDark: "Lumipat sa madilim na tema",
                keyboardTesterLabel: "Tester ng keyboard",
                tourStudyTitle: "Mga gamit sa pag-aaral",
                tourStudyText: "Matuto habang nagta-type: Pagdidikta para sa pagbaybay ng mga salitang naririnig mo, at Pag-alala para i-type ang naaalala mo tungkol sa isang paksa.",
                tourWelcomeTitle: "Maligayang pagdating sa de-pindot",
                tourWelcomeText: "Magsanay mag-type sa Filipino at English, at mag-aral habang nagta-type: sanayin ang pagbaybay sa pagdidikta, o alalahanin ang alam mo tungkol sa isang paksa. Ipapakita ng maikling gabay na ito kung nasaan ang lahat.",
                tourTypingTitle: "Magsimula nang mag-type",
                tourTypingText: "I-type ang mga salita rito at pindutin ang Space pagkatapos ng bawat isa. Magsisimula ang oras sa una mong pindot.",
                tourControlsTitle: "Ihanda ang pagsusulit",
                tourControlsText: "Pumili ng pagsusulit na may takdang oras o bilang ng salita at kung gaano ito kahaba, magsanay gamit ang sarili mong listahan o mga tala, o itago ang iba pa gamit ang focus mode.",
                tourLanguageRestartTitle: "Wika at pag-ulit",
                tourLanguageRestartText: "Lumipat sa pagitan ng Filipino at English. Bagong mga salita ang ibibigay ng Ulitin; habang nagta-type ka, ito na lang ang natitirang kontrol.",
                tourMoreTitle: "Progreso at mga setting",
                tourMoreText: "Tingnan kung paano nagbabago ang bilis mo, at lumipat sa madilim o maliwanag na tema. Nasa Mga setting ang tunog ng pagta-type, mga opsyon sa teksto, ang tester ng keyboard, at ang gabay na ito.",
                homeLabel: "de-pindot: bumalik sa bagong pagsusulit sa pagta-type",
                resultsAnnouncement: (wpm, accuracy) => `Tapos na ang pagsusulit: ${wpm} SKM, ${accuracy}% kawastuhan.`,
                resultsNewBest: (previous) => `Bagong record mo! Mula ${previous} SKM.`,
                dictationTapToPlay: "Pindutin ang Pakinggan muli para marinig ang salita.",
                dictation: "Pagdidikta",
                closeDictation: "Isara ang pagsasanay sa pagdidikta",
                dictationDescription: "Magsanay sa pagbaybay sa pamamagitan ng pag-type ng mga salitang naririnig mo. Sa device na ito lang naka-save ang mga set at recording.",
                dictationSetsHeading: "Ang mga set mo",
                dictationNewSet: "Bagong set",
                dictationLoading: "Nilo-load ang mga set mo…",
                dictationEmpty: "Wala pang set. Gumawa ng isa gamit ang mga salitang sasanayin, gaya ng listahan ng mga salita ngayong linggo, o magsimula sa isang halimbawang set sa ibaba.",
                dictationSamplesHeading: "Mga halimbawang set",
                dictationSamplesHelp: "Mga handang listahan na puwedeng subukan. Magsanay agad gamit ang isa, at sasabihin ng boses ng device ang bawat salita. Idagdag ito sa mga set mo para baguhin ang mga salita o i-record ang sarili mong boses.",
                dictationAddSample: "Idagdag",
                dictationOtherSamples: (languageName, count) => `Mga halimbawa sa ${languageName} (${count})`,
                dictationAddSampleLabel: (title) => `Idagdag ang ${title} sa mga set ko`,
                dictationPracticeSample: (title) => `Magsanay sa halimbawang set na ${title}`,
                dictationSampleAdded: (title) => `Naidagdag ang “${title}” sa mga set mo. Puwede mong baguhin ang mga salita, o pindutin ang mikropono sa tabi ng salita para i-record ang sarili mong boses, saka i-save.`,
                dictationStorageUnavailable: "Hindi makapag-save ng mga set ng pagdidikta ang browser na ito. Maaaring hinaharangan ito ng private browsing.",
                dictationWordCount: (count) => (count === 1 ? "1 salita" : `${count} salita`),
                dictationMissedCount: (count) => (count === 1 ? "1 salitang sasanayin muli" : `${count} salitang sasanayin muli`),
                dictationAllRecorded: "may recording lahat",
                dictationNoneRecorded: "babasahin nang malakas ng isang tao",
                dictationVoiceRead: "sasabihin ng boses ng device",
                dictationSomeRecorded: (recorded, total) => `${recorded} sa ${total} ang may recording`,
                dictationLastScore: (correct, total) => `huling iskor ${correct}/${total}`,
                dictationEdit: "I-edit",
                dictationEditSet: (title) => `I-edit ang ${title}`,
                dictationPractice: "Magsanay",
                dictationPracticeSet: (title) => `Magsanay sa ${title}`,
                dictationEditorNew: "Bagong set ng pagdidikta",
                dictationEditorEdit: "I-edit ang set ng pagdidikta",
                dictationTitleLabel: "Pangalan ng set",
                dictationTitlePlaceholder: "hal. Mga salita sa Linggo 5",
                dictationLanguageLabel: "Wika",
                dictationWordsLabel: "Mga salita",
                dictationEditorHelp: "I-type ang bawat salita nang tama ang baybay. Habang nagsasanay, sasabihin ng boses ng device ang bawat salita; pindutin ang speaker para marinig kung paano ito bibigkasin. Hindi kailangang mag-record: pindutin ang mikropono kung gusto mong gamitin ang sarili mong boses, halimbawa kung mali ang bigkas ng device o wala itong boses para sa wikang ito. Kung wala ang dalawa, babasahin nang malakas ng isang tao ang salita.",
                dictationEditorHelpNoMic: "I-type ang bawat salita nang tama ang baybay. Habang nagsasanay, sasabihin ng boses ng device ang bawat salita; pindutin ang speaker para marinig kung paano ito bibigkasin. Kung walang boses ang device para sa wikang ito, babasahin nang malakas ng isang tao ang mga salita. Hindi puwedeng mag-record sa browser na ito.",
                dictationWordLabel: (number) => `Salita ${number}`,
                dictationAddWord: "Magdagdag ng salita",
                dictationRecord: "I-record ang salita",
                dictationRecordWord: (word) => `I-record ang ${word}`,
                dictationStopRecording: "Itigil ang pag-record",
                dictationPlayRecording: "Pakinggan ang recording",
                dictationPlayWord: (word) => `Pakinggan ang recording ng ${word}`,
                dictationHearVoice: "Pakinggan ang boses ng device",
                dictationHearWord: (word) => `Pakinggan ang boses ng device na sabihin ang ${word}`,
                dictationRemoveWord: (number) => `Alisin ang salita ${number}`,
                dictationRecordingNow: "Nagre-record… pindutin ang stop button kapag tapos ka na.",
                dictationRecorded: (word) => (word ? `Na-record ang “${word}”.` : "Na-record na."),
                dictationMicDenied: "Naka-block ang mikropono. Payagan ito sa settings ng browser para makapag-record ng mga salita.",
                dictationMicUnavailable: "Hindi puwedeng mag-record sa browser na ito. Puwede pa ring basahin nang malakas ng isang tao ang mga salita habang nagsasanay.",
                dictationNeedTitle: "Bigyan ng pangalan ang set.",
                dictationNeedWords: "Magdagdag ng kahit isang salita.",
                dictationTooManyWords: (max) => `Hanggang ${max} salita lang ang puwede sa isang set.`,
                dictationSaveError: "Hindi ma-save sa device na ito. Subukang muli, o magbakante ng storage.",
                dictationSaved: (title) => `Na-save ang “${title}”.`,
                dictationDeleted: "Nabura ang set.",
                dictationDeleteConfirm: (title) => `Burahin ang “${title}” at ang mga recording nito?`,
                dictationSave: "I-save",
                dictationCancel: "Kanselahin",
                dictationDelete: "Burahin ang set",
                dictationStartAudio: "Sasabihin ng app ang bawat salita. I-type ang narinig mo, saka pindutin ang Enter.",
                dictationStartLive: "Magpabasa sa isang tao ng bawat salita nang malakas, ayon sa pagkakasunod-sunod. I-type ang narinig mo, saka pindutin ang Enter.",
                dictationStartMixed: "Sasabihin ng app ang mga salitang may recording. Para sa iba, magpabasa sa isang tao ng salita nang malakas. I-type ang narinig mo, saka pindutin ang Enter.",
                dictationReaderList: "Para sa magbabasa: mga salita ayon sa pagkakasunod-sunod",
                dictationReaderListHelp: "Huwag itong ipakita sa nagsasanay.",
                dictationShuffle: "Paghaluin ang mga salita",
                dictationSlowerLabel: "Sabihin nang mas mabagal ang mga salita",
                dictationNoVoice: (languageName) => `Walang boses na ${languageName} ang device na ito, kaya hindi kayang sabihin ng app ang mga salitang ito nang mag-isa. Magpabasa sa isang tao nang malakas, o idagdag ang set sa mga set mo at i-record ang sarili mong boses para sa bawat salita.`,
                dictationNoVoiceSet: (languageName) => `Walang boses na ${languageName} ang device na ito, kaya hindi kayang sabihin ng app ang mga salitang walang recording. Magpabasa sa isang tao nang malakas, o i-edit ang set at i-record ang sarili mong boses para sa bawat salita.`,
                dictationStart: "Simulan",
                dictationProgress: (number, total) => `Salita ${number} sa ${total}`,
                dictationQuit: "Itigil",
                dictationPlayAgain: "Pakinggan muli",
                dictationListenAudio: "Makinig, saka i-type ang salita.",
                dictationListenLive: (number) => `Pakinggan ang salita bilang ${number}, saka i-type ito.`,
                dictationAnswerLabel: "Ang sagot mo",
                dictationCheck: "Suriin",
                dictationNext: "Susunod",
                dictationFinish: "Tingnan ang resulta",
                dictationCorrect: "Tama!",
                dictationCheers: ["Magaling!", "Ang galing mo!", "Ayos!", "Mahusay!", "Galing!"],
                dictationIncorrect: "Muntik na! Ito ang tamang baybay:",
                dictationYouTyped: (answer) => `Ang na-type mo: ${answer}`,
                dictationScore: (correct, total) => `${correct} sa ${total} ang tama`,
                dictationHeadline: (correct, total) => (correct === total ? "Perpekto!" : correct >= total * 0.8 ? "Ang galing mo!" : correct >= total * 0.5 ? "Magaling!" : "Kaya mo 'yan!"),
                dictationStars: (count) => `${count} sa 3 bituin`,
                dictationAllCorrect: "Tama ang baybay ng lahat ng salita. Magaling!",
                dictationKeepGoing: "Sanayin ang mga salitang namali, saka subukang muli ang buong set.",
                dictationMissedHeading: "Mga salitang sasanayin pa",
                dictationPracticeMissed: "Sanayin ang mga namaling salita",
                dictationPracticeAgain: "Sanayin ang buong set",
                dictationBackToSets: "Bumalik sa mga set",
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
        let contentMode = ["random", "list", "passage"].includes(storage.get("de-pindot-content-mode"))
            ? storage.get("de-pindot-content-mode")
            : "random";
        let selectedCustomContentId = storage.get("de-pindot-selected-content") || "";
        let editingCustomContentId = null;
        let focusMode = false;

        let currentWordIndex = 0;
        let currentCharIndex = 0;
        // correctChars and totalCharsTyped count key presses (for accuracy and
        // raw WPM). netCorrectChars counts what is correct on screen right now,
        // plus spaces after fully correct words (for WPM); deleting a correct
        // letter takes it back off.
        let correctChars = 0;
        let netCorrectChars = 0;
        let totalCharsTyped = 0;
        let errors = 0;
        let completedWords = 0;
        let speedSamples = [];
        let lastSpeedSampleTime = 0;
        let lastSpeedSampleChars = 0;
        const displaySettings = { font: "mono", textSize: "medium", accent: "emerald" };
        const accentOptions = ["emerald", "sunflower", "blue", "violet"];
        const defaultThemeAccents = { dark: "emerald", light: "emerald" };
        const themeAccents = { ...defaultThemeAccents };
        let keySoundEnabled = storage.get("de-pindot-key-sound") === "true";
        const keySoundPlayers = [];
        let nextKeySoundPlayer = 0;
        let keySoundContext = null;
        let keySoundBuffer = null;
        let keySoundBufferPromise = null;
        let startTime = null;
        let pausedAt = null;
        let timerInterval = null;
        let isPlaying = false;
        let isFinished = false;
        let mode = "time";
        let duration = 30;
        let targetWordCount = 30;
        let scrollAnimationFrame = null;
        let targetScrollLeft = 0;
        let lastScrollFrameTime = 0;
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let pendingWordReset = false;
        const liveControlShift = { counter: 0, restart: 0 };

        const keyboardLetterKeys = (letters) => [...letters].map((letter) => [`Key${letter}`, letter]);
        const keyboardFunctionKeys = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => [`F${from + index}`, `F${from + index}`]);
        const keyboardFnKey = { code: null, label: "Fn", detectable: false };
        const keyboardRows = {
            function: [["Escape", "Esc"], { gap: 1 }, ...keyboardFunctionKeys(1, 4), { gap: 0.5 }, ...keyboardFunctionKeys(5, 8), { gap: 0.5 }, ...keyboardFunctionKeys(9, 12)],
            compactFunction: [["Escape", "Esc"], ...keyboardFunctionKeys(1, 12), ["PrintScreen", "PrtSc"], ["Insert", "Ins"], ["Delete", "Del"]],
            number: [
                ["Backquote", "`"],
                ...Array.from({ length: 10 }, (_, index) => [`Digit${(index + 1) % 10}`, String((index + 1) % 10)]),
                ["Minus", "-"], ["Equal", "="], ["Backspace", "Backspace", 2],
            ],
            top: [["Tab", "Tab", 1.5], ...keyboardLetterKeys("QWERTYUIOP"), ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5]],
            home: [["CapsLock", "Caps", 1.75], ...keyboardLetterKeys("ASDFGHJKL"), ["Semicolon", ";"], ["Quote", "'"], ["Enter", "Enter", 2.25]],
            shift: [["ShiftLeft", "Shift", 2.25], ...keyboardLetterKeys("ZXCVBNM"), ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "Shift", 2.75]],
            compactShift: [["ShiftLeft", "Shift", 2.25], ...keyboardLetterKeys("ZXCVBNM"), ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "Shift", 1.75], ["ArrowUp", "↑"], ["End", "End"]],
            bottom: [["ControlLeft", "Ctrl", 1.25], ["MetaLeft", "Win", 1.25], ["AltLeft", "Alt", 1.25], ["Space", "Space", 6.25], ["AltRight", "Alt", 1.25], ["MetaRight", "Win", 1.25], ["ContextMenu", "Menu", 1.25], ["ControlRight", "Ctrl", 1.25]],
            sixtyBottom: [["ControlLeft", "Ctrl", 1.25], ["MetaLeft", "Win", 1.25], ["AltLeft", "Alt", 1.25], ["Space", "Space", 6.25], ["AltRight", "Alt", 1.25], ["MetaRight", "Win", 1.25], { ...keyboardFnKey, width: 1.25 }, ["ControlRight", "Ctrl", 1.25]],
            compactBottom: [["ControlLeft", "Ctrl", 1.25], ["MetaLeft", "Win", 1.25], ["AltLeft", "Alt", 1.25], ["Space", "Space", 6.25], ["AltRight", "Alt"], keyboardFnKey, ["ControlRight", "Ctrl"], ["ArrowLeft", "←"], ["ArrowDown", "↓"], ["ArrowRight", "→"]],
        };
        const keyboardMainSection = [keyboardRows.function, keyboardRows.number, keyboardRows.top, keyboardRows.home, keyboardRows.shift, keyboardRows.bottom];
        const keyboardNavigationSection = [
            [["PrintScreen", "PrtSc"], ["ScrollLock", "ScrLk"], ["Pause", "Pause"]],
            [["Insert", "Ins"], ["Home", "Home"], ["PageUp", "PgUp"]],
            [["Delete", "Del"], ["End", "End"], ["PageDown", "PgDn"]],
            [],
            [{ gap: 1 }, ["ArrowUp", "↑"]],
            [["ArrowLeft", "←"], ["ArrowDown", "↓"], ["ArrowRight", "→"]],
        ];
        const keyboardNumpadSection = [
            [],
            [["NumLock", "Num"], ["NumpadDivide", "/"], ["NumpadMultiply", "*"], ["NumpadSubtract", "-"]],
            [["Numpad7", "7"], ["Numpad8", "8"], ["Numpad9", "9"], { code: "NumpadAdd", label: "+", height: 2 }],
            [["Numpad4", "4"], ["Numpad5", "5"], ["Numpad6", "6"]],
            [["Numpad1", "1"], ["Numpad2", "2"], ["Numpad3", "3"], { code: "NumpadEnter", label: "Enter", height: 2 }],
            [["Numpad0", "0", 2], ["NumpadDecimal", "."]],
        ];
        const keyboardLayouts = {
            full: [keyboardMainSection, keyboardNavigationSection, keyboardNumpadSection],
            tkl: [keyboardMainSection, keyboardNavigationSection],
            75: [[
                keyboardRows.compactFunction,
                [...keyboardRows.number, ["Home", "Home"]],
                [...keyboardRows.top, ["PageUp", "PgUp"]],
                [...keyboardRows.home, ["PageDown", "PgDn"]],
                keyboardRows.compactShift,
                keyboardRows.compactBottom,
            ]],
            65: [[
                [...keyboardRows.number, ["Delete", "Del"]],
                [...keyboardRows.top, ["PageUp", "PgUp"]],
                [...keyboardRows.home, ["PageDown", "PgDn"]],
                keyboardRows.compactShift,
                keyboardRows.compactBottom,
            ]],
            60: [[keyboardRows.number, keyboardRows.top, keyboardRows.home, keyboardRows.shift, keyboardRows.sixtyBottom]],
        };
        const keyboardTester = {
            layout: "tkl",
            chatterThreshold: 40,
            heldKeys: new Map(),
            maxHeld: 0,
            pressCounts: new Map(),
            lastKeyup: new Map(),
            lastHold: 0,
            holdTotal: 0,
            holdCount: 0,
            chatter: new Map(),
            lastAnnouncement: new Map(),
            lastCode: "",
            lastKey: "",
            keyElements: new Map(),
            statsFrame: null,
            chatterListDirty: true,
            lastEscapeTime: -Infinity,
            physicalKeyboardSeen: false,
        };

        // Steps shown by the first-visit guide. A step with `when` is skipped
        // when it returns false (the keyboard tester can't be used on phones).
        const allTourSteps = [
            { id: "Welcome", targets: () => [] },
            { id: "Typing", targets: () => [typingViewport] },
            { id: "Controls", targets: () => [modeToggle, durationSetting, wordCountSetting, practiceContentToggle, focusToggle] },
            { id: "LanguageRestart", targets: () => [languageToggle, document.getElementById("restart-button")] },
            { id: "Study", targets: () => [studyToggle] },
            { id: "More", targets: () => [progressToggle, settingsToggle, themeToggle] },
        ];
        let tourSteps = allTourSteps;
        const tour = {
            active: false,
            step: 0,
            root: null,
            returnFocus: null,
            frame: null,
            closeTimer: null,
        };
        tour.handleCardTransitionEnd = (event) => {
            if (event.target === tour.card && event.propertyName === "height") tour.card.style.height = "";
        };

        // Set only by the duration and word-count buttons, so their number
        // rolls to the new value. Restart, a language change or a reset
        // update it instantly; Restart is used too often to animate.
        let rollNextSettingValue = false;

        // Shows a setting's number, rolling in only the digits that changed:
        // up from below when the value grew, down from above when it wrapped
        // back to the smallest value.
        function setSettingValue(element, value) {
            const previous = element.textContent;
            const text = String(value);
            if (!rollNextSettingValue || previous === text) {
                element.textContent = text;
                return;
            }
            const direction = Number(text) > Number(previous) ? "from-below" : "from-above";
            const offset = previous.length - text.length;
            element.replaceChildren(...[...text].map((digit, index) => {
                const digitElement = document.createElement("span");
                digitElement.className = "setting-digit";
                digitElement.textContent = digit;
                if (previous[index + offset] !== digit) digitElement.classList.add("is-changed", direction);
                return digitElement;
            }));
        }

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
            modeToggle.querySelector(".time-mode-icon").classList.toggle("is-inactive", isWordMode);
            modeToggle.querySelector(".word-mode-icon").classList.toggle("is-inactive", !isWordMode);
            setSettingValue(document.getElementById("duration-value"), duration);
            setSettingValue(document.getElementById("word-count-value"), targetWordCount);
            rollNextSettingValue = false;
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
                storage.set("de-pindot-selected-content", selectedCustomContentId);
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
            randomButton.className = "menu-row w-full px-3 py-2 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring";
            randomButton.textContent = text.randomContent;
            randomButton.addEventListener("click", () => selectPracticeContent("random"));
            practiceContentMenu.appendChild(randomButton);

            for (const type of ["list", "passage"]) {
                const heading = document.createElement("p");
                heading.className = "px-3 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-muted";
                heading.textContent = type === "list" ? text.customList : text.customPassage;
                practiceContentMenu.appendChild(heading);
                const items = customContent.filter((item) => item.type === type);
                if (items.length === 0) {
                    const empty = document.createElement("p");
                    empty.className = "px-3 py-2 text-sm text-muted";
                    empty.textContent = text.noSavedContent;
                    practiceContentMenu.appendChild(empty);
                }
                for (const item of items) {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "menu-row w-full truncate px-3 py-2 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring";
                    button.textContent = item.title;
                    button.setAttribute("aria-pressed", String(contentMode === type && selectedCustomContentId === item.id));
                    button.addEventListener("click", () => {
                        selectedCustomContentId = item.id;
                        storage.set("de-pindot-selected-content", item.id);
                        selectPracticeContent(type);
                    });
                    practiceContentMenu.appendChild(button);
                }
            }

            const manageButton = document.createElement("button");
            manageButton.type = "button";
            manageButton.className = "menu-row mt-2 flex w-full items-center gap-2 border-t border-line px-3 py-3 text-left text-sm text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-ring";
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
            storage.set("de-pindot-content-mode", contentMode);
            practiceContentMenu.classList.add("hidden");
            practiceContentToggle.setAttribute("aria-expanded", "false");
            updateModeControls();
            updateContentControls();
            resetTest();
        }

        // The instructions fade in with a slight rise when their meaning
        // changes: switching between timed and word-count tests, or between
        // kinds of practice content. A new word count or a language change
        // swaps the text instantly, since the meaning stays the same.
        let instructionsKind = "";

        function revealInstructions(element) {
            if (typeof element.animate !== "function") return;
            for (const animation of element.getAnimations()) animation.cancel();
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            element.animate(reduceMotion
                ? [{ opacity: 0 }, { opacity: 1 }]
                : [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], {
                duration: reduceMotion ? 120 : 200,
                easing: "cubic-bezier(0.2, 0, 0, 1)",
            });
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
            const element = document.getElementById("instructions");
            const kind = `${currentLanguage}|${contentMode}|${mode}|${Boolean(selected)}`;
            const meaningChanged = instructionsKind !== ""
                && instructionsKind.split("|")[0] === currentLanguage
                && instructionsKind !== kind;
            instructionsKind = kind;
            element.textContent = instructions;
            if (meaningChanged) revealInstructions(element);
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
            keySoundToggle.setAttribute("aria-checked", String(keySoundEnabled));
            document.getElementById("key-sound-label").textContent = text.keySoundLabel;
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
                if (document.body.classList.contains("is-typing")) positionLiveControls();
                focusToggle.focus();
            }
        }

        // The toggle's accessible name starts with the text it shows ("EN FIL"
        // on phones, "English Filipino" on wider screens), so voice control
        // users can say what they see (WCAG 2.5.3, Label in Name).
        function updateLanguageToggleLabel() {
            const text = language[currentLanguage];
            const short = getComputedStyle(document.getElementById("language-en-short")).display !== "none";
            const visible = short ? "EN FIL" : `${language.en.name} ${language.fil.name}`;
            languageToggle.setAttribute("aria-label", `${visible}: ${text.switchLanguage} ${text.nextLanguage}`);
            languageToggle.title = `${text.switchLanguage} ${text.nextLanguage}`;
        }

        function setTheme(isLight) {
            document.body.classList.toggle("light-mode", isLight);
            document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor("--color-canvas"));
            displaySettings.accent = themeAccents[isLight ? "light" : "dark"];
            document.body.dataset.accent = displaySettings.accent;
            accentSetting.value = displaySettings.accent;
            const text = language[currentLanguage];
            themeToggle.setAttribute("aria-label", isLight ? text.switchToDark : text.switchToLight);
            themeToggle.title = isLight ? text.switchToDark : text.switchToLight;
        }

        // The theme change animates as a circle growing from the theme button.
        // The button stays usable while it runs: a second tap skips the running
        // animation and starts the next one, so the switch never locks the user out.
        let themeTransition = null;
        let themeTransitionTarget = null;

        function transitionTheme(isLight) {
            const startViewTransition = document.startViewTransition;
            if (themeTransition) themeTransition.skipTransition();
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

            themeTransitionTarget = isLight;
            const transition = startViewTransition.call(document, () => {
                setTheme(isLight);
                applyDisplaySettings();
                renderProgress();
            });
            themeTransition = transition;
            const finish = () => {
                if (themeTransition !== transition) return;
                themeTransition = null;
                themeTransitionTarget = null;
                delete document.documentElement.dataset.themeTransition;
            };
            transition.finished.then(finish, finish);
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
                storage.set("de-pindot-font", displaySettings.font);
                storage.set("de-pindot-text-size", displaySettings.textSize);
                const theme = document.body.classList.contains("light-mode") ? "light" : "dark";
                themeAccents[theme] = displaySettings.accent;
                storage.set(`de-pindot-accent-${theme}`, displaySettings.accent);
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
            const font = storage.get("de-pindot-font");
            const textSize = storage.get("de-pindot-text-size");
            const legacyAccent = storage.get("de-pindot-accent");
            displaySettings.font = ["mono", "sans", "serif"].includes(font) ? font : "mono";
            displaySettings.textSize = ["small", "medium", "large"].includes(textSize) ? textSize : "medium";
            // "teal" is the old name of emerald.
            const rename = (accent) => (accent === "teal" ? "emerald" : accent);
            for (const theme of ["dark", "light"]) {
                const accent = rename(storage.get(`de-pindot-accent-${theme}`));
                themeAccents[theme] = accentOptions.includes(accent)
                    ? accent
                    : accentOptions.includes(legacyAccent) && legacyAccent !== "teal"
                        ? legacyAccent
                        : defaultThemeAccents[theme];
            }
            displaySettings.accent = themeAccents[document.body.classList.contains("light-mode") ? "light" : "dark"];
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

        // Key sounds use Web Audio, which plays within a few milliseconds of a
        // key press. Browsers keep it suspended until the user interacts with
        // the page, so unlockKeySound runs on every tap, click or key press;
        // the slower media-element player is used only where Web Audio
        // doesn't exist, because a late click feels worse than none.
        let keySoundOffset = 0;

        function prepareKeySoundAudio(activate = false) {
            const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
            if (window.location.protocol === "file:" || !AudioContextConstructor) {
                prepareKeySoundPlayers();
                return;
            }

            try {
                if (!keySoundContext || keySoundContext.state === "closed") {
                    keySoundContext = new AudioContextConstructor({ latencyHint: "interactive" });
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
                        keySoundOffset = leadingSilence(buffer);
                    })
                    .catch((error) => {
                        console.warn("Could not prepare keyboard audio; using the media-player fallback:", error);
                        keySoundBufferPromise = null;
                        keySoundContext = null;
                        prepareKeySoundPlayers();
                    });
            } catch (error) {
                console.warn("Could not prepare Web Audio; using the media-player fallback:", error);
                keySoundContext = null;
                prepareKeySoundPlayers();
            }
        }

        // Seconds of near-silence at the start of the recording, so playback
        // can start at the click itself (less 1 ms to keep its attack).
        function leadingSilence(buffer) {
            const samples = buffer.getChannelData(0);
            let peak = 0;
            for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
            const threshold = peak * 0.05;
            const first = samples.findIndex((sample) => Math.abs(sample) > threshold);
            return first > 0 ? Math.max(0, first / buffer.sampleRate - 0.001) : 0;
        }

        function unlockKeySound() {
            if (keySoundEnabled) prepareKeySoundAudio(true);
        }

        function startKeySoundSource() {
            try {
                const source = keySoundContext.createBufferSource();
                const gain = keySoundContext.createGain();
                source.buffer = keySoundBuffer;
                gain.gain.value = 0.35;
                source.connect(gain);
                gain.connect(keySoundContext.destination);
                source.start(0, keySoundOffset);
            } catch (error) {
                console.warn("Could not play the keyboard sound with Web Audio:", error);
            }
        }

        function playMediaKeySound() {
            try {
                prepareKeySoundPlayers();
                const player = keySoundPlayers[nextKeySoundPlayer];
                nextKeySoundPlayer = (nextKeySoundPlayer + 1) % keySoundPlayers.length;
                player.currentTime = 0;
                const playback = player.play();
                if (playback) {
                    playback.catch((error) => disableKeySoundForSession(error));
                }
            } catch (error) {
                disableKeySoundForSession(error);
            }
        }

        // Turns the sound off until the page is reloaded, without saving
        // "off": a failure can be temporary (for example, an audio device
        // being switched), so the saved choice is kept.
        function disableKeySoundForSession(error) {
            keySoundEnabled = false;
            keySoundStatus.textContent = language[currentLanguage].keySoundUnavailable;
            updateKeySoundToggle();
            console.error("Could not play the keyboard sound:", error);
        }

        function playKeySound() {
            if (!keySoundEnabled) return;
            if (!keySoundContext && !keySoundPlayers.length) prepareKeySoundAudio(true);
            if (!keySoundContext) {
                playMediaKeySound();
                return;
            }
            if (!keySoundBuffer) return; // still loading: skip rather than play late
            if (keySoundContext.state === "running") {
                startKeySoundSource();
                return;
            }
            // Suspended (no interaction yet) or interrupted (iPhone after the
            // app was in the background): wake it within this key press and
            // play once it runs, unless that took too long to still match.
            const pressedAt = performance.now();
            keySoundContext.resume()
                .then(() => {
                    if (performance.now() - pressedAt < 60) startKeySoundSource();
                })
                .catch((error) => console.warn("Could not resume keyboard audio:", error));
        }

        // Keeps an open menu inside the window: its edges stay 16 px from the
        // sides, and a menu taller than the space below it (a phone held
        // sideways, a zoomed-in desktop) scrolls on its own instead of
        // running off the bottom of the screen.
        function fitMenuToWindow(menu, { clampSides = false } = {}) {
            const margin = 16;
            menu.style.maxHeight = "";
            menu.style.marginLeft = "";
            // Measure without the opening animation's scale; setting it
            // back restarts the animation, which only just began anyway.
            menu.style.animation = "none";
            let rect = menu.getBoundingClientRect();
            if (clampSides) {
                let shift = 0;
                if (rect.left < margin) shift = margin - rect.left;
                else if (rect.right > window.innerWidth - margin) shift = window.innerWidth - margin - rect.right;
                if (shift) {
                    menu.style.marginLeft = `${Math.round(shift)}px`;
                    rect = menu.getBoundingClientRect();
                }
            }
            const room = Math.floor(window.innerHeight - Math.max(rect.top, 0) - margin);
            if (rect.height > room) menu.style.maxHeight = `${Math.max(room, 96)}px`;
            menu.style.animation = "";
        }

        function positionSettingsMenu() {
            if (window.matchMedia("(max-width: 639px)").matches) {
                const headerBottom = document.querySelector("header").getBoundingClientRect().bottom;
                settingsMenu.style.setProperty("--settings-menu-top", `${Math.ceil(headerBottom + 8)}px`);
            } else {
                settingsMenu.style.removeProperty("--settings-menu-top");
            }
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
            const cachedJson = storage.get(cacheKey);
            if (!cachedJson) return false;

            let cachedList;
            try {
                cachedList = JSON.parse(cachedJson);
            } catch (error) {
                console.error(`Cached ${languageCode} word list is invalid JSON:`, error);
                storage.remove(cacheKey);
                return false;
            }
            const cleanList = typingCore.sanitizeWordList(cachedList, languageCode);
            if (!cleanList) {
                console.error(`Cached ${languageCode} word list has an invalid format.`);
                storage.remove(cacheKey);
                return false;
            }

            wordBanks[languageCode] = cleanList.words;
            if (currentLanguage === languageCode) activeWordBank = wordBanks[languageCode];
            setWordListStatus(languageCode, "cached");
            return true;
        }

        // Languages whose list was downloaded during this visit; they aren't
        // fetched again.
        const downloadedWordLists = new Set();

        function sameWords(a, b) {
            return a.length === b.length && a.every((word, index) => word === b[index]);
        }

        // Downloads a language's list. Resolves to true only when the list
        // differs from the one already in use, so callers redraw the words
        // only when something actually changed (no flash of new words).
        async function loadWordBank(languageCode) {
            if (downloadedWordLists.has(languageCode)) return false;
            const cacheKey = `de-pindot-wordlist-${languageCode}`;
            const hasCachedList = loadCachedWordBank(languageCode);
            if (!hasCachedList) setWordListStatus(languageCode, "loading");
            const previousWords = wordBanks[languageCode];

            try {
                // Static files next to the page; "no-cache" revalidates with
                // the server (a cheap 304 when the list hasn't changed).
                // A hung request (bad network, before the service worker is
                // active) would leave "loading" up indefinitely; give up after
                // a few seconds and use the saved or built-in words instead.
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), wordListTimeoutMs);
                const response = await fetch(`/wordlists/${languageCode}.json`, { cache: "no-cache", signal: controller.signal })
                    .finally(() => clearTimeout(timer));
                if (!response.ok) {
                    throw new Error(`Word list request failed with HTTP ${response.status}.`);
                }
                const payload = await response.json();
                const wordList = typingCore.sanitizeWordList(payload, languageCode);
                if (!wordList) {
                    throw new Error(`The ${languageCode} word list has an invalid format.`);
                }
                if (wordList.words.length !== payload.words.length) {
                    console.warn(`Ignored ${payload.words.length - wordList.words.length} invalid or duplicate words in the ${languageCode} list.`);
                }

                downloadedWordLists.add(languageCode);
                const changed = !sameWords(previousWords, wordList.words);
                wordBanks[languageCode] = changed ? wordList.words : previousWords;
                if (currentLanguage === languageCode) activeWordBank = wordBanks[languageCode];
                try {
                    storage.set(cacheKey, JSON.stringify({
                        language: wordList.language,
                        version: wordList.version,
                        words: wordBanks[languageCode]
                    }));
                } catch (error) {
                    console.warn(`Could not cache the ${languageCode} word list:`, error);
                }
                setWordListStatus(languageCode, "online");
                return changed;
            } catch (error) {
                console.error(`Could not load the ${languageCode} word list:`, error);
                setWordListStatus(languageCode, hasCachedList ? "cached" : "fallback");
                return false;
            }
        }

        function randomWord() {
            const words = contentMode === "list" && getSelectedCustomContent()
                ? getPracticeWords()
                : activeWordBank;
            return words[Math.floor(Math.random() * words.length)];
        }

        function parseCustomWords(text) {
            return typingCore.splitWords(typingCore.normalizeTypable(text));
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
                const stored = storage.get(customContentKey);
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
            return storage.set(customContentKey, JSON.stringify(customContent));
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
            const contentText = typingCore.normalizeTypable(contentTextInput.value).trim();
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
            storage.set("de-pindot-selected-content", item.id);
            storage.set("de-pindot-content-mode", contentMode);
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
                storage.remove("de-pindot-selected-content");
            }
            editingCustomContentId = null;
            if (!customContent.some((item) => item.type === contentMode)) {
                contentMode = "random";
                storage.set("de-pindot-content-mode", contentMode);
            }
            updateContentDialogOptions();
            loadContentIntoEditor("");
            updateContentControls();
            resetTest();
            contentEditorStatus.textContent = text.contentDeleted;
        }

        // Parsed once per selected item rather than on every word or keystroke.
        let practiceWordsCache = { item: null, words: [] };

        function getPracticeWords() {
            const selected = getSelectedCustomContent();
            if (!selected) return [];
            if (practiceWordsCache.item !== selected) {
                practiceWordsCache = { item: selected, words: parseCustomWords(selected.text) };
            }
            return practiceWordsCache.words;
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
                && session.rawWpm >= 0
                && session.metricsVersion === metricsVersion;
        }

        function loadSessionHistory() {
            try {
                const storedHistory = storage.get(sessionHistoryKey);
                if (!storedHistory) return [];
                const parsedHistory = JSON.parse(storedHistory);
                if (!Array.isArray(parsedHistory)) {
                    console.error("Saved session history has an invalid format.");
                    return [];
                }
                const validSessions = parsedHistory.filter(isValidSession).slice(0, maxSessionHistory);
                if (validSessions.length !== parsedHistory.length) {
                    console.warn("Old or invalid entries in saved session history were removed.");
                    storage.set(sessionHistoryKey, JSON.stringify(validSessions));
                }
                return validSessions;
            } catch (error) {
                console.error("Could not load local session history:", error);
                return [];
            }
        }

        function saveSessionHistory() {
            return storage.set(sessionHistoryKey, JSON.stringify(sessionHistory));
        }

        function setActivePanel(panelId) {
            const previousActivePanelId = activePanelId;
            const wasKeyboardTester = activePanelId === "keyboard-tester-panel";
            const wasDictation = activePanelId === "dictation-panel";
            const wasRecall = activePanelId === "recall-panel";
            if (!overlayPanelIds.includes(panelId)) {
                previousPanelId = panelId;
            }
            activePanelId = panelId;
            document.body.classList.toggle("showing-results", panelId === "results-panel");
            testPanel.classList.toggle("hidden", panelId !== "test-panel");
            resultsPanel.classList.toggle("hidden", panelId !== "results-panel");
            progressPanel.classList.toggle("hidden", panelId !== "progress-panel");
            keyboardTesterPanel.classList.toggle("hidden", panelId !== "keyboard-tester-panel");
            dictationPanel.classList.toggle("hidden", panelId !== "dictation-panel");
            studyPanel.classList.toggle("hidden", panelId !== "study-panel");
            recallPanel.classList.toggle("hidden", panelId !== "recall-panel");
            // Every screen opens at its top, with its title and close button
            // in view, even when the previous one was scrolled down.
            if (panelId !== previousActivePanelId) window.scrollTo(0, 0);
            if (wasRecall && panelId !== "recall-panel") {
                recall.hide();
            } else if (!wasRecall && panelId === "recall-panel") {
                typingInput.blur();
                recall.show();
            }
            if (wasDictation && panelId !== "dictation-panel") {
                dictation.hide();
            } else if (!wasDictation && panelId === "dictation-panel") {
                typingInput.blur();
                dictation.show();
            }
            updateStudyToggle();
            if (wasKeyboardTester && panelId !== "keyboard-tester-panel") {
                deactivateKeyboardTester();
            } else if (!wasKeyboardTester && panelId === "keyboard-tester-panel") {
                activateKeyboardTester();
            }
            if (panelId === "test-panel" && pendingWordReset && !isPlaying && !isFinished) {
                resetTest();
            }
        }

        function resetAfterWordListLoad() {
            if (overlayPanelIds.includes(activePanelId)) {
                pendingWordReset = true;
                return;
            }
            resetTest();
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
            const textColor = themeColor("--color-muted");
            const gridColor = themeColor("--color-line");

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
                    cx: x, cy: y, r: 4, fill: "var(--app-accent)", stroke: themeColor("--color-surface-solid"), "stroke-width": 2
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
                row.className = "flex flex-wrap items-center justify-between gap-3 rounded-tile border border-line-subtle bg-surface-sunken p-3";

                const description = document.createElement("div");
                description.className = "min-w-0";
                const date = document.createElement("p");
                date.className = "text-sm font-semibold";
                date.textContent = dateFormatter.format(new Date(session.timestamp));
                const details = document.createElement("p");
                details.className = "mt-1 text-xs text-muted";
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

        function normalizeKeyboardThreshold(value) {
            const number = Number(value);
            if (!Number.isFinite(number)) return 40;
            return Math.min(100, Math.max(5, Math.round(number / 5) * 5));
        }

        function loadKeyboardTesterSettings() {
            try {
                const storedLayout = storage.get(keyboardLayoutKey);
                const storedThreshold = storage.get(keyboardChatterThresholdKey);
                if (storedLayout !== null && Object.hasOwn(keyboardLayouts, storedLayout)) {
                    keyboardTester.layout = storedLayout;
                }
                if (storedThreshold !== null) {
                    keyboardTester.chatterThreshold = normalizeKeyboardThreshold(storedThreshold);
                }
            } catch (error) {
                console.error("Could not load keyboard tester settings:", error);
            }
            keyboardLayoutSelect.value = keyboardTester.layout;
            keyboardChatterThreshold.value = String(keyboardTester.chatterThreshold);
        }

        function saveKeyboardTesterSetting(key, value) {
            storage.set(key, value);
        }

        function keyboardEventTime(event) {
            return event.timeStamp > 0 ? event.timeStamp : performance.now();
        }

        function formatKeyboardMs(value) {
            return value < 10 ? value.toFixed(1) : String(Math.round(value));
        }

        function keyboardHeatLevel(count) {
            if (count <= 2) return 1;
            if (count <= 5) return 2;
            if (count <= 10) return 3;
            return 4;
        }

        function createKeyboardKey(item) {
            if (!Array.isArray(item) && item.gap) {
                const gap = document.createElement("span");
                gap.className = "keyboard-gap";
                if (item.gap !== 1) gap.dataset.width = String(item.gap);
                return gap;
            }
            const spec = Array.isArray(item) ? { code: item[0], label: item[1], width: item[2] } : item;
            const key = document.createElement("div");
            key.className = "keyboard-key";
            if (spec.width && spec.width !== 1) key.dataset.width = String(spec.width);
            if (spec.height) key.dataset.height = String(spec.height);
            const label = document.createElement("span");
            label.className = "keyboard-key-label";
            label.textContent = spec.label;
            const count = document.createElement("span");
            count.className = "keyboard-key-count";
            key.append(label, count);
            if (spec.code) {
                key.dataset.code = spec.code;
                keyboardTester.keyElements.set(spec.code, key);
                updateKeyboardKey(spec.code);
            } else {
                key.dataset.detectable = "false";
            }
            return key;
        }

        function renderKeyboardBoard() {
            keyboardTester.keyElements.clear();
            keyboardTesterBoard.replaceChildren();
            keyboardTesterBoard.dataset.layout = keyboardTester.layout;
            for (const section of keyboardLayouts[keyboardTester.layout]) {
                const sectionElement = document.createElement("div");
                sectionElement.className = "keyboard-section";
                for (const row of section) {
                    const rowElement = document.createElement("div");
                    rowElement.className = row.length === 0 ? "keyboard-row keyboard-row-empty" : "keyboard-row";
                    for (const item of row) {
                        rowElement.appendChild(createKeyboardKey(item));
                    }
                    sectionElement.appendChild(rowElement);
                }
                keyboardTesterBoard.appendChild(sectionElement);
            }
        }

        function updateKeyboardKey(code) {
            const key = keyboardTester.keyElements.get(code);
            if (!key) return;
            const count = keyboardTester.pressCounts.get(code) || 0;
            const showHeat = keyboardHeatmapToggle.checked && count > 0;
            key.classList.toggle("is-held", keyboardTester.heldKeys.has(code));
            key.classList.toggle("is-pressed", count > 0);
            key.classList.toggle("is-chatter", keyboardTester.chatter.has(code));
            if (showHeat) {
                key.dataset.heatLevel = String(keyboardHeatLevel(count));
            } else {
                delete key.dataset.heatLevel;
            }
            key.lastElementChild.textContent = showHeat ? String(count) : "";
        }

        function renderKeyboardChatterList() {
            const text = language[currentLanguage];
            keyboardTester.chatterListDirty = false;
            keyboardChatterList.replaceChildren();
            if (keyboardTester.chatter.size === 0) {
                const empty = document.createElement("li");
                empty.className = "text-muted";
                empty.textContent = text.chatterNone;
                keyboardChatterList.appendChild(empty);
                return;
            }
            for (const [code, record] of keyboardTester.chatter) {
                const item = document.createElement("li");
                item.className = "notice px-2 py-1";
                item.textContent = text.chatterFlag(code, record.count, formatKeyboardMs(record.shortestGap));
                keyboardChatterList.appendChild(item);
            }
        }

        function renderKeyboardTesterStats() {
            const text = language[currentLanguage];
            const held = [...keyboardTester.heldKeys.keys()];
            const pressed = [...keyboardTester.pressCounts.keys()];
            const threshold = `${keyboardTester.chatterThreshold} ms`;
            const rollover = document.getElementById("keyboard-rollover-value");
            document.getElementById("keyboard-held-value").textContent = held.length > 0 ? held.join(", ") : "—";
            rollover.textContent = `${held.length} / ${keyboardTester.maxHeld}`;
            rollover.title = `${text.maximumHeld}: ${keyboardTester.maxHeld}`;
            document.getElementById("keyboard-last-key-value").textContent = keyboardTester.lastCode
                ? `${keyboardTester.lastCode} · ${keyboardTester.lastKey === " " ? "Space" : keyboardTester.lastKey || "—"}`
                : "—";
            document.getElementById("keyboard-hold-duration-value").textContent = keyboardTester.holdCount > 0
                ? text.holdDurationValue(
                    `${formatKeyboardMs(keyboardTester.lastHold)} ms`,
                    `${formatKeyboardMs(keyboardTester.holdTotal / keyboardTester.holdCount)} ms`
                )
                : "—";
            document.getElementById("keyboard-pressed-summary").textContent = pressed.length > 0
                ? `${text.keyCount(pressed.length)}: ${pressed.join(", ")}`
                : text.noKeysPressed;
            keyboardChatterThresholdValue.textContent = threshold;
            keyboardChatterThreshold.setAttribute("aria-valuetext", threshold);
            if (keyboardTester.chatterListDirty) renderKeyboardChatterList();
        }

        function scheduleKeyboardTesterStats() {
            if (keyboardTester.statsFrame !== null) return;
            keyboardTester.statsFrame = requestAnimationFrame(() => {
                keyboardTester.statsFrame = null;
                renderKeyboardTesterStats();
            });
        }

        function announceKeyboardTester(message) {
            keyboardTesterLive.textContent = "";
            requestAnimationFrame(() => {
                keyboardTesterLive.textContent = message;
            });
        }

        function updateKeyboardTesterToggle() {
            keyboardTesterToggle.setAttribute("aria-expanded", String(activePanelId === "keyboard-tester-panel"));
        }

        // The Study button covers the Study hub and every study tool in it.
        function updateStudyToggle() {
            const text = language[currentLanguage];
            const isOpen = studyPanelIds.includes(activePanelId);
            const label = isOpen ? text.closeStudy : text.openStudy;
            studyToggle.setAttribute("aria-label", label);
            studyToggle.title = text.study;
            studyToggle.setAttribute("aria-expanded", String(isOpen));
            studyToggle.classList.toggle("is-active", isOpen);
        }

        function closeStudyPanel() {
            setActivePanel(previousPanelId);
            studyToggle.focus();
        }

        function closeSettingsMenu() {
            settingsMenu.classList.add("hidden");
            settingsToggle.setAttribute("aria-expanded", "false");
        }

        // A phone or tablet with no mouse, trackpad or keyboard attached.
        function isTouchOnlyDevice() {
            return navigator.maxTouchPoints > 0 && !window.matchMedia("(any-pointer: fine)").matches;
        }

        function updateKeyboardTesterDeviceNote() {
            const touchOnly = !keyboardTester.physicalKeyboardSeen && isTouchOnlyDevice();
            keyboardTesterMobileNote.classList.toggle("hidden", !touchOnly);
            keyboardTesterContent.classList.toggle("hidden", touchOnly);
            return touchOnly;
        }

        function isKeyboardTesterCapturing() {
            const active = document.activeElement;
            return active === null || active === document.body || active === keyboardCapture;
        }

        function clearKeyboardHeldKeys(forgetKeyups) {
            const heldCodes = [...keyboardTester.heldKeys.keys()];
            keyboardTester.heldKeys.clear();
            if (forgetKeyups) keyboardTester.lastKeyup.clear();
            for (const code of heldCodes) {
                updateKeyboardKey(code);
            }
            scheduleKeyboardTesterStats();
        }

        function flagKeyboardChatter(code, gap, time) {
            const record = keyboardTester.chatter.get(code) || { count: 0, shortestGap: Infinity };
            record.count++;
            record.shortestGap = Math.min(record.shortestGap, gap);
            keyboardTester.chatter.set(code, record);
            keyboardTester.chatterListDirty = true;
            const lastAnnouncement = keyboardTester.lastAnnouncement.get(code) ?? -Infinity;
            if (time - lastAnnouncement >= 1000) {
                keyboardTester.lastAnnouncement.set(code, time);
                announceKeyboardTester(language[currentLanguage].chatterAnnouncement(code, formatKeyboardMs(gap)));
            }
        }

        function recordKeyboardKeydown(event, time) {
            const code = event.code;
            keyboardTester.lastCode = code || "—";
            keyboardTester.lastKey = event.key;
            if (code && code !== "Unidentified" && !keyboardTester.heldKeys.has(code)) {
                const previousKeyup = keyboardTester.lastKeyup.get(code);
                if (previousKeyup !== undefined) {
                    const gap = time - previousKeyup;
                    if (gap >= 0 && gap < keyboardTester.chatterThreshold) {
                        flagKeyboardChatter(code, gap, time);
                    }
                }
                keyboardTester.heldKeys.set(code, time);
                keyboardTester.maxHeld = Math.max(keyboardTester.maxHeld, keyboardTester.heldKeys.size);
                keyboardTester.pressCounts.set(code, (keyboardTester.pressCounts.get(code) || 0) + 1);
                updateKeyboardKey(code);
            }
            scheduleKeyboardTesterStats();
        }

        function handleKeyboardTesterKeydown(event) {
            if (event.isComposing || event.keyCode === 229 || privacyDialog.open) return;
            if (event.key === "Escape" && !settingsMenu.classList.contains("hidden")) return;
            if (!keyboardTester.physicalKeyboardSeen && event.code && event.code !== "Unidentified" && event.key !== "Unidentified") {
                keyboardTester.physicalKeyboardSeen = true;
                if (keyboardTesterContent.classList.contains("hidden")) {
                    updateKeyboardTesterDeviceNote();
                    keyboardCapture.focus();
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                }
            }
            const capturing = isKeyboardTesterCapturing();
            if (!capturing && !keyboardTesterPanel.contains(document.activeElement)) return;
            const time = keyboardEventTime(event);

            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                if (event.repeat) return;
                const sinceLastEscape = time - keyboardTester.lastEscapeTime;
                if (sinceLastEscape < 1000 && sinceLastEscape >= keyboardTester.chatterThreshold) {
                    closeKeyboardTester();
                    return;
                }
                keyboardTester.lastEscapeTime = time;
                if (capturing) recordKeyboardKeydown(event, time);
                keyboardTesterClose.focus();
                announceKeyboardTester(language[currentLanguage].escapeAgain);
                return;
            }

            if (!capturing) return;
            const allowBrowserDefault = ((event.ctrlKey || event.metaKey) && !["Control", "Meta"].includes(event.key))
                || ["F5", "F11", "F12"].includes(event.code);
            if (!allowBrowserDefault) event.preventDefault();
            event.stopPropagation();
            if (event.repeat) return;
            recordKeyboardKeydown(event, time);
        }

        function handleKeyboardTesterKeyup(event) {
            if (isKeyboardTesterCapturing() && (event.key === "Alt" || event.code === "F10")) {
                event.preventDefault();
            }
            const code = event.code;
            if (keyboardTester.heldKeys.has(code)) {
                const time = keyboardEventTime(event);
                const hold = Math.max(0, time - keyboardTester.heldKeys.get(code));
                keyboardTester.heldKeys.delete(code);
                keyboardTester.lastKeyup.set(code, time);
                keyboardTester.lastHold = hold;
                keyboardTester.holdTotal += hold;
                keyboardTester.holdCount++;
                updateKeyboardKey(code);
                scheduleKeyboardTesterStats();
            }
            if (event.key === "Meta") {
                clearKeyboardHeldKeys(false);
            }
        }

        function handleKeyboardTesterBlur() {
            clearKeyboardHeldKeys(true);
        }

        function handleKeyboardTesterVisibility() {
            if (document.hidden) clearKeyboardHeldKeys(true);
        }

        function resetKeyboardTesterStats() {
            keyboardTester.heldKeys.clear();
            keyboardTester.maxHeld = 0;
            keyboardTester.pressCounts.clear();
            keyboardTester.lastKeyup.clear();
            keyboardTester.lastHold = 0;
            keyboardTester.holdTotal = 0;
            keyboardTester.holdCount = 0;
            keyboardTester.chatter.clear();
            keyboardTester.lastAnnouncement.clear();
            keyboardTester.lastCode = "";
            keyboardTester.lastKey = "";
            keyboardTester.chatterListDirty = true;
            for (const code of keyboardTester.keyElements.keys()) {
                updateKeyboardKey(code);
            }
            renderKeyboardTesterStats();
            announceKeyboardTester(language[currentLanguage].keyboardTesterResetStatus);
        }

        function activateKeyboardTester() {
            renderKeyboardBoard();
            const touchOnly = updateKeyboardTesterDeviceNote();
            renderKeyboardTesterStats();
            window.addEventListener("keydown", handleKeyboardTesterKeydown, true);
            window.addEventListener("keyup", handleKeyboardTesterKeyup, true);
            window.addEventListener("blur", handleKeyboardTesterBlur);
            document.addEventListener("visibilitychange", handleKeyboardTesterVisibility);
            typingInput.blur();
            updateKeyboardTesterToggle();
            (touchOnly ? keyboardTesterClose : keyboardCapture).focus({ preventScroll: true });
        }

        function deactivateKeyboardTester() {
            window.removeEventListener("keydown", handleKeyboardTesterKeydown, true);
            window.removeEventListener("keyup", handleKeyboardTesterKeyup, true);
            window.removeEventListener("blur", handleKeyboardTesterBlur);
            document.removeEventListener("visibilitychange", handleKeyboardTesterVisibility);
            clearKeyboardHeldKeys(true);
            if (keyboardTester.statsFrame !== null) {
                cancelAnimationFrame(keyboardTester.statsFrame);
                keyboardTester.statsFrame = null;
            }
            keyboardTester.lastEscapeTime = -Infinity;
            updateKeyboardTesterToggle();
        }

        function closeKeyboardTester() {
            setActivePanel(previousPanelId);
            settingsToggle.focus();
        }

        function hasSeenTour() {
            return storage.get(tourSeenKey) === "1";
        }

        function createTourButton(className, onClick) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = className;
            button.addEventListener("click", onClick);
            return button;
        }

        function buildTour() {
            if (tour.root) return;
            const root = document.createElement("div");
            root.id = "tour";
            root.hidden = true;
            const blocker = document.createElement("div");
            blocker.className = "tour-blocker";
            blocker.addEventListener("click", () => tour.next.focus());
            tour.spotlight = document.createElement("div");
            tour.spotlight.className = "tour-spotlight";
            tour.card = document.createElement("div");
            tour.card.className = "tour-card";
            tour.card.setAttribute("role", "dialog");
            tour.card.setAttribute("aria-modal", "true");
            tour.card.setAttribute("aria-labelledby", "tour-title");
            tour.card.setAttribute("aria-describedby", "tour-text");
            tour.card.addEventListener("transitionend", tour.handleCardTransitionEnd);
            tour.body = document.createElement("div");
            tour.body.className = "tour-body";
            tour.body.setAttribute("aria-live", "polite");
            tour.count = document.createElement("p");
            tour.count.className = "tour-count";
            tour.title = document.createElement("h2");
            tour.title.id = "tour-title";
            tour.text = document.createElement("p");
            tour.text.id = "tour-text";
            tour.body.append(tour.count, tour.title, tour.text);
            const actions = document.createElement("div");
            actions.className = "tour-actions";
            tour.skip = createTourButton("tour-skip", endTour);
            tour.back = createTourButton("tour-back", () => showTourStep(tour.step - 1));
            tour.next = createTourButton("tour-next", () => {
                if (tour.step === tourSteps.length - 1) {
                    endTour();
                } else {
                    showTourStep(tour.step + 1);
                }
            });
            tour.languageChoices = document.createElement("div");
            tour.languageChoices.className = "tour-languages";
            for (const code of ["en", "fil"]) {
                const button = createTourButton("tour-language", () => chooseTourLanguage(code));
                button.dataset.language = code;
                button.textContent = language[code].name;
                tour.languageChoices.append(button);
            }
            actions.append(tour.skip, tour.languageChoices, tour.back, tour.next);
            tour.actions = actions;
            tour.card.append(tour.body, actions);
            root.append(blocker, tour.spotlight, tour.card);
            document.body.append(root);
            tour.root = root;
        }

        function chooseTourLanguage(code) {
            if (code !== currentLanguage) switchLanguage(code);
            showTourStep(0);
        }

        function getTourTargets() {
            return tour.step < 0 ? [] : tourSteps[tour.step].targets();
        }

        function positionTour(cardHeight = tour.card.offsetHeight) {
            const viewportWidth = document.documentElement.clientWidth;
            const viewportHeight = window.innerHeight;
            const rects = getTourTargets()
                .filter((element) => element.getClientRects().length > 0)
                .map((element) => element.getBoundingClientRect());
            const cardWidth = tour.card.offsetWidth;
            let cardLeft = (viewportWidth - cardWidth) / 2;
            let cardTop = (viewportHeight - cardHeight) / 2;
            let left = viewportWidth / 2;
            let top = viewportHeight / 2;
            let width = 0;
            let height = 0;

            if (rects.length > 0) {
                const padding = 6;
                left = Math.max(4, Math.min(...rects.map((rect) => rect.left)) - padding);
                top = Math.max(4, Math.min(...rects.map((rect) => rect.top)) - padding);
                width = Math.min(viewportWidth - 4, Math.max(...rects.map((rect) => rect.right)) + padding) - left;
                height = Math.min(viewportHeight - 4, Math.max(...rects.map((rect) => rect.bottom)) + padding) - top;
                const gap = 12;
                const spaceBelow = viewportHeight - (top + height);
                cardTop = spaceBelow >= cardHeight + gap + 8 || spaceBelow >= top
                    ? top + height + gap
                    : top - gap - cardHeight;
                cardLeft = left + width / 2 - cardWidth / 2;
            }

            cardLeft = Math.max(16, Math.min(cardLeft, viewportWidth - cardWidth - 16));
            cardTop = Math.max(8, Math.min(cardTop, viewportHeight - cardHeight - 8));
            tour.spotlight.classList.toggle("is-empty", rects.length === 0);
            tour.spotlight.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
            tour.spotlight.style.width = `${Math.round(width)}px`;
            tour.spotlight.style.height = `${Math.round(height)}px`;
            tour.card.style.transform = `translate(${Math.round(cardLeft)}px, ${Math.round(cardTop)}px)`;
        }

        function scheduleTourPosition() {
            if (tour.frame !== null) return;
            tour.frame = requestAnimationFrame(() => {
                tour.frame = null;
                if (tour.active) positionTour();
            });
        }

        function showTourStep(index) {
            const text = language[currentLanguage];
            const isLanguageChoice = index < 0;
            const isLast = index === tourSteps.length - 1;
            const layoutChanged = (tour.step < 0) !== isLanguageChoice;
            const animateHeight = tour.root.classList.contains("is-open") && !prefersReducedMotion.matches;
            const previousHeight = tour.card.offsetHeight;
            tour.step = index;
            tour.count.hidden = isLanguageChoice;
            if (isLanguageChoice) {
                tour.title.textContent = language.en.tourLanguageChoiceTitle;
                tour.text.textContent = language.fil.tourLanguageChoiceTitle;
                tour.skip.textContent = `${language.en.tourSkip} · ${language.fil.tourSkip}`;
            } else {
                const step = tourSteps[index];
                tour.count.textContent = text.tourStep(index + 1, tourSteps.length);
                tour.title.textContent = text[`tour${step.id}Title`];
                tour.text.textContent = text[`tour${step.id}Text`];
                tour.skip.textContent = text.tourSkip;
            }
            tour.back.textContent = text.tourBack;
            tour.next.textContent = isLast ? text.tourDone : text.tourNext;
            tour.languageChoices.hidden = !isLanguageChoice;
            tour.card.classList.toggle("is-language-choice", isLanguageChoice);
            tour.skip.hidden = isLast;
            tour.back.hidden = index <= 0;
            tour.next.hidden = isLanguageChoice;
            const focusTarget = isLanguageChoice
                ? tour.languageChoices.querySelector(`[data-language="${currentLanguage}"]`)
                : tour.next;
            if (layoutChanged || !tour.card.contains(document.activeElement) || document.activeElement.hidden) focusTarget.focus();
            tour.card.classList.remove("is-swapped", "is-swapped-actions");
            void tour.card.offsetWidth;
            tour.card.classList.add("is-swapped");
            if (layoutChanged) tour.card.classList.add("is-swapped-actions");
            const target = getTourTargets().find((element) => element.getClientRects().length > 0);
            if (target) target.scrollIntoView({ block: "nearest" });

            tour.card.style.height = "";
            const nextHeight = tour.card.offsetHeight;
            if (animateHeight && nextHeight !== previousHeight) {
                tour.card.style.height = `${previousHeight}px`;
                void tour.card.offsetHeight;
                tour.card.style.height = `${nextHeight}px`;
            }
            positionTour(nextHeight);
        }

        function handleTourKeydown(event) {
            event.stopPropagation();
            if (event.key === "Escape") {
                event.preventDefault();
                endTour();
                return;
            }
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (tour.step < 0 && ["ArrowRight", "ArrowLeft"].includes(event.key)) {
                event.preventDefault();
                const choices = [...tour.languageChoices.children];
                const current = choices.indexOf(document.activeElement);
                choices[(current + 1) % choices.length].focus();
            } else if (event.key === "ArrowRight" && tour.step >= 0 && tour.step < tourSteps.length - 1) {
                event.preventDefault();
                showTourStep(tour.step + 1);
            } else if (event.key === "ArrowLeft" && tour.step > 0) {
                event.preventDefault();
                showTourStep(tour.step - 1);
            } else if (event.key === "Tab") {
                event.preventDefault();
                const buttons = [tour.skip, ...tour.languageChoices.children, tour.back, tour.next]
                    .filter((button) => !button.hidden && !button.parentElement.hidden);
                const current = buttons.indexOf(document.activeElement);
                const offset = event.shiftKey ? -1 : 1;
                buttons[(current + offset + buttons.length) % buttons.length].focus();
            } else if (event.key === " " && !tour.card.contains(event.target)) {
                event.preventDefault();
            }
        }

        function startTour(returnFocus = null, chooseLanguage = false) {
            if (tour.active) return;
            buildTour();
            settingsMenu.classList.add("hidden");
            settingsToggle.setAttribute("aria-expanded", "false");
            practiceContentMenu.classList.add("hidden");
            practiceContentToggle.setAttribute("aria-expanded", "false");
            if (activePanelId !== "test-panel" || isPlaying || isFinished) resetTest();
            clearTimeout(tour.closeTimer);
            tour.active = true;
            tour.returnFocus = returnFocus;
            tour.root.hidden = false;
            tour.root.classList.remove("is-open");
            window.addEventListener("keydown", handleTourKeydown, true);
            window.addEventListener("resize", scheduleTourPosition);
            window.addEventListener("scroll", scheduleTourPosition, true);
            typingInput.blur();
            tourSteps = allTourSteps.filter((step) => !step.when || step.when());
            tour.step = 0;
            showTourStep(chooseLanguage ? -1 : 0);
            void tour.root.offsetWidth;
            tour.root.classList.add("is-open");
        }

        function endTour() {
            if (!tour.active) return;
            tour.active = false;
            try {
                storage.set(tourSeenKey, "1");
            } catch (error) {
                console.error("Could not save the guide state:", error);
            }
            window.removeEventListener("keydown", handleTourKeydown, true);
            window.removeEventListener("resize", scheduleTourPosition);
            window.removeEventListener("scroll", scheduleTourPosition, true);
            if (tour.frame !== null) {
                cancelAnimationFrame(tour.frame);
                tour.frame = null;
            }
            tour.root.classList.remove("is-open");
            tour.closeTimer = setTimeout(() => {
                tour.root.hidden = true;
            }, 250);
            if (tour.returnFocus) {
                tour.returnFocus.focus();
            } else if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur();
            }
        }

        function updateLanguage() {
            const text = language[currentLanguage];
            document.getElementById("tour-replay").textContent = text.showTour;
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
            updateLanguageToggleLabel();
            document.getElementById("results-title").textContent = text.resultsTitle;
            progressToggle.setAttribute("aria-label", text.progress);
            progressToggle.title = text.progress;
            updateStudyToggle();
            document.getElementById("dictation-title").textContent = text.dictation;
            document.getElementById("dictation-description").textContent = text.dictationDescription;
            homeLink.setAttribute("aria-label", text.homeLabel);
            homeLink.title = text.homeLabel;
            document.getElementById("keyboard-tester-label").textContent = text.keyboardTesterLabel;
            document.getElementById("privacy-label").textContent = text.privacy;
            document.getElementById("privacy-title").textContent = text.privacyTitle;
            document.getElementById("privacy-close").setAttribute("aria-label", text.privacyClose);
            for (const key of ["privacyStoredHeading", "privacyStoredText", "privacyChildrenHeading", "privacyChildrenText", "privacyDeleteHeading", "privacyDeleteText", "privacyDeleteIos", "privacyContactHeading", "privacyContactText", "privacyContactIssues"]) {
                document.getElementById(key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)).textContent = text[key];
            }
            document.getElementById("install-app-label").textContent = text.installApp;
            document.getElementById("install-help").textContent = text.installIosHelp;
            document.getElementById("study-title").textContent = text.study;
            document.getElementById("study-description").textContent = text.studyDescription;
            document.getElementById("study-close").setAttribute("aria-label", text.closeStudy);
            document.getElementById("study-close").title = text.closeStudy;
            document.getElementById("study-dictation-title").textContent = text.dictation;
            document.getElementById("study-dictation-text").textContent = text.studyDictationText;
            document.getElementById("study-passages-hint").textContent = text.studyPassagesHint;
            document.getElementById("study-recall-title").textContent = text.recall;
            document.getElementById("study-recall-text").textContent = text.studyRecallText;
            document.getElementById("recall-title").textContent = text.recall;
            document.getElementById("recall-description").textContent = text.recallDescription;
            document.getElementById("recall-close").setAttribute("aria-label", text.closeRecall);
            document.getElementById("recall-close").title = text.closeRecall;
            recall.updateLanguage();
            dictationClose.setAttribute("aria-label", text.closeDictation);
            dictationClose.title = text.closeDictation;
            dictation.updateLanguage();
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
            document.getElementById("results-restart-button").title = text.tryAgainShortcut;
            document.getElementById("typing-viewport").setAttribute("aria-label", text.wordsToType);
            typingInput.setAttribute("aria-label", text.typingInputLabel);
            document.getElementById("wordlist-status").textContent = text.footer;
            updateKeyboardTesterToggle();
            document.getElementById("keyboard-tester-title").textContent = text.keyboardTester;
            document.getElementById("keyboard-tester-description").textContent = text.keyboardTesterDescription;
            keyboardTesterClose.setAttribute("aria-label", text.closeKeyboardTester);
            keyboardTesterClose.title = text.closeKeyboardTester;
            keyboardTesterMobileNote.textContent = text.keyboardTesterMobile;
            document.getElementById("keyboard-layout-label").textContent = text.keyboardLayout;
            const keyboardLayoutLabels = { full: text.layoutFull, tkl: text.layoutTkl, 75: text.layout75, 65: text.layout65, 60: text.layout60 };
            for (const option of keyboardLayoutSelect.options) {
                option.textContent = keyboardLayoutLabels[option.value];
            }
            document.getElementById("keyboard-chatter-threshold-label").textContent = text.chatterThreshold;
            document.getElementById("keyboard-heatmap-label").textContent = text.heatmap;
            keyboardTesterReset.textContent = text.resetKeyboardTester;
            document.getElementById("keyboard-held-label").textContent = text.currentlyHeld;
            document.getElementById("keyboard-rollover-label").textContent = text.heldRollover;
            document.getElementById("keyboard-rollover-note").textContent = text.browserReported;
            document.getElementById("keyboard-last-key-label").textContent = text.lastKeyPressed;
            document.getElementById("keyboard-hold-duration-label").textContent = text.holdDurations;
            document.getElementById("keyboard-pressed-summary-label").textContent = text.testedKeys;
            keyboardCapture.setAttribute("aria-label", text.keyboardCaptureArea);
            document.getElementById("keyboard-chatter-title").textContent = text.chatterTitle;
            document.getElementById("keyboard-chatter-explanation").textContent = text.chatterExplanation;
            document.getElementById("keyboard-tester-limitations").textContent = text.testerLimitations;
            keyboardTester.chatterListDirty = true;
            renderKeyboardTesterStats();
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
                charSpan.className = "char";
                charSpan.textContent = char;
                wordSpan.appendChild(charSpan);
            }
            return wordSpan;
        }

        // keepWords: reuse the words already shown (adding or trimming to the
        // new length) instead of drawing new ones. Used when only the test's
        // length or mode changes, so the text doesn't jump on every click.
        let wordsShownBefore = false;

        function loadWords({ keepWords = false } = {}) {
            const previousWords = keepWords && contentMode !== "passage"
                ? [...wordDisplay.children].map((word) => word.textContent)
                : [];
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
                const word = contentMode === "passage" ? passageWords[i] : previousWords[i] ?? randomWord();
                wordDisplay.appendChild(createWord(word));
            }
            updateCursor({ smooth: false });
            if (!keepWords && wordsShownBefore && !prefersReducedMotion.matches) {
                wordDisplay.getAnimations().forEach((animation) => animation.cancel());
                wordDisplay.animate(
                    [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
                    { duration: 180, easing: "cubic-bezier(0.2, 0, 0, 1)" },
                );
            }
            wordsShownBefore = true;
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

        // Only the old and new cursor letters change, so each key press costs
        // the same however long the test has run.
        let cursorChar = null;

        function updateCursor({ centerCursor = true, smooth = true } = {}) {
            const words = wordDisplay.children;
            const nextCursor = words[currentWordIndex]?.children[currentCharIndex] || null;
            if (cursorChar && cursorChar !== nextCursor) {
                cursorChar.classList.remove("is-cursor");
            }
            nextCursor?.classList.add("is-cursor");
            cursorChar = nextCursor;

            let activeChar = nextCursor;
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

        // performance.now() is monotonic: it isn't affected by the system clock
        // being changed during a test.
        function elapsedSeconds() {
            if (startTime === null) return 0;
            return ((pausedAt ?? performance.now()) - startTime) / 1000;
        }

        // A running test pauses when the page is hidden (another app, a
        // locked screen, another tab) and, on touch screens, when the
        // on-screen keyboard is closed by tapping elsewhere. Otherwise the
        // clock kept running and a timed test finished, and was saved, while
        // nobody was typing. The next key press resumes it; time spent paused
        // isn't counted.
        function pauseTest() {
            if (!isPlaying || isFinished || pausedAt !== null) return;
            pausedAt = performance.now();
            clearInterval(timerInterval);
            document.body.classList.add("is-paused");
            pauseNotice.textContent = language[currentLanguage].testPaused;
        }

        function resumeTest() {
            if (pausedAt === null) return;
            startTime += performance.now() - pausedAt;
            pausedAt = null;
            document.body.classList.remove("is-paused");
            pauseNotice.textContent = "";
            timerInterval = setInterval(updateStats, 100);
        }

        function currentAccuracy() {
            return typingCore.computeAccuracy(correctChars, totalCharsTyped);
        }

        function currentWpm(seconds) {
            return typingCore.computeWpm(netCorrectChars, seconds);
        }

        function recordSpeedSample(elapsed) {
            const interval = elapsed - lastSpeedSampleTime;
            if (interval < 2) return;

            const intervalCorrectChars = Math.max(0, netCorrectChars - lastSpeedSampleChars);
            speedSamples.push({
                time: elapsed,
                wpm: Math.round((intervalCorrectChars / 5) / (interval / 60))
            });
            lastSpeedSampleTime = elapsed;
            lastSpeedSampleChars = netCorrectChars;
        }

        // A design token's current value (src/input.css), for SVG charts.
        function themeColor(token) {
            return getComputedStyle(document.body).getPropertyValue(token).trim();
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
            const lineColor = themeColor("--app-accent");
            const peakColor = themeColor("--app-accent-hover");
            const textColor = themeColor("--color-muted");
            const gridColor = themeColor("--color-line");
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
                    stroke: themeColor("--color-surface-solid"),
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
            updateLiveCounter(elapsed);
            if (mode === "time" && isPlaying && elapsed >= duration) {
                finishTest();
            }
        }

        function updateLiveCounter(elapsed = elapsedSeconds()) {
            const counter = document.getElementById(mode === "time" ? "duration-value" : "word-count-value");
            const total = contentMode === "passage" ? getPracticeWords().length : targetWordCount;
            const value = String(mode === "time"
                ? Math.max(0, duration - Math.floor(elapsed))
                : Math.max(0, total - completedWords));
            const previous = counter.textContent;
            if (previous === value) return;
            const offset = previous.length - value.length;
            counter.replaceChildren(...[...value].map((digit, index) => {
                const digitElement = document.createElement("span");
                digitElement.className = "counter-digit";
                digitElement.textContent = digit;
                if (previous[index + offset] !== digit) digitElement.classList.add("is-ticking");
                return digitElement;
            }));
        }

        // Slides the countdown and Restart button to the edges of the typing
        // area while a test runs. Focus mode hides the controls, so nothing is
        // measured then; setFocusMode measures again when focus mode ends.
        function positionLiveControls() {
            if (focusMode) return;
            const setting = mode === "time" ? durationSetting : wordCountSetting;
            const counter = setting.firstElementChild;
            const restartButton = document.getElementById("restart-button");
            const viewportBounds = typingViewport.getBoundingClientRect();
            const counterLeft = setting.getBoundingClientRect().left + counter.offsetLeft - setting.offsetLeft;
            const restartRight = restartButton.getBoundingClientRect().right
                - (document.body.classList.contains("is-typing") ? liveControlShift.restart : 0);
            liveControlShift.counter = viewportBounds.left - counterLeft;
            liveControlShift.restart = viewportBounds.right - restartRight;
            document.body.style.setProperty("--live-counter-shift", `${Math.round(liveControlShift.counter)}px`);
            document.body.style.setProperty("--live-restart-shift", `${Math.round(liveControlShift.restart)}px`);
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
            keyboardTesterToggle.disabled = true;
            studyToggle.disabled = true;
            const revealWordCount = mode === "words" && wordCountSetting.classList.contains("hidden");
            if (revealWordCount) {
                wordCountSetting.classList.remove("hidden");
                wordCountSetting.classList.add("flex");
            }
            positionLiveControls();
            if (revealWordCount) wordCountSetting.classList.add("is-revealed");
            document.body.classList.add("is-typing");
            startTime = performance.now();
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
            const rawWpm = typingCore.computeRawWpm(totalCharsTyped, elapsed);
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
                rawWpm,
                metricsVersion
            };
            const coachingTip = getCoachingTip(session, sessionHistory);
            // A new personal best: faster than every earlier test of the same
            // kind (language, timed or word count, same length, random words).
            const comparable = sessionHistory.filter((previous) => previous.language === session.language
                && previous.mode === session.mode
                && (previous.contentMode || "random") === "random"
                && (session.mode === "time" ? previous.duration === session.duration : previous.targetWordCount === session.targetWordCount));
            const previousBest = comparable.length > 0 ? Math.max(...comparable.map((previous) => previous.wpm)) : null;
            const isNewBest = contentMode === "random" && previousBest !== null && finalWpm > previousBest && finalAccuracy >= 80;
            sessionHistory.unshift(session);
            sessionHistory = sessionHistory.slice(0, maxSessionHistory);
            const sessionSaved = saveSessionHistory();
            setConfigControlsDisabled(false);
            progressToggle.disabled = false;
            keyboardTesterToggle.disabled = false;
            studyToggle.disabled = false;
            document.body.classList.remove("is-typing");
            document.getElementById("results-announcement").textContent = language[currentLanguage].resultsAnnouncement(finalWpm, finalAccuracy);
            document.getElementById("result-wpm").textContent = finalWpm;
            document.getElementById("result-accuracy").textContent = finalAccuracy;
            const bestBadge = document.getElementById("result-best");
            bestBadge.classList.toggle("hidden", !isNewBest);
            document.getElementById("result-best-text").textContent = isNewBest ? language[currentLanguage].resultsNewBest(previousBest) : "";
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
            document.getElementById("session-saved-status").textContent = sessionSaved
                ? language[currentLanguage].localSaved
                : language[currentLanguage].historySaveError;
            if (focusMode) setFocusMode(false);
            setActivePanel("results-panel");
            // Close the on-screen keyboard, which would otherwise cover half
            // the results on a phone, and bring the top of the results (with
            // Try again) into view.
            typingInput.blur();
            if (resultsPanel.getBoundingClientRect().top < 0) resultsPanel.scrollIntoView({ block: "start" });
            renderProgress();
            if (isNewBest) setTimeout(() => celebrate(), 250);
        }

        function resetTest({ keepWords = false } = {}) {
            clearInterval(timerInterval);
            pausedAt = null;
            document.body.classList.remove("is-paused");
            pauseNotice.textContent = "";
            currentWordIndex = 0;
            currentCharIndex = 0;
            correctChars = 0;
            netCorrectChars = 0;
            totalCharsTyped = 0;
            errors = 0;
            completedWords = 0;
            speedSamples = [];
            lastSpeedSampleTime = 0;
            lastSpeedSampleChars = 0;
            startTime = null;
            isPlaying = false;
            isFinished = false;
            pendingWordReset = false;
            setConfigControlsDisabled(false);
            progressToggle.disabled = false;
            keyboardTesterToggle.disabled = false;
            studyToggle.disabled = false;
            scrollToPosition(0, false);
            document.body.classList.remove("is-typing");
            wordCountSetting.classList.remove("is-revealed");
            updateModeControls();
            updatePracticeInstructions();
            setActivePanel("test-panel");
            loadWords({ keepWords });
        }

        function isCorrectSpan(span) {
            return span?.classList.contains("is-correct") === true;
        }

        function isCurrentWordCorrect(charSpans) {
            return currentCharIndex === charSpans.length && [...charSpans].every(isCorrectSpan);
        }

        function deleteTypedCharacter(charSpans) {
            if (currentCharIndex === 0) return false;
            currentCharIndex--;
            const span = charSpans[currentCharIndex];
            if (span) {
                if (isCorrectSpan(span)) netCorrectChars--;
                span.className = "char";
            }
            return true;
        }

        function processTypingKey(key, shouldPlaySound = true) {
            if (isFinished) return;
            resumeTest();
            // In a timed test, a key pressed after time is up (before the
            // next timer tick) ends the test instead of being counted.
            if (isPlaying && mode === "time" && elapsedSeconds() >= duration) {
                finishTest();
                return;
            }
            const currentWord = wordDisplay.children[currentWordIndex];
            if (!currentWord) return;
            const charSpans = currentWord.children;

            if (shouldPlaySound && (key === " " || key === "Backspace" || key === "DeleteWord" || key.length === 1)) {
                playKeySound();
            }

            if (!isPlaying && key.length === 1 && key !== " ") {
                startTest();
            }

            if (key === " ") {
                if (currentCharIndex >= charSpans.length) {
                    totalCharsTyped++;
                    correctChars++;
                    if (isCurrentWordCorrect(charSpans)) {
                        netCorrectChars++;
                        // A tiny bounce for each word typed correctly.
                        if (!reducedMotion.matches) currentWord.classList.add("word-pop");
                    }
                    if (mode === "words" && completedWords + 1 >= targetWordCount) {
                        completedWords++;
                        finishTest();
                    } else {
                        advanceWord();
                    }
                }
                return;
            }

            if (key === "Backspace" || key === "DeleteWord") {
                let deleted = deleteTypedCharacter(charSpans);
                while (deleted && key === "DeleteWord" && currentCharIndex > 0) {
                    deleted = deleteTypedCharacter(charSpans);
                }
                updateCursor();
                return;
            }

            if (key.length !== 1) return;

            totalCharsTyped++;
            if (currentCharIndex < charSpans.length) {
                const charSpan = charSpans[currentCharIndex];
                if (key === charSpan.textContent) {
                    charSpan.className = "char is-correct";
                    correctChars++;
                    netCorrectChars++;
                } else {
                    charSpan.className = "char is-incorrect";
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

        // Types a string one character at a time, after replacing characters
        // a keyboard can't produce (such as curly quotes from iOS).
        function typeText(text, shouldPlaySound = true) {
            for (const character of typingCore.normalizeTypable(text)) {
                processTypingKey(character, shouldPlaySound);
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
        // Text that wasn't typed key by key: pasting, dragging, or a keyboard
        // replacing a word with a suggestion. None of it counts as typing.
        const ignoredInputTypes = new Set([
            "insertFromPaste",
            "insertFromPasteAsQuotation",
            "insertFromDrop",
            "insertFromYank",
            "insertReplacementText",
            "insertLineBreak",
            "insertParagraph",
        ]);
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") pauseTest();
        });
        window.addEventListener("pagehide", pauseTest);
        typingInput.addEventListener("blur", () => {
            if (window.matchMedia("(pointer: coarse)").matches && activePanelId === "test-panel") pauseTest();
        });
        typingInput.addEventListener("paste", (event) => event.preventDefault());
        typingInput.addEventListener("drop", (event) => event.preventDefault());
        typingInput.addEventListener("beforeinput", (event) => {
            if (event.inputType === "deleteContentBackward") {
                event.preventDefault();
                processTypingKey("Backspace");
                resetTypingInput();
            } else if (event.inputType === "deleteWordBackward") {
                event.preventDefault();
                processTypingKey("DeleteWord");
                resetTypingInput();
            } else if (ignoredInputTypes.has(event.inputType)) {
                event.preventDefault();
            }
        });
        typingInput.addEventListener("input", (event) => {
            // Keyboards that compose text (many Android keyboards, and
            // keyboards for some languages) are handled by the composition
            // listeners below, including any input event that arrives
            // between compositionstart and compositionend without isComposing.
            if (event.isComposing || isComposingText) return;
            const inputType = event.inputType || "";
            const typedText = typingInput.value.replace(typingInputSentinel, "");
            resetTypingInput();
            if (inputType.startsWith("delete") || ignoredInputTypes.has(inputType)) return;
            // One sound per input event: a single key press can insert
            // several characters (for example, an autocompleted word).
            if (typedText) playKeySound();
            typeText(typedText, false);
        });
        // Keyboards that build up a word before committing it (composition:
        // Gboard, Samsung Keyboard and most Android keyboards) report each key
        // press as an input event with isComposing and the whole word so far.
        // Each update is scored as it happens, as the difference from the
        // previous one: new letters are typed, and a shorter word means
        // Backspace. So letters colour as they are typed, the timer starts on
        // the first letter, and a typo fixed before Space still counts.
        // Committing the word repeats the last update, so it types nothing
        // new unless the keyboard changed the word (an autocorrection), which
        // is scored the same way.
        let compositionText = "";
        let isComposingText = false;
        function typeCompositionChange(text) {
            const previous = [...compositionText];
            const next = [...typingCore.normalizeTypable(text)];
            let common = 0;
            while (common < previous.length && common < next.length && previous[common] === next[common]) common++;
            const removed = previous.length - common;
            const added = next.slice(common);
            if (removed > 0 || added.length > 0) playKeySound();
            for (let i = 0; i < removed; i++) processTypingKey("Backspace", false);
            for (const character of added) processTypingKey(character, false);
            compositionText = next.join("");
        }
        typingInput.addEventListener("compositionstart", () => {
            compositionText = "";
            isComposingText = true;
        });
        typingInput.addEventListener("input", (event) => {
            if (!event.isComposing || activePanelId !== "test-panel" || isFinished) return;
            typeCompositionChange(typingInput.value.replace(typingInputSentinel, ""));
        });
        typingInput.addEventListener("compositionend", () => {
            if (activePanelId === "test-panel" && !isFinished) {
                typeCompositionChange(typingInput.value.replace(typingInputSentinel, ""));
            }
            compositionText = "";
            isComposingText = false;
            resetTypingInput();
        });

        window.addEventListener("keydown", (event) => {
            if (contentDialog.open && event.key === "Escape") return;
            if (privacyDialog.open) return;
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
            if (activePanelId === "results-panel" && event.key === "Enter" && !event.repeat
                && !(event.target instanceof HTMLElement && ["SELECT", "BUTTON", "INPUT", "TEXTAREA", "A"].includes(event.target.tagName))) {
                event.preventDefault();
                resetTest();
                return;
            }
            if (activePanelId !== "test-panel") return;
            if (event.target instanceof HTMLElement && ["SELECT", "BUTTON", "INPUT", "TEXTAREA"].includes(event.target.tagName)) return;
            if (isFinished) return;
            // Ctrl+Backspace (Windows, Linux) or Option+Backspace (Mac) deletes the word.
            if (event.key === "Backspace" && (event.ctrlKey || event.altKey) && !event.metaKey) {
                event.preventDefault();
                processTypingKey("DeleteWord");
                return;
            }
            // AltGr (reported as Ctrl+Alt on Windows) types characters such as @ and € on many layouts.
            const isAltGraph = event.getModifierState?.("AltGraph") === true;
            if (!isAltGraph && (event.ctrlKey || event.metaKey || event.altKey)) return;
            if ([" ", "Backspace"].includes(event.key)) event.preventDefault();
            if (event.key.length === 1) {
                typeText(event.key);
            } else {
                processTypingKey(event.key);
            }
        });

        function resetFromControl(event, options) {
            resetTest(options);
            event.currentTarget.blur();
        }

        document.getElementById("restart-button").addEventListener("click", resetFromControl);
        document.getElementById("results-restart-button").addEventListener("click", resetFromControl);
        keySoundToggle.addEventListener("click", () => {
            keySoundEnabled = !keySoundEnabled;
            storage.set("de-pindot-key-sound", String(keySoundEnabled));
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
            if (opening) fitMenuToWindow(practiceContentMenu, { clampSides: true });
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
        keyboardTesterToggle.addEventListener("click", () => {
            closeSettingsMenu();
            setActivePanel("keyboard-tester-panel");
        });
        keyboardTesterClose.addEventListener("click", closeKeyboardTester);
        document.getElementById("privacy-open").addEventListener("click", () => {
            closeSettingsMenu();
            privacyDialog.showModal();
        });
        document.getElementById("privacy-close").addEventListener("click", () => privacyDialog.close());
        privacyDialog.addEventListener("click", (event) => {
            if (event.target === privacyDialog) privacyDialog.close();
        });
        // The Privacy row is hidden once the menu closes, so focus goes back to the Settings button.
        privacyDialog.addEventListener("close", () => settingsToggle.focus());
        studyToggle.addEventListener("click", () => {
            if (studyPanelIds.includes(activePanelId)) {
                closeStudyPanel();
            } else {
                setActivePanel("study-panel");
                document.getElementById("study-open-dictation").focus();
            }
        });
        document.getElementById("study-close").addEventListener("click", closeStudyPanel);
        document.getElementById("study-open-dictation").addEventListener("click", () => setActivePanel("dictation-panel"));
        document.getElementById("study-open-recall").addEventListener("click", () => setActivePanel("recall-panel"));
        document.getElementById("recall-close").addEventListener("click", closeStudyPanel);
        dictationClose.addEventListener("click", closeStudyPanel);
        keyboardTesterReset.addEventListener("click", resetKeyboardTesterStats);
        keyboardLayoutSelect.addEventListener("change", () => {
            keyboardTester.layout = Object.hasOwn(keyboardLayouts, keyboardLayoutSelect.value) ? keyboardLayoutSelect.value : "tkl";
            saveKeyboardTesterSetting(keyboardLayoutKey, keyboardTester.layout);
            renderKeyboardBoard();
        });
        keyboardChatterThreshold.addEventListener("input", () => {
            keyboardTester.chatterThreshold = normalizeKeyboardThreshold(keyboardChatterThreshold.value);
            scheduleKeyboardTesterStats();
        });
        keyboardChatterThreshold.addEventListener("change", () => {
            saveKeyboardTesterSetting(keyboardChatterThresholdKey, String(keyboardTester.chatterThreshold));
        });
        keyboardHeatmapToggle.addEventListener("change", () => {
            for (const code of keyboardTester.keyElements.keys()) {
                updateKeyboardKey(code);
            }
        });
        document.getElementById("progress-clear-button").addEventListener("click", () => {
            if (!window.confirm(language[currentLanguage].confirmClearHistory)) return;
            if (!storage.remove(sessionHistoryKey)) {
                document.getElementById("progress-status").textContent = language[currentLanguage].historyClearError;
                return;
            }
            sessionHistory = [];
            renderProgress();
            document.getElementById("progress-status").textContent = language[currentLanguage].historyCleared;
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
            // Mid-animation, toggle away from the theme being switched to.
            const isLight = themeTransitionTarget ?? document.body.classList.contains("light-mode");
            storage.set("de-pindot-theme", isLight ? "dark" : "light");
            transitionTheme(!isLight);
        });
        settingsToggle.addEventListener("click", () => {
            const isOpening = settingsMenu.classList.contains("hidden");
            if (isOpening) positionSettingsMenu();
            settingsMenu.classList.toggle("hidden", !isOpening);
            if (isOpening) fitMenuToWindow(settingsMenu);
            settingsToggle.setAttribute("aria-expanded", String(isOpening));
        });
        window.addEventListener("resize", () => {
            updateLanguageToggleLabel();
            if (!settingsMenu.classList.contains("hidden")) {
                positionSettingsMenu();
                fitMenuToWindow(settingsMenu);
            }
            if (!practiceContentMenu.classList.contains("hidden")) fitMenuToWindow(practiceContentMenu, { clampSides: true });
            if (document.body.classList.contains("is-typing")) positionLiveControls();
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
        async function switchLanguage(nextLanguage) {
            currentLanguage = nextLanguage;
            storage.set("de-pindot-language", currentLanguage);
            // Use the saved copy of the full list for the first draw, rather
            // than the small built-in list.
            if (!downloadedWordLists.has(currentLanguage)) loadCachedWordBank(currentLanguage);
            activeWordBank = wordBanks[currentLanguage];
            updateLanguage();
            if (downloadedWordLists.has(currentLanguage)) setWordListStatus(currentLanguage, "online");
            resetTest();
            const requestedLanguage = currentLanguage;
            const changed = await loadWordBank(requestedLanguage);
            if (changed && currentLanguage === requestedLanguage && !isPlaying && !isFinished) {
                resetAfterWordListLoad();
            }
        }

        languageToggle.addEventListener("click", async (event) => {
            const languageButton = event.currentTarget;
            await switchLanguage(currentLanguage === "fil" ? "en" : "fil");
            languageButton.blur();
        });
        document.getElementById("tour-replay").addEventListener("click", () => startTour(settingsToggle, true));
        // The de-pindot name in the header goes back to a fresh typing test
        // from anywhere: closes menus, panels and focus mode, then restarts.
        homeLink.addEventListener("click", (event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            settingsMenu.classList.add("hidden");
            settingsToggle.setAttribute("aria-expanded", "false");
            practiceContentMenu.classList.add("hidden");
            practiceContentToggle.setAttribute("aria-expanded", "false");
            if (focusMode) setFocusMode(false);
            setActivePanel("test-panel");
            resetTest();
            homeLink.blur();
        });
        modeToggle.addEventListener("click", (event) => {
            mode = mode === "time" ? "words" : "time";
            resetFromControl(event, { keepWords: true });
        });
        durationSetting.addEventListener("click", (event) => {
            duration = cycleValue(durations, duration);
            rollNextSettingValue = true;
            resetFromControl(event, { keepWords: true });
        });
        wordCountSetting.addEventListener("click", (event) => {
            targetWordCount = cycleValue(durations, targetWordCount);
            rollNextSettingValue = true;
            resetFromControl(event, { keepWords: true });
        });
        const recall = createRecall({
            text: () => language[currentLanguage],
            language: () => currentLanguage,
            languageName: (code) => language[code].name,
            storage,
            commonWords: () => new Set([...wordBanks.en, ...wordBanks.fil].map((word) => typingCore.foldText(word))),
        });
        const dictation = createDictation({
            celebrate,
            text: () => language[currentLanguage],
            language: () => currentLanguage,
            languageName: (code) => language[code].name,
            storage,
        });
        currentLanguage = storage.get("de-pindot-language") === "en" ? "en" : "fil";
        // Until the user picks a theme with the header button, follow the
        // system's light or dark setting, also when it changes.
        const systemLight = window.matchMedia("(prefers-color-scheme: light)");
        const savedTheme = () => storage.get("de-pindot-theme");
        setTheme(savedTheme() ? savedTheme() === "light" : systemLight.matches);
        systemLight.addEventListener("change", () => {
            if (!savedTheme()) transitionTheme(systemLight.matches);
        });
        loadDisplaySettings();
        loadCachedWordBank(currentLanguage);
        activeWordBank = wordBanks[currentLanguage];
        if (keySoundEnabled) prepareKeySoundAudio();
        for (const type of ["pointerdown", "touchend", "keydown"]) {
            document.addEventListener(type, unlockKeySound, { capture: true, passive: true });
        }
        loadKeyboardTesterSettings();
        updateLanguage();
        resetTest();
        if (!hasSeenTour()) startTour(null, true);
        const initialLanguage = currentLanguage;
        loadWordBank(initialLanguage).then((changed) => {
            if (changed && currentLanguage === initialLanguage && !isPlaying && !isFinished) {
                resetAfterWordListLoad();
            }
            // Preload the other language so the first switch is instant.
            const otherLanguage = initialLanguage === "fil" ? "en" : "fil";
            loadWordBank(otherLanguage);
        });

        // ---------- Installable app ----------
        // The service worker (sw.js) keeps a copy of the app for offline use.
        if ("serviceWorker" in navigator && window.isSecureContext) {
            window.addEventListener("load", () => {
                navigator.serviceWorker.register("/sw.js").catch((error) => {
                    console.warn("Offline support is unavailable:", error);
                });
            });
        }

        const installRow = document.getElementById("install-app");
        const installHelp = document.getElementById("install-help");
        let deferredInstallPrompt = null;

        function isInstalledApp() {
            return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
        }

        // Safari on iPhone or iPad (iPadOS reports itself as a Mac with touch),
        // which has no install prompt: the Install row shows instructions.
        function isIosSafari() {
            const agent = navigator.userAgent;
            const ios = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
            return ios && /Safari/.test(agent) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(agent);
        }

        function updateInstallRow() {
            const available = !isInstalledApp() && (deferredInstallPrompt !== null || isIosSafari());
            installRow.classList.toggle("hidden", !available);
            if (!available) {
                installHelp.classList.add("hidden");
                installRow.setAttribute("aria-expanded", "false");
            }
        }

        window.addEventListener("beforeinstallprompt", (event) => {
            event.preventDefault();
            deferredInstallPrompt = event;
            updateInstallRow();
        });
        window.addEventListener("appinstalled", () => {
            deferredInstallPrompt = null;
            updateInstallRow();
        });
        installRow.addEventListener("click", async () => {
            if (deferredInstallPrompt) {
                const promptEvent = deferredInstallPrompt;
                closeSettingsMenu();
                promptEvent.prompt();
                await promptEvent.userChoice.catch(() => null);
                deferredInstallPrompt = null;
                updateInstallRow();
                return;
            }
            const opening = installHelp.classList.contains("hidden");
            installHelp.classList.toggle("hidden", !opening);
            installRow.setAttribute("aria-expanded", String(opening));
        });
        updateInstallRow();

        // Ask the browser not to clear saved history, topics and recordings
        // to free up space. Installed apps are usually granted this.
        if (isInstalledApp()) navigator.storage?.persist?.().catch(() => {});
