// Pure typing rules and metrics, with no DOM access, so they can be unit
// tested in Node (tests/unit) as well as used by app.js and dictation.js.
//
// Metrics follow the usual typing-test conventions:
// - WPM      = net correct characters, including the spaces between correctly
//              typed words, divided by 5, per minute. Letters that are typed
//              correctly and then deleted do not count.
// - Raw WPM  = every character key press, including spaces and mistakes,
//              divided by 5, per minute.
// - Accuracy = correct key presses / all key presses, rounded down, so a
//              single mistake never shows as 100%.
(function (root) {
    "use strict";

    const minimumSeconds = 1;

    function perMinute(characters, seconds) {
        if (!(seconds > 0) || !(characters > 0)) return 0;
        return Math.round((characters / 5) / (Math.max(seconds, minimumSeconds) / 60));
    }

    function computeWpm(netCorrectCharacters, seconds) {
        return perMinute(netCorrectCharacters, seconds);
    }

    function computeRawWpm(keyPresses, seconds) {
        return perMinute(keyPresses, seconds);
    }

    function computeAccuracy(correctKeyPresses, keyPresses) {
        if (!(keyPresses > 0)) return 100;
        return Math.floor((Math.max(0, correctKeyPresses) / keyPresses) * 100);
    }

    // Characters a normal keyboard can't type are replaced with ones it can,
    // so passages pasted from Word, Docs or PDFs (and iOS "smart punctuation")
    // can be typed without forced errors.
    const typableReplacements = [
        [/[‘’‚‛′ʼ]/g, "'"],
        [/[“”„‟″]/g, "\""],
        [/[‐‑‒–—―−]/g, "-"],
        [/…/g, "..."],
        [/[   ]/g, " "],
    ];

    function normalizeTypable(text) {
        let result = String(text).normalize("NFC");
        for (const [pattern, replacement] of typableReplacements) {
            result = result.replace(pattern, replacement);
        }
        return result;
    }

    // A word-list entry: letters from any alphabet (including ñ and accented
    // vowels), optionally joined by hyphens, such as "araw-araw".
    const wordPattern = /^[\p{L}\p{M}]+(?:-[\p{L}\p{M}]+)*$/u;

    function isValidListWord(word) {
        return typeof word === "string" && word.length <= 40 && wordPattern.test(word);
    }

    // Returns a cleaned copy of a word-list payload, or null if it is unusable.
    // Invalid entries are dropped rather than rejecting the whole list.
    function sanitizeWordList(payload, expectedLanguage, maxWords = 10000) {
        if (payload === null
            || typeof payload !== "object"
            || payload.language !== expectedLanguage
            || !Number.isInteger(payload.version)
            || payload.version <= 0
            || !Array.isArray(payload.words)) {
            return null;
        }
        const words = [...new Set(payload.words
            .filter(isValidListWord)
            .map((word) => word.normalize("NFC")))]
            .slice(0, maxWords);
        if (words.length === 0) return null;
        return { language: payload.language, version: payload.version, words };
    }

    function splitWords(text) {
        return String(text).trim().split(/\s+/).filter(Boolean);
    }

    // ---------- Recall (blurting): finding key terms in free text ----------

    // Lowercase, without accents (so "nino" matches "niño"), with curly
    // quotes and dashes made plain.
    function foldText(text) {
        return normalizeTypable(text)
            .normalize("NFD")
            .replace(/\p{M}/gu, "")
            .toLowerCase();
    }

    // Words in a text: letters and digits, optionally joined by hyphens.
    function tokenize(text) {
        return foldText(text).match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) || [];
    }

    // Common short words that are never key terms.
    const stopWords = new Set(`
        about after again also among another apart around because been before being between both
        called could does doing done down during each else even every from have having here into
        itself just known like made make many more most much must only onto other ours over same
        should since some such than that their them then there these they this those through
        under until upon used uses using very were what when where which while will with within
        without would your yours
        aking akin amin aming anong atin ating bawat dahil dapat dito diyan doon ganito ganoon
        ganyan gaya habang hanggang hindi ibang ilang inyo inyong isang itong iyan iyon kaniya
        kaniyang kanila kanilang kanya kanyang kapag katulad kaya kung lahat lamang maaari
        maaaring marami mayroon meron mula naman namin nang natin ngayon ngunit nila nito niya
        niyang noon para pero puwede rito roon saka samantala sapagkat sarili sariling siya
        subalit tayo tulad tungkol upang wala
    `.trim().split(/\s+/));

    const filipinoPrefixes = ["ipag", "ipa", "mag", "nag", "pag", "ika", "ma", "na", "pa", "ka", "i"];

    // Plausible base forms of a folded word, used to match different forms of
    // the same word ("planets" ~ "planet", "kumain" ~ "kain" ~ "kakain").
    function wordVariants(word) {
        const variants = new Set([word]);
        const add = (form) => {
            if (form.length >= 3) variants.add(form);
        };
        for (const form of [...variants]) {
            if (form.endsWith("ies")) add(`${form.slice(0, -3)}y`);
            if (form.endsWith("es")) add(form.slice(0, -2));
            if (form.endsWith("s") && !form.endsWith("ss")) add(form.slice(0, -1));
            if (form.endsWith("ed")) {
                add(form.slice(0, -2)); // melted -> melt
                add(form.slice(0, -1)); // evaporated -> evaporate
            }
            if (form.endsWith("ing")) {
                add(form.slice(0, -3)); // melting -> melt
                add(`${form.slice(0, -3)}e`); // making -> make
            }
        }
        for (const form of [...variants]) {
            const unhyphenated = form.replace(/-/g, "");
            add(unhyphenated);
            // Infixes -um- and -in- after the first consonant: kumain, kinain -> kain.
            const infix = unhyphenated.match(/^([^aeiou])(um|in)([aeiou].*)$/);
            if (infix) add(infix[1] + infix[3]);
            // Repeated first syllable: kakain -> kain, lalakad -> lakad.
            const repeated = unhyphenated.match(/^([^aeiou]?[aeiou])\1(.+)$/);
            if (repeated) add(repeated[1] + repeated[2]);
            for (const prefix of filipinoPrefixes) {
                if (unhyphenated.startsWith(prefix) && unhyphenated.length - prefix.length >= 3) {
                    add(unhyphenated.slice(prefix.length));
                }
            }
        }
        return variants;
    }

    // Long words sharing most of their beginning are forms of the same word
    // ("evaporates" ~ "evaporation", "condense" ~ "condensation"), while
    // "planet" and "plant", or "transpiration" and "transportation", are not.
    function shareStem(a, b) {
        const shorter = Math.min(a.length, b.length);
        if (shorter < 6) return false;
        let common = 0;
        while (common < shorter && a[common] === b[common]) common++;
        return common >= 6 && common >= shorter * 0.75;
    }

    function wordsMatch(a, b) {
        if (a === b) return true;
        const variantsA = wordVariants(a);
        for (const variant of wordVariants(b)) {
            if (variantsA.has(variant)) return true;
        }
        return shareStem(a, b);
    }

    // A key term (one or more words) counts as recalled when every word of it
    // appears in the answer, in any form wordsMatch accepts.
    function findRecalledTerms(keyTerms, answer) {
        const answerWords = [...new Set(tokenize(answer))];
        const recalled = [];
        const missed = [];
        for (const term of keyTerms) {
            const termWords = tokenize(term);
            const found = termWords.length > 0
                && termWords.every((termWord) => answerWords.some((word) => wordsMatch(termWord, word)));
            (found ? recalled : missed).push(term);
        }
        return { recalled, missed };
    }

    // Suggests key terms from notes: words of 4+ letters that aren't stop
    // words, uncommon words (not in the everyday word lists) first, then by
    // how often they appear. Returns { candidates, suggested }.
    function suggestKeyTerms(notes, commonWords = new Set(), { maxCandidates = 60, maxSuggested = 12 } = {}) {
        const surfaceForms = new Map();
        const counts = new Map();
        const order = [];
        const pattern = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
        const text = normalizeTypable(notes);
        for (const match of text.matchAll(pattern)) {
            const original = match[0];
            const folded = foldText(original);
            if (folded.length < 4 || stopWords.has(folded) || /^\d+$/.test(folded)) continue;
            if (!counts.has(folded)) {
                order.push(folded);
                surfaceForms.set(folded, original.toLowerCase());
            }
            counts.set(folded, (counts.get(folded) || 0) + 1);
        }
        // "makes" or "absorbed" count as common when "make" or "absorb" is.
        const isUncommon = (word) => ![...wordVariants(word)].some((variant) => commonWords.has(variant));
        const ranked = order
            .map((word, index) => ({ word, index, uncommon: isUncommon(word), count: counts.get(word) }))
            .sort((a, b) => (b.uncommon - a.uncommon) || (b.count - a.count) || (a.index - b.index))
            .slice(0, maxCandidates);
        const candidates = ranked.map((entry) => surfaceForms.get(entry.word));
        const suggested = ranked.filter((entry) => entry.uncommon).slice(0, maxSuggested).map((entry) => surfaceForms.get(entry.word));
        return { candidates, suggested };
    }

    const api = {
        computeWpm,
        computeRawWpm,
        computeAccuracy,
        normalizeTypable,
        isValidListWord,
        sanitizeWordList,
        splitWords,
        foldText,
        tokenize,
        wordsMatch,
        findRecalledTerms,
        suggestKeyTerms,
    };

    root.typingCore = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
