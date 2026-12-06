const { test, expect } = require("@playwright/test");
const { openApp } = require("./helpers");

async function openPrivacy(page) {
  await page.locator("#settings-toggle").click();
  await page.locator("#privacy-open").click();
  await expect(page.locator("#privacy-dialog")).toBeVisible();
}

test("privacy notice opens from Settings, closes with Escape and returns focus", async ({ page }) => {
  await openApp(page, { language: "en" });
  await openPrivacy(page);
  await expect(page.locator("#privacy-title")).toHaveText("Your data stays on this device");
  await expect(page.locator("#settings-menu")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("#privacy-dialog")).toBeHidden();
  await expect(page.locator("#settings-toggle")).toBeFocused();
});

test("privacy notice closes with its button and shows Filipino text", async ({ page }) => {
  await openApp(page, { language: "fil" });
  await openPrivacy(page);
  await expect(page.locator("#privacy-title")).toHaveText("Nasa device mo lang ang iyong data");
  await expect(page.locator("#privacy-close")).toHaveAttribute("aria-label", "Isara");
  await page.locator("#privacy-close").click();
  await expect(page.locator("#privacy-dialog")).toBeHidden();
  await expect(page.locator("#settings-toggle")).toBeFocused();
});

test("typing while the privacy notice is open does not start the test", async ({ page }) => {
  await openApp(page, { language: "en" });
  await openPrivacy(page);
  await page.keyboard.type("abc");
  await page.keyboard.press("Escape");
  await expect(page.locator("body")).not.toHaveClass(/is-typing/);
});

test("privacy close button is a 44 px touch target inside a phone screen @mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await openApp(page, { language: "en" });
  await openPrivacy(page);
  const box = await page.locator("#privacy-close").boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(375);
  expect(box.y + box.height).toBeLessThanOrEqual(667);
  expect(Math.round(box.width)).toBeGreaterThanOrEqual(44);
  expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
});

test("privacy notice names who runs de-pindot and how to reach them", async ({ page }) => {
  await openApp(page, { language: "en" });
  await openPrivacy(page);
  await expect(page.locator("#privacy-contact-text")).toContainText("Rence Joseph Cadsawan");
  await expect(page.locator("#privacy-contact-email")).toHaveAttribute("href", "mailto:rencejosephcadsawan@gmail.com");
  await expect(page.locator("#privacy-contact-issues")).toHaveText("GitHub issues");
  await expect(page.locator("#privacy-contact-issues")).toHaveAttribute("href", "https://github.com/rencejoseph/de-pindot/issues");
});

test("privacy contact section is in Filipino", async ({ page }) => {
  await openApp(page, { language: "fil" });
  await openPrivacy(page);
  await expect(page.locator("#privacy-contact-heading")).toHaveText("Sino ang nagpapatakbo ng de-pindot");
  await expect(page.locator("#privacy-contact-issues")).toHaveText("Mga issue sa GitHub");
});
