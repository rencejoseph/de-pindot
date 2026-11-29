// Playful motion: confetti for a new personal best and for a perfect
// dictation, the word bounce while typing, the shake for a wrong dictation
// answer, and nothing of it when the system asks for reduced motion.
const { test, expect } = require("@playwright/test");
const { openApp, displayedWords, openStudyTool } = require("./helpers");

async function wordMode15(page) {
  await page.locator("#mode-toggle").click();
  for (let i = 0; i < 3; i++) await page.locator("#word-count-setting").click();
  await expect(page.locator("#word-count-value")).toHaveText("15");
}

async function typeAllWords(page, delay) {
  const words = await displayedWords(page);
  await page.keyboard.type(`${words.slice(0, 15).join(" ")}`, { delay });
  await expect(page.locator("#results-panel")).toBeVisible();
}

test("a new personal best shows a badge and confetti", async ({ page }) => {
  await openApp(page, { language: "en" });
  await wordMode15(page);
  await typeAllWords(page, 40);
  await expect(page.locator("#result-best")).toBeHidden();

  await page.locator("#results-restart-button").click();
  await typeAllWords(page, 0);
  await expect(page.locator("#result-best")).toBeVisible();
  await expect(page.locator("#result-best")).toContainText("New personal best!");
  await expect(page.locator(".confetti")).toHaveCount(1);
  await expect(page.locator(".confetti")).toHaveCount(0, { timeout: 4000 });
});

test("correctly typed words bounce", async ({ page }) => {
  await openApp(page, { language: "en" });
  const [first] = await displayedWords(page);
  await page.keyboard.type(`${first} `);
  await expect(page.locator("#word-display .word").first()).toHaveClass(/word-pop/);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("there is no confetti or word bounce", async ({ page }) => {
    await openApp(page, { language: "en" });
    await wordMode15(page);
    await typeAllWords(page, 40);
    await page.locator("#results-restart-button").click();
    await typeAllWords(page, 0);
    await expect(page.locator("#result-best")).toBeVisible();
    await page.waitForTimeout(400);
    await expect(page.locator(".confetti")).toHaveCount(0);
    await expect(page.locator("#word-display .word-pop")).toHaveCount(0);
  });
});

test("dictation: Play again pulses while speaking, a wrong answer shakes, a perfect score gets confetti", async ({ page }) => {
  await page.addInitScript(() => {
    const voices = [{ name: "Samantha", lang: "en-US", localService: true, default: true }];
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        getVoices: () => voices,
        // Stays "speaking" for half a second, like a real voice.
        speak(utterance) {
          setTimeout(() => utterance.onstart?.(), 0);
          setTimeout(() => utterance.onend?.(), 500);
        },
        cancel() {},
        addEventListener() {},
      },
    });
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
  });
  await openApp(page, { language: "en" });
  await openStudyTool(page, "dictation");
  await page.getByRole("button", { name: "Practice the sample set Days of the Week" }).click();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.locator(".dictation-play")).toHaveClass(/is-speaking/);
  await expect(page.locator(".dictation-play")).not.toHaveClass(/is-speaking/);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  // One wrong answer first, on a separate run of the set.
  await page.locator("#dictation-answer").fill("Munday");
  await page.locator("#dictation-answer").press("Enter");
  await expect(page.locator("#dictation-answer")).toHaveClass(/is-incorrect/);
  await page.getByRole("button", { name: "Stop" }).click();

  await page.getByRole("button", { name: "Practice the sample set Days of the Week" }).click();
  await page.getByRole("button", { name: "Start" }).click();
  for (const day of days) {
    await page.locator("#dictation-answer").fill(day);
    await page.locator("#dictation-answer").press("Enter");
    await expect(page.locator(".dictation-star-badge")).toBeVisible();
  }
  await expect(page.locator("#dictation-score")).toHaveText("7 of 7 correct");
  await expect(page.locator(".confetti").first()).toBeAttached();
});

test.describe("session-length controls", () => {
  test("changing the duration rolls only the digits that changed; Restart updates instantly", async ({ page }) => {
    await openApp(page, { language: "en" });
    const value = page.locator("#duration-value");
    await page.locator("#duration-setting").click(); // 30 -> 60
    await expect(value).toHaveText("60");
    await expect(value.locator(".setting-digit.is-changed.from-below")).toHaveCount(1);
    await page.locator("#duration-setting").click(); // 60 -> 120
    await expect(value).toHaveText("120");
    await page.locator("#duration-setting").click(); // 120 wraps to 15
    await expect(value).toHaveText("15");
    await expect(value.locator(".setting-digit.is-changed.from-above")).toHaveCount(2);
    await page.locator("#restart-button").click();
    await expect(value).toHaveText("15");
    await expect(value.locator(".setting-digit")).toHaveCount(0);
  });

  test("the mode button cross-fades its icon in place", async ({ page }) => {
    await openApp(page, { language: "en" });
    const timer = page.locator("#mode-toggle .time-mode-icon");
    const list = page.locator("#mode-toggle .word-mode-icon");
    await expect(list).toHaveClass(/is-inactive/);
    await page.locator("#mode-toggle").click();
    await expect(timer).toHaveClass(/is-inactive/);
    await expect(list).not.toHaveClass(/is-inactive/);
    await expect(list).toHaveCSS("opacity", "1");
    await expect(timer).toHaveCSS("opacity", "0");
  });
});

test.describe("instructions", () => {
  async function instructionAnimations(page) {
    return page.locator("#instructions").evaluate((element) => element.getAnimations().length);
  }

  test("fade in when switching between timed and word-count tests, not when only the count changes", async ({ page }) => {
    await openApp(page, { language: "en" });
    const instructions = page.locator("#instructions");
    await expect(instructions).toContainText("The timer starts");
    expect(await instructionAnimations(page)).toBe(0);

    await page.locator("#mode-toggle").click();
    await expect(instructions).toContainText("Type all 30 words");
    expect(await instructionAnimations(page)).toBe(1);
    await expect.poll(() => instructionAnimations(page)).toBe(0);

    await page.locator("#word-count-setting").click();
    await expect(instructions).toContainText("Type all 60 words");
    expect(await instructionAnimations(page)).toBe(0);
  });
});
