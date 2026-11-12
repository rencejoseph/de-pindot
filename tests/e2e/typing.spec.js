const { test, expect } = require("@playwright/test");
const { openApp, waitForOnlineWordList, displayedWords, trackPageErrors } = require("./helpers");

// Word counts come from the lists themselves, so editing a list doesn't break tests.
const wordCounts = {
  en: require("../../backend/wordlists/en.json").words.length,
  fil: require("../../backend/wordlists/fil.json").words.length,
};

test.describe("first visit", () => {
  test("guide asks for a language and switches the interface", async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto("/");

    const englishChoice = page.locator(".tour-language[data-language='en']");
    await expect(englishChoice).toBeVisible();
    await englishChoice.click();
    await expect(page.locator("#tour-title")).not.toBeEmpty();

    await page.locator(".tour-skip").click();
    await expect(page.locator("#tour")).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("de-pindot-tour-seen"))).toBe("1");
    expect(errors).toEqual([]);
  });
});

test.describe("translations", () => {
  test("every interface string exists in both English and Filipino", async ({ page }) => {
    await openApp(page);
    // `language` is a top-level constant in app.js, so it is reachable by name.
    const keys = await page.evaluate(() => ({
      en: Object.keys(language.en).sort(),
      fil: Object.keys(language.fil).sort(),
    }));
    expect(keys.fil.filter((key) => !keys.en.includes(key)), "keys only in Filipino").toEqual([]);
    expect(keys.en.filter((key) => !keys.fil.includes(key)), "keys only in English").toEqual([]);
  });
});

test.describe("word lists", () => {
  for (const [code, count] of Object.entries(wordCounts)) {
    test(`loads the ${code} list from the API`, async ({ page }) => {
      const errors = trackPageErrors(page);
      await openApp(page, { language: code });
      await waitForOnlineWordList(page, count);
      expect(errors).toEqual([]);
    });
  }

  test("falls back to the built-in list when the API is down", async ({ page }) => {
    await page.route("**/api/words/**", (route) => route.abort());
    await openApp(page, { language: "en" });
    await expect(page.locator("#word-display .word")).not.toHaveCount(0);
    await expect(page.locator("#wordlist-status")).not.toBeEmpty();
  });
});

test.describe("typing test", () => {
  for (const code of ["en", "fil"]) {
    test(`completes a 15-word test in ${code} and saves it to history`, async ({ page }) => {
      const errors = trackPageErrors(page);
      await openApp(page, { language: code });
      await waitForOnlineWordList(page, wordCounts[code]);

      await page.locator("#mode-toggle").click(); // timed -> word count (30)
      await page.locator("#word-count-setting").click(); // 30 -> 60
      await page.locator("#word-count-setting").click(); // 60 -> 120
      await page.locator("#word-count-setting").click(); // 120 -> 15
      await expect(page.locator("#word-count-value")).toHaveText("15");

      const words = await displayedWords(page);
      expect(words).toHaveLength(15);
      await page.keyboard.type(words.join(" "));

      await expect(page.locator("#results-panel")).toBeVisible();
      await expect(page.locator("#result-accuracy")).toHaveText("100");
      await expect(page.locator("#result-errors")).toHaveText("0");
      await expect(page.locator("#result-words")).toHaveText("15");
      expect(Number(await page.locator("#result-wpm").textContent())).toBeGreaterThan(0);

      const history = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("de-pindot-session-history")));
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({ language: code, mode: "words", accuracy: 100, wordsCompleted: 15 });
      expect(errors).toEqual([]);
    });
  }

  test("counts mistakes and lets backspace correct them", async ({ page }) => {
    await openApp(page, { language: "en" });
    const [firstWord] = await displayedWords(page);
    const wrong = firstWord[0] === "x" ? "y" : "x";

    await page.keyboard.type(wrong);
    const firstChar = page.locator("#word-display .word").first().locator(".char").first();
    await expect(firstChar).toHaveClass(/text-rose-500/);

    await page.keyboard.press("Backspace");
    await page.keyboard.type(firstWord[0]);
    await expect(firstChar).toHaveClass(/text-emerald-400/);
  });

  test("restart clears a test in progress", async ({ page }) => {
    await openApp(page, { language: "en" });
    const [firstWord] = await displayedWords(page);
    await page.keyboard.type(firstWord.slice(0, 2));
    await expect(page.locator("body")).toHaveClass(/is-typing/);

    await page.locator("#restart-button").click();
    await expect(page.locator("body")).not.toHaveClass(/is-typing/);
    await expect(page.locator("#word-display .char.text-emerald-400")).toHaveCount(0);
  });
});

test.describe("study passages", () => {
  const passage = {
    id: "e2e-passage",
    title: "Photosynthesis",
    type: "passage",
    text: "Plants convert light energy into chemical energy.",
  };

  test("types a saved passage in order, punctuation included", async ({ page }) => {
    await openApp(page, {
      language: "en",
      storage: {
        "de-pindot-custom-content": [passage],
        "de-pindot-content-mode": "passage",
        "de-pindot-selected-content": passage.id,
      },
    });

    expect((await displayedWords(page)).join(" ")).toBe(passage.text);
    await page.keyboard.type(passage.text);

    await expect(page.locator("#results-panel")).toBeVisible();
    await expect(page.locator("#result-accuracy")).toHaveText("100");
    await expect(page.locator("#result-words")).toHaveText("7");
  });
});

test.describe("mobile @mobile", () => {
  test("types through the on-screen keyboard input", async ({ page }) => {
    await openApp(page, { language: "en" });
    const [firstWord, secondWord] = await displayedWords(page);

    await page.locator("#typing-frame").tap();
    await expect(page.locator("#typing-input")).toBeFocused();
    // insertText fires the same input events as a phone keyboard.
    await page.keyboard.insertText(`${firstWord} `);
    await page.keyboard.insertText(secondWord[0]);

    const words = page.locator("#word-display .word");
    await expect(words.nth(0).locator(".char.text-emerald-400")).toHaveCount(firstWord.length);
    await expect(words.nth(1).locator(".char").first()).toHaveClass(/text-emerald-400/);
  });
});
