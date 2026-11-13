// The icon file (public/vendor/lucide-icons.js) holds only the Lucide icons
// the app uses. This fails when an icon is added to the markup or scripts
// without running `npm run build:icons`.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..", "..");

function loadIcons() {
    const context = { window: {} };
    vm.createContext(context);
    vm.runInContext(fs.readFileSync(path.join(root, "public/vendor/lucide-icons.js"), "utf8"), context);
    return context.window.lucide.icons;
}

const toPascalCase = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, letter) => letter.toUpperCase());

test("every icon used in index.html and the scripts is in the icon file", () => {
    const icons = loadIcons();
    const used = new Set();
    const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
    for (const match of html.matchAll(/data-lucide="([a-z0-9-]+)"/g)) used.add(toPascalCase(match[1]));
    for (const file of ["app.js", "dictation.js", "recall.js"]) {
        const source = fs.readFileSync(path.join(root, "public", file), "utf8");
        for (const match of source.matchAll(/icon\([^)]*?"([A-Z][A-Za-z0-9]+)"/g)) used.add(match[1]);
        for (const match of source.matchAll(/:\s*"([A-Z][A-Za-z0-9]+)"\)/g)) used.add(match[1]);
        for (const match of source.matchAll(/"[a-z]+-[a-z-]+":\s*"([A-Z][A-Za-z0-9]+)"/g)) used.add(match[1]);
        for (const match of source.matchAll(/\|\|\s*"([A-Z][A-Za-z0-9]+)"/g)) used.add(match[1]);
    }
    assert.ok(used.size > 20);
    for (const name of used) assert.ok(icons[name], `${name} is missing: run npm run build:icons`);
});

test("the icon file stays small", () => {
    const size = fs.statSync(path.join(root, "public/vendor/lucide-icons.js")).size;
    assert.ok(size < 30 * 1024, `lucide-icons.js is ${size} bytes`);
});
