// Unit tests for the pure typing rules in public/typing-core.js.
// Run with: npm run test:unit
const { test } = require("node:test");
const assert = require("node:assert/strict");
const core = require("../../public/typing-core.js");

test("WPM is net correct characters (spaces included) / 5 per minute", () => {
  // 60 characters in 12 seconds = 12 "words" in 0.2 minutes = 60 WPM.
  assert.equal(core.computeWpm(60, 12), 60);
  assert.equal(core.computeWpm(0, 30), 0);
});

test("WPM treats anything under one second as one second", () => {
  assert.equal(core.computeWpm(10, 0.2), core.computeWpm(10, 1));
  assert.equal(core.computeWpm(10, 0), 0);
  assert.equal(core.computeWpm(10, -5), 0);
});

test("raw WPM counts every key press", () => {
  assert.equal(core.computeRawWpm(100, 60), 20);
});

test("accuracy rounds down, so a mistake never shows as 100%", () => {
  assert.equal(core.computeAccuracy(426, 427), 99);
  assert.equal(core.computeAccuracy(10, 10), 100);
  assert.equal(core.computeAccuracy(0, 0), 100);
  assert.equal(core.computeAccuracy(0, 5), 0);
});

test("normalizeTypable replaces characters a keyboard can't type", () => {
  assert.equal(core.normalizeTypable("It’s “done” — ok…"), "It's \"done\" - ok...");
  assert.equal(core.normalizeTypable("a b"), "a b");
  // A decomposed é (e + combining accent) becomes the single typed character.
  assert.equal(core.normalizeTypable("café"), "café");
});

test("word-list entries allow any letters and hyphens, nothing else", () => {
  for (const word of ["araw-araw", "niño", "piña", "Señor", "kabihasnan"]) {
    assert.ok(core.isValidListWord(word), word);
  }
  for (const word of ["", "two words", "<b>", "abc1", "-start", "end-", 42, null]) {
    assert.ok(!core.isValidListWord(word), String(word));
  }
});

test("sanitizeWordList drops bad words instead of rejecting the list", () => {
  const list = core.sanitizeWordList({ language: "fil", version: 3, words: ["ako", "niño", "ako", "x y", "<i>"] }, "fil");
  assert.deepEqual(list, { language: "fil", version: 3, words: ["ako", "niño"] });
});

test("sanitizeWordList rejects the wrong language, a bad version, or no usable words", () => {
  assert.equal(core.sanitizeWordList({ language: "en", version: 1, words: ["a"] }, "fil"), null);
  assert.equal(core.sanitizeWordList({ language: "fil", version: 0, words: ["a"] }, "fil"), null);
  assert.equal(core.sanitizeWordList({ language: "fil", version: 1, words: ["1"] }, "fil"), null);
  assert.equal(core.sanitizeWordList(null, "fil"), null);
});

test("splitWords splits on any whitespace", () => {
  assert.deepEqual(core.splitWords("  one\ttwo\n\nthree  "), ["one", "two", "three"]);
  assert.deepEqual(core.splitWords("   "), []);
});
