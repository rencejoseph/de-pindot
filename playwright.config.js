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
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: {
    command: "node scripts/serve.js",
    url: "http://localhost:5500",
    reuseExistingServer: !process.env.CI,
  },
});
