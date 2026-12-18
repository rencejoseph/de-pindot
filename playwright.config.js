// @ts-check
const { defineConfig, devices } = require("@playwright/test");

// The app is static files; scripts/serve.js serves public/ on port 5500 with
// the production security headers from vercel.json.
module.exports = defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:5500",
    trace: "off",
    // A fake microphone that plays a tone, so recording can be tested.
    launchOptions: {
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
    },
    permissions: ["microphone"],
    // The offline service worker would serve saved copies and hide
    // requests from page.route; only tests/e2e/pwa.spec.js turns it on.
    serviceWorkers: "block",
    // The app follows the system theme until the user picks one, and most
    // tests expect the dark theme; tests that need light set it themselves.
    colorScheme: "dark",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
    // Firefox and WebKit (Safari's engine) run a smoke test of every screen
    // (tests/e2e/browsers.spec.js), only when CROSS_BROWSER is set: they
    // need `npx playwright install firefox webkit`. CI runs them in their
    // own job. The Chromium-only microphone flags and permission are left
    // out for them.
    ...(process.env.CROSS_BROWSER
      ? [
          ["firefox", devices["Desktop Firefox"]],
          ["webkit", devices["Desktop Safari"]],
          ["webkit-iphone", devices["iPhone 13"]],
        ].map(([name, device]) => ({
          name,
          use: { ...device, launchOptions: {}, permissions: [] },
          grep: /@cross-browser/,
        }))
      : []),
  ],
  webServer: {
    command: "node scripts/serve.js",
    url: "http://localhost:5500",
    reuseExistingServer: !process.env.CI,
  },
});
