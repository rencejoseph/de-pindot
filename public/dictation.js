// Dictation: spelling practice from word sets the user creates.
//
// An adult types each word (the answer key). During practice the device's own
// voice (speech synthesis) says each word, so a set, or a built-in sample,
// can be practiced straight away. Recording is optional: a recording of the
// adult saying the word is played instead of the device voice, which matters
// where the device has no voice for the set's language (most iPhones and
// computers have no Filipino voice). Words with neither are read aloud by
// someone in person. The learner types what they hear and gets immediate
// feedback. Sets and recordings are stored on this device only, in IndexedDB
// (recordings are too large for localStorage).
//
// app.js creates this with createDictation(app) and passes in what it needs:
//   app.text()             current interface strings (language[currentLanguage])
//   app.language()         current interface language code ("en" or "fil")
//   app.languageName(code) display name of a language
//   app.storage            app.js's localStorage wrapper (for the Slower setting)
//   app.celebrate(options) confetti (skipped with reduced motion)
// It returns show(), hide() and updateLanguage(), which app.js calls when the
// panel opens or closes and when the interface language changes.

// eslint-disable-next-line no-unused-vars
function createDictation(app) {
    const maxWords = 100;
    const maxWordLength = 60;
    const maxTitleLength = 60;
    const maxRecordingMs = 10000;
    const maxAttempts = 20;
    const correctAdvanceMs = 900;
    const databaseName = "de-pindot";
    const storeName = "dictation-sets";

    // Ready-made sets anyone can practice or copy into their own sets (to
    // record audio or change words). They live in code, not in storage, so
    // they are never modified and practicing them saves no score.
    const sampleSetData = [
        { id: "fil-katawan", language: "fil", title: "Mga Bahagi ng Katawan", words: ["ulo", "buhok", "mata", "ilong", "tainga", "bibig", "ngipin", "kamay", "daliri", "paa"] },
        { id: "fil-kulay", language: "fil", title: "Mga Kulay", words: ["pula", "dilaw", "asul", "berde", "puti", "itim", "kahel", "rosas", "lila", "kayumanggi"] },
        { id: "fil-hayop", language: "fil", title: "Mga Hayop", words: ["aso", "pusa", "ibon", "isda", "manok", "baboy", "kabayo", "kalabaw", "kambing", "unggoy"] },
        { id: "fil-paaralan", language: "fil", title: "Sa Paaralan", words: ["guro", "aklat", "lapis", "papel", "pisara", "upuan", "mesa", "kuwaderno", "gunting", "pambura"] },
        { id: "fil-araw", language: "fil", title: "Mga Araw ng Linggo", words: ["Lunes", "Martes", "Miyerkoles", "Huwebes", "Biyernes", "Sabado", "Linggo"] },
        { id: "en-colors", language: "en", title: "Colors", words: ["red", "blue", "yellow", "green", "orange", "purple", "brown", "black", "white", "pink"] },
        { id: "en-animals", language: "en", title: "Animals", words: ["elephant", "giraffe", "rabbit", "monkey", "turtle", "tiger", "zebra", "penguin", "dolphin", "butterfly"] },
        { id: "en-school", language: "en", title: "At School", words: ["teacher", "pencil", "eraser", "notebook", "scissors", "crayon", "ruler", "library", "classroom", "homework"] },
        { id: "en-tricky", language: "en", title: "Tricky Words", words: ["because", "friend", "said", "there", "their", "where", "which", "people", "could", "would"] },
        { id: "en-days", language: "en", title: "Days of the Week", words: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] },
    ];
    // A picture for each sample, shown on a coloured tile so younger learners
    // can find "the one with the paw" without reading every title.
    const sampleIcons = {
        "fil-katawan": "Hand",
        "fil-kulay": "Palette",
        "fil-hayop": "PawPrint",
        "fil-paaralan": "Backpack",
        "fil-araw": "CalendarDays",
        "en-colors": "Palette",
        "en-animals": "PawPrint",
        "en-school": "Backpack",
        "en-tricky": "Sparkles",
        "en-days": "CalendarDays",
    };
    const tileClasses = ["dictation-tile-1", "dictation-tile-2", "dictation-tile-3", "dictation-tile-4", "dictation-tile-5"];
    const sampleSets = sampleSetData.map((sample, index) => ({
        id: `sample-${sample.id}`,
        isSample: true,
        title: sample.title,
        language: sample.language,
        words: sample.words.map((text, wordIndex) => ({ id: `sample-${sample.id}-${wordIndex}`, text, audio: null })),
        attempts: [],
        icon: sampleIcons[sample.id] || "BookOpen",
        tile: tileClasses[index % tileClasses.length],
    }));

    // A set's tile: the sample's picture, or a book for the user's own sets,
    // coloured by its title so each set keeps its colour.
    function setTile(set, size = "md") {
        let tile = set.tile;
        if (!tile) {
            let hash = 0;
            for (const character of set.title || "") hash = (hash * 31 + character.codePointAt(0)) >>> 0;
            tile = tileClasses[hash % tileClasses.length];
        }
        return el("span", { className: `dictation-tile dictation-tile-${size} ${tile}`, "aria-hidden": "true" },
            icon(set.icon || "BookOpen", size === "lg" ? "h-7 w-7" : "h-5 w-5"));
    }

    const panel = document.getElementById("dictation-panel");
    const view = document.getElementById("dictation-view");
    const statusMessage = document.getElementById("dictation-status");

    const state = {
        screen: "list", // list | editor | practice | results
        sets: [],
        loaded: false,
        storageAvailable: true,
        editor: null,
        practice: null,
        results: null,
    };
    let recording = null;
    let lastRenderedScreen = null;
    let advanceTimer = null;
    const player = new Audio();
    const practiceAudioUrls = new Map();
    let previewAudio = null;

    // ---------- Device voice (speech synthesis) ----------
    //
    // Only voices that run on the device are used (localService): some
    // browsers also offer online voices that send the text to a server, and
    // nothing typed in de-pindot leaves the device. A Filipino set is only
    // ever said by a Filipino (or Tagalog) voice: an English voice would
    // mispronounce Filipino words, which is worse than no voice for
    // spelling practice.
    const speech = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance === "function"
        ? window.speechSynthesis
        : null;
    const slowSpeechKey = "de-pindot-dictation-slow";
    const normalSpeechRate = 0.9;
    const slowSpeechRate = 0.6;
    const slowPlaybackRate = 0.75;
    let slowSpeech = app.storage?.get(slowSpeechKey) === "true";
    const voiceLanguages = { en: ["en"], fil: ["fil", "tl"] };
    const preferredEnglish = ["en-us", "en-gb", "en-au", "en-ph", "en-ca", "en-in"];
    // macOS lists joke voices (Bells, Zarvox, ...) as English; never pick them.
    const noveltyVoices = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|pipe organ)\b/i;

    function voiceLanguage(voice) {
        return String(voice.lang || "").toLowerCase().replace("_", "-");
    }

    function voiceFor(languageCode) {
        if (!speech) return null;
        let voices = [];
        try {
            voices = speech.getVoices() || [];
        } catch {
            return null;
        }
        const prefixes = voiceLanguages[languageCode] || [];
        const matching = voices.filter((voice) => voice.localService === true
            && prefixes.includes(voiceLanguage(voice).split("-")[0])
            && !noveltyVoices.test(voice.name || ""));
        if (matching.length === 0) return null;
        if (languageCode !== "en") return matching.find((voice) => voice.default) || matching[0];
        const byPreference = (voice) => {
            const index = preferredEnglish.indexOf(voiceLanguage(voice));
            return index === -1 ? preferredEnglish.length : index;
        };
        return matching.find((voice) => voice.default)
            || matching.slice().sort((a, b) => byPreference(a) - byPreference(b))[0];
    }

    // The Play again button pulses while the word is being said.
    function setSpeaking(speaking) {
        view.querySelector("[data-focus='play-again']")?.classList.toggle("is-speaking", speaking);
    }

    player.addEventListener("playing", () => setSpeaking(true));
    for (const type of ["pause", "ended", "error"]) player.addEventListener(type, () => setSpeaking(false));

    function stopSpeech() {
        try {
            speech?.cancel();
        } catch {
            // Nothing to stop.
        }
    }

    function speakWord(wordText, languageCode) {
        const voice = voiceFor(languageCode);
        if (!voice || !wordText.trim()) return false;
        stopSpeech();
        const utterance = new SpeechSynthesisUtterance(wordText.trim());
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = slowSpeech ? slowSpeechRate : normalSpeechRate;
        utterance.onstart = () => setSpeaking(true);
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = (event) => {
            setSpeaking(false);
            // iPhone Safari only speaks after a tap; Play again always works.
            if (event.error === "not-allowed") setStatus(app.text().dictationTapToPlay);
        };
        speech.speak(utterance);
        return true;
    }

    function setSlowSpeech(slow) {
        slowSpeech = slow;
        app.storage?.set(slowSpeechKey, String(slow));
    }

    // How a word is said during practice: its recording, the device voice,
    // or (with neither) a person reading it aloud.
    function wordSource(word, languageCode) {
        if (hasAudio(word)) return "recording";
        return voiceFor(languageCode) ? "voice" : "live";
    }

    // Voices load after the page in some browsers (Chrome), so redraw when
    // the list arrives or changes.
    if (speech) {
        const redraw = () => {
            if (!panel.classList.contains("hidden")) render();
        };
        if (typeof speech.addEventListener === "function") speech.addEventListener("voiceschanged", redraw);
        else speech.onvoiceschanged = redraw;
    }

    // ---------- Small helpers ----------

    function el(tag, props = {}, children = []) {
        const node = document.createElement(tag);
        for (const [key, value] of Object.entries(props)) {
            if (value === undefined || value === null || value === false) continue;
            if (key === "className") node.className = value;
            else if (key === "text") node.textContent = value;
            else if (key.startsWith("on") && typeof value === "function") {
                node.addEventListener(key.slice(2).toLowerCase(), value);
            } else if (["value", "checked", "disabled", "readOnly", "maxLength", "open"].includes(key)) {
                node[key] = value;
            } else {
                node.setAttribute(key, value === true ? "" : String(value));
            }
        }
        for (const child of [].concat(children)) {
            if (child !== null && child !== undefined && child !== false) node.append(child);
        }
        return node;
    }

    function icon(name, className = "h-5 w-5") {
        const iconNode = window.lucide?.icons?.[name];
        if (!iconNode) return el("span", { "aria-hidden": "true" });
        const svg = window.lucide.createElement(iconNode);
        svg.setAttribute("class", className);
        svg.setAttribute("aria-hidden", "true");
        return svg;
    }

    function newId() {
        return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function setStatus(message = "", isError = false) {
        statusMessage.textContent = message;
        statusMessage.classList.toggle("dictation-error", isError);
        statusMessage.classList.toggle("hidden", message === "");
    }

    function hasAudio(word) {
        return word.audio instanceof Blob && word.audio.size > 0;
    }

    // Answers ignore capital letters, extra spaces and curly apostrophes, and
    // nothing else: spelling (including ñ and hyphens) has to match.
    function normalizeAnswer(answer, languageCode) {
        return answer
            .normalize("NFC")
            .replace(/[‘’]/g, "'")
            .trim()
            .replace(/\s+/g, " ")
            .toLocaleLowerCase(languageCode === "fil" ? "fil" : "en");
    }

    // Marks which letters of the correct spelling the typed answer got right,
    // using the longest common subsequence so one missing or extra letter does
    // not mark everything after it as wrong.
    function markLetters(correct, typed) {
        const expected = [...correct];
        const actual = [...typed.toLocaleLowerCase()];
        const same = (a, b) => a.toLocaleLowerCase() === b;
        const table = Array.from({ length: expected.length + 1 }, () => new Array(actual.length + 1).fill(0));
        for (let i = expected.length - 1; i >= 0; i--) {
            for (let j = actual.length - 1; j >= 0; j--) {
                table[i][j] = same(expected[i], actual[j])
                    ? table[i + 1][j + 1] + 1
                    : Math.max(table[i + 1][j], table[i][j + 1]);
            }
        }
        const letters = [];
        let i = 0;
        let j = 0;
        while (i < expected.length) {
            if (j < actual.length && same(expected[i], actual[j])) {
                letters.push({ letter: expected[i], ok: true });
                i++;
                j++;
            } else if (j < actual.length && table[i][j + 1] >= table[i + 1][j]) {
                j++;
            } else {
                letters.push({ letter: expected[i], ok: false });
                i++;
            }
        }
        return letters;
    }

    function shuffled(items) {
        const copy = items.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    // ---------- Storage (IndexedDB) ----------

    let databasePromise = null;

    function openDatabase() {
        if (!databasePromise) {
            databasePromise = new Promise((resolve, reject) => {
                if (!window.indexedDB) {
                    reject(new Error("IndexedDB is not available."));
                    return;
                }
                const request = indexedDB.open(databaseName, 1);
                request.onupgradeneeded = () => {
                    if (!request.result.objectStoreNames.contains(storeName)) {
                        request.result.createObjectStore(storeName, { keyPath: "id" });
                    }
                };
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
                request.onblocked = () => reject(new Error("The dictation database is blocked."));
            });
            databasePromise.catch(() => {
                databasePromise = null;
            });
        }
        return databasePromise;
    }

    async function useStore(mode, action) {
        const database = await openDatabase();
        return new Promise((resolve, reject) => {
            const transaction = database.transaction(storeName, mode);
            const request = action(transaction.objectStore(storeName));
            transaction.oncomplete = () => resolve(request ? request.result : undefined);
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    }

    function isValidWord(word) {
        return word !== null
            && typeof word === "object"
            && typeof word.id === "string"
            && typeof word.text === "string"
            && word.text.trim().length > 0
            && word.text.length <= maxWordLength
            && (word.audio === null || word.audio instanceof Blob);
    }

    function isValidSet(set) {
        return set !== null
            && typeof set === "object"
            && typeof set.id === "string"
            && set.id.length > 0
            && typeof set.title === "string"
            && set.title.trim().length > 0
            && set.title.length <= maxTitleLength
            && ["en", "fil"].includes(set.language)
            && Array.isArray(set.words)
            && set.words.length > 0
            && set.words.length <= maxWords
            && set.words.every(isValidWord)
            && Array.isArray(set.attempts);
    }

    async function loadSets() {
        try {
            const stored = await useStore("readonly", (store) => store.getAll());
            const valid = stored.filter(isValidSet);
            if (valid.length !== stored.length) {
                console.warn("Invalid saved dictation sets were ignored.");
            }
            state.sets = valid.sort((a, b) => b.updatedAt - a.updatedAt);
            state.storageAvailable = true;
        } catch (error) {
            console.error("Could not load dictation sets:", error);
            state.sets = [];
            state.storageAvailable = false;
        }
        state.loaded = true;
    }

    function saveSet(set) {
        return useStore("readwrite", (store) => store.put(set));
    }

    function deleteSet(id) {
        return useStore("readwrite", (store) => store.delete(id));
    }

    // ---------- Recording ----------

    function recordingSupported() {
        return Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== "undefined";
    }

    function stopRecording({ discard = false } = {}) {
        if (!recording) return Promise.resolve();
        const current = recording;
        recording = null;
        clearTimeout(current.timer);
        current.discard = discard;
        if (current.recorder.state !== "inactive") {
            current.recorder.stop();
        } else {
            current.finish();
        }
        return current.done;
    }

    async function toggleRecording(word) {
        const text = app.text();
        if (recording) {
            const sameWord = recording.wordId === word.id;
            await stopRecording();
            if (sameWord) return;
        }
        if (!recordingSupported()) {
            setStatus(text.dictationMicUnavailable, true);
            return;
        }
        let stream;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (error) {
            const blocked = error?.name === "NotAllowedError" || error?.name === "SecurityError";
            setStatus(blocked ? text.dictationMicDenied : text.dictationMicUnavailable, true);
            return;
        }
        // The user may have left the editor while the permission prompt was open.
        if (state.screen !== "editor" || !state.editor.words.includes(word) || panel.classList.contains("hidden")) {
            stream.getTracks().forEach((track) => track.stop());
            return;
        }
        const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"]
            .find((type) => MediaRecorder.isTypeSupported?.(type));
        let recorder;
        try {
            recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        } catch (error) {
            console.error("Could not start recording:", error);
            stream.getTracks().forEach((track) => track.stop());
            setStatus(text.dictationMicUnavailable, true);
            return;
        }
        const chunks = [];
        const session = { recorder, wordId: word.id, discard: false };
        session.done = new Promise((resolve) => {
            session.finish = () => {
                stream.getTracks().forEach((track) => track.stop());
                if (!session.discard && chunks.length > 0) {
                    word.audio = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
                    setStatus(app.text().dictationRecorded(word.text.trim()));
                }
                if (state.screen === "editor") render();
                resolve();
            };
        });
        recorder.addEventListener("dataavailable", (event) => {
            if (event.data.size > 0) chunks.push(event.data);
        });
        recorder.addEventListener("stop", () => session.finish());
        session.timer = setTimeout(() => stopRecording(), maxRecordingMs);
        recording = session;
        recorder.start();
        setStatus(text.dictationRecordingNow);
        render();
    }

    function playPreview(word) {
        if (!hasAudio(word)) {
            speakWord(word.text, state.editor?.language || "fil");
            return;
        }
        stopSpeech();
        if (previewAudio) {
            previewAudio.pause();
            URL.revokeObjectURL(previewAudio.src);
        }
        previewAudio = new Audio(URL.createObjectURL(word.audio));
        previewAudio.play().catch((error) => console.warn("Could not play the recording:", error));
    }

    function stopPreview() {
        stopSpeech();
        if (!previewAudio) return;
        previewAudio.pause();
        URL.revokeObjectURL(previewAudio.src);
        previewAudio = null;
    }

    // ---------- Navigation ----------

    function showList(message = "") {
        state.screen = "list";
        state.editor = null;
        state.practice = null;
        state.results = null;
        setStatus(message);
        render();
        view.querySelector("[data-focus='new-set']")?.focus();
    }

    function openEditor(set) {
        const text = app.text();
        state.editor = set
            ? {
                id: set.id,
                isNew: false,
                title: set.title,
                language: set.language,
                words: set.words.map((word) => ({ id: word.id, text: word.text, audio: word.audio })),
                attempts: set.attempts,
                createdAt: set.createdAt,
            }
            : {
                id: newId(),
                isNew: true,
                title: "",
                language: app.language(),
                words: [{ id: newId(), text: "", audio: null }],
                attempts: [],
                createdAt: Date.now(),
            };
        state.screen = "editor";
        setStatus(recordingSupported() ? "" : text.dictationMicUnavailable);
        render();
        view.querySelector("[data-focus='title']")?.focus();
    }

    function addWord(afterIndex) {
        const words = state.editor.words;
        if (words.length >= maxWords) {
            setStatus(app.text().dictationTooManyWords(maxWords), true);
            return;
        }
        const word = { id: newId(), text: "", audio: null };
        words.splice(afterIndex + 1, 0, word);
        render();
        view.querySelector(`[data-focus='word-${word.id}']`)?.focus();
    }

    async function removeWord(word) {
        if (recording?.wordId === word.id) await stopRecording({ discard: true });
        const words = state.editor.words;
        const index = words.indexOf(word);
        if (index === -1 || words.length === 1) return;
        words.splice(index, 1);
        render();
        const next = words[Math.min(index, words.length - 1)];
        view.querySelector(`[data-focus='word-${next.id}']`)?.focus();
    }

    async function saveEditor() {
        const text = app.text();
        await stopRecording();
        const editor = state.editor;
        if (!editor) return;
        const title = editor.title.trim();
        const words = editor.words
            .map((word) => ({ id: word.id, text: word.text.trim(), audio: hasAudio(word) ? word.audio : null }))
            .filter((word) => word.text.length > 0);
        if (!title) {
            setStatus(text.dictationNeedTitle, true);
            view.querySelector("[data-focus='title']")?.focus();
            return;
        }
        if (words.length === 0) {
            setStatus(text.dictationNeedWords, true);
            view.querySelector("[data-focus^='word-']")?.focus();
            return;
        }
        if (words.length > maxWords) {
            setStatus(text.dictationTooManyWords(maxWords), true);
            return;
        }
        const set = {
            id: editor.id,
            title: title.slice(0, maxTitleLength),
            language: editor.language,
            words: words.map((word) => ({ ...word, text: word.text.slice(0, maxWordLength) })),
            attempts: editor.attempts,
            createdAt: editor.createdAt,
            updatedAt: Date.now(),
        };
        try {
            await saveSet(set);
        } catch (error) {
            console.error("Could not save the dictation set:", error);
            setStatus(text.dictationSaveError, true);
            return;
        }
        stopPreview();
        await loadSets();
        showList(text.dictationSaved(set.title));
    }

    async function cancelEditor() {
        await stopRecording({ discard: true });
        stopPreview();
        showList();
    }

    async function deleteEditorSet() {
        const text = app.text();
        const editor = state.editor;
        if (!editor || editor.isNew) return;
        if (!window.confirm(text.dictationDeleteConfirm(editor.title.trim()))) return;
        await stopRecording({ discard: true });
        stopPreview();
        try {
            await deleteSet(editor.id);
        } catch (error) {
            console.error("Could not delete the dictation set:", error);
            setStatus(text.dictationSaveError, true);
            return;
        }
        await loadSets();
        showList(text.dictationDeleted);
    }

    // Copies a sample into the user's sets and opens it in the editor, so
    // they can record their own voice for each word or change the words.
    async function addSample(sample) {
        const text = app.text();
        const now = Date.now();
        const set = {
            id: newId(),
            title: sample.title,
            language: sample.language,
            words: sample.words.map((word) => ({ id: newId(), text: word.text, audio: null })),
            attempts: [],
            createdAt: now,
            updatedAt: now,
        };
        try {
            await saveSet(set);
        } catch (error) {
            console.error("Could not add the sample set:", error);
            setStatus(text.dictationSaveError, true);
            return;
        }
        await loadSets();
        openEditor(state.sets.find((candidate) => candidate.id === set.id) || set);
        setStatus(text.dictationSampleAdded(set.title));
    }

    // ---------- Practice ----------

    function openPractice(set, words = set.words, isFullSet = true) {
        state.practice = {
            set,
            words: words.slice(),
            isFullSet,
            shuffle: false,
            phase: "start", // start | answer | feedback
            index: 0,
            answers: [],
            input: "",
        };
        state.results = null;
        state.screen = "practice";
        setStatus();
        render();
        view.querySelector("[data-focus='start']")?.focus();
    }

    function releasePracticeAudio() {
        stopSpeech();
        player.pause();
        player.removeAttribute("src");
        for (const url of practiceAudioUrls.values()) URL.revokeObjectURL(url);
        practiceAudioUrls.clear();
    }

    function startPractice() {
        const practice = state.practice;
        releasePracticeAudio();
        if (practice.shuffle && practice.words.every((word) => wordSource(word, practice.set.language) !== "live")) {
            practice.words = shuffled(practice.words);
        }
        for (const word of practice.words) {
            if (hasAudio(word)) practiceAudioUrls.set(word.id, URL.createObjectURL(word.audio));
        }
        practice.phase = "answer";
        practice.index = 0;
        practice.answers = [];
        practice.input = "";
        render();
        playCurrentWord();
        view.querySelector("[data-focus='answer']")?.focus();
    }

    function playCurrentWord() {
        const practice = state.practice;
        const word = practice?.words[practice.index];
        if (!word) return;
        const url = practiceAudioUrls.get(word.id);
        setStatus();
        if (!url) {
            speakWord(word.text, practice.set.language);
            return;
        }
        stopSpeech();
        player.src = url;
        player.currentTime = 0;
        // Slower plays recordings at 3/4 speed, keeping the voice's pitch.
        player.defaultPlaybackRate = slowSpeech ? slowPlaybackRate : 1;
        player.playbackRate = player.defaultPlaybackRate;
        player.preservesPitch = true;
        player.play().catch((error) => {
            // Some browsers (notably iPhone Safari) only play audio straight
            // after a tap; the Play again button always works.
            console.warn("Could not play the recording:", error);
            setStatus(app.text().dictationTapToPlay);
        });
    }

    function submitAnswer() {
        const practice = state.practice;
        if (!practice) return;
        if (practice.phase === "feedback") {
            nextWord();
            return;
        }
        if (practice.phase !== "answer") return;
        const word = practice.words[practice.index];
        const typed = practice.input;
        if (normalizeAnswer(typed, practice.set.language) === "") return;
        const correct = normalizeAnswer(typed, practice.set.language) === normalizeAnswer(word.text, practice.set.language);
        practice.answers.push({ word, typed: typed.trim(), correct });
        practice.phase = "feedback";
        player.pause();
        stopSpeech();
        render();
        view.querySelector("[data-focus='answer']")?.focus();
        if (correct) {
            // A small burst of confetti from the star.
            app.celebrate?.({ from: view.querySelector(".dictation-star-badge"), pieces: 18 });
            advanceTimer = setTimeout(nextWord, correctAdvanceMs);
        }
    }

    function nextWord() {
        clearTimeout(advanceTimer);
        const practice = state.practice;
        if (!practice || practice.phase !== "feedback") return;
        practice.index++;
        practice.input = "";
        if (practice.index >= practice.words.length) {
            finishPractice();
            return;
        }
        practice.phase = "answer";
        render();
        playCurrentWord();
        view.querySelector("[data-focus='answer']")?.focus();
    }

    async function finishPractice() {
        const practice = state.practice;
        releasePracticeAudio();
        const correctCount = practice.answers.filter((answer) => answer.correct).length;
        state.results = {
            set: practice.set,
            answers: practice.answers,
            correctCount,
        };
        state.practice = null;
        state.screen = "results";
        setStatus();
        render();
        // Every word right: a full confetti celebration.
        if (correctCount === practice.answers.length && correctCount > 0) setTimeout(() => app.celebrate?.(), 350);
        view.querySelector("[data-focus='results-primary']")?.focus();
        if (practice.isFullSet && !practice.set.isSample) {
            const set = practice.set;
            set.attempts = [...set.attempts, { at: Date.now(), correct: correctCount, total: practice.answers.length }]
                .slice(-maxAttempts);
            try {
                await saveSet(set);
            } catch (error) {
                console.warn("Could not save the dictation score:", error);
            }
        }
    }

    function quitPractice() {
        clearTimeout(advanceTimer);
        releasePracticeAudio();
        showList();
    }

    // ---------- Rendering ----------

    function render() {
        const active = document.activeElement;
        const focusKey = view.contains(active) ? active.dataset.focus : null;
        let selection = null;
        if (focusKey && typeof active.selectionStart === "number") {
            selection = [active.selectionStart, active.selectionEnd];
        }

        let content;
        if (state.screen === "editor" && state.editor) content = renderEditor();
        else if (state.screen === "practice" && state.practice) content = renderPractice();
        else if (state.screen === "results" && state.results) content = renderResults();
        else content = renderList();
        // Animate only when the screen changes, not on every re-render.
        if (state.screen !== lastRenderedScreen) content.classList.add("screen-enter");
        lastRenderedScreen = state.screen;
        view.replaceChildren(content);
        panel.classList.toggle("is-practicing", state.screen === "practice" && state.practice?.phase !== "start");
        // The panel's introduction is only needed on the list of sets.
        panel.classList.toggle("is-compact", state.screen !== "list");

        if (focusKey) {
            const next = view.querySelector(`[data-focus='${focusKey}']`);
            if (next) {
                next.focus();
                if (selection && typeof next.setSelectionRange === "function") {
                    try {
                        next.setSelectionRange(...selection);
                    } catch {
                        // Not every input type supports a selection.
                    }
                }
            }
        }
    }

    function renderList() {
        const text = app.text();
        const header = el("div", { className: "mb-4 flex flex-wrap items-center justify-between gap-3" }, [
            el("h3", { className: "text-lg font-semibold", text: text.dictationSetsHeading }),
            el("button", {
                type: "button",
                className: "dictation-primary",
                "data-focus": "new-set",
                disabled: !state.storageAvailable,
                onClick: () => openEditor(null),
            }, [icon("Plus", "h-4 w-4"), el("span", { text: text.dictationNewSet })]),
        ]);

        let mySets;
        if (!state.loaded) {
            mySets = el("p", { className: "dictation-muted text-sm", text: text.dictationLoading });
        } else if (!state.storageAvailable) {
            mySets = el("p", { className: "dictation-error text-sm", role: "alert", text: text.dictationStorageUnavailable });
        } else if (state.sets.length === 0) {
            mySets = el("p", { className: "dictation-card dictation-muted text-sm", text: text.dictationEmpty });
        } else {
            mySets = el("ul", { className: "space-y-3 stagger" }, state.sets.map(renderSetItem));
        }
        return el("div", {}, [header, mySets, renderSamples()]);
    }

    function renderSampleItem(sample) {
        const text = app.text();
        return el("li", { className: "dictation-card flex items-center gap-3", "data-sample-id": sample.id }, [
            setTile(sample),
            el("div", { className: "min-w-0 flex-1" }, [
                el("p", { className: "dictation-set-title break-words font-semibold", text: sample.title }),
                el("p", { className: "dictation-muted mt-1 text-xs", text: text.dictationWordCount(sample.words.length) }),
            ]),
            el("div", { className: "flex shrink-0 items-center gap-2" }, [
                state.storageAvailable && el("button", {
                    type: "button",
                    className: "dictation-secondary dictation-square-phone",
                    "data-focus": `add-${sample.id}`,
                    "aria-label": text.dictationAddSampleLabel(sample.title),
                    title: text.dictationAddSampleLabel(sample.title),
                    onClick: () => addSample(sample),
                }, [icon("Plus", "h-4 w-4"), el("span", { className: "hidden sm:inline", text: text.dictationAddSample })]),
                el("button", {
                    type: "button",
                    className: "dictation-primary dictation-square",
                    "data-focus": `practice-${sample.id}`,
                    "aria-label": text.dictationPracticeSample(sample.title),
                    title: text.dictationPracticeSample(sample.title),
                    onClick: () => openPractice(sample),
                }, icon("Play", "h-4 w-4")),
            ]),
        ]);
    }

    // Samples in the interface language are listed; the other language's
    // samples are folded away to keep the screen short on phones.
    function renderSamples() {
        const text = app.text();
        const current = app.language();
        const other = current === "fil" ? "en" : "fil";
        const otherSamples = sampleSets.filter((sample) => sample.language === other);
        return el("section", { className: "mt-8", "aria-labelledby": "dictation-samples-heading" }, [
            el("h3", { id: "dictation-samples-heading", className: "text-lg font-semibold", text: text.dictationSamplesHeading }),
            el("p", { className: "dictation-muted mb-4 mt-1 text-sm", text: text.dictationSamplesHelp }),
            el("ul", { className: "space-y-3 stagger" }, sampleSets.filter((sample) => sample.language === current).map(renderSampleItem)),
            el("details", { className: "mt-3", "data-focus": "other-samples" }, [
                el("summary", {
                    className: "cursor-pointer py-2 text-sm font-semibold",
                    text: text.dictationOtherSamples(app.languageName(other), otherSamples.length),
                }),
                el("ul", { className: "mt-2 space-y-3 stagger" }, otherSamples.map(renderSampleItem)),
            ]),
        ]);
    }

    function renderSetItem(set) {
        const text = app.text();
        const recorded = set.words.filter(hasAudio).length;
        const lastAttempt = set.attempts[set.attempts.length - 1];
        const details = [
            app.languageName(set.language),
            text.dictationWordCount(set.words.length),
            recorded === set.words.length
                ? text.dictationAllRecorded
                : recorded === 0
                    ? (voiceFor(set.language) ? text.dictationVoiceRead : text.dictationNoneRecorded)
                    : text.dictationSomeRecorded(recorded, set.words.length),
        ];
        if (lastAttempt) details.push(text.dictationLastScore(lastAttempt.correct, lastAttempt.total));
        return el("li", { className: "dictation-card flex flex-wrap items-center gap-3", "data-set-id": set.id }, [
            setTile(set),
            el("div", { className: "min-w-0 flex-1" }, [
                el("p", { className: "dictation-set-title break-words font-semibold", text: set.title }),
                el("p", { className: "dictation-muted mt-1 text-xs", text: details.join(" · ") }),
            ]),
            el("div", { className: "flex items-center gap-2" }, [
                el("button", {
                    type: "button",
                    className: "dictation-secondary",
                    "data-focus": `edit-${set.id}`,
                    "aria-label": text.dictationEditSet(set.title),
                    onClick: () => openEditor(set),
                }, [icon("Pencil", "h-4 w-4"), el("span", { text: text.dictationEdit })]),
                el("button", {
                    type: "button",
                    className: "dictation-primary",
                    "data-focus": `practice-${set.id}`,
                    "aria-label": text.dictationPracticeSet(set.title),
                    onClick: () => openPractice(set),
                }, [icon("Play", "h-4 w-4"), el("span", { text: text.dictationPractice })]),
            ]),
        ]);
    }

    // Button names include the word ("Record bulaklak") so screen reader users
    // know which row they are on; keep them current while the word is typed.
    function recordLabel(word) {
        const text = app.text();
        if (recording?.wordId === word.id) return text.dictationStopRecording;
        const wordText = word.text.trim();
        return wordText ? text.dictationRecordWord(wordText) : text.dictationRecord;
    }

    function playLabel(word) {
        const text = app.text();
        const wordText = word.text.trim();
        if (!hasAudio(word)) return wordText ? text.dictationHearWord(wordText) : text.dictationHearVoice;
        return wordText ? text.dictationPlayWord(wordText) : text.dictationPlayRecording;
    }

    // The speaker button plays the word's recording or, without one, lets
    // the adult hear how the device voice will say it.
    function canPreview(word) {
        return hasAudio(word) || (word.text.trim() !== "" && voiceFor(state.editor?.language || "fil") !== null);
    }

    function updateWordRowLabels(word) {
        view.querySelector(`[data-focus='record-${word.id}']`)?.setAttribute("aria-label", recordLabel(word));
        const playButton = view.querySelector(`[data-focus='play-${word.id}']`);
        if (playButton) {
            playButton.setAttribute("aria-label", playLabel(word));
            playButton.disabled = !canPreview(word) || recording?.wordId === word.id;
        }
    }

    function renderEditor() {
        const text = app.text();
        const editor = state.editor;
        const canRecord = recordingSupported();

        const wordRows = editor.words.map((word, index) => {
            const label = text.dictationWordLabel(index + 1);
            const isRecording = recording?.wordId === word.id;
            return el("li", { className: "flex items-center gap-2", "data-word-id": word.id }, [
                el("span", { className: "dictation-muted w-6 shrink-0 text-right text-sm", "aria-hidden": "true", text: String(index + 1) }),
                el("input", {
                    type: "text",
                    className: "dictation-input dictation-word-input min-w-0 flex-1",
                    value: word.text,
                    maxLength: maxWordLength,
                    "aria-label": label,
                    placeholder: label,
                    autocomplete: "off",
                    autocapitalize: "off",
                    autocorrect: "off",
                    spellcheck: "false",
                    enterkeyhint: "next",
                    "data-focus": `word-${word.id}`,
                    onInput: (event) => {
                        word.text = event.target.value;
                        updateWordRowLabels(word);
                    },
                    onKeydown: (event) => {
                        if (event.key !== "Enter" || event.isComposing) return;
                        event.preventDefault();
                        const nextWord = editor.words[index + 1];
                        if (nextWord) view.querySelector(`[data-focus='word-${nextWord.id}']`)?.focus();
                        else if (word.text.trim()) addWord(index);
                    },
                }),
                canRecord && el("button", {
                    type: "button",
                    className: `dictation-icon-button${isRecording ? " is-recording" : ""}`,
                    "aria-label": recordLabel(word),
                    title: isRecording ? text.dictationStopRecording : text.dictationRecord,
                    "aria-pressed": String(isRecording),
                    "data-focus": `record-${word.id}`,
                    onClick: () => toggleRecording(word),
                }, icon(isRecording ? "Square" : "Mic")),
                el("button", {
                    type: "button",
                    className: "dictation-icon-button",
                    "aria-label": playLabel(word),
                    title: hasAudio(word) ? text.dictationPlayRecording : text.dictationHearVoice,
                    disabled: !canPreview(word) || isRecording,
                    "data-focus": `play-${word.id}`,
                    onClick: () => playPreview(word),
                }, icon("Volume2")),
                el("button", {
                    type: "button",
                    className: "dictation-icon-button",
                    "aria-label": text.dictationRemoveWord(index + 1),
                    title: text.dictationRemoveWord(index + 1),
                    disabled: editor.words.length === 1,
                    "data-focus": `remove-${word.id}`,
                    onClick: () => removeWord(word),
                }, icon("Trash2")),
            ]);
        });

        return el("form", {
            className: "space-y-5",
            novalidate: true,
            onSubmit: (event) => {
                event.preventDefault();
                saveEditor();
            },
        }, [
            el("h3", { className: "text-lg font-semibold", text: editor.isNew ? text.dictationEditorNew : text.dictationEditorEdit }),
            el("div", { className: "grid gap-4 sm:grid-cols-[1fr_auto]" }, [
                el("label", { className: "block text-sm" }, [
                    el("span", { className: "dictation-muted mb-1 block", text: text.dictationTitleLabel }),
                    el("input", {
                        type: "text",
                        id: "dictation-title-input",
                        className: "dictation-input w-full",
                        value: editor.title,
                        maxLength: maxTitleLength,
                        placeholder: text.dictationTitlePlaceholder,
                        autocomplete: "off",
                        "data-focus": "title",
                        onInput: (event) => {
                            editor.title = event.target.value;
                        },
                    }),
                ]),
                el("label", { className: "block text-sm" }, [
                    el("span", { className: "dictation-muted mb-1 block", text: text.dictationLanguageLabel }),
                    el("select", {
                        id: "dictation-language-select",
                        className: "dictation-input w-full",
                        "data-focus": "language",
                        onChange: (event) => {
                            editor.language = event.target.value === "en" ? "en" : "fil";
                            // The speaker buttons depend on the language's voice.
                            render();
                        },
                    }, ["fil", "en"].map((code) => el("option", {
                        value: code,
                        selected: editor.language === code,
                        text: app.languageName(code),
                    }))),
                ]),
            ]),
            el("div", {}, [
                el("h4", { className: "mb-1 text-sm font-semibold", text: text.dictationWordsLabel }),
                el("p", { className: "dictation-muted mb-3 text-sm", text: canRecord ? text.dictationEditorHelp : text.dictationEditorHelpNoMic }),
                el("ol", { className: "space-y-2" }, wordRows),
                el("button", {
                    type: "button",
                    className: "dictation-secondary mt-3",
                    "data-focus": "add-word",
                    disabled: editor.words.length >= maxWords,
                    onClick: () => addWord(editor.words.length - 1),
                }, [icon("Plus", "h-4 w-4"), el("span", { text: text.dictationAddWord })]),
            ]),
            el("div", { className: "flex flex-wrap items-center justify-between gap-3 border-t border-zinc-700 pt-4 dictation-divider" }, [
                editor.isNew
                    ? el("span")
                    : el("button", {
                        type: "button",
                        className: "dictation-danger",
                        "data-focus": "delete",
                        onClick: deleteEditorSet,
                    }, [icon("Trash2", "h-4 w-4"), el("span", { text: text.dictationDelete })]),
                el("div", { className: "flex gap-2" }, [
                    el("button", { type: "button", className: "dictation-secondary", "data-focus": "cancel", onClick: cancelEditor, text: text.dictationCancel }),
                    el("button", { type: "submit", className: "dictation-primary", "data-focus": "save", text: text.dictationSave }),
                ]),
            ]),
        ]);
    }

    function renderReaderList(words) {
        const text = app.text();
        return el("details", { className: "dictation-card text-sm" }, [
            el("summary", { className: "cursor-pointer font-semibold", text: text.dictationReaderList }),
            el("p", { className: "dictation-muted mt-2", text: text.dictationReaderListHelp }),
            el("ol", { className: "mt-2 list-decimal space-y-1 pl-6" }, words.map((word) => el("li", { text: word.text }))),
        ]);
    }

    // The Slower setting (remembered on this device): the device voice speaks
    // at 0.6x instead of 0.9x, and recordings play at 3/4 speed.
    function renderSlowerSwitch() {
        const text = app.text();
        return el("label", { className: "dictation-option" }, [
            el("input", {
                type: "checkbox",
                className: "h-4 w-4",
                checked: slowSpeech,
                "data-focus": "slower-setting",
                onChange: (event) => setSlowSpeech(event.target.checked),
            }),
            icon("Snail", "h-4 w-4"),
            el("span", { text: text.dictationSlowerLabel }),
        ]);
    }

    // One dot per word: green when spelled right, amber when missed, an
    // outlined dot for the current word. Long sets get a plain bar instead.
    function renderProgressDots(practice) {
        const { words, answers, index } = practice;
        if (words.length > 30) {
            return el("div", { className: "dictation-bar mt-2", "aria-hidden": "true" }, [
                el("span", { className: "dictation-bar-fill", style: `width: ${Math.round((index / words.length) * 100)}%` }),
            ]);
        }
        return el("ol", { className: "dictation-dots mt-2", "aria-hidden": "true" }, words.map((word, wordIndex) => {
            const answer = answers[wordIndex];
            let dotState = "";
            if (answer) dotState = answer.correct ? " is-correct" : " is-missed";
            // The dot for the word just answered pops as it fills in.
            if (answer && wordIndex === answers.length - 1 && practice.phase === "feedback") dotState += " is-new";
            else if (wordIndex === index) dotState = " is-current";
            return el("li", { className: `dictation-dot${dotState}` });
        }));
    }

    function renderPractice() {
        const text = app.text();
        const practice = state.practice;
        const { set, words } = practice;

        if (practice.phase === "start") {
            const sources = words.map((word) => wordSource(word, set.language));
            const live = sources.filter((source) => source === "live").length;
            const allSpoken = live === 0;
            const instructions = allSpoken
                ? text.dictationStartAudio
                : live === words.length ? text.dictationStartLive : text.dictationStartMixed;
            const noVoice = live > 0 && speech !== null;
            const noVoiceText = set.isSample ? text.dictationNoVoice : text.dictationNoVoiceSet;
            return el("div", { className: "space-y-5" }, [
                el("div", { className: "flex items-center gap-4" }, [
                    setTile(set, "lg"),
                    el("div", { className: "min-w-0" }, [
                        el("h3", { className: "break-words text-xl font-bold", text: set.title }),
                        el("p", {
                            className: "dictation-muted mt-1 text-sm",
                            text: practice.isFullSet
                                ? text.dictationWordCount(words.length)
                                : text.dictationMissedCount(words.length),
                        }),
                    ]),
                ]),
                noVoice && el("p", { className: "dictation-notice text-sm", "data-dictation-no-voice": "", text: noVoiceText(app.languageName(set.language)) }),
                el("p", { className: "text-base", text: instructions }),
                !allSpoken && renderReaderList(words),
                live < words.length && renderSlowerSwitch(),
                allSpoken && words.length > 1 && el("label", { className: "dictation-option" }, [
                    el("input", {
                        type: "checkbox",
                        className: "h-4 w-4",
                        checked: practice.shuffle,
                        "data-focus": "shuffle",
                        onChange: (event) => {
                            practice.shuffle = event.target.checked;
                        },
                    }),
                    el("span", { text: text.dictationShuffle }),
                ]),
                el("div", { className: "dictation-actions" }, [
                    el("button", { type: "button", className: "dictation-primary dictation-big", "data-focus": "start", onClick: startPractice }, [
                        icon("Play", "h-5 w-5"), el("span", { text: text.dictationStart }),
                    ]),
                    el("button", { type: "button", className: "dictation-secondary", "data-focus": "back", onClick: quitPractice, text: text.dictationBackToSets }),
                ]),
            ]);
        }

        const word = words[practice.index];
        const wordHasAudio = wordSource(word, set.language) !== "live";
        const answer = practice.phase === "feedback" ? practice.answers[practice.answers.length - 1] : null;
        const isLast = practice.index === words.length - 1;

        // The feedback area keeps its height so the answer box doesn't jump
        // when "Correct!" appears. Until the word is answered, it holds the
        // hint, so the space is never just empty.
        let feedback = el("div", { className: "dictation-feedback flex min-h-[3.5rem] items-center justify-center text-center", "aria-live": "polite" }, [
            el("p", {
                className: wordHasAudio ? "dictation-muted text-sm" : "text-base",
                text: wordHasAudio ? text.dictationListenAudio : text.dictationListenLive(practice.index + 1),
            }),
        ]);
        if (answer?.correct) {
            const cheers = text.dictationCheers;
            feedback = el("div", { className: "dictation-feedback dictation-correct flex min-h-[3.5rem] items-center justify-center gap-3", "aria-live": "polite" }, [
                el("span", { className: "dictation-star-badge", "aria-hidden": "true" }, icon("Star", "h-6 w-6")),
                el("div", { className: "text-left" }, [
                    el("p", { className: "text-xl font-bold", text: text.dictationCorrect }),
                    el("p", { className: "dictation-cheer text-sm font-semibold", text: cheers[practice.index % cheers.length] }),
                ]),
            ]);
        } else if (answer) {
            feedback = el("div", { className: "dictation-feedback min-h-[3.5rem] text-center", "aria-live": "polite" }, [
                el("p", { className: "dictation-muted text-sm", text: text.dictationIncorrect }),
                el("p", { className: "dictation-answer mt-1 text-2xl font-bold", "aria-label": word.text },
                    markLetters(word.text, answer.typed).map(({ letter, ok }) => el("span", {
                        className: ok ? "" : "dictation-letter-wrong",
                        text: letter,
                    }))),
                el("p", { className: "dictation-muted mt-1 text-sm", text: text.dictationYouTyped(answer.typed) }),
            ]);
        }

        return el("div", { className: "space-y-5" }, [
            el("div", { className: "flex items-center justify-between gap-3" }, [
                el("div", { className: "min-w-0" }, [
                    el("p", { className: "dictation-muted text-sm", id: "dictation-progress", text: text.dictationProgress(practice.index + 1, words.length) }),
                    renderProgressDots(practice),
                ]),
                el("div", { className: "flex items-center gap-2" }, [
                    // Slower: an icon-only toggle (a snail) beside Quit, so it
                    // doesn't compete with Play again.
                    wordHasAudio && el("button", {
                        type: "button",
                        className: `dictation-icon-button dictation-slower${slowSpeech ? " is-on" : ""}`,
                        "aria-pressed": String(slowSpeech),
                        "aria-label": text.dictationSlowerLabel,
                        title: text.dictationSlowerLabel,
                        "data-focus": "slower",
                        onClick: () => {
                            setSlowSpeech(!slowSpeech);
                            render();
                            playCurrentWord();
                            view.querySelector("[data-focus='answer']")?.focus();
                        },
                    }, icon("Snail")),
                    el("button", { type: "button", className: "dictation-secondary", "data-focus": "quit", onClick: quitPractice, text: text.dictationQuit }),
                ]),
            ]),
            el("div", { className: "flex flex-col items-center gap-3 text-center" }, wordHasAudio
                ? [
                    el("button", {
                        type: "button",
                        className: "dictation-play",
                        "data-focus": "play-again",
                        onClick: () => {
                            playCurrentWord();
                            view.querySelector("[data-focus='answer']")?.focus();
                        },
                    }, [icon("Volume2", "h-8 w-8"), el("span", { text: text.dictationPlayAgain })]),
                ]
                : [
                    el("p", { className: "dictation-word-number", "aria-hidden": "true", text: String(practice.index + 1) }),
                ]),
            // Feedback sits above the answer box so a phone keyboard can't cover it.
            feedback,
            el("form", {
                className: "mx-auto flex w-full max-w-md flex-col gap-3",
                novalidate: true,
                onSubmit: (event) => {
                    event.preventDefault();
                    submitAnswer();
                },
            }, [
                el("label", { className: "sr-only", for: "dictation-answer", text: text.dictationAnswerLabel }),
                el("input", {
                    type: "text",
                    id: "dictation-answer",
                    className: `dictation-input dictation-answer-input w-full${answer ? (answer.correct ? " is-correct" : " is-incorrect") : ""}`,
                    value: practice.phase === "feedback" ? answer.typed : practice.input,
                    readOnly: practice.phase === "feedback",
                    maxLength: maxWordLength * 2,
                    autocomplete: "off",
                    autocapitalize: "off",
                    autocorrect: "off",
                    spellcheck: "false",
                    enterkeyhint: "done",
                    "aria-describedby": "dictation-progress",
                    "data-focus": "answer",
                    onInput: (event) => {
                        practice.input = event.target.value;
                    },
                }),
                el("button", { type: "submit", className: "dictation-primary w-full", "data-focus": "submit" },
                    practice.phase === "feedback"
                        ? [el("span", { text: isLast ? text.dictationFinish : text.dictationNext }), icon("ArrowRight", "h-4 w-4")]
                        : [el("span", { text: text.dictationCheck })]),
            ]),
        ]);
    }

    function renderResults() {
        const text = app.text();
        const { set, answers, correctCount } = state.results;
        const missed = answers.filter((answer) => !answer.correct);
        const ratio = answers.length ? correctCount / answers.length : 0;
        const stars = correctCount === 0 ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
        return el("div", { className: "space-y-5" }, [
            el("div", { className: "dictation-results-hero text-center" }, [
                el("div", { className: "dictation-stars", role: "img", "aria-label": text.dictationStars(stars) },
                    [0, 1, 2].map((star) => el("span", { className: `dictation-star${star < stars ? " is-earned" : ""}` }, icon("Star", "h-9 w-9")))),
                el("p", { className: "dictation-headline mt-3 text-2xl font-bold", text: text.dictationHeadline(correctCount, answers.length) }),
                el("p", { className: "dictation-score mt-1 text-lg font-semibold", id: "dictation-score", text: text.dictationScore(correctCount, answers.length) }),
                el("p", { className: "dictation-muted mt-1 text-sm", text: set.title }),
                el("p", { className: "dictation-muted mt-3 text-sm", text: missed.length === 0 ? text.dictationAllCorrect : text.dictationKeepGoing }),
            ]),
            missed.length > 0 && el("div", {}, [
                el("h4", { className: "mb-2 text-sm font-semibold", text: text.dictationMissedHeading }),
                el("ul", { className: "space-y-2 stagger", id: "dictation-missed-list" }, missed.map((answer) => el("li", { className: "dictation-card" }, [
                    el("p", { className: "font-semibold", text: answer.word.text }),
                    el("p", { className: "dictation-muted text-xs", text: text.dictationYouTyped(answer.typed) }),
                ]))),
            ]),
            el("div", { className: "dictation-actions" }, [
                missed.length > 0 && el("button", {
                    type: "button",
                    className: "dictation-primary",
                    "data-focus": "results-primary",
                    onClick: () => openPractice(set, missed.map((answer) => answer.word), false),
                }, [icon("RotateCcw", "h-4 w-4"), el("span", { text: text.dictationPracticeMissed })]),
                el("button", {
                    type: "button",
                    className: missed.length > 0 ? "dictation-secondary" : "dictation-primary",
                    "data-focus": missed.length > 0 ? "again" : "results-primary",
                    onClick: () => openPractice(set),
                    text: text.dictationPracticeAgain,
                }),
                el("button", { type: "button", className: "dictation-secondary", "data-focus": "back", onClick: () => showList(), text: text.dictationBackToSets }),
            ]),
        ]);
    }

    // ---------- Public interface ----------

    // Saved sets are read once when the app starts, not when Dictation is
    // first opened. Opening it then draws the list once, instead of showing
    // "Loading your sets…" and redrawing the whole list a moment later.
    // loadSets catches its own errors, so this never breaks startup.
    const initialLoad = loadSets();

    return {
        async show() {
            render();
            if (!state.loaded) {
                await initialLoad;
                render();
            }
        },
        // Called when the panel is hidden: stop sound and the microphone, but
        // keep the screen so the learner can carry on where they left off.
        hide() {
            clearTimeout(advanceTimer);
            player.pause();
            stopPreview();
            stopRecording();
        },
        updateLanguage() {
            if (!panel.classList.contains("hidden")) render();
        },
    };
}
