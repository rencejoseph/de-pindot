// Draws the app icon and renders the PNG sizes phones and browsers need.
//
// The mark: a right hand, seen from the back, pressing the top face of a
// sloped keycap with its index finger, with three tap lines beside it. Flat
// colours and a dark navy outline on an emerald tile close to the app accent.
// Reference sketch: docs/icon-reference.jpg.
//
//   node scripts/build-icons.js     (needs Playwright's Chromium)
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const out = path.join(__dirname, "..", "public", "icons");
const teal = "#34d399";
const tile = "#047857";
const navy = "#0f2a3d";
const keyLeft = "#a7f3d0";
const keyRight = "#6ee7b7";
const curled = "#d1fae5";

// The hand is drawn pointing straight down with the fingertip at (0, 0), then
// turned 40 degrees so it reaches in from the top right. The wrist runs past
// the edge of the icon and is clipped there.
function hand(w, detail) {
  const fingers = detail
    ? [[23, 63, -62], [63, 101, -80], [101, 135, -100]]
        .map(([a, b, bottom]) => {
          const r = (b - a) / 2;
          return `<path d="M${a} -140 L${a} ${bottom - r} A${r} ${r} 0 0 0 ${b} ${bottom - r} L${b} -140" fill="${curled}"/>`;
        })
        .join("")
    : "";
  return `
  <g transform="translate(248 266) rotate(40)" stroke="${navy}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="#ffffff">
    <path d="M-23 -23 A23 23 0 0 0 23 -23 L23 -100 L135 -100 L135 -150 C160 -200 160 -260 145 -300 L150 -460 L10 -460 L10 -300 C-15 -240 -28 -180 -23 -120 Z"/>
    ${fingers}
  </g>`;
}

// A sloped keycap: white top face, two mint sides.
function keycapArt(w) {
  const L = "140 266", B = "250 206", R = "352 264", F = "244 324";
  const LB = "100 332", FB = "244 412", RB = "392 330";
  return `
  <g stroke="${navy}" stroke-width="${w}" stroke-linejoin="round">
    <path d="M${L} L${F} L${FB} L${LB} Z" fill="${keyLeft}"/>
    <path d="M${F} L${R} L${RB} L${FB} Z" fill="${keyRight}"/>
    <path d="M${L} L${B} L${R} L${F} Z" fill="#ffffff"/>
  </g>`;
}

// Three short strokes fanning out to the upper left of the finger.
function tapLines(w) {
  const cx = 214, cy = 222;
  return [205, 237, 269]
    .map((deg) => {
      const a = (deg * Math.PI) / 180;
      const p = (r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      return `<path d="M${p(40)} L${p(72)}"/>`;
    })
    .join("")
    .replace(/^/, `<g stroke="#ffffff" stroke-width="${w}" stroke-linecap="round">`) + "</g>";
}

// The whole mark, centred on (256, 256) and scaled by `scale`. `small` drops
// the curled fingers and tap lines and thickens the outline for the favicon.
function mark(scale, small = false) {
  const w = small ? 26 : 12;
  const art = small
    ? keycapArt(w) + hand(w, false)
    : tapLines(14) + keycapArt(w) + hand(w, true);
  return `<g transform="translate(256 256) scale(${scale}) translate(-256 -262)">${art}</g>`;
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${body}</svg>\n`;

// The rounded tile for browser tabs and installed icons; the hand is clipped
// to it where the wrist runs off the edge.
const tileBody = (inner, id) => `
  <clipPath id="${id}"><rect x="16" y="16" width="480" height="480" rx="112"/></clipPath>
  <rect x="16" y="16" width="480" height="480" rx="112" fill="${tile}"/>
  <g clip-path="url(#${id})">${inner}</g>`;
const keycapBody = tileBody(mark(1.05), "tile");
const keycap = svg(keycapBody);
const favicon = svg(tileBody(mark(1.2, true), "tile"));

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
const fullBleed = (scale) => svg(`<clipPath id="bleed"><rect width="512" height="512"/></clipPath><rect width="512" height="512" fill="${tile}"/><g clip-path="url(#bleed)">${mark(scale)}</g>`);
const maskable = fullBleed(0.8);
const apple = fullBleed(1.0);

(async () => {
  fs.writeFileSync(path.join(__dirname, "..", "public", "favicon.svg"), favicon);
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
  await render(favicon, 32, "icon-32.png", true);
  await render(keycap, 192, "icon-192.png", true);
  await render(keycap, 512, "icon-512.png", true);
  await render(maskable, 512, "maskable-512.png", false);
  await render(apple, 180, "apple-touch-icon.png", false);
  await render(ogImage, 1200, "og-image.png", false, 630);
  await browser.close();
  console.log("Icons written to public/icons and public/favicon.svg");
})();
