// Dictation with the device voice (speech synthesis). Headless Chromium has
// no voices, so each test installs a fake speechSynthesis with the voices a
// real device would have and records what the app asks it to say.
const { test, expect } = require("@playwright/test");
const { openApp, trackPageErrors, openStudyTool } = require("./helpers");

const panel = (page) => page.locator("#dictation-panel");

const englishVoice = { name: "Samantha", lang: "en-US", localService: true, default: true };
const tagalogVoice = { name: "Filipino", lang: "fil-PH", localService: true, default: false };
const onlineEnglishVoice = { name: "Google US English", lang: "en-US", localService: false, default: false };

async function installVoices(page, voices) {
  await page.addInitScript((voices) => {
    window.e2eSpoken = [];
    const fake = {
      getVoices: () => voices.map((voice) => ({ voiceURI: voice.name, ...voice })),
      speak(utterance) {
        window.e2eSpoken.push({ text: utterance.text, lang: utterance.lang, rate: utterance.rate, voice: utterance.voice?.name });
        setTimeout(() => utterance.onend?.(), 10);
      },
      cancel() {},
      pause() {},
      resume() {},
      addEventListener() {},
      removeEventListener() {},
      speaking: false,
      pending: false,
      paused: false,
    };
    Object.defineProperty(window, "speechSynthesis", { value: fake, configurable: true });
    window.SpeechSynthesisUtterance = class {
      constructor(text) {
        this.text = text;
      }
    };
  }, voices);
}

const spoken = (page) => page.evaluate(() => window.e2eSpoken);

async function openSample(page, title, { otherLanguage = false } = {}) {
  await openStudyTool(page, "dictation");
  if (otherLanguage) await panel(page).locator("details summary").click();
  await page.getByRole("button", { name: `Practice the sample set ${title}` }).click();
}

test.describe("dictation with the device voice", () => {
  test("a sample can be practiced straight away: the device says each word", async ({ page }) => {
    const errors = trackPageErrors(page);
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "en" });
    await openSample(page, "Colors");

    await expect(panel(page)).toContainText("The app will say each word");
    await expect(panel(page).locator("[data-dictation-no-voice]")).toHaveCount(0);
    await expect(panel(page).locator("details")).toHaveCount(0);
    await expect(page.getByLabel("Shuffle the words")).toBeVisible();
    await expect(page.getByLabel("Say the words slower")).not.toBeChecked();

    await page.getByRole("button", { name: "Start" }).click();
    await expect.poll(() => spoken(page)).toEqual([{ text: "red", lang: "en-US", rate: 0.9, voice: "Samantha" }]);
    await expect(page.locator("#dictation-answer")).toBeFocused();

    await page.getByRole("button", { name: "Play again" }).click();
    await expect.poll(async () => (await spoken(page)).length).toBe(2);

    await page.locator("#dictation-answer").fill("red");
    await page.locator("#dictation-answer").press("Enter");
    await expect.poll(async () => (await spoken(page)).at(-1).text).toBe("blue");
    expect(errors).toEqual([]);
  });

  test("Slower says the word again at a slower rate, and is remembered", async ({ page }) => {
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "en" });
    await openSample(page, "Colors");
    await page.getByRole("button", { name: "Start" }).click();

    const slower = page.getByRole("button", { name: "Say the words slower" });
    await expect(slower).toHaveAttribute("aria-pressed", "false");
    await slower.click();
    await expect(slower).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await spoken(page)).at(-1)).toMatchObject({ text: "red", rate: 0.6 });
    await expect(page.locator("#dictation-answer")).toBeFocused();
    expect(await page.evaluate(() => localStorage.getItem("de-pindot-dictation-slow"))).toBe("true");

    await page.reload();
    await openSample(page, "Colors");
    await expect(page.getByLabel("Say the words slower")).toBeChecked();
  });

  test("on a device without a Filipino voice (iPhone), a Filipino set falls back to a reader", async ({ page }) => {
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "fil" });
    await openStudyTool(page, "dictation");
    await page.getByRole("button", { name: "Magsanay sa halimbawang set na Mga Kulay" }).click();
    const notice = panel(page).locator("[data-dictation-no-voice]");
    await expect(notice).toContainText("Walang boses na Filipino");
    await expect(panel(page).locator("details")).toHaveCount(1);
    await expect(panel(page).locator("input[type='checkbox']")).toHaveCount(0);

    await page.getByRole("button", { name: "Simulan" }).click();
    await expect(page.locator("#dictation-answer")).toBeVisible();
    // Never an English voice for Filipino words.
    expect(await spoken(page)).toEqual([]);
  });

  test("on a device with a Filipino voice (Android), Filipino words are said in Filipino", async ({ page }) => {
    await installVoices(page, [englishVoice, tagalogVoice]);
    await openApp(page, { language: "fil" });
    await openStudyTool(page, "dictation");
    await page.getByRole("button", { name: "Magsanay sa halimbawang set na Mga Kulay" }).click();
    await expect(panel(page).locator("[data-dictation-no-voice]")).toHaveCount(0);
    await page.getByRole("button", { name: "Simulan" }).click();
    await expect.poll(() => spoken(page)).toEqual([{ text: "pula", lang: "fil-PH", rate: 0.9, voice: "Filipino" }]);
  });

  test("online voices are never used, so the words never leave the device", async ({ page }) => {
    await installVoices(page, [onlineEnglishVoice]);
    await openApp(page, { language: "en" });
    await openSample(page, "Colors");
    await expect(panel(page).locator("[data-dictation-no-voice]")).toContainText("This device has no English voice");
    await page.getByRole("button", { name: "Start" }).click();
    expect(await spoken(page)).toEqual([]);
  });

  test("in the editor, the speaker lets the adult hear the device voice; a recording is played instead when there is one", async ({ page }) => {
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "en" });
    await openStudyTool(page, "dictation");
    await page.getByRole("button", { name: "New set" }).click();
    await page.locator("#dictation-title-input").fill("Mixed");
    await page.locator("#dictation-language-select").selectOption("en");
    await page.locator(".dictation-word-input").first().fill("cat");
    await page.locator(".dictation-word-input").first().press("Enter");
    await page.locator(".dictation-word-input").nth(1).fill("dog");

    await page.getByRole("button", { name: "Hear the device voice say cat" }).click();
    await expect.poll(async () => (await spoken(page)).at(-1).text).toBe("cat");

    await page.getByRole("button", { name: "Record dog" }).click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: "Stop recording" }).click();
    await expect(page.getByRole("button", { name: "Play recording of dog" })).toBeEnabled();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(panel(page)).toContainText("1 of 2 recorded");

    await page.evaluate(() => {
      window.e2ePlays = 0;
      window.e2eSpoken = [];
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        window.e2ePlays++;
        return play.apply(this, args).catch(() => {});
      };
    });
    await page.getByRole("button", { name: "Practice Mixed" }).click();
    // Every word can be said (voice or recording), so shuffling is offered.
    await expect(page.getByLabel("Shuffle the words")).toBeVisible();
    await page.getByRole("button", { name: "Start" }).click();
    await expect.poll(() => spoken(page)).toEqual([expect.objectContaining({ text: "cat" })]);
    await page.locator("#dictation-answer").fill("cat");
    await page.locator("#dictation-answer").press("Enter");
    await expect.poll(() => page.evaluate(() => window.e2ePlays)).toBe(1);
    expect((await spoken(page)).length).toBe(1);
  });

  test("a set without recordings is listed as said by the device voice", async ({ page }) => {
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "en" });
    await openStudyTool(page, "dictation");
    await page.getByRole("button", { name: "Add Colors to my sets" }).click();
    // Adding a sample opens it in the editor, to change words or record.
    await page.getByRole("button", { name: "Save" }).click();
    await expect(panel(page).locator("[data-set-id]")).toContainText("said by the device voice");
  });
});

test.describe("dictation for young learners", () => {
  test("progress dots, a star for each right answer, and stars on the results", async ({ page }) => {
    const errors = trackPageErrors(page);
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "en" });
    await openSample(page, "Days of the Week");
    // The panel introduction is only shown on the list of sets.
    await expect(page.locator("#dictation-description")).toBeHidden();
    await expect(panel(page).locator(".dictation-tile")).toHaveCount(1);
    await page.getByRole("button", { name: "Start" }).click();

    const dots = panel(page).locator(".dictation-dot");
    await expect(dots).toHaveCount(7);
    await expect(dots.nth(0)).toHaveClass(/is-current/);

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    for (const [index, day] of days.entries()) {
      const typed = index < 5 ? day : "wrong";
      await page.locator("#dictation-answer").fill(typed);
      await page.locator("#dictation-answer").press("Enter");
      if (typed === day) {
        await expect(panel(page).locator(".dictation-star-badge")).toBeVisible();
        await expect(panel(page)).toContainText("Correct!");
      } else {
        await expect(dots.nth(index)).toHaveClass(/is-missed/);
        await page.locator("#dictation-panel button[type=submit]").click();
      }
    }

    await expect(page.locator("#dictation-score")).toHaveText("5 of 7 correct");
    await expect(panel(page).getByRole("img", { name: "2 of 3 stars" })).toBeVisible();
    await expect(panel(page).locator(".dictation-star.is-earned")).toHaveCount(2);
    await expect(panel(page).locator(".dictation-headline")).toHaveText("Good work!");
    expect(errors).toEqual([]);
  });

  test("a perfect score earns three stars", async ({ page }) => {
    await installVoices(page, [englishVoice]);
    await openApp(page, { language: "fil" });
    await openStudyTool(page, "dictation");
    await page.getByRole("button", { name: "Magsanay sa halimbawang set na Mga Araw ng Linggo" }).click();
    await page.getByRole("button", { name: "Simulan" }).click();
    for (const day of ["Lunes", "Martes", "Miyerkoles", "Huwebes", "Biyernes", "Sabado", "Linggo"]) {
      await page.locator("#dictation-answer").fill(day);
      await page.locator("#dictation-answer").press("Enter");
      await expect(panel(page)).toContainText("Tama!");
    }
    await expect(panel(page).getByRole("img", { name: "3 sa 3 bituin" })).toBeVisible();
    await expect(panel(page).locator(".dictation-headline")).toHaveText("Perpekto!");
  });
});

test("@mobile sample cards fit a phone: icon-only Add, full-size buttons", async ({ page }) => {
  await installVoices(page, [englishVoice]);
  await openApp(page, { language: "en" });
  await openStudyTool(page, "dictation", { tap: true });
  // Measure only once the saved sets have loaded and the list is final.
  await expect(panel(page)).not.toContainText("Loading your sets");
  const add = page.getByRole("button", { name: "Add At School to my sets" });
  await expect(add).toBeVisible();
  const box = await add.boundingBox();
  expect(Math.round(box.width)).toBeGreaterThanOrEqual(44);
  expect(Math.round(box.width)).toBeLessThanOrEqual(48);
  const title = panel(page).locator("[data-sample-id='sample-en-school'] .dictation-set-title");
  const lineHeight = await title.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight));
  expect((await title.boundingBox()).height).toBeLessThan(lineHeight * 1.5);
});
