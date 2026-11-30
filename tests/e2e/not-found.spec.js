// The custom 404 page (public/404.html) served for unknown paths.
const { test, expect } = require("@playwright/test");
const path = require("node:path");

// The test server sends the production CSP, which blocks inline scripts, so
// axe is evaluated through Playwright rather than added as a <script> tag.
const axeSource = require("node:fs").readFileSync(path.join(path.dirname(require.resolve("axe-core")), "axe.min.js"), "utf8");

test("404 page shows both languages and links back to the app", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Hindi makita ang pahinang ito" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.locator("body")).not.toHaveClass(/light-mode/);
  await page.getByRole("link", { name: "Back to de-pindot" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("#home-link")).toBeVisible();
});

for (const theme of ["dark", "light"]) {
  test(`404 page has no WCAG A/AA violations in ${theme} mode`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("de-pindot-theme", value), theme);
    await page.goto("/no-such-page");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    if (theme === "light") await expect(page.locator("body")).toHaveClass(/light-mode/);
    await page.evaluate(axeSource);
    const found = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] });
      return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    });
    expect(found).toEqual([]);
  });
}
