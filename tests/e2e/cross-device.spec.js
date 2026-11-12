// Regression tests for the cross-device QA review (November 2026). Each test
// names the finding it guards: MOB = phones and tablets, DESK = desktop,
// A11Y = accessibility.
const { test, expect } = require("@playwright/test");
const { openApp, openStudyTool } = require("./helpers");

const passage = { id: "qa-passage", title: "QA", type: "passage", text: "hello world again and again" };
const passageStorage = {
  "de-pindot-custom-content": [passage],
  "de-pindot-content-mode": "passage",
  "de-pindot-selected-content": passage.id,
};

async function phone(browser, { width, height, language = "en", storage = {} }) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await openApp(page, { language, storage });
  return { context, page };
}

function overflow(page) {
  return page.evaluate(() => ({
    sideways: document.documentElement.scrollWidth - innerWidth,
    down: document.documentElement.scrollHeight - innerHeight,
  }));
}

test.describe("Android keyboards that compose words @mobile", () => {
  test("MOB-001: letters are scored as they are composed, and a fixed typo still counts", async ({ page, context }) => {
    await openApp(page, { storage: passageStorage });
    await page.locator("#typing-frame").tap();
    const cdp = await context.newCDPSession(page);
    const compose = (text) => cdp.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length });

    // Gboard-style: the word is built up before it is committed with Space.
    for (const text of ["h", "he", "hel"]) await compose(text);
    await expect(page.locator("body")).toHaveClass(/is-typing/);
    await expect(page.locator("#word-display .word").first().locator(".char.text-emerald-400")).toHaveCount(3);

    // A typo ("helo"), then deleted and fixed before Space.
    await compose("helo");
    await compose("hel");
    await compose("hell");
    await compose("hello");
    await cdp.send("Input.insertText", { text: "hello" });
    await expect(page.locator("#word-display .word").first().locator(".char.text-emerald-400")).toHaveCount(5);

    for (const word of [" ", "world ", "again ", "and ", "again"]) await cdp.send("Input.insertText", { text: word });
    await expect(page.locator("#results-panel")).toBeVisible();
    const accuracy = Number(await page.locator("#result-accuracy").textContent());
    expect(accuracy).toBeLessThan(100);
  });
});

test.describe("pausing a test @mobile", () => {
  test("MOB-005: a test pauses while the page is hidden, and the next key resumes it", async ({ page }) => {
    await openApp(page);
    await page.locator("#typing-frame").tap();
    const [firstWord] = await page.locator("#word-display .word").allTextContents();
    await page.keyboard.insertText(firstWord[0]);
    await expect(page.locator("body")).toHaveClass(/is-typing/);

    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(page.locator("body")).toHaveClass(/is-paused/);
    await expect(page.locator("#pause-notice")).not.toBeEmpty();
    const countdown = await page.locator("#duration-value").textContent();
    await page.waitForTimeout(2200);
    await expect(page.locator("#duration-value")).toHaveText(countdown);

    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    });
    await page.locator("#typing-frame").tap();
    await page.keyboard.insertText(firstWord.slice(1));
    await expect(page.locator("body")).not.toHaveClass(/is-paused/);
    await expect(page.locator("#pause-notice")).toBeEmpty();
  });

  test("MOB-009: closing the on-screen keyboard mid-test pauses it", async ({ page }) => {
    await openApp(page);
    await page.locator("#typing-frame").tap();
    const [firstWord] = await page.locator("#word-display .word").allTextContents();
    await page.keyboard.insertText(firstWord[0]);
    await page.evaluate(() => document.getElementById("typing-input").blur());
    await expect(page.locator("body")).toHaveClass(/is-paused/);
    await page.locator("#typing-frame").tap();
    await page.keyboard.insertText(firstWord[1] || " ");
    await expect(page.locator("body")).not.toHaveClass(/is-paused/);
  });
});

test.describe("phone layout @mobile", () => {
  test("MOB-002: custom-content fields use 16 px text, so iOS doesn't zoom in", async ({ page }) => {
    await openApp(page);
    await page.locator("#practice-content-toggle").tap();
    await page.locator("#practice-content-menu button").last().tap();
    await expect(page.locator("#content-dialog")).toBeVisible();
    for (const id of ["content-name-input", "content-text-input", "content-type-input", "content-load-select"]) {
      const size = await page.locator(`#${id}`).evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
      expect(size, id).toBeGreaterThanOrEqual(16);
    }
  });

  test("MOB-004: buttons are at least 44 px on touch screens", async ({ page }) => {
    await openApp(page);
    const selectors = ["#study-toggle", "#progress-toggle", "#settings-toggle", "#theme-toggle", "#mode-toggle",
      "#duration-setting", "#practice-content-toggle", "#focus-toggle", "#language-toggle", "#restart-button"];
    for (const selector of selectors) {
      const box = await page.locator(selector).boundingBox();
      expect(Math.round(box.height), selector).toBeGreaterThanOrEqual(44);
      if (selector !== "#language-toggle") expect(Math.round(box.width), selector).toBeGreaterThanOrEqual(44);
    }
  });

  test("MOB-003: held sideways, the typing screen fits and the words stay in view while typing", async ({ browser }) => {
    for (const [width, height] of [[667, 375], [852, 393], [640, 360]]) {
      const { context, page } = await phone(browser, { width, height });
      expect((await overflow(page)).down, `${width}x${height}`).toBeLessThanOrEqual(0);
      await page.locator("#typing-frame").tap();
      const [firstWord] = await page.locator("#word-display .word").allTextContents();
      await page.keyboard.insertText(firstWord[0]);
      await expect(page.locator("header")).toBeHidden();
      // With the keyboard open, about half the height is left: the words
      // must sit in the top half.
      const frame = await page.locator("#typing-viewport").boundingBox();
      expect(frame.y + frame.height, `${width}x${height}`).toBeLessThanOrEqual(height * 0.6);
      await context.close();
    }
  });

  test("MOB-006: the practice content menu stays on screen on a 360 px phone", async ({ browser }) => {
    const { context, page } = await phone(browser, { width: 360, height: 800 });
    await page.locator("#practice-content-toggle").tap();
    await page.waitForTimeout(250);
    const box = await page.locator("#practice-content-menu").boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => innerWidth)).toBe(360);
    expect((await overflow(page)).sideways).toBeLessThanOrEqual(0);
    await context.close();
  });

  test("MOB-007: Dictation and Recall open at the top, even from a scrolled Study hub", async ({ browser }) => {
    const { context, page } = await phone(browser, { width: 360, height: 640 });
    for (const tool of ["dictation", "recall"]) {
      await page.locator("#study-toggle").tap();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.locator(`#study-open-${tool}`).tap();
      await expect(page.locator(`#${tool}-panel`)).toBeVisible();
      expect(await page.evaluate(() => window.scrollY), tool).toBe(0);
      await expect(page.locator(`#${tool}-close`)).toBeInViewport();
      await page.locator(`#${tool}-close`).tap();
    }
    await context.close();
  });

  test("MOB-008: menus taller than the screen scroll inside it", async ({ browser }) => {
    const { context, page } = await phone(browser, { width: 667, height: 375 });
    await page.locator("#settings-toggle").tap();
    const menu = page.locator("#settings-menu");
    await expect(menu).toBeVisible();
    const box = await menu.boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(375);
    await page.locator("#tour-replay").scrollIntoViewIfNeeded();
    await expect(page.locator("#tour-replay")).toBeInViewport();
    await context.close();
  });

  test("A11Y-001: at 200% text size, no header or control button is cut off", async ({ browser }) => {
    for (const [width, height] of [[393, 852], [360, 800]]) {
      const { context, page } = await phone(browser, { width, height, language: "fil" });
      await page.evaluate(() => document.documentElement.style.setProperty("font-size", "200%", "important"));
      const clipped = await page.evaluate(() => [...document.querySelectorAll("header button, #test-controls button, #home-link")]
        .filter((element) => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && (box.left < 0 || box.right > innerWidth + 0.5);
        })
        .map((element) => element.id));
      expect(clipped, `${width}x${height}`).toEqual([]);
      expect((await overflow(page)).sideways).toBeLessThanOrEqual(0);
      await context.close();
    }
  });

  test("INFO-002: results fit without scrolling on short phones", async ({ browser }) => {
    for (const [width, height] of [[375, 667], [360, 640]]) {
      for (const language of ["en", "fil"]) {
        const { context, page } = await phone(browser, { width, height, language, storage: passageStorage });
        await page.locator("#typing-frame").tap();
        for (const word of passage.text.split(" ")) {
          await page.keyboard.insertText(`${word} `);
          await page.waitForTimeout(100);
        }
        await expect(page.locator("#results-panel")).toBeVisible();
        await page.waitForTimeout(250);
        expect((await overflow(page)).down, `${width}x${height} ${language}`).toBeLessThanOrEqual(0);
        await context.close();
      }
    }
  });
});

test.describe("desktop", () => {
  test("DESK-001: the keyboard tester opens at the top at 150% zoom", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 853, height: 480 } });
    const page = await context.newPage();
    await openApp(page);
    await page.locator("#settings-toggle").click();
    await page.locator("#keyboard-tester-toggle").click();
    await expect(page.locator("#keyboard-tester-panel")).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator("#keyboard-tester-close")).toBeInViewport();
    await context.close();
  });

  test("A11Y-002: the language toggle's accessible name starts with the text it shows", async ({ page }) => {
    await openApp(page, { language: "fil" });
    const toggle = page.locator("#language-toggle");
    await expect(toggle).toHaveAttribute("aria-label", /^English Filipino: /);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(toggle).toHaveAttribute("aria-label", /^EN FIL: /);
  });

  test("PERF-001: only the icons the app uses are shipped", async ({ page }) => {
    const sizes = [];
    page.on("response", async (response) => {
      if (response.url().includes("/vendor/")) sizes.push([response.url(), (await response.body()).length]);
    });
    await openApp(page);
    await expect(page.locator("#study-toggle svg")).toBeVisible();
    await expect(page.locator("i[data-lucide]")).toHaveCount(0);
    for (const [url, size] of sizes) expect(size, url).toBeLessThan(30 * 1024);
  });
});
