// Automated WCAG 2 A/AA checks (axe-core) on every screen, in both themes.
const { test, expect } = require("@playwright/test");
const path = require("node:path");
const { openApp, displayedWords, openStudyTool, openKeyboardTester } = require("./helpers");

// The test server sends the production CSP, which blocks inline scripts, so
// axe is evaluated through Playwright rather than added as a <script> tag.
const axeSource = require("node:fs").readFileSync(path.join(path.dirname(require.resolve("axe-core")), "axe.min.js"), "utf8");

async function violations(page) {
  // Entrance animations fade content in; measure contrast once they finish.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {}))));
  if (!(await page.evaluate(() => Boolean(window.axe)))) await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const result = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
    return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
}

for (const theme of ["dark", "light"]) {
  test(`no WCAG A/AA violations in ${theme} mode`, async ({ page }) => {
    await openApp(page, { language: "en", storage: { "de-pindot-theme": theme } });
    const screens = {
      test: async () => {},
      results: async () => {
        await page.locator("#mode-toggle").click();
        for (let i = 0; i < 3; i++) await page.locator("#word-count-setting").click();
        await page.keyboard.type((await displayedWords(page)).join(" "));
        await expect(page.locator("#results-panel")).toBeVisible();
      },
      progress: async () => page.locator("#progress-toggle").click(),
      keyboardTester: async () => {
        await page.locator("#progress-back-button").click();
        await openKeyboardTester(page);
      },
      settings: async () => {
        await page.locator("#keyboard-tester-close").click();
        await page.locator("#settings-toggle").click();
        await expect(page.locator("#settings-menu")).toBeVisible();
      },
      privacy: async () => {
        await page.locator("#privacy-open").click();
        await expect(page.locator("#privacy-dialog")).toBeVisible();
      },
      study: async () => {
        await page.keyboard.press("Escape");
        await expect(page.locator("#privacy-dialog")).toBeHidden();
        await page.locator("#study-toggle").click();
        await expect(page.locator("#study-panel")).toBeVisible();
      },
      dictation: async () => {
        await page.locator("#study-open-dictation").click();
        await page.getByRole("button", { name: "New set" }).click();
      },
      recallEditor: async () => {
        await page.locator("#dictation-close").click();
        await page.locator("#study-toggle").click();
        await page.locator("#study-open-recall").click();
        await page.getByRole("button", { name: "New topic" }).click();
        await page.locator("#recall-notes-input").fill("Photosynthesis happens in leaves with chlorophyll and sunlight.");
        await expect(page.locator("#recall-panel .recall-chip").first()).toBeVisible();
      },
      recallResults: async () => {
        await page.getByRole("button", { name: "Cancel" }).click();
        await page.getByRole("button", { name: "Practice the sample topic The Water Cycle" }).click();
        await page.getByRole("button", { name: "Hide notes and start" }).click();
        await page.locator("#recall-answer").fill("evaporation and clouds");
        await page.getByRole("button", { name: "Check" }).click();
        await expect(page.locator("#recall-score")).toBeVisible();
      },
    };
    for (const [name, open] of Object.entries(screens)) {
      await open();
      expect(await violations(page), `${theme} ${name}`).toEqual([]);
    }
  });
}
