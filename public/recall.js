// Recall ("blurting"): study a topic by typing everything you remember, then
// compare it with your notes.
//
// A topic has a title, the learner's notes and a list of key terms. Practice
// shows the notes until the learner is ready, hides them, and lets them type
// freely; checking marks which key terms appear in what they typed (using
// typingCore.findRecalledTerms, which accepts other forms of a word). Missed
// terms can be counted by hand with "I got this". Topics and scores are kept
// in localStorage through app.storage; nothing leaves the device.
//
// app.js creates this with createRecall(app) and passes in:
//   app.text()             current interface strings (language[currentLanguage])
//   app.language()         current interface language code ("en" or "fil")
//   app.languageName(code) display name of a language
//   app.storage            the storage wrapper (get/set), never throws
//   app.commonWords()      Set of everyday words (folded), used to suggest terms
// It returns show(), hide() and updateLanguage().

// eslint-disable-next-line no-unused-vars
function createRecall(app) {
    const storageKey = "de-pindot-recall-topics";
    const maxTopics = 50;
    const maxTitleLength = 60;
    const maxNotesLength = 10000;
    const maxTerms = 40;
    const maxTermLength = 60;
    const maxAttempts = 20;

    // Ready-made topics. Like dictation samples, they live in code and never
    // change; practicing one directly saves no score.
    const sampleTopicData = [
        {
            id: "fil-halaman",
            language: "fil",
            title: "Mga Bahagi ng Halaman",
            notes: "Ang ugat ay kumukuha ng tubig at sustansiya mula sa lupa, at humahawak sa halaman upang hindi ito matumba. "
                + "Ang tangkay ang nagdadala ng tubig at sustansiya mula sa ugat papunta sa mga dahon. "
                + "Sa dahon gumagawa ang halaman ng sarili nitong pagkain gamit ang sikat ng araw, tubig at hangin. "
                + "Ang bulaklak ang tumutulong sa halaman na magparami, at mula rito nabubuo ang bunga. "
                + "Sa loob ng bunga makikita ang buto, na maaaring itanim upang tumubo ang bagong halaman.",
            keyTerms: ["ugat", "tangkay", "dahon", "bulaklak", "bunga", "buto", "sustansiya", "sikat ng araw"],
        },
        {
            id: "fil-anyong-lupa",
            language: "fil",
            title: "Mga Anyong Lupa",
            notes: "Ang bundok ay mataas na anyong lupa. Ang bulkan ay bundok na may bunganga at maaaring pumutok. "
                + "Ang burol ay mas mababa kaysa sa bundok. Ang kapatagan ay malawak at patag na lupa na mainam taniman ng palay. "
                + "Ang talampas ay patag na lupa sa mataas na lugar. Ang lambak ay mababang lupa sa pagitan ng mga bundok. "
                + "Ang tangway ay lupang napaliligiran ng tubig sa tatlong panig, at ang pulo ay lupang napaliligiran ng tubig.",
            keyTerms: ["bundok", "bulkan", "burol", "kapatagan", "talampas", "lambak", "tangway", "pulo"],
        },
        {
            id: "en-water-cycle",
            language: "en",
            title: "The Water Cycle",
            notes: "The water cycle is the continuous movement of water on Earth. "
                + "The sun heats water in oceans, lakes and rivers, and it turns into water vapor through evaporation. "
                + "Plants also release water vapor through their leaves, which is called transpiration. "
                + "As the vapor rises, it cools and turns back into tiny droplets, forming clouds. This is condensation. "
                + "When the droplets join and become heavy, they fall as precipitation, such as rain, snow or hail. "
                + "The water collects in oceans, rivers, lakes and underground as groundwater, and the cycle begins again.",
            keyTerms: ["evaporation", "water vapor", "transpiration", "condensation", "clouds", "precipitation", "groundwater"],
        },
        {
            id: "en-solar-system",
            language: "en",
            title: "The Solar System",
            notes: "The Solar System is made up of the Sun and everything that orbits it. "
                + "There are eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. "
                + "Mercury is the closest planet to the Sun, and Jupiter is the largest. "
                + "Earth is the only planet known to have life. "
                + "The four inner planets are rocky, while the four outer planets are giants made mostly of gas or ice. "
                + "Many planets have moons, and the asteroid belt lies between Mars and Jupiter.",
            keyTerms: ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "orbit", "asteroid belt"],
        },
    ];
    const sampleTopics = sampleTopicData.map((sample) => ({
        ...sample,
        id: `sample-${sample.id}`,
        isSample: true,
        attempts: [],
    }));

    const panel = document.getElementById("recall-panel");
    const view = document.getElementById("recall-view");
    const statusMessage = document.getElementById("recall-status");

    const state = {
        screen: "list", // list | editor | practice | results
        topics: loadTopics(),
        editor: null,
        practice: null,
        results: null,
    };
    let suggestTimer = null;
    let lastRenderedScreen = null;
    let clockTimer = null;

    // ---------- Helpers ----------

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

    function icon(name, className = "h-4 w-4") {
        const iconNode = window.lucide?.icons?.[name];
        if (!iconNode) return el("span", { "aria-hidden": "true" });
        const svg = window.lucide.createElement(iconNode);
        svg.setAttribute("class", className);
        svg.setAttribute("aria-hidden", "true");
        return svg;
    }

    function newId() {
        return globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function setStatus(message = "", isError = false) {
        statusMessage.textContent = message;
        statusMessage.classList.toggle("recall-error", isError);
        statusMessage.classList.toggle("hidden", message === "");
    }

    function formatTime(seconds) {
        const whole = Math.max(0, Math.floor(seconds));
        return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
    }

    function sameTerm(a, b) {
        return typingCore.foldText(a).trim() === typingCore.foldText(b).trim();
    }

    // ---------- Storage ----------

    function isValidTopic(topic) {
        return topic !== null
            && typeof topic === "object"
            && typeof topic.id === "string"
            && topic.id.length > 0
            && typeof topic.title === "string"
            && topic.title.trim().length > 0
            && topic.title.length <= maxTitleLength
            && ["en", "fil"].includes(topic.language)
            && typeof topic.notes === "string"
            && topic.notes.trim().length > 0
            && topic.notes.length <= maxNotesLength
            && Array.isArray(topic.keyTerms)
            && topic.keyTerms.length > 0
            && topic.keyTerms.length <= maxTerms
            && topic.keyTerms.every((term) => typeof term === "string" && term.trim().length > 0 && term.length <= maxTermLength)
            && Array.isArray(topic.attempts)
            && topic.attempts.every((attempt) => attempt !== null
                && typeof attempt === "object"
                && Number.isInteger(attempt.recalled)
                && Number.isInteger(attempt.total)
                && attempt.recalled >= 0
                && attempt.recalled <= attempt.total);
    }

    function loadTopics() {
        const stored = app.storage.get(storageKey);
        if (!stored) return [];
        try {
            const parsed = JSON.parse(stored);
            if (!Array.isArray(parsed)) return [];
            const valid = parsed.filter(isValidTopic);
            if (valid.length !== parsed.length) console.warn("Invalid saved recall topics were ignored.");
            return valid.sort((a, b) => b.updatedAt - a.updatedAt);
        } catch (error) {
            console.error("Could not load recall topics:", error);
            return [];
        }
    }

    function saveTopics(topics) {
        return app.storage.set(storageKey, JSON.stringify(topics));
    }

    function upsertTopic(topic) {
        const topics = [topic, ...state.topics.filter((candidate) => candidate.id !== topic.id)];
        if (!saveTopics(topics)) return false;
        state.topics = topics;
        return true;
    }

    // ---------- Navigation ----------

    function render() {
        clearInterval(clockTimer);
        let content;
        if (state.screen === "editor" && state.editor) content = renderEditor();
        else if (state.screen === "practice" && state.practice) content = renderPractice();
        else if (state.screen === "results" && state.results) content = renderResults();
        else content = renderList();
        // Animate only when the screen changes (or practice moves from
        // reading to writing), not on every re-render.
        const screenKey = state.screen === "practice" ? `practice-${state.practice?.phase}` : state.screen;
        if (screenKey !== lastRenderedScreen) content.classList.add("screen-enter");
        lastRenderedScreen = screenKey;
        view.replaceChildren(content);
        panel.classList.toggle("is-practicing", state.screen === "practice" && state.practice?.phase === "writing");
        if (state.screen === "practice" && state.practice?.phase === "writing") startClock();
    }

    function focus(key) {
        view.querySelector(`[data-focus='${key}']`)?.focus();
    }

    function showList(message = "") {
        state.screen = "list";
        state.editor = null;
        state.practice = null;
        state.results = null;
        setStatus(message);
        render();
        focus("new-topic");
    }

    // ---------- List ----------

    function lastScoreText(topic) {
        const last = topic.attempts[topic.attempts.length - 1];
        return last ? app.text().recallLastScore(last.recalled, last.total) : null;
    }

    function renderTopicItem(topic) {
        const text = app.text();
        const details = [app.languageName(topic.language), text.recallTermCount(topic.keyTerms.length), lastScoreText(topic)].filter(Boolean);
        return el("li", { className: "recall-card flex flex-wrap items-center justify-between gap-3", "data-topic-id": topic.id }, [
            el("div", { className: "min-w-0" }, [
                el("p", { className: "break-words font-semibold", text: topic.title }),
                el("p", { className: "recall-muted mt-1 text-xs", text: details.join(" · ") }),
            ]),
            el("div", { className: "flex items-center gap-2" }, [
                el("button", {
                    type: "button",
                    className: "dictation-secondary",
                    "aria-label": text.recallEditTopic(topic.title),
                    onClick: () => openEditor(topic),
                }, [icon("Pencil"), el("span", { text: text.dictationEdit })]),
                el("button", {
                    type: "button",
                    className: "dictation-primary",
                    "aria-label": text.recallPracticeTopic(topic.title),
                    onClick: () => openPractice(topic),
                }, [icon("Play"), el("span", { text: text.dictationPractice })]),
            ]),
        ]);
    }

    function renderSampleItem(sample) {
        const text = app.text();
        return el("li", { className: "recall-card flex items-center justify-between gap-3", "data-sample-id": sample.id }, [
            el("div", { className: "min-w-0" }, [
                el("p", { className: "break-words font-semibold", text: sample.title }),
                el("p", { className: "recall-muted mt-1 text-xs", text: text.recallTermCount(sample.keyTerms.length) }),
            ]),
            el("div", { className: "flex shrink-0 items-center gap-2" }, [
                el("button", {
                    type: "button",
                    className: "dictation-secondary dictation-square-phone",
                    "aria-label": text.recallAddSampleLabel(sample.title),
                    title: text.recallAddSampleLabel(sample.title),
                    onClick: () => addSample(sample),
                }, [icon("Plus"), el("span", { className: "hidden sm:inline", text: text.dictationAddSample })]),
                el("button", {
                    type: "button",
                    className: "dictation-primary dictation-square",
                    "aria-label": text.recallPracticeSample(sample.title),
                    title: text.recallPracticeSample(sample.title),
                    onClick: () => openPractice(sample),
                }, icon("Play")),
            ]),
        ]);
    }

    function renderList() {
        const text = app.text();
        const current = app.language();
        const other = current === "fil" ? "en" : "fil";
        const otherSamples = sampleTopics.filter((sample) => sample.language === other);
        return el("div", {}, [
            el("div", { className: "mb-4 flex flex-wrap items-center justify-between gap-3" }, [
                el("h3", { className: "text-lg font-semibold", text: text.recallTopicsHeading }),
                el("button", {
                    type: "button",
                    className: "dictation-primary",
                    "data-focus": "new-topic",
                    onClick: () => openEditor(null),
                }, [icon("Plus"), el("span", { text: text.recallNewTopic })]),
            ]),
            state.topics.length === 0
                ? el("p", { className: "recall-card recall-muted text-sm", text: text.recallEmpty })
                : el("ul", { className: "space-y-3 stagger" }, state.topics.map(renderTopicItem)),
            el("section", { className: "mt-8", "aria-labelledby": "recall-samples-heading" }, [
                el("h3", { id: "recall-samples-heading", className: "text-lg font-semibold", text: text.recallSamplesHeading }),
                el("p", { className: "recall-muted mb-4 mt-1 text-sm", text: text.recallSamplesHelp }),
                el("ul", { className: "space-y-3 stagger" }, sampleTopics.filter((sample) => sample.language === current).map(renderSampleItem)),
                el("details", { className: "mt-3" }, [
                    el("summary", { className: "cursor-pointer py-2 text-sm font-semibold", text: text.recallOtherSamples(app.languageName(other), otherSamples.length) }),
                    el("ul", { className: "mt-2 space-y-3 stagger" }, otherSamples.map(renderSampleItem)),
                ]),
            ]),
        ]);
    }

    function addSample(sample) {
        const text = app.text();
        if (state.topics.length >= maxTopics) {
            setStatus(text.recallTopicLimit, true);
            return;
        }
        const now = Date.now();
        const topic = {
            id: newId(),
            title: sample.title,
            language: sample.language,
            notes: sample.notes,
            keyTerms: [...sample.keyTerms],
            attempts: [],
            createdAt: now,
            updatedAt: now,
        };
        if (!upsertTopic(topic)) {
            setStatus(text.recallStorageError, true);
            return;
        }
        showList(text.recallSampleAdded(topic.title));
    }

    // ---------- Editor ----------

    function openEditor(topic) {
        state.editor = topic
            ? { ...topic, keyTerms: [...topic.keyTerms], isNew: false }
            : { id: newId(), isNew: true, title: "", language: app.language(), notes: "", keyTerms: [], attempts: [], createdAt: Date.now() };
        state.editor.candidates = [];
        refreshCandidates({ preselect: state.editor.isNew });
        state.screen = "editor";
        setStatus();
        render();
        focus("title");
    }

    // Recomputes suggested terms from the notes. Selected terms always stay
    // listed; for a new topic, the strongest suggestions start selected.
    function refreshCandidates({ preselect = false } = {}) {
        const editor = state.editor;
        const { candidates, suggested } = typingCore.suggestKeyTerms(editor.notes, app.commonWords(), { maxCandidates: 30 });
        if (preselect && editor.keyTerms.length === 0) editor.keyTerms = suggested.slice(0, maxTerms);
        const extra = editor.keyTerms.filter((term) => !candidates.some((candidate) => sameTerm(candidate, term)));
        editor.candidates = [...extra, ...candidates];
    }

    function toggleTerm(term) {
        const editor = state.editor;
        const index = editor.keyTerms.findIndex((selected) => sameTerm(selected, term));
        if (index >= 0) {
            editor.keyTerms.splice(index, 1);
        } else if (editor.keyTerms.length >= maxTerms) {
            setStatus(app.text().recallTooManyTerms(maxTerms), true);
            return;
        } else {
            editor.keyTerms.push(term);
        }
        renderTermChips();
    }

    function addCustomTerm(input) {
        const text = app.text();
        const term = typingCore.normalizeTypable(input.value).trim().replace(/\s+/g, " ").slice(0, maxTermLength);
        if (!term || typingCore.tokenize(term).length === 0) return;
        const editor = state.editor;
        if (!editor.keyTerms.some((selected) => sameTerm(selected, term))) {
            if (editor.keyTerms.length >= maxTerms) {
                setStatus(text.recallTooManyTerms(maxTerms), true);
                return;
            }
            editor.keyTerms.push(term);
        }
        if (!editor.candidates.some((candidate) => sameTerm(candidate, term))) editor.candidates.unshift(term);
        input.value = "";
        renderTermChips();
        input.focus();
    }

    // Only the chip list is redrawn while editing, so the notes box keeps
    // its focus and cursor.
    function renderTermChips() {
        const holder = view.querySelector("#recall-term-chips");
        if (!holder) return;
        holder.replaceChildren(...buildTermChips());
        const count = view.querySelector("#recall-term-count");
        if (count) count.textContent = app.text().recallSelectedCount(state.editor.keyTerms.length);
    }

    function buildTermChips() {
        const text = app.text();
        const editor = state.editor;
        if (editor.candidates.length === 0) {
            return [el("p", { className: "recall-muted text-sm", text: text.recallTermsEmpty })];
        }
        return editor.candidates.map((term) => {
            const selected = editor.keyTerms.some((chosen) => sameTerm(chosen, term));
            return el("button", {
                type: "button",
                className: `recall-chip${selected ? " is-selected" : ""}`,
                "aria-pressed": String(selected),
                onClick: () => toggleTerm(term),
            }, [selected ? icon("Check", "h-3.5 w-3.5") : null, el("span", { text: term })]);
        });
    }

    function renderEditor() {
        const text = app.text();
        const editor = state.editor;
        const addInput = el("input", {
            type: "text",
            id: "recall-add-term",
            className: "dictation-input min-w-0 flex-1",
            maxLength: maxTermLength,
            autocomplete: "off",
            "aria-label": text.recallAddTermLabel,
            placeholder: text.recallAddTermLabel,
            onKeydown: (event) => {
                if (event.key === "Enter" && !event.isComposing) {
                    event.preventDefault();
                    addCustomTerm(event.target);
                }
            },
        });
        return el("form", {
            className: "space-y-5",
            novalidate: true,
            onSubmit: (event) => {
                event.preventDefault();
                saveEditor();
            },
        }, [
            el("h3", { className: "text-lg font-semibold", text: editor.isNew ? text.recallEditorNew : text.recallEditorEdit }),
            el("div", { className: "grid gap-4 sm:grid-cols-[1fr_auto]" }, [
                el("label", { className: "block text-sm" }, [
                    el("span", { className: "recall-muted mb-1 block", text: text.recallTitleLabel }),
                    el("input", {
                        type: "text",
                        id: "recall-title-input",
                        className: "dictation-input w-full",
                        value: editor.title,
                        maxLength: maxTitleLength,
                        placeholder: text.recallTitlePlaceholder,
                        autocomplete: "off",
                        "data-focus": "title",
                        onInput: (event) => {
                            editor.title = event.target.value;
                        },
                    }),
                ]),
                el("label", { className: "block text-sm" }, [
                    el("span", { className: "recall-muted mb-1 block", text: text.dictationLanguageLabel }),
                    el("select", {
                        id: "recall-language-select",
                        className: "dictation-input w-full",
                        onChange: (event) => {
                            editor.language = event.target.value === "en" ? "en" : "fil";
                        },
                    }, ["fil", "en"].map((code) => el("option", { value: code, selected: editor.language === code, text: app.languageName(code) }))),
                ]),
            ]),
            el("label", { className: "block text-sm" }, [
                el("span", { className: "mb-1 block font-semibold", text: text.recallNotesLabel }),
                el("span", { className: "recall-muted mb-2 block", text: text.recallNotesHelp }),
                el("textarea", {
                    id: "recall-notes-input",
                    className: "dictation-input w-full",
                    rows: "8",
                    maxLength: maxNotesLength,
                    value: editor.notes,
                    onInput: (event) => {
                        editor.notes = event.target.value;
                        clearTimeout(suggestTimer);
                        suggestTimer = setTimeout(() => {
                            refreshCandidates({ preselect: editor.isNew && editor.keyTerms.length === 0 });
                            renderTermChips();
                        }, 400);
                    },
                }),
            ]),
            el("div", {}, [
                el("div", { className: "mb-1 flex flex-wrap items-baseline justify-between gap-2" }, [
                    el("h4", { className: "text-sm font-semibold", text: text.recallTermsLabel }),
                    el("span", { id: "recall-term-count", className: "recall-muted text-xs", "aria-live": "polite", text: text.recallSelectedCount(editor.keyTerms.length) }),
                ]),
                el("p", { className: "recall-muted mb-3 text-sm", text: text.recallTermsHelp }),
                el("div", { id: "recall-term-chips", className: "flex flex-wrap gap-2" }, buildTermChips()),
                el("div", { className: "mt-3 flex gap-2" }, [
                    addInput,
                    el("button", { type: "button", className: "dictation-secondary", onClick: () => addCustomTerm(addInput) }, [icon("Plus"), el("span", { text: text.dictationAddSample })]),
                ]),
            ]),
            el("div", { className: "flex flex-wrap items-center justify-between gap-3 border-t border-zinc-700 pt-4 dictation-divider" }, [
                editor.isNew
                    ? el("span")
                    : el("button", { type: "button", className: "dictation-danger", onClick: deleteEditorTopic }, [icon("Trash2"), el("span", { text: text.recallDelete })]),
                el("div", { className: "flex gap-2" }, [
                    el("button", { type: "button", className: "dictation-secondary", onClick: () => showList(), text: text.dictationCancel }),
                    el("button", { type: "submit", className: "dictation-primary", text: text.dictationSave }),
                ]),
            ]),
        ]);
    }

    function saveEditor() {
        const text = app.text();
        const editor = state.editor;
        const title = editor.title.trim();
        const notes = typingCore.normalizeTypable(editor.notes).trim();
        if (!title) {
            setStatus(text.recallNeedTitle, true);
            focus("title");
            return;
        }
        if (!notes) {
            setStatus(text.recallNeedNotes, true);
            view.querySelector("#recall-notes-input")?.focus();
            return;
        }
        if (editor.keyTerms.length === 0) {
            setStatus(text.recallNeedTerms, true);
            view.querySelector("#recall-add-term")?.focus();
            return;
        }
        if (editor.isNew && state.topics.length >= maxTopics) {
            setStatus(text.recallTopicLimit, true);
            return;
        }
        const topic = {
            id: editor.id,
            title: title.slice(0, maxTitleLength),
            language: editor.language,
            notes: notes.slice(0, maxNotesLength),
            keyTerms: editor.keyTerms.slice(0, maxTerms),
            attempts: editor.attempts,
            createdAt: editor.createdAt,
            updatedAt: Date.now(),
        };
        if (!upsertTopic(topic)) {
            setStatus(text.recallStorageError, true);
            return;
        }
        showList(text.recallSaved(topic.title));
    }

    function deleteEditorTopic() {
        const text = app.text();
        const editor = state.editor;
        if (!editor || editor.isNew || !window.confirm(text.recallDeleteConfirm(editor.title.trim()))) return;
        const topics = state.topics.filter((topic) => topic.id !== editor.id);
        if (!saveTopics(topics)) {
            setStatus(text.recallStorageError, true);
            return;
        }
        state.topics = topics;
        showList(text.recallDeleted);
    }

    // ---------- Practice ----------

    function openPractice(topic) {
        state.practice = { topic, phase: "reading", answer: "", startedAt: null };
        state.results = null;
        state.screen = "practice";
        setStatus();
        render();
        focus("start");
    }

    function startWriting() {
        state.practice.phase = "writing";
        state.practice.startedAt = null;
        render();
        focus("answer");
    }

    function elapsed(practice) {
        return practice.startedAt === null ? 0 : (performance.now() - practice.startedAt) / 1000;
    }

    function wordCount(textValue) {
        return typingCore.splitWords(textValue).length;
    }

    function updateStats() {
        const stats = view.querySelector("#recall-stats");
        if (stats && state.practice) {
            stats.textContent = app.text().recallStats(wordCount(state.practice.answer), formatTime(elapsed(state.practice)));
        }
    }

    function startClock() {
        clearInterval(clockTimer);
        clockTimer = setInterval(updateStats, 1000);
    }

    // Shows the notes with key terms highlighted; with a result, recalled
    // terms are marked as found and the rest as missed. A multi-word term is
    // highlighted only where its words appear together ("water vapor", not
    // every "water").
    function renderNotes(topic, recalledTerms = null) {
        const pattern = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
        const tokens = [...topic.notes.matchAll(pattern)].map((match) => ({
            start: match.index,
            end: match.index + match[0].length,
            folded: typingCore.foldText(match[0]),
            status: null,
        }));
        for (const term of topic.keyTerms) {
            const words = typingCore.tokenize(term);
            if (words.length === 0) continue;
            const status = !recalledTerms ? "term" : recalledTerms.some((found) => sameTerm(found, term)) ? "found" : "missed";
            for (let i = 0; i + words.length <= tokens.length; i++) {
                if (words.every((word, offset) => typingCore.wordsMatch(word, tokens[i + offset].folded))) {
                    for (let offset = 0; offset < words.length; offset++) tokens[i + offset].status ??= status;
                }
            }
        }
        const parts = [];
        let last = 0;
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            if (!token.status) continue;
            // Join consecutive tokens of the same status (with the space
            // between them) into one highlight.
            let j = i;
            while (j + 1 < tokens.length && tokens[j + 1].status === token.status && /^\s+$/.test(topic.notes.slice(tokens[j].end, tokens[j + 1].start))) j++;
            if (token.start > last) parts.push(document.createTextNode(topic.notes.slice(last, token.start)));
            parts.push(el("mark", { className: `recall-mark is-${token.status}`, text: topic.notes.slice(token.start, tokens[j].end) }));
            last = tokens[j].end;
            i = j;
        }
        if (last < topic.notes.length) parts.push(document.createTextNode(topic.notes.slice(last)));
        return el("div", { className: "recall-notes whitespace-pre-wrap break-words text-sm leading-relaxed" }, parts);
    }

    function renderPractice() {
        const text = app.text();
        const practice = state.practice;
        const { topic } = practice;
        if (practice.phase === "reading") {
            return el("div", { className: "space-y-5" }, [
                el("div", {}, [
                    el("h3", { className: "break-words text-lg font-semibold", text: topic.title }),
                    el("p", { className: "recall-muted mt-1 text-sm", text: text.recallReadFirst }),
                ]),
                el("div", { className: "recall-card" }, renderNotes(topic)),
                el("div", { className: "flex flex-wrap gap-2" }, [
                    el("button", { type: "button", className: "dictation-primary", "data-focus": "start", onClick: startWriting }, [icon("EyeOff"), el("span", { text: text.recallStart })]),
                    el("button", { type: "button", className: "dictation-secondary", onClick: () => showList(), text: text.recallBackToTopics }),
                ]),
            ]);
        }
        return el("form", {
            className: "space-y-4",
            novalidate: true,
            onSubmit: (event) => {
                event.preventDefault();
                checkAnswer();
            },
        }, [
            el("div", {}, [
                el("h3", { className: "break-words text-lg font-semibold", text: topic.title }),
                el("p", { className: "mt-1 text-sm", text: text.recallPrompt(topic.keyTerms.length) }),
            ]),
            el("label", { className: "sr-only", for: "recall-answer", text: text.recallAnswerLabel }),
            el("textarea", {
                id: "recall-answer",
                className: "dictation-input recall-answer w-full",
                rows: "10",
                maxLength: maxNotesLength,
                placeholder: text.recallAnswerPlaceholder,
                value: practice.answer,
                "data-focus": "answer",
                onInput: (event) => {
                    practice.answer = event.target.value;
                    if (practice.startedAt === null && practice.answer.trim()) practice.startedAt = performance.now();
                    updateStats();
                },
            }),
            el("div", { className: "flex flex-wrap items-center justify-between gap-3" }, [
                el("p", { id: "recall-stats", className: "recall-muted text-sm", "aria-live": "off", text: text.recallStats(wordCount(practice.answer), formatTime(elapsed(practice))) }),
                el("div", { className: "flex gap-2" }, [
                    el("button", { type: "button", className: "dictation-secondary", onClick: () => showList(), text: text.dictationQuit }),
                    el("button", { type: "submit", className: "dictation-primary", text: text.recallCheck }),
                ]),
            ]),
        ]);
    }

    function checkAnswer() {
        const text = app.text();
        const practice = state.practice;
        if (!practice.answer.trim()) {
            setStatus(text.recallNeedAnswer, true);
            focus("answer");
            return;
        }
        clearInterval(clockTimer);
        const { recalled, missed } = typingCore.findRecalledTerms(practice.topic.keyTerms, practice.answer);
        const attempt = {
            at: Date.now(),
            recalled: recalled.length,
            total: practice.topic.keyTerms.length,
            seconds: Math.round(elapsed(practice)),
            words: wordCount(practice.answer),
        };
        state.results = { topic: practice.topic, answer: practice.answer, recalled, missed, attempt };
        state.practice = null;
        state.screen = "results";
        saveAttempt();
        setStatus();
        render();
        focus("results-primary");
    }

    // Records (or updates, after "I got this") the latest attempt on a saved
    // topic. Samples practiced directly keep no scores.
    function saveAttempt() {
        const { topic, attempt } = state.results;
        if (topic.isSample) return;
        const stored = state.topics.find((candidate) => candidate.id === topic.id);
        if (!stored) return;
        const attempts = stored.attempts.filter((existing) => existing.at !== attempt.at);
        stored.attempts = [...attempts, { ...attempt }].slice(-maxAttempts);
        if (!saveTopics(state.topics)) setStatus(app.text().recallStorageError, true);
        state.results.topic = stored;
    }

    function countAsRecalled(term) {
        const results = state.results;
        results.missed = results.missed.filter((missed) => missed !== term);
        results.recalled = [...results.recalled, term];
        results.attempt.recalled = results.recalled.length;
        saveAttempt();
        render();
        focus(results.missed.length > 0 ? "missed-0" : "results-primary");
    }

    function renderResults() {
        const text = app.text();
        const { topic, answer, recalled, missed, attempt } = state.results;
        const history = topic.isSample ? [] : topic.attempts.map((past) => `${past.recalled}/${past.total}`);
        return el("div", { className: "space-y-5" }, [
            el("div", {}, [
                el("h3", { className: "break-words text-lg font-semibold", text: topic.title }),
                el("p", { id: "recall-score", className: "recall-score mt-2 text-2xl font-bold", text: text.recallScore(recalled.length, attempt.total) }),
                el("p", { className: "recall-muted mt-1 text-sm", text: missed.length === 0 ? text.recallAllFound : text.recallKeepGoing }),
                el("p", { className: "recall-muted mt-1 text-sm", text: text.recallStats(attempt.words, formatTime(attempt.seconds)) }),
                history.length > 1 ? el("p", { id: "recall-history", className: "recall-muted mt-1 text-sm", text: text.recallHistory(history.join(" → ")) }) : null,
            ]),
            el("div", { className: "grid gap-4 sm:grid-cols-2" }, [
                el("div", {}, [
                    el("h4", { className: "mb-2 text-sm font-semibold", text: text.recallFoundHeading }),
                    recalled.length === 0
                        ? el("p", { className: "recall-muted text-sm", text: "—" })
                        : el("ul", { id: "recall-found", className: "flex flex-wrap gap-2 stagger" }, recalled.map((term) => el("li", { className: "recall-chip is-found" }, [icon("Check", "h-3.5 w-3.5"), el("span", { text: term })]))),
                ]),
                el("div", {}, [
                    el("h4", { className: "mb-2 text-sm font-semibold", text: text.recallMissedHeading }),
                    missed.length === 0
                        ? el("p", { className: "recall-muted text-sm", text: "—" })
                        : el("ul", { id: "recall-missed", className: "space-y-2 stagger" }, missed.map((term, index) => el("li", { className: "flex flex-wrap items-center justify-between gap-2" }, [
                            el("span", { className: "recall-chip is-missed", text: term }),
                            el("button", {
                                type: "button",
                                className: "recall-got-it",
                                "data-focus": `missed-${index}`,
                                "aria-label": text.recallGotItLabel(term),
                                onClick: () => countAsRecalled(term),
                                text: text.recallGotIt,
                            }),
                        ]))),
                ]),
            ]),
            el("div", { className: "grid gap-4 sm:grid-cols-2" }, [
                el("div", {}, [
                    el("h4", { className: "mb-2 text-sm font-semibold", text: text.recallNotesHeading }),
                    el("div", { className: "recall-card" }, renderNotes(topic, recalled)),
                ]),
                el("div", {}, [
                    el("h4", { className: "mb-2 text-sm font-semibold", text: text.recallAnswerHeading }),
                    el("div", { className: "recall-card whitespace-pre-wrap break-words text-sm leading-relaxed", text: answer }),
                ]),
            ]),
            el("div", { className: "flex flex-wrap gap-2" }, [
                el("button", { type: "button", className: "dictation-primary", "data-focus": "results-primary", onClick: () => openPractice(topic) }, [icon("RotateCcw"), el("span", { text: text.recallTryAgain })]),
                el("button", { type: "button", className: "dictation-secondary", onClick: () => showList(), text: text.recallBackToTopics }),
            ]),
        ]);
    }

    return {
        show() {
            render();
        },
        // Keep the screen (and anything typed) so the learner can come back to it.
        hide() {
            clearInterval(clockTimer);
            clearTimeout(suggestTimer);
        },
        updateLanguage() {
            if (!panel.classList.contains("hidden")) render();
        },
    };
}
