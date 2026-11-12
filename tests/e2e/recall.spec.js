const { test, expect } = require("@playwright/test");
const { openApp, trackPageErrors, openStudyTool } = require("./helpers");

const panel = (page) => page.locator("#recall-panel");
const notes = "Photosynthesis happens in the leaves. Chlorophyll absorbs sunlight, "
  + "and the plant makes glucose from water and carbon dioxide.";

async function check(page, answer) {
  await page.locator("#recall-answer").fill(answer);
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.locator("#recall-score")).toBeVisible();
}

test.describe("recall", () => {
  test("create a topic, practice from memory, and see what was missed", async ({ page }) => {
    const errors = trackPageErrors(page);
    await openApp(page, { language: "en" });
    await openStudyTool(page, "recall");
    await expect(panel(page)).toContainText("No topics yet");

    await page.getByRole("button", { name: "New topic" }).click();
    await page.locator("#recall-title-input").fill("Photosynthesis");
    await page.locator("#recall-language-select").selectOption("en");
    await page.locator("#recall-notes-input").fill(notes);

    // Uncommon words are suggested and preselected; common ones can be added.
    const chip = (name) => panel(page).locator(".recall-chip", { hasText: new RegExp(`^${name}$`) });
    await expect(chip("photosynthesis")).toHaveAttribute("aria-pressed", "true");
    await expect(chip("chlorophyll")).toHaveAttribute("aria-pressed", "true");
    await expect(chip("glucose")).toHaveAttribute("aria-pressed", "true");
    // Everyday words (and their forms) are listed but not preselected.
    await expect(chip("water")).toHaveAttribute("aria-pressed", "false");
    await expect(chip("makes")).toHaveAttribute("aria-pressed", "false");
    await chip("water").click();
    await expect(chip("water")).toHaveAttribute("aria-pressed", "true");
    await page.locator("#recall-add-term").fill("carbon dioxide");
    await page.locator("#recall-add-term").press("Enter");
    await expect(chip("carbon dioxide")).toHaveAttribute("aria-pressed", "true");

    const selected = await panel(page).locator(".recall-chip[aria-pressed='true']").allTextContents();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#recall-status")).toHaveText("Saved “Photosynthesis”.");
    await expect(panel(page)).toContainText(`English · ${selected.length} key terms`);

    await page.getByRole("button", { name: "Practice Photosynthesis" }).click();
    await expect(panel(page).locator(".recall-notes")).toContainText("Chlorophyll absorbs sunlight");
    await page.getByRole("button", { name: "Hide notes and start" }).click();
    await expect(panel(page).locator(".recall-notes")).toHaveCount(0);
    await expect(page.locator("#recall-answer")).toBeFocused();

    // Plurals and capitals still count; "carbon dioxide" needs both words.
    await check(page, "PHOTOSYNTHESIS uses chlorophylls in the leaf... carbon");
    await expect(page.locator("#recall-found")).toContainText("photosynthesis");
    await expect(page.locator("#recall-found")).toContainText("chlorophyll");
    await expect(page.locator("#recall-missed")).toContainText("carbon dioxide");
    await expect(page.locator("#recall-missed")).toContainText("glucose");

    // Count a missed term by hand; the saved score follows.
    const before = await page.locator("#recall-found li").count();
    await page.getByRole("button", { name: "Count “glucose” as recalled" }).click();
    await expect(page.locator("#recall-found li")).toHaveCount(before + 1);
    await expect(page.locator("#recall-score")).toContainText(`You recalled ${before + 1} of ${selected.length}`);

    // A second attempt shows the history.
    await page.getByRole("button", { name: "Try again" }).click();
    await page.getByRole("button", { name: "Hide notes and start" }).click();
    await check(page, selected.join(" "));
    await expect(page.locator("#recall-history")).toContainText("→");

    await page.getByRole("button", { name: "Back to topics" }).click();
    await expect(panel(page)).toContainText(`last ${selected.length}/${selected.length}`);
    expect(errors).toEqual([]);
  });

  test("topics persist, can be edited and deleted", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openStudyTool(page, "recall");
    await page.getByRole("button", { name: "New topic" }).click();
    await page.locator("#recall-title-input").fill("Cells");
    await page.locator("#recall-notes-input").fill("Mitochondria release energy. Ribosomes build proteins.");
    await expect(panel(page).locator(".recall-chip[aria-pressed='true']")).not.toHaveCount(0);
    await page.getByRole("button", { name: "Save" }).click();

    await page.reload();
    await openStudyTool(page, "recall");
    await page.getByRole("button", { name: "Edit Cells" }).click();
    await expect(page.locator("#recall-notes-input")).toHaveValue("Mitochondria release energy. Ribosomes build proteins.");
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete topic" }).click();
    await expect(page.locator("#recall-status")).toHaveText("Topic deleted.");
    await expect(panel(page)).toContainText("No topics yet");
  });

  test("the editor needs a name, notes and a key term", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openStudyTool(page, "recall");
    await page.getByRole("button", { name: "New topic" }).click();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#recall-status")).toHaveText("Give the topic a name.");
    await page.locator("#recall-title-input").fill("Empty");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#recall-status")).toHaveText("Add your notes.");
    await page.locator("#recall-notes-input").fill("the and with");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.locator("#recall-status")).toHaveText("Choose at least one key term.");
  });

  test("Filipino samples are listed first, and word forms count", async ({ page }) => {
    await openApp(page, { language: "fil" });
    await openStudyTool(page, "recall");
    await expect(page.locator("#recall-title")).toHaveText("Pag-alala");
    await expect(panel(page).locator("[data-sample-id]:visible").first()).toContainText("Mga Bahagi ng Halaman");

    await page.getByRole("button", { name: "Magsanay sa halimbawang paksa na Mga Anyong Lupa" }).click();
    await page.getByRole("button", { name: "Itago ang tala at magsimula" }).click();
    await page.locator("#recall-answer").fill("Ang mga bundok at bulkan. May kapatagan, talampas, lambak at mga pulo.");
    await page.getByRole("button", { name: "Suriin" }).click();
    await expect(page.locator("#recall-score")).toHaveText("Naalala mo ang 6 sa 8 mahalagang salita");
    await expect(page.locator("#recall-missed")).toContainText("burol");
    await expect(page.locator("#recall-missed")).toContainText("tangway");

    // Practicing a sample directly saves nothing.
    await page.getByRole("button", { name: "Bumalik sa mga paksa" }).click();
    await expect(panel(page)).toContainText("Wala pang paksa");
  });

  test("a sample can be added to my topics", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openStudyTool(page, "recall");
    await page.getByRole("button", { name: "Add The Water Cycle to my topics" }).click();
    await expect(page.locator("#recall-status")).toHaveText("Added “The Water Cycle” to your topics.");
    await expect(panel(page).locator("[data-topic-id]")).toContainText("The Water Cycle");
    await expect(panel(page).locator("[data-topic-id]")).toContainText("7 key terms");
  });
});

test.describe("recall on a phone @mobile", () => {
  test("a learner can recall a topic and nothing overflows", async ({ page }) => {
    await openApp(page, { language: "en" });
    await openStudyTool(page, "recall", { tap: true });
    await page.getByRole("button", { name: "Practice the sample topic The Water Cycle" }).tap();
    await page.getByRole("button", { name: "Hide notes and start" }).tap();
    await page.locator("#recall-answer").tap();
    await page.keyboard.insertText("Water evaporates into water vapor, forms clouds by condensation, then precipitation.");
    await page.getByRole("button", { name: "Check" }).tap();
    await expect(page.locator("#recall-score")).toHaveText("You recalled 5 of 7 key terms");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
