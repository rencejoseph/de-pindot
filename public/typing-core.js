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

    const api = {
        computeWpm,
        computeRawWpm,
        computeAccuracy,
        normalizeTypable,
        isValidListWord,
        sanitizeWordList,
        splitWords,
    };

    root.typingCore = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
