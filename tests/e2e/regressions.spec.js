// Regression tests for the issues found in the November 2026 QA review.
// Each test names the finding it guards (see the PR that added this file).
const { test, expect } = require("@playwright/test");
const { openApp, displayedWords, trackPageErrors, openStudyTool, openKeyboardTester } = require("./helpers");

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
    await expect(page.locator("#word-display .word").first().locator(".is-correct")).toHaveCount(0);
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
    await page.route("**/wordlists/en.json", (route) => route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ language: "en", version: 99, words: ["cat", "niño", "dog", "two words", "<b>"] }),
    }));
    await openApp(page, { language: "en" });
    await expect(page.locator("#wordlist-status")).toContainText("(3 words)");
    const words = new Set(await displayedWords(page));
    expect([...words].every((word) => ["cat", "niño", "dog"].includes(word))).toBe(true);
  });

  test("FUNC-003: a word list request that never answers falls back to the built-in words", async ({ page }) => {
    // Never fulfil the request, like a network that hangs.
    await page.route("**/wordlists/**", () => {});
    await openApp(page, { language: "en" });
    await expect(page.locator("#wordlist-status")).toContainText("offline English word list", { timeout: 12000 });
    await expect(page.locator("#word-display .word").first()).toBeVisible();
  });
});

test.describe("guide and panels", () => {
  test("guide has 6 steps, including the study tools", async ({ page }) => {
    await page.goto("/");
    await page.locator(".tour-language[data-language='en']").click();
    await expect(page.locator(".tour-count")).toHaveText("1 of 6");
    const titles = [];
    for (let step = 0; step < 6; step++) {
      titles.push(await page.locator("#tour-title").textContent());
      await page.locator(".tour-next").click();
    }
    expect(titles).toContain("Study tools");
    expect(titles).toContain("Progress and settings");
    await expect(page.locator("#tour")).toBeHidden();
  });

  test("dictation and keyboard tester close with an X button", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openStudyTool(page, "dictation");
    const closeDictation = page.locator("#dictation-close");
    await expect(closeDictation).toHaveAccessibleName("Close dictation practice");
    await expect(closeDictation).toHaveText("");
    await closeDictation.click();
    await expect(page.locator("#dictation-panel")).toBeHidden();
    await openKeyboardTester(page);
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
    await expect(page.locator("#word-display .word").first().locator(".is-correct")).toHaveCount(2);
    await expect(page.locator("body")).toHaveClass(/is-typing/);
  });
});

test.describe("test controls and navigation", () => {
  test("changing the length or mode keeps the words; Restart draws new ones", async ({ page }) => {
    await openApp(page, { language: "en" });
    const before = await displayedWords(page);

    await page.locator("#duration-setting").click(); // 30 -> 60 seconds
    expect(await displayedWords(page)).toEqual(before);

    await page.locator("#mode-toggle").click(); // timed -> 30 words
    expect(await displayedWords(page)).toEqual(before.slice(0, 30));
    await page.locator("#word-count-setting").click(); // 30 -> 60 words
    const sixty = await displayedWords(page);
    expect(sixty).toHaveLength(60);
    expect(sixty.slice(0, 30)).toEqual(before.slice(0, 30));

    await page.locator("#restart-button").click();
    expect(await displayedWords(page)).not.toEqual(sixty);
  });

  test("Show guide in Settings asks for the language again", async ({ page }) => {
    await openApp(page, { language: "en" });
    await page.locator("#settings-toggle").click();
    await page.locator("#tour-replay").click();
    await expect(page.locator(".tour-language[data-language='fil']")).toBeVisible();
    await page.locator(".tour-language[data-language='fil']").click();
    await expect(page.locator(".tour-count")).toHaveText("1 sa 6");
    await expect(page.locator("html")).toHaveAttribute("lang", "fil");
  });

  test("the de-pindot name goes back to a fresh test from any screen", async ({ page }) => {
    await openApp(page, { language: "en" });
    const home = page.locator("#home-link");
    await expect(home).toHaveAccessibleName("de-pindot: back to a new typing test");

    await openStudyTool(page, "dictation");
    await home.click();
    await expect(page.locator("#dictation-panel")).toBeHidden();
    await expect(page.locator("#test-panel")).toBeVisible();

    const words = await wordMode15(page);
    await page.keyboard.type(words.join(" "));
    await expect(page.locator("#results-panel")).toBeVisible();
    await home.click();
    await expect(page.locator("#test-panel")).toBeVisible();
    await expect(page.locator("#word-display .is-correct")).toHaveCount(0);

    await page.locator("#focus-toggle").click();
    await expect(page.locator("body")).toHaveClass(/focus-mode/);
    await page.locator("#focus-exit").click();
    await page.locator("#progress-toggle").click();
    await home.click();
    await expect(page.locator("#progress-panel")).toBeHidden();
  });
});

test.describe("touch screens @mobile", () => {
  test("tapped controls don't stay highlighted", async ({ page }) => {
    await openApp(page, { language: "en" });
    const style = (selector) => page.locator(selector).evaluate((element) => {
      const computed = getComputedStyle(element);
      return { background: computed.backgroundColor, shadow: computed.boxShadow };
    });
    const untouched = await style("#focus-toggle");

    await page.locator("#practice-content-toggle").tap();
    await expect(page.locator("#practice-content-menu")).toBeVisible();
    await page.locator("#practice-content-toggle").tap();
    await expect(page.locator("#practice-content-menu")).toBeHidden();
    expect(await style("#practice-content-toggle")).toEqual(untouched);

    await page.locator("#focus-toggle").tap();
    await page.locator("#focus-exit").tap();
    expect(await style("#focus-toggle")).toEqual(untouched);
  });
});

test.describe("header: Study, Progress, Settings", () => {
  test("the header has four buttons, and Study opens the study hub", async ({ page }) => {
    await openApp(page, { language: "en" });
    await expect(page.locator("#header-actions > button:visible, #header-actions > div > button:visible")).toHaveCount(4);

    const study = page.locator("#study-toggle");
    await expect(study).toHaveAttribute("aria-expanded", "false");
    await study.click();
    await expect(page.locator("#study-panel")).toBeVisible();
    await expect(study).toHaveAttribute("aria-expanded", "true");

    await page.locator("#study-open-dictation").click();
    await expect(page.locator("#dictation-panel")).toBeVisible();
    // Study stays marked as open inside a study tool.
    await expect(study).toHaveAttribute("aria-expanded", "true");
    await page.locator("#dictation-close").click();
    await expect(page.locator("#test-panel")).toBeVisible();
    await expect(study).toHaveAttribute("aria-expanded", "false");
  });

  test("Settings has a key sound switch", async ({ page }) => {
    await openApp(page, { language: "en" });
    await page.locator("#settings-toggle").click();
    const sound = page.getByRole("switch", { name: "Key sound" });
    await expect(sound).toHaveAttribute("aria-checked", "false");
    await sound.click();
    await expect(sound).toHaveAttribute("aria-checked", "true");
    expect(await page.evaluate(() => localStorage.getItem("de-pindot-key-sound"))).toBe("true");
  });

  test("the theme button in the header switches dark and light mode", async ({ page }) => {
    await openApp(page, { language: "en" });
    const theme = page.locator("#header-actions > #theme-toggle");
    await expect(theme).toHaveAccessibleName("Switch to light mode");
    await theme.click();
    await expect(page.locator("body")).toHaveClass(/light-mode/);
    await expect(theme).toHaveAccessibleName("Switch to dark mode");
    expect(await page.evaluate(() => localStorage.getItem("de-pindot-theme"))).toBe("light");
  });

  test("the keyboard tester opens from Settings and returns focus there", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openKeyboardTester(page);
    await expect(page.locator("#settings-menu")).toBeHidden();
    await page.locator("#keyboard-tester-close").click();
    await expect(page.locator("#keyboard-tester-panel")).toBeHidden();
    await expect(page.locator("#settings-toggle")).toBeFocused();
  });
});

test.describe("word lists don't flash", () => {
  // Slow down the word-list download so a second redraw would be visible.
  async function slowWordLists(page) {
    await page.route("**/wordlists/**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.continue();
    });
  }

  test("reloading keeps the first words shown", async ({ page }) => {
    await openApp(page, { language: "en" });
    await expect(page.locator("#wordlist-status")).toContainText("Using the English word list");
    await slowWordLists(page);
    await page.reload();
    await expect(page.locator("#word-display .word").first()).toBeVisible();
    const first = await displayedWords(page);
    await page.waitForTimeout(1200);
    expect(await displayedWords(page)).toEqual(first);
  });

  test("switching language draws the words once", async ({ page }) => {
    await slowWordLists(page);
    await openApp(page, { language: "en" });
    // Let both lists (the current one and the preloaded other one) arrive.
    await page.waitForTimeout(1600);
    await page.locator("#language-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "fil");
    const first = await displayedWords(page);
    await page.waitForTimeout(1200);
    expect(await displayedWords(page)).toEqual(first);
    // And they come from the full Filipino list, not the small built-in one.
    await expect(page.locator("#wordlist-status")).toContainText("1,130");
  });
});

test.describe("focus mode", () => {
  test("leaving focus mode during a test leaves no scrollbars", async ({ page }) => {
    await openApp(page, { language: "en" });
    await page.locator("#focus-toggle").click();
    await expect(page.locator("body")).toHaveClass(/focus-mode/);
    const words = await displayedWords(page);
    await page.keyboard.type(`${words.slice(0, 3).join(" ")} `);
    await expect(page.locator("body")).toHaveClass(/is-typing/);

    await page.keyboard.press("Escape");
    await expect(page.locator("body")).not.toHaveClass(/focus-mode/);
    await page.waitForTimeout(600); // let the controls finish sliding
    const overflow = await page.evaluate(() => ({
      x: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      y: document.documentElement.scrollHeight - document.documentElement.clientHeight,
    }));
    expect(overflow.x).toBeLessThanOrEqual(0);
    expect(overflow.y).toBeLessThanOrEqual(0);
    const restart = await page.locator("#restart-button").boundingBox();
    const viewport = await page.locator("#typing-viewport").boundingBox();
    expect(restart.x + restart.width).toBeLessThanOrEqual(viewport.x + viewport.width + 1);
  });
});

test.describe("motion", () => {
  test("panels and new words animate in, unless reduced motion is on", async ({ browser }) => {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const context = await browser.newContext({ reducedMotion });
      const page = await context.newPage();
      await openApp(page, { language: "en" });
      await page.locator("#study-toggle").click();
      const panelAnimations = await page.locator("#study-panel").evaluate((panel) => panel.getAnimations().length);
      await page.locator("#study-close").click();
      await page.locator("#restart-button").click();
      const wordAnimations = await page.locator("#word-display").evaluate((display) => display.getAnimations().length);
      if (reducedMotion === "reduce") {
        expect(panelAnimations + wordAnimations).toBe(0);
      } else {
        expect(panelAnimations).toBeGreaterThan(0);
        expect(wordAnimations).toBeGreaterThan(0);
      }
      await context.close();
    }
  });
});

test.describe("results fit the screen", () => {
  async function finishShortTest(page, { mobile = false } = {}) {
    const press = (locator) => (mobile ? locator.tap() : locator.click());
    await press(page.locator("#mode-toggle"));
    for (let i = 0; i < 3; i++) await press(page.locator("#word-count-setting"));
    const words = await displayedWords(page);
    if (mobile) {
      await page.locator("#typing-frame").tap();
      await page.keyboard.insertText(words.join(" "));
    } else {
      await page.keyboard.type(words.join(" "));
    }
    await expect(page.locator("#results-panel")).toBeVisible();
  }

  for (const [width, height] of [[1366, 768], [1280, 720]]) {
    test(`a ${width}x${height} laptop shows all results without scrolling`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height } });
      const page = await context.newPage();
      await openApp(page, { language: "en" });
      await finishShortTest(page);
      const scroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      expect(scroll).toBeLessThanOrEqual(0);
      await context.close();
    });
  }

  test("Enter starts a new test from the results; Space doesn't", async ({ page }) => {
    await openApp(page, { language: "en" });
    await finishShortTest(page);
    await page.keyboard.press("Space"); // a reflexive space after the last word
    await expect(page.locator("#results-panel")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator("#test-panel")).toBeVisible();
    await expect(page.locator("#results-panel")).toBeHidden();
  });
});

test.describe("results on a small phone @mobile", () => {
  test("Try again is visible, inside the panel, with nothing overlapping", async ({ browser }) => {
    const { devices } = require("@playwright/test");
    for (const language of ["fil", "en"]) {
      const context = await browser.newContext({ ...devices["iPhone SE"] });
      const page = await context.newPage();
      await openApp(page, { language });
      await page.locator("#mode-toggle").tap();
      for (let i = 0; i < 3; i++) await page.locator("#word-count-setting").tap();
      const words = await displayedWords(page);
      await page.locator("#typing-frame").tap();
      await page.keyboard.insertText(words.join(" "));
      await expect(page.locator("#results-panel")).toBeVisible();
      // The phone keyboard closes so it doesn't cover the results.
      await expect(page.locator("#typing-input")).not.toBeFocused();
      const layout = await page.evaluate(() => {
        const panel = document.getElementById("results-panel").getBoundingClientRect();
        const button = document.getElementById("results-restart-button").getBoundingClientRect();
        const boxes = [...document.querySelectorAll("#results-panel p, #results-panel dt, #results-panel dd, #results-panel h2")]
          .map((element) => element.getBoundingClientRect()).filter((box) => box.width > 0);
        let overlaps = 0;
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i];
            const b = boxes[j];
            const nested = (x, y) => x.left <= y.left && x.right >= y.right && x.top <= y.top && x.bottom >= y.bottom;
            if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1 && !nested(a, b) && !nested(b, a)) overlaps++;
          }
        }
        return { inside: button.right <= panel.right, visible: button.bottom <= innerHeight, overlaps };
      });
      expect(layout, language).toEqual({ inside: true, visible: true, overlaps: 0 });
      await context.close();
    }
  });
});

test.describe("installed iPhone app @mobile", () => {
  test("with the Dynamic Island's safe areas, the page fits without scrolling", async ({ browser }) => {
    // An iPhone 15 running the installed app: 393x852, with 59 px reserved at
    // the top (Dynamic Island) and 34 px at the bottom (home bar). Headless
    // Chromium can't produce real safe-area values, so the padding they turn
    // into is applied directly. The top is 1.8 times the inset (106 px), as
    // the iOS-only rule in input.css sets it to keep the header out of the
    // blur iOS 26 draws below the status bar.
    const context = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await openApp(page, { language: "fil" });
    await page.evaluate(() => {
      for (const [side, size] of [["top", "106px"], ["bottom", "34px"], ["left", "16px"], ["right", "16px"]]) {
        document.body.style.setProperty(`padding-${side}`, size, "important");
      }
    });
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollHeight - innerHeight,
      headerTop: document.querySelector("header").getBoundingClientRect().top,
      footerBottom: document.querySelector("footer").getBoundingClientRect().bottom,
    }));
    expect(layout.overflow).toBeLessThanOrEqual(0);
    expect(layout.headerTop).toBeGreaterThanOrEqual(106);
    expect(layout.footerBottom).toBeLessThanOrEqual(852 - 34);
    await context.close();
  });

  test("the page is sized from the window's real height, not 100dvh", async ({ page }) => {
    // iOS 26 installed apps report 100dvh taller than the screen, which made
    // the page scroll. The body's height comes from window.innerHeight.
    await openApp(page, { language: "fil" });
    for (const height of [852, 700]) {
      await page.setViewportSize({ width: 393, height });
      await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--app-height"))).toBe(`${height}px`);
      const layout = await page.evaluate(() => ({
        bodyMinHeight: getComputedStyle(document.body).minHeight,
        overflow: document.documentElement.scrollHeight - innerHeight,
      }));
      expect(layout.bodyMinHeight).toBe(`${height}px`);
      expect(layout.overflow).toBeLessThanOrEqual(0);
    }
  });

  test("on iOS, the installed app keeps the header below the status-bar blur", async ({ page }) => {
    // Chromium can't match the iOS-only @supports rule, so check it is there.
    await openApp(page, { language: "fil" });
    const ruleText = await page.evaluate(() => {
      const found = [];
      const walk = (rules) => {
        for (const rule of rules) {
          if (rule.cssRules) walk(rule.cssRules);
          if (rule.conditionText && rule.conditionText.includes("-webkit-touch-callout")) found.push(rule.cssText);
        }
      };
      for (const sheet of document.styleSheets) walk(sheet.cssRules);
      return found.join("\n");
    });
    expect(ruleText).toContain("safe-area-inset-top");
    expect(ruleText).toContain("1.8");
    // The status bar gets its own background (the theme-color) instead of
    // the page being drawn, and blurred, underneath it.
    await expect(page.locator('meta[name="apple-mobile-web-app-status-bar-style"]')).toHaveAttribute("content", "default");
    for (const theme of ["light", "dark"]) {
      const isLight = await page.evaluate(() => document.body.classList.contains("light-mode"));
      if ((theme === "light") !== isLight) await page.locator("#theme-toggle").click();
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", theme === "light" ? "#f4f4f5" : "#18181b");
    }
  });
});

test.describe("interface polish (Apple design review)", () => {
  test("the theme button stays usable while the theme animates, and a second tap reverses it", async ({ page }) => {
    await openApp(page, { language: "en" });
    const theme = page.locator("#theme-toggle");
    await theme.click();
    await expect(theme).toBeEnabled();
    await theme.click();
    await expect(page.locator("body")).not.toHaveClass(/light-mode/);
    await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", /.+/);
    expect(await page.evaluate(() => localStorage.getItem("de-pindot-theme"))).toBe("dark");
  });

  test("the interface uses the system font; the typed words keep the chosen font", async ({ page }) => {
    await openApp(page, { language: "en" });
    const family = (selector) => page.locator(selector).evaluate((element) => getComputedStyle(element).fontFamily);
    expect(await family("#instructions")).toMatch(/system-ui|ui-sans-serif/);
    expect(await family("#word-display")).toMatch(/monospace/);
  });

  test("the practice content button is icon-only and names the selection in its label and tooltip", async ({ page }) => {
    await openApp(page, { language: "en" });
    const toggle = page.locator("#practice-content-toggle");
    await expect(toggle).toHaveAccessibleName("Practice content: Random words");
    await expect(toggle).toHaveAttribute("title", "Practice content: Random words");
    await expect(page.locator("#practice-content-selection")).toHaveClass(/sr-only/);
    const box = await toggle.boundingBox();
    expect(box.width).toBeLessThan(48);
  });

  test("the typing screen sits in the upper part of a desktop window", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openApp(page, { language: "en" });
    const box = await page.locator("#test-controls").boundingBox();
    expect(box.y).toBeLessThan(800 * 0.3);
  });
});

test.describe("interface polish on a phone @mobile", () => {
  test("the language switch is a slim track with a pill-shaped knob, and still 44 px tall to tap", async ({ page }) => {
    await openApp(page, { language: "en" });
    const toggle = page.locator("#language-toggle");
    const box = await toggle.boundingBox();
    expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
    const knob = await toggle.evaluate((element) => {
      const style = getComputedStyle(element, "::before");
      return { width: parseFloat(style.width), height: parseFloat(style.height) };
    });
    expect(knob.width).toBeGreaterThan(knob.height);
    expect(knob.height).toBeLessThanOrEqual(28);
  });

  test("the instructions are left-aligned, not stretched to fill the line", async ({ page }) => {
    await openApp(page, { language: "fil" });
    const align = await page.locator("#instructions").evaluate((element) => getComputedStyle(element).textAlign);
    expect(align).not.toBe("justify");
  });
});

test.describe("design audit, December 2026", () => {
  test("the hidden typing box's screen reader label follows the interface language", async ({ page }) => {
    await openApp(page, { language: "fil" });
    await expect(page.locator("#typing-input")).toHaveAttribute("aria-label", "I-type ang mga salitang nakikita");
    await page.locator("#language-toggle").click();
    await expect(page.locator("#typing-input")).toHaveAttribute("aria-label", "Type the displayed words");
  });

  test("a first visit follows the system's light theme, and the header button's choice sticks", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await openApp(page, { language: "en" });
    await expect(page.locator("body")).toHaveClass(/light-mode/);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("body")).not.toHaveClass(/light-mode/);
    await page.locator("#theme-toggle").click();
    await expect(page.locator("body")).toHaveClass(/light-mode/);
    await page.emulateMedia({ colorScheme: "dark" });
    await page.reload();
    await expect(page.locator("body")).toHaveClass(/light-mode/);
  });

  test("emerald is the default accent in both themes, and a saved teal becomes emerald", async ({ page }) => {
    await openApp(page, { language: "en", storage: { "de-pindot-accent-light": "teal", "de-pindot-theme": "light" } });
    await expect(page.locator("body")).toHaveAttribute("data-accent", "emerald");
    await expect(page.locator("#accent-setting")).toHaveValue("emerald");
    await page.locator("#theme-toggle").click();
    await expect(page.locator("body")).toHaveAttribute("data-accent", "emerald");
  });
});
