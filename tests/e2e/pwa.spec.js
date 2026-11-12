// The installable app: manifest and icons, offline support, the Install row.
const { test, expect, devices } = require("@playwright/test");
const { openApp, displayedWords } = require("./helpers");

test.use({ serviceWorkers: "allow" });

test.describe("installable app", () => {
  test("the manifest describes the app and every icon loads", async ({ page, request }) => {
    await openApp(page, { language: "en" });
    const href = await page.locator('link[rel="manifest"]').getAttribute("href");
    const manifest = await (await request.get(href)).json();
    expect(manifest).toMatchObject({ name: "de-pindot", short_name: "de-pindot", start_url: "/", display: "standalone" });
    expect(manifest.icons.some((icon) => icon.purpose === "maskable")).toBe(true);

    const icons = [...manifest.icons.map((icon) => icon.src), "/icons/apple-touch-icon.png", "/favicon.svg"];
    for (const src of icons) {
      const size = await page.evaluate(async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        return [image.naturalWidth, image.naturalHeight];
      }, src);
      expect(size[0], src).toBeGreaterThan(0);
      const declared = manifest.icons.find((icon) => icon.src === src)?.sizes;
      if (declared && declared !== "any") expect(`${size[0]}x${size[1]}`, src).toBe(declared);
    }
  });

  test("works offline once it has been opened", async ({ page, context }) => {
    await openApp(page, { language: "en" });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload(); // now the service worker controls the page
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

    await context.setOffline(true);
    await page.reload();
    await expect(page.locator("#word-display .word").first()).toBeVisible();
    await expect(page.locator("#wordlist-status")).toContainText("Using the English word list");

    // A full test, then a study tool, all offline.
    await page.locator("#mode-toggle").click();
    for (let i = 0; i < 3; i++) await page.locator("#word-count-setting").click();
    await page.keyboard.type((await displayedWords(page)).join(" "));
    await expect(page.locator("#results-panel")).toBeVisible();
    await page.locator("#study-toggle").click();
    await page.locator("#study-open-recall").click();
    await expect(page.locator("#recall-panel")).toContainText("The Water Cycle");
    await context.setOffline(false);
  });

  test("the status bar colour follows the theme", async ({ page }) => {
    await openApp(page, { language: "en" });
    const color = () => page.locator('meta[name="theme-color"]').getAttribute("content");
    expect(await color()).toBe("#18181b");
    await page.locator("#theme-toggle").click();
    await expect.poll(color).toBe("#f4f4f5");
  });

  test("Install app appears when the browser offers it, and opens its prompt", async ({ page }) => {
    await openApp(page, { language: "en" });
    await page.locator("#settings-toggle").click();
    const install = page.getByRole("button", { name: "Install app" });
    await expect(install).toBeHidden();

    // Simulate Chrome offering installation.
    await page.evaluate(() => {
      const event = new Event("beforeinstallprompt", { cancelable: true });
      window.promptShown = 0;
      event.prompt = () => { window.promptShown++; };
      event.userChoice = Promise.resolve({ outcome: "accepted" });
      window.dispatchEvent(event);
    });
    await expect(install).toBeVisible();
    await install.click();
    expect(await page.evaluate(() => window.promptShown)).toBe(1);
    await expect(page.locator("#settings-menu")).toBeHidden();
  });
});

test.describe("installing on iPhone @mobile", () => {
  test("Safari shows how to add the app to the home screen", async ({ browser }) => {
    const context = await browser.newContext({ ...devices["iPhone 13"] });
    const page = await context.newPage();
    await openApp(page, { language: "fil" });
    await page.locator("#settings-toggle").tap();
    const install = page.getByRole("button", { name: "I-install ang app" });
    await expect(install).toBeVisible();
    await install.tap();
    await expect(install).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#install-help")).toContainText("Add to Home Screen");
    await context.close();
  });

  test("the installed app doesn't offer to install itself", async ({ browser }) => {
    const context = await browser.newContext({ ...devices["iPhone 13"] });
    const page = await context.newPage();
    await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { get: () => true }));
    await openApp(page, { language: "en" });
    await page.locator("#settings-toggle").tap();
    await expect(page.locator("#install-app")).toBeHidden();
    await context.close();
  });
});
