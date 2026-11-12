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

// ---------- Recall ----------

test("foldText ignores case, accents and curly quotes", () => {
  assert.equal(core.foldText("Niño’s CAFÉ"), "nino's cafe");
});

test("tokenize keeps hyphenated words and drops punctuation", () => {
  assert.deepEqual(core.tokenize("Araw-araw, ang Water-Cycle! (2 times)"), ["araw-araw", "ang", "water-cycle", "2", "times"]);
});

test("wordsMatch accepts English plurals and endings", () => {
  assert.ok(core.wordsMatch("planet", "planets"));
  assert.ok(core.wordsMatch("berries", "berry"));
  assert.ok(core.wordsMatch("evaporate", "evaporated"));
  assert.ok(core.wordsMatch("melt", "melting"));
  assert.ok(!core.wordsMatch("planet", "plant"));
});

test("wordsMatch accepts common Filipino word forms", () => {
  assert.ok(core.wordsMatch("kain", "kumain"));
  assert.ok(core.wordsMatch("kain", "kinain"));
  assert.ok(core.wordsMatch("kain", "kakain"));
  assert.ok(core.wordsMatch("aral", "mag-aral"));
  assert.ok(core.wordsMatch("laro", "naglaro"));
  assert.ok(core.wordsMatch("tubig", "tubig"));
  assert.ok(!core.wordsMatch("bundok", "bulkan"));
});

test("findRecalledTerms checks every word of a multi-word term", () => {
  const result = core.findRecalledTerms(
    ["evaporation", "water vapor", "asteroid belt", "Niño"],
    "Water turns into VAPOR by evaporation. El nino.",
  );
  assert.deepEqual(result.recalled, ["evaporation", "water vapor", "Niño"]);
  assert.deepEqual(result.missed, ["asteroid belt"]);
});

test("findRecalledTerms finds nothing in an empty answer", () => {
  assert.deepEqual(core.findRecalledTerms(["ugat"], "   "), { recalled: [], missed: ["ugat"] });
});

test("suggestKeyTerms prefers uncommon words and skips stop words", () => {
  const notes = "Plants make food in the leaves. Photosynthesis needs sunlight, water and air. "
    + "Photosynthesis happens in the leaves because of chlorophyll.";
  const common = new Set(["plants", "make", "food", "leaves", "water", "needs", "happens"]);
  const { candidates, suggested } = core.suggestKeyTerms(notes, common);
  assert.deepEqual(suggested, ["photosynthesis", "sunlight", "chlorophyll"]);
  assert.ok(candidates.includes("leaves"));
  assert.ok(!candidates.includes("because"));
  assert.ok(!candidates.includes("the"));
});

test("suggestKeyTerms treats forms of everyday words as everyday words", () => {
  const { suggested } = core.suggestKeyTerms("The plant makes glucose and absorbs light.", new Set(["make", "absorb", "plant", "light"]));
  assert.deepEqual(suggested, ["glucose"]);
});

test("wordsMatch accepts other forms of a long word, not look-alikes", () => {
  assert.ok(core.wordsMatch("evaporation", "evaporates"));
  assert.ok(core.wordsMatch("condensation", "condense"));
  assert.ok(core.wordsMatch("precipitation", "precipitate"));
  assert.ok(!core.wordsMatch("transpiration", "transportation"));
  assert.ok(!core.wordsMatch("planet", "plant"));
  assert.ok(!core.wordsMatch("bundok", "bunga"));
});
