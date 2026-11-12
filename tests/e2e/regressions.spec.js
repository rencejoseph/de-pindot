// Regression tests for the issues found in the November 2026 QA review.
// Each test names the finding it guards (see the PR that added this file).
const { test, expect } = require("@playwright/test");
const { openApp, displayedWords, trackPageErrors } = require("./helpers");

async function wordMode15(page) {
  await page.locator("#mode-toggle").click();
  for (let i = 0; i < 3; i++) await page.locator("#word-count-setting").click();
  await expect(page.locator("#word-count-value")).toHaveText("15");
  return displayedWords(page);
}

async function result(page, id) {
  await expect(page.locator("#results-panel")).toBeVisible();
  return page.locator(`#${id}`).textContent();
}

test.describe("typing metrics", () => {
  test("TYPE-001/002: WPM counts spaces and ignores deleted letters", async ({ page }) => {
    for (const corrections of [0, 30]) {
      await page.clock.install();
      await openApp(page, { language: "en" });
      const words = await wordMode15(page);
      const text = words.join(" ");
      for (let i = 0; i < corrections; i++) {
        await page.keyboard.type(text[0]);
        await page.keyboard.press("Backspace");
      }
      await page.keyboard.type(text.slice(0, -1));
      await page.clock.runFor(12_000);
      await page.keyboard.type(text.slice(-1));

      const wpm = Number(await result(page, "result-wpm"));
      const seconds = Number(await page.locator("#result-time").getAttribute("data-seconds"));
      expect(wpm, `${corrections} corrections`).toBe(Math.round((text.length / 5) / (seconds / 60)));
      await page.goto("about:blank");
    }
  });

  test("TYPE-005: one mistake keeps accuracy below 100%", async ({ page }) => {
    await openApp(page, { language: "en" });
    const words = await wordMode15(page);
    const text = words.join(" ");
    await page.keyboard.type(text[0] === "x" ? "y" : "x");
    await page.keyboard.press("Backspace");
    await page.keyboard.type(text);
    expect(Number(await result(page, "result-accuracy"))).toBeLessThan(100);
    await expect(page.locator("#result-errors")).toHaveText("1");
  });

  test("timed test ends on time and reports the full duration", async ({ page }) => {
    await page.clock.install();
    await openApp(page, { language: "en" });
    await expect(page.locator("#duration-value")).toHaveText("30");
    const [first] = await displayedWords(page);
    await page.keyboard.type(first);
    await page.clock.runFor(30_200);
    await expect(page.locator("#results-panel")).toBeVisible();
    await expect(page.locator("#result-time")).toHaveText("00:30");
  });

  test("sessions saved with the old formula are removed", async ({ page }) => {
    const oldSession = {
      id: "old", timestamp: new Date().toISOString(), elapsedSeconds: 30, language: "en", mode: "time",
      duration: 30, targetWordCount: 30, wpm: 50, accuracy: 95, errors: 2, wordsCompleted: 25, rawWpm: 55,
    };
    await openApp(page, { language: "en", storage: { "de-pindot-session-history": [oldSession] } });
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("de-pindot-session-history")));
    expect(saved).toEqual([]);
  });
});

test.describe("input handling", () => {
  test("SCORE-001: pasted text doesn't count as typing", async ({ page }) => {
    await openApp(page, { language: "en" });
    const words = await wordMode15(page);
    await page.locator("#typing-frame").click();
    await page.evaluate((text) => {
      const input = document.getElementById("typing-input");
      const event = new InputEvent("beforeinput", { inputType: "insertFromPaste", data: text, bubbles: true, cancelable: true });
      if (input.dispatchEvent(event)) input.value = `​${text}`;
      input.dispatchEvent(new InputEvent("input", { inputType: "insertFromPaste", data: text, bubbles: true }));
    }, words.join(" "));
    await expect(page.locator("#results-panel")).toBeHidden();
    await expect(page.locator("body")).not.toHaveClass(/is-typing/);
  });

  test("TYPE-008: Ctrl+Backspace deletes the current word", async ({ page }) => {
    await openApp(page, { language: "en" });
    const [first] = await displayedWords(page);
    await page.keyboard.type(first.slice(0, 3));
    await page.keyboard.press("Control+Backspace");
    await expect(page.locator("#word-display .word").first().locator(".text-emerald-400")).toHaveCount(0);
  });

  test("TYPE-004: curly quotes, dashes and ellipses in passages can be typed", async ({ page }) => {
    const passage = { id: "q", title: "Quotes", type: "passage", text: "It’s the child’s “book” — done…" };
    await openApp(page, {
      language: "en",
      storage: { "de-pindot-custom-content": [passage], "de-pindot-content-mode": "passage", "de-pindot-selected-content": "q" },
    });
    await page.keyboard.type(`It's the child's "book" - done...`);
    await expect(page.locator("#result-accuracy")).toHaveText("100");
  });
});

test.describe("robustness", () => {
  test("FUNC-001: the app works when the browser blocks storage", async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() { throw new DOMException("The operation is insecure.", "SecurityError"); },
      });
    });
    await page.goto("/");
    await page.locator(".tour-skip").click();
    const words = await wordMode15(page);
    await page.keyboard.type(words.join(" "));
    await expect(page.locator("#results-panel")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("FUNC-002: a word list with ñ and stray entries is still used", async ({ page }) => {
    await page.route("**/api/words/en", (route) => route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ language: "en", version: 99, words: ["cat", "niño", "dog", "two words", "<b>"] }),
    }));
    await openApp(page, { language: "en" });
    await expect(page.locator("#wordlist-status")).toContainText("(3 words)");
    const words = new Set(await displayedWords(page));
    expect([...words].every((word) => ["cat", "niño", "dog"].includes(word))).toBe(true);
  });
});

test.describe("guide and panels", () => {
  test("guide has 7 steps on desktop, including the keyboard tester", async ({ page }) => {
    await page.goto("/");
    await page.locator(".tour-language[data-language='en']").click();
    await expect(page.locator(".tour-count")).toHaveText("1 of 7");
    const titles = [];
    for (let step = 0; step < 7; step++) {
      titles.push(await page.locator("#tour-title").textContent());
      await page.locator(".tour-next").click();
    }
    expect(titles).toContain("Keyboard tester");
    expect(titles).toContain("Study with dictation");
    await expect(page.locator("#tour")).toBeHidden();
  });

  test("dictation and keyboard tester close with an X button", async ({ page }) => {
    await openApp(page, { language: "en" });
    await page.locator("#dictation-toggle").click();
    const closeDictation = page.locator("#dictation-close");
    await expect(closeDictation).toHaveAccessibleName("Close dictation practice");
    await expect(closeDictation).toHaveText("");
    await closeDictation.click();
    await expect(page.locator("#dictation-panel")).toBeHidden();
    await page.locator("#keyboard-tester-toggle").click();
    const closeTester = page.locator("#keyboard-tester-close");
    await expect(closeTester).toHaveAccessibleName("Close keyboard tester");
    await closeTester.click();
    await expect(page.locator("#keyboard-tester-panel")).toBeHidden();
  });
});

test.describe("on a phone @mobile", () => {
  test("guide skips the keyboard tester", async ({ page }) => {
    await page.goto("/");
    await page.locator(".tour-language[data-language='en']").tap();
    await expect(page.locator(".tour-count")).toHaveText("1 of 6");
  });

  test("TYPE-003: letters from a composing keyboard appear immediately", async ({ page, context }) => {
    await openApp(page, { language: "en" });
    const [first] = await displayedWords(page);
    await page.locator("#typing-frame").tap();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.imeSetComposition", { text: first.slice(0, 2), selectionStart: 2, selectionEnd: 2 });
    await cdp.send("Input.insertText", { text: first.slice(0, 2) });
    await expect(page.locator("#word-display .word").first().locator(".text-emerald-400")).toHaveCount(2);
    await expect(page.locator("body")).toHaveClass(/is-typing/);
  });
});
