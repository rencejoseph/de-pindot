// Draws the app icon and renders the PNG sizes phones and browsers need.
//
// The mark: a "d" and a "p" (the same letter turned 180 degrees) sharing one
// vertical stem, like yin and yang: the d's half (bowl left, stem up) is
// dark, the p's half (bowl right, stem down) is white, on a teal keycap.
//
//   node scripts/build-icons.js     (needs Playwright's Chromium)
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const out = path.join(__dirname, "..", "public", "icons");
const teal = "#34d399";
const tealDark = "#0e6b52";

function mark(scale, offsetY = 0) {
  const cx = 256;
  const cy = 256 + offsetY;
  const r = 58 * scale;
  const w = 34 * scale;
  const bowlY = r * 0.55;
  const stem = 128 * scale;
  return `
  <g fill="none" stroke="#0f0f12" stroke-width="${w}" stroke-linecap="round">
    <circle cx="${cx - r}" cy="${cy + bowlY}" r="${r}"/>
    <line x1="${cx}" y1="${cy - stem}" x2="${cx}" y2="${cy + bowlY}"/>
  </g>
  <g fill="none" stroke="#ffffff" stroke-width="${w}" stroke-linecap="round">
    <circle cx="${cx + r}" cy="${cy - bowlY}" r="${r}"/>
    <line x1="${cx}" y1="${cy - bowlY}" x2="${cx}" y2="${cy + stem}"/>
  </g>`;
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body}</svg>\n`;

// The keycap: a rounded base with a slightly raised top face.
const keycapBody = `
  <rect x="16" y="16" width="480" height="480" rx="112" fill="${tealDark}"/>
  <rect x="52" y="40" width="408" height="400" rx="88" fill="${teal}" stroke="#5ee4b2" stroke-width="2"/>
  ${mark(0.92, -16)}`;
const keycap = svg(keycapBody);

// Link preview for og:image and twitter:image (1200x630): the keycap beside
// the name and the same tagline as og:description, on the dark theme colour.
const ogImage = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#18181b"/>
  <g transform="translate(90 110) scale(0.8)">${keycapBody}</g>
  <g font-family="Segoe UI, Helvetica, Arial, sans-serif">
    <text x="560" y="290" font-size="112" font-weight="700" fill="${teal}">de-pindot</text>
    <text x="564" y="370" font-size="36" fill="#e4e4e7">Typing practice and study tools</text>
    <text x="564" y="418" font-size="36" fill="#e4e4e7">in Filipino and English.</text>
  </g>
</svg>\n`;

// Full-bleed versions: Android crops maskable icons to its own shape (keep
// the mark inside the central safe circle), and iOS rounds corners itself.
const maskable = svg(`<rect width="512" height="512" fill="${teal}"/>${mark(0.78)}`);
const apple = svg(`<rect width="512" height="512" fill="${teal}"/>${mark(0.92)}`);

(async () => {
  fs.writeFileSync(path.join(__dirname, "..", "public", "favicon.svg"), keycap);
  fs.writeFileSync(path.join(out, "icon.svg"), keycap);
  fs.writeFileSync(path.join(out, "maskable.svg"), maskable);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const render = async (source, size, file, transparent, height = size) => {
    await page.setViewportSize({ width: size, height });
    const uri = `data:image/svg+xml;base64,${Buffer.from(source).toString("base64")}`;
    await page.setContent(`<style>html,body{margin:0;background:transparent}</style><img src="${uri}" width="${size}" height="${height}">`);
    await page.locator("img").evaluate((img) => img.decode());
    await page.screenshot({ path: path.join(out, file), omitBackground: transparent });
  };
  await render(keycap, 32, "icon-32.png", true);
  await render(keycap, 192, "icon-192.png", true);
  await render(keycap, 512, "icon-512.png", true);
  await render(maskable, 512, "maskable-512.png", false);
  await render(apple, 180, "apple-touch-icon.png", false);
  await render(ogImage, 1200, "og-image.png", false, 630);
  await browser.close();
  console.log("Icons written to public/icons and public/favicon.svg");
})();
