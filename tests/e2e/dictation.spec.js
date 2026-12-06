const { test, expect } = require("@playwright/test");
const { openApp, trackPageErrors, openStudyTool } = require("./helpers");

const panel = (page) => page.locator("#dictation-panel");
const wordInputs = (page) => page.locator(".dictation-word-input");

// Headless Chromium on Linux (CI) has no speech voices, but Windows and macOS
// do. The tests assume none, so hide them to behave the same everywhere.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
  });
});

async function openDictation(page) {
  await openStudyTool(page, "dictation");
  await expect(page.getByRole("button", { name: "New set" })).toBeEnabled();
}

/** Creates a set through the editor; returns once it appears in the list. */
async function createSet(page, title, words, { language } = {}) {
  await page.getByRole("button", { name: "New set" }).click();
  await page.locator("#dictation-title-input").fill(title);
  if (language) await page.locator("#dictation-language-select").selectOption(language);
  for (const [index, word] of words.entries()) {
    await wordInputs(page).nth(index).fill(word);
    if (index < words.length - 1) await wordInputs(page).nth(index).press("Enter");
  }
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("#dictation-status")).toContainText(`Saved “${title}”`);
  await expect(panel(page).locator("[data-set-id]").getByText(title, { exact: true })).toBeVisible();
}

async function answer(page, typed) {
  const input = page.locator("#dictation-answer");
  await expect(input).toBeEditable();
  await input.fill(typed);
  await input.press("Enter");
}

test.describe("dictation", () => {
  test("live mode: create a set, practice it, and review missed words", async ({ page }) => {
    const errors = trackPageErrors(page);
    await openApp(page, { language: "en" });
    await openDictation(page);
    await expect(panel(page)).toContainText("No sets yet");

    await createSet(page, "Week 5 spelling", ["bulaklak", "paaralan", "kaibigan"], { language: "fil" });
    await expect(panel(page)).toContainText("Filipino · 3 words · read aloud in person");

    await page.getByRole("button", { name: "Practice Week 5 spelling" }).click();
    await expect(panel(page)).toContainText("Have someone read each word aloud");

    // The reader's list is available but collapsed so the learner can't see it.
    const readerList = panel(page).locator("details");
    await expect(readerList.locator("li").first()).toBeHidden();
    await readerList.locator("summary").click();
    await expect(readerList.locator("li")).toHaveText(["bulaklak", "paaralan", "kaibigan"]);
    await readerList.locator("summary").click();

    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.locator("#dictation-progress")).toHaveText("Word 1 of 3");
    await expect(panel(page)).toContainText("Listen for word 1");

    // Correct, ignoring capitals and surrounding spaces; moves on by itself.
    await answer(page, "  Bulaklak ");
    await expect(panel(page)).toContainText("Correct!");
    await expect(page.locator("#dictation-progress")).toHaveText("Word 2 of 3");

    // Wrong: shows the correct spelling with the missed letter marked.
    await answer(page, "paralan");
    await expect(panel(page)).toContainText("The correct spelling is:");
    await expect(panel(page).locator(".dictation-letter-wrong")).toHaveText(["a"]);
    await expect(panel(page)).toContainText("You typed: paralan");
    await page.locator("#dictation-answer").press("Enter");

    await expect(page.locator("#dictation-progress")).toHaveText("Word 3 of 3");
    await answer(page, "kaibigan");
    await expect(page.locator("#dictation-score")).toHaveText("2 of 3 correct");
    await expect(page.locator("#dictation-missed-list li")).toHaveCount(1);
    await expect(page.locator("#dictation-missed-list")).toContainText("paaralan");

    // Practicing missed words covers only those, and doesn't change the set's score.
    await page.getByRole("button", { name: "Practice missed words" }).click();
    await expect(panel(page)).toContainText("1 word to practice again");
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.locator("#dictation-progress")).toHaveText("Word 1 of 1");
    await answer(page, "paaralan");
    await expect(page.locator("#dictation-score")).toHaveText("1 of 1 correct");
    await expect(panel(page)).toContainText("Every word spelled correctly");

    await page.getByRole("button", { name: "Back to sets" }).click();
    await expect(panel(page)).toContainText("last score 2/3");
    expect(errors).toEqual([]);
  });

  test("sets persist after reloading, and can be edited and deleted", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openDictation(page);
    await createSet(page, "Animals", ["cat", "dog"]);

    await page.reload();
    await openDictation(page);
    await expect(panel(page)).toContainText("English · 2 words");

    await page.getByRole("button", { name: "Edit Animals" }).click();
    await page.getByRole("button", { name: "Add word" }).click();
    await wordInputs(page).nth(2).fill("bird");
    await page.getByRole("button", { name: "Remove word 1" }).click();
    await expect(wordInputs(page)).toHaveCount(2);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(panel(page)).toContainText("English · 2 words");

    await page.getByRole("button", { name: "Edit Animals" }).click();
    await expect(wordInputs(page).nth(0)).toHaveValue("dog");
    await expect(wordInputs(page).nth(1)).toHaveValue("bird");

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete set" }).click();
    await expect(page.locator("#dictation-status")).toHaveText("Set deleted.");
    await expect(panel(page)).toContainText("No sets yet");
  });

  test("the editor asks for a name and at least one word", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openDictation(page);
    await page.getByRole("button", { name: "New set" }).click();

    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#dictation-status")).toHaveText("Give the set a name.");

    await page.locator("#dictation-title-input").fill("Empty");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#dictation-status")).toHaveText("Add at least one word.");

    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(panel(page)).toContainText("No sets yet");
  });

  test("recorded mode: records a word and plays it during practice", async ({ page }) => {
    const errors = trackPageErrors(page);
    await openApp(page, { language: "en" });
    await openDictation(page);

    await page.getByRole("button", { name: "New set" }).click();
    await page.locator("#dictation-title-input").fill("Recorded");
    await wordInputs(page).first().fill("sun");

    // Headless Chromium has no speech voices, so before recording there is
    // nothing to play: the speaker button offers the (missing) device voice.
    const playButton = page.locator("#dictation-view [data-focus^='play-']").first();
    await expect(playButton).toHaveAccessibleName("Hear the device voice say sun");
    await expect(playButton).toBeDisabled();
    await page.getByRole("button", { name: "Record sun" }).click();
    const stopButton = page.getByRole("button", { name: "Stop recording" });
    await expect(stopButton).toBeVisible();
    await page.waitForTimeout(600);
    await stopButton.click();
    await expect(page.locator("#dictation-status")).toHaveText("Recorded “sun”.");
    await expect(playButton).toHaveAccessibleName("Play recording of sun");
    await expect(playButton).toBeEnabled();

    await page.getByRole("button", { name: "Save" }).click();
    await expect(panel(page)).toContainText("all recorded");

    // Count every audio playback the page starts.
    await page.evaluate(() => {
      window.e2ePlays = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        window.e2ePlays++;
        return play.apply(this, args).catch(() => {});
      };
    });

    await page.getByRole("button", { name: "Practice Recorded" }).click();
    await expect(panel(page)).toContainText("The app will say each word");
    await expect(panel(page).locator("details")).toHaveCount(0);
    await page.getByRole("button", { name: "Start" }).click();
    await expect.poll(() => page.evaluate(() => window.e2ePlays)).toBe(1);

    await page.getByRole("button", { name: "Play again" }).click();
    await expect.poll(() => page.evaluate(() => window.e2ePlays)).toBe(2);
    await expect(page.locator("#dictation-answer")).toBeFocused();

    await answer(page, "sun");
    await expect(page.locator("#dictation-score")).toHaveText("1 of 1 correct");
    expect(errors).toEqual([]);
  });

  test("is unavailable during a typing test and does not capture typing keys", async ({ page }) => {
    await openApp(page, { language: "en" });
    const firstWord = await page.locator("#word-display .word").first().textContent();
    await page.keyboard.type(firstWord[0]);
    await expect(page.locator("#study-toggle")).toBeDisabled();

    await page.locator("#restart-button").click();
    await openDictation(page);
    await page.keyboard.type("abc");
    await expect(page.locator("body")).not.toHaveClass(/is-typing/);

    await page.locator("#dictation-close").click();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator("#test-panel")).toBeVisible();
  });

  test("works in Filipino", async ({ page }) => {
    await openApp(page, { language: "fil" });
    await openStudyTool(page, "dictation");
    await expect(page.locator("#dictation-title")).toHaveText("Pagdidikta");
    await expect(panel(page)).toContainText("Wala pang set");
    await expect(page.getByRole("button", { name: "Bagong set" })).toBeVisible();
  });
});

test.describe("dictation sample sets", () => {
  test("a sample can be practiced directly without saving anything", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openDictation(page);
    // Samples in the interface language are listed; the rest are folded away.
    await expect(panel(page).locator("[data-sample-id]:visible")).toHaveCount(5);
    await expect(panel(page).locator("[data-sample-id]:visible").first()).toContainText("Colors");
    await panel(page).getByText("Samples in Filipino (5)").click();
    await expect(panel(page).locator("[data-sample-id]:visible")).toHaveCount(10);

    await page.getByRole("button", { name: "Practice the sample set Colors" }).click();
    await expect(panel(page)).toContainText("Have someone read each word aloud");
    await page.getByRole("button", { name: "Start" }).click();
    for (const word of ["red", "blue", "yellow", "green", "orange", "purple", "brown", "black", "white", "pink"]) {
      await answer(page, word);
    }
    await expect(page.locator("#dictation-score")).toHaveText("10 of 10 correct");

    await page.getByRole("button", { name: "Back to sets" }).click();
    await expect(panel(page)).toContainText("No sets yet");
    await expect(panel(page)).not.toContainText("last score");
  });

  test("adding a sample makes an editable copy ready for recording", async ({ page }) => {
    await openApp(page, { language: "fil" });
    await openStudyTool(page, "dictation");
    await expect(panel(page).locator("[data-sample-id]:visible").first()).toContainText("Mga Bahagi ng Katawan");

    await page.getByRole("button", { name: "Idagdag ang Mga Kulay sa mga set ko" }).click();
    await expect(page.locator("#dictation-status")).toContainText("Naidagdag ang “Mga Kulay” sa mga set mo");
    await expect(page.locator("#dictation-title-input")).toHaveValue("Mga Kulay");
    await expect(wordInputs(page)).toHaveCount(10);
    await expect(wordInputs(page).first()).toHaveValue("pula");

    await page.getByRole("button", { name: "I-record ang pula" }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Itigil ang pag-record" }).click();
    await expect(page.getByRole("button", { name: "Pakinggan ang recording ng pula" })).toBeEnabled();
    await page.getByRole("button", { name: "I-save" }).click();

    await expect(panel(page)).toContainText("Filipino · 10 salita · 1 sa 10 ang may recording");
    // The sample itself is unchanged and can be added again.
    await expect(page.getByRole("button", { name: "Idagdag ang Mga Kulay sa mga set ko" })).toBeVisible();
  });
});

test.describe("dictation on a phone @mobile", () => {
  test("a learner can practice with the on-screen keyboard", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openStudyTool(page, "dictation", { tap: true });
    await page.getByRole("button", { name: "New set" }).tap();
    await page.locator("#dictation-title-input").fill("Phone");
    await wordInputs(page).first().fill("ñino");
    await page.getByRole("button", { name: "Save" }).tap();
    await page.getByRole("button", { name: "Practice Phone" }).tap();
    await page.getByRole("button", { name: "Start" }).tap();

    const input = page.locator("#dictation-answer");
    await expect(input).toHaveAttribute("autocorrect", "off");
    await expect(input).toHaveAttribute("autocapitalize", "off");
    await input.tap();
    await page.keyboard.insertText("Ñino");
    await page.getByRole("button", { name: "Check" }).tap();
    await expect(page.locator("#dictation-score")).toHaveText("1 of 1 correct");

    // Nothing in the panel should be wider than the screen.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
