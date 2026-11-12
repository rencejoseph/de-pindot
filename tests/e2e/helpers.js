const { expect } = require("@playwright/test");

/**
 * Opens the app as a returning visitor: the first-visit guide is marked as
 * seen and the language is preset, so tests start on the typing screen.
 */
async function openApp(page, { language = "en", storage = {} } = {}) {
  await page.addInitScript(
    ({ language, storage }) => {
      // Only seed once, so reloads inside a test keep what the app saved.
      if (sessionStorage.getItem("e2e-seeded")) return;
      sessionStorage.setItem("e2e-seeded", "1");
      localStorage.setItem("de-pindot-tour-seen", "1");
      localStorage.setItem("de-pindot-language", language);
      for (const [key, value] of Object.entries(storage)) {
        localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
      }
    },
    { language, storage },
  );
  await page.goto("/");
  await expect(page.locator("#word-display .word").first()).toBeVisible();
}

/** Waits until the word list from the API has replaced the built-in list. */
async function waitForOnlineWordList(page, count) {
  // The app formats counts for display ("1,551"), so allow a separator.
  const digits = String(count).replace(/\B(?=(\d{3})+(?!\d))/g, "[,.\\s]?");
  await expect(page.locator("#wordlist-status")).toContainText(new RegExp(`\\b${digits}\\b`));
}

/** Returns the words currently shown in the typing area. */
async function displayedWords(page) {
  return page.locator("#word-display .word").allTextContents();
}

/** Collects uncaught errors and console errors for the whole test. */
function trackPageErrors(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

/** Opens a study tool from the Study hub (header Study button, then its card). */
async function openStudyTool(page, tool, { tap = false } = {}) {
  const press = (locator) => (tap ? locator.tap() : locator.click());
  await press(page.locator("#study-toggle"));
  await press(page.locator(`#study-open-${tool}`));
  await expect(page.locator(`#${tool}-panel`)).toBeVisible();
}

/** Opens the keyboard tester from the Settings menu. */
async function openKeyboardTester(page) {
  await page.locator("#settings-toggle").click();
  await page.locator("#keyboard-tester-toggle").click();
  await expect(page.locator("#keyboard-tester-panel")).toBeVisible();
}

module.exports = { openApp, waitForOnlineWordList, displayedWords, trackPageErrors, openStudyTool, openKeyboardTester };
