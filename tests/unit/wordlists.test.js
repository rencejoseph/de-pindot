// The word lists in public/wordlists are served as static files; these
// checks replace the old API tests.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const core = require("../../public/typing-core.js");

for (const language of ["en", "fil"]) {
  const list = require(`../../public/wordlists/${language}.json`);

  test(`${language} list has the right shape`, () => {
    assert.equal(list.language, language);
    assert.ok(Number.isInteger(list.version) && list.version > 0);
    assert.ok(Array.isArray(list.words) && list.words.length > 0);
  });

  test(`${language} list has no duplicate or malformed words`, () => {
    const duplicates = list.words.filter((word, index) => list.words.indexOf(word) !== index);
    assert.deepEqual(duplicates, []);
    // Exactly the rule the app applies; anything else would be dropped.
    assert.deepEqual(list.words.filter((word) => !core.isValidListWord(word)), []);
    assert.deepEqual(list.words.filter((word) => word !== word.toLowerCase()), []);
  });
}
