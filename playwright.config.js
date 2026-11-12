// @ts-check
const { defineConfig, devices } = require("@playwright/test");

// Mirrors the local development setup in the README: the static frontend on
// port 5500 and the FastAPI word-list API on port 8000.
// Set PYTHON to use a specific interpreter, e.g. backend\venv\Scripts\python on Windows.
const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");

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
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, grepInvert: /@mobile/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ },
  ],
  webServer: [
    {
      command: `${python} -m http.server 5500 --bind 127.0.0.1 --directory public`,
      url: "http://localhost:5500",
      stderr: "ignore", // per-request access log
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `${python} -m uvicorn backend.main:app --host 127.0.0.1 --port 8000`,
      url: "http://127.0.0.1:8000/",
      reuseExistingServer: !process.env.CI,
    },
  ],
});
