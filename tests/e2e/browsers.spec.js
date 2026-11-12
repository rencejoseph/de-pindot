// A smoke test of every screen, run in Chromium with the other tests and,
// in CI's cross-browser job, in Firefox, desktop WebKit (Safari's engine)
// and WebKit as an iPhone (CROSS_BROWSER=1, see playwright.config.js).
const { test, expect } = require("@playwright/test");
const { openApp, trackPageErrors } = require("./helpers");

const passage = { id: "smoke", title: "Smoke", type: "passage", text: "the quick brown fox jumps" };

test("@cross-browser every screen opens and a test can be typed", async ({ page, isMobile }) => {
  const errors = trackPageErrors(page);
  await openApp(page, {
    storage: {
      "de-pindot-custom-content": [passage],
      "de-pindot-content-mode": "passage",
      "de-pindot-selected-content": passage.id,
    },
  });
  const press = (locator) => (isMobile ? locator.tap() : locator.click());

  await press(page.locator("#typing-frame"));
  await page.keyboard.type(passage.text);
  await expect(page.locator("#results-panel")).toBeVisible();
  await expect(page.locator("#result-accuracy")).toHaveText("100");
  await press(page.locator("#results-restart-button"));
  await expect(page.locator("#test-panel")).toBeVisible();

  await press(page.locator("#progress-toggle"));
  await expect(page.locator("#progress-panel")).toBeVisible();
  await press(page.locator("#progress-back-button"));

  for (const tool of ["dictation", "recall"]) {
    await press(page.locator("#study-toggle"));
    await press(page.locator(`#study-open-${tool}`));
    await expect(page.locator(`#${tool}-panel`)).toBeVisible();
    await press(page.locator(`#${tool}-close`));
    await expect(page.locator("#test-panel")).toBeVisible();
  }

  await press(page.locator("#settings-toggle"));
  await expect(page.locator("#settings-menu")).toBeVisible();
  await page.keyboard.press("Escape");

  await press(page.locator("#language-toggle"));
  await expect(page.locator("html")).toHaveAttribute("lang", "fil");
  await press(page.locator("#theme-toggle"));
  await expect(page.locator("body")).toHaveClass(/light-mode/);

  expect(errors).toEqual([]);
});
