// The markup and scripts colour things with the design tokens (text-muted,
// bg-surface, border-line, text-accent…; see DESIGN.md), not with Tailwind's
// fixed palette. A palette colour such as text-zinc-400 looks right in one
// theme only and needs a light-mode override in src/input.css; this test
// keeps them from coming back.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "..");
const files = ["public/index.html", "public/404.html", "public/app.js", "public/dictation.js", "public/recall.js"];
const palette = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const paletteClass = new RegExp(`\\b(?:[a-z-]+:)*(?:text|bg|border|ring|accent|fill|stroke|outline|divide|from|to|via)-(?:${palette})-\\d{2,3}\\b`, "g");

test("markup and scripts use design tokens, not palette colours", () => {
    const found = [];
    for (const file of files) {
        const source = fs.readFileSync(path.join(root, file), "utf8");
        for (const match of source.matchAll(paletteClass)) found.push(`${file}: ${match[0]}`);
    }
    assert.deepStrictEqual(found, []);
});

test("every token Tailwind maps is defined for both themes", () => {
    const css = fs.readFileSync(path.join(root, "src/input.css"), "utf8").replace(/\r\n/g, "\n");
    const config = fs.readFileSync(path.join(root, "tailwind.config.js"), "utf8");
    const block = (selector) => {
        const start = css.indexOf(`\n${selector} {\n`);
        assert.ok(start >= 0, `${selector} block is missing`);
        return css.slice(start, css.indexOf("\n}\n", start));
    };
    const dark = block("body");
    const light = block("body.light-mode");
    for (const [, token] of config.matchAll(/var\((--[a-z-]+)\)/g)) {
        assert.ok(dark.includes(`${token}:`), `${token} is not set in the dark theme`);
        assert.ok(light.includes(`${token}:`), `${token} is not set in the light theme`);
    }
});
