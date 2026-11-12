// Key sound timing: every key press should start exactly one Web Audio
// click, promptly, and never fall back to the slower media-element player.
const { test, expect } = require("@playwright/test");
const { openApp, displayedWords } = require("./helpers");

async function recordSounds(page) {
  await page.addInitScript(() => {
    window.soundLog = { keys: [], starts: [], mediaPlays: 0 };
    window.addEventListener("keydown", () => window.soundLog.keys.push(performance.now()), true);
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.soundLog.starts.push(performance.now());
      return start.apply(this, args);
    };
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.soundLog.mediaPlays++;
      return play.apply(this, args);
    };
  });
}

test.describe("key sound", () => {
  test("each key press clicks promptly through Web Audio, even before any tap", async ({ page }) => {
    await recordSounds(page);
    await openApp(page, { language: "en", storage: { "de-pindot-key-sound": "true" } });
    await page.waitForTimeout(300); // let the sound file load
    const [first, second] = await displayedWords(page);
    await page.keyboard.type(`${first} ${second}`, { delay: 80 });

    const log = await page.evaluate(() => window.soundLog);
    expect(log.mediaPlays).toBe(0);
    expect(log.starts.length).toBe(log.keys.length);
    const delays = log.starts.map((startedAt, index) => startedAt - log.keys[index]);
    // The very first key also wakes the audio engine.
    expect(Math.max(...delays.slice(1))).toBeLessThan(20);
    expect(delays[0]).toBeLessThan(60);
  });

  test("no sound when the key sound is off", async ({ page }) => {
    await recordSounds(page);
    await openApp(page, { language: "en" });
    const [first] = await displayedWords(page);
    await page.keyboard.type(first, { delay: 30 });
    const log = await page.evaluate(() => window.soundLog);
    expect(log.starts.length + log.mediaPlays).toBe(0);
  });
});

test.describe("key sound on a phone @mobile", () => {
  test("a word-building keyboard clicks on each key, not all at once at the end", async ({ page, context }) => {
    await recordSounds(page);
    await openApp(page, { language: "en", storage: { "de-pindot-key-sound": "true" } });
    await page.waitForTimeout(300);
    const [first] = await displayedWords(page);
    await page.locator("#typing-frame").tap();
    const cdp = await context.newCDPSession(page);
    const word = first.slice(0, 3);
    for (let length = 1; length <= word.length; length++) {
      await cdp.send("Input.imeSetComposition", { text: word.slice(0, length), selectionStart: length, selectionEnd: length });
      await page.waitForTimeout(80);
      expect(await page.evaluate(() => window.soundLog.starts.length)).toBe(length);
    }
    await cdp.send("Input.insertText", { text: word });
    await page.waitForTimeout(80);
    // Committing the word types it, silently: the clicks already happened.
    expect(await page.evaluate(() => window.soundLog.starts.length)).toBe(word.length);
    await expect(page.locator("#word-display .word").first().locator(".text-emerald-400")).toHaveCount(word.length);
  });
});
