// Records the animated README hero (docs/screenshots/hero.gif): a 15-word
// Filipino typing test in a Windows-style browser window, next to an iPhone 15
// showing the Study tools. It records the live site, so deploy first.
//
//   node scripts/build-readme-hero.js     (needs Playwright's Chromium and ffmpeg on PATH)
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("@playwright/test");

const site = "https://de-pindot.vercel.app";
const root = path.join(__dirname, "..");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "de-pindot-hero-"));
const hideBars = "::-webkit-scrollbar{display:none} html{scrollbar-width:none}";

// iPhone 15: 393x852 points, of which the top 54 are the status bar.
const phone = { width: 393, height: 852, statusBar: 54 };

const icons = {
  close: '<svg width="10" height="10" viewBox="0 0 10 10" stroke="#a1a1aa" stroke-width="1.2"><path d="M1 1l8 8M9 1l-8 8"/></svg>',
  plus: '<svg width="12" height="12" viewBox="0 0 12 12" stroke="#a1a1aa" stroke-width="1.2"><path d="M6 0v12M0 6h12"/></svg>',
  min: '<svg width="10" height="10" viewBox="0 0 10 10" stroke="#d4d4d8"><path d="M0 5.5h10"/></svg>',
  max: '<svg width="10" height="10" viewBox="0 0 10 10" stroke="#d4d4d8" fill="none"><rect x=".5" y=".5" width="9" height="9" rx="1.5"/></svg>',
  x: '<svg width="10" height="10" viewBox="0 0 10 10" stroke="#d4d4d8"><path d="M0 0l10 10M10 0L0 10"/></svg>',
  back: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#d4d4d8" stroke-width="1.3"><path d="M13 8H3M7 4L3 8l4 4"/></svg>',
  fwd: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#71717a" stroke-width="1.3"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  reload: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#d4d4d8" stroke-width="1.3"><path d="M13 8a5 5 0 1 1-1.5-3.5M13 2.5V5h-2.5"/></svg>',
  lock: '<svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="#a1a1aa" stroke-width="1.2"><rect x="1" y="6" width="10" height="7" rx="1.5"/><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2"/></svg>',
  signal: '<svg width="18" height="12" viewBox="0 0 18 12" fill="#fff"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>',
  wifi: '<svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M1.5 4.5a9.5 9.5 0 0 1 13 0M4 7.3a6 6 0 0 1 8 0"/><circle cx="8" cy="10.3" r="1.2" fill="#fff" stroke="none"/></svg>',
  battery: '<svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="#fff" opacity=".4"/><rect x="2.5" y="2.5" width="17" height="8" rx="2" fill="#fff"/><path d="M25 4.5v4a2 2 0 0 0 0-4z" fill="#fff" opacity=".4"/></svg>',
};

// The phone screen is shown at 260 px wide; the rest of the layout fits around it.
const screenW = 260;
const screenH = Math.round((screenW * phone.height) / phone.width);
const bezel = 9;
const canvas = { width: 1280, height: screenH + 2 * bezel + 80 };
const win = { left: 50, width: 850, contentHeight: 357 };
win.top = Math.round((canvas.height - (38 + 40 + win.contentHeight)) / 2);

const frameHtml = (favicon, phoneShot) => `<!doctype html><meta charset="utf-8"><style>
  html, body { margin: 0; }
  body { width: ${canvas.width}px; height: ${canvas.height}px; background: radial-gradient(ellipse at 30% 20%, #134e4a 0%, #0b1416 55%, #09090b 100%); font-family: "Segoe UI", system-ui, sans-serif; position: relative; overflow: hidden; }
  svg { display: block; }
  .win { position: absolute; left: ${win.left}px; top: ${win.top}px; width: ${win.width}px; border-radius: 8px; overflow: hidden; box-shadow: 0 30px 70px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.1); background: #18181b; }
  .tabs { height: 38px; background: #1f1f1f; display: flex; align-items: flex-end; padding-left: 8px; }
  .tab { height: 32px; width: 230px; background: #2b2b2b; border-radius: 8px 8px 0 0; display: flex; align-items: center; gap: 8px; padding: 0 10px 0 12px; box-sizing: border-box; color: #e4e4e7; font-size: 12px; }
  .tab img { width: 16px; height: 16px; }
  .tab .t { flex: 1; }
  .newtab { width: 28px; height: 28px; display: grid; place-items: center; margin: 0 0 2px 6px; }
  .ctrls { margin-left: auto; display: flex; align-self: flex-start; }
  .ctrls div { width: 46px; height: 32px; display: grid; place-items: center; }
  .bar { height: 39px; background: #2b2b2b; display: flex; align-items: center; gap: 4px; padding: 0 8px; border-bottom: 1px solid #3a3a3a; }
  .btn { width: 32px; height: 32px; display: grid; place-items: center; }
  .url { flex: 1; height: 30px; margin-left: 6px; background: #1f1f1f; border-radius: 15px; display: flex; align-items: center; gap: 10px; padding: 0 14px; color: #e4e4e7; font-size: 13px; }
  .content { height: ${win.contentHeight}px; }
  .phone { position: absolute; right: 70px; top: 40px; padding: ${bezel}px; border-radius: ${Math.round(screenW * 0.15) + bezel}px; background: #0a0a0a; box-shadow: 0 30px 70px rgba(0,0,0,.7), 0 0 0 2px #3f3f46; }
  .screen { position: relative; width: ${screenW}px; height: ${screenH}px; border-radius: ${Math.round(screenW * 0.15)}px; overflow: hidden; background: #18181b; }
  .screen img { position: absolute; left: 0; bottom: 0; width: ${screenW}px; display: block; }
  .status { position: absolute; left: 0; right: 0; top: 0; height: ${(screenW * phone.statusBar) / phone.width}px; display: flex; align-items: center; justify-content: space-between; padding: 0 ${screenW * 0.09}px 0 ${screenW * 0.12}px; box-sizing: border-box; color: #fff; font: 600 ${screenW * 0.04}px/1 system-ui, sans-serif; }
  .status span { display: flex; gap: 3px; align-items: center; transform: scale(.66); transform-origin: right center; }
  .island { position: absolute; top: ${screenW * 0.029}px; left: 50%; width: ${screenW * 0.32}px; height: ${screenW * 0.094}px; margin-left: -${screenW * 0.16}px; border-radius: 99px; background: #000; }
</style>
<div class="win">
  <div class="tabs">
    <div class="tab"><img src="${favicon}" alt=""><span class="t">de-pindot</span>${icons.close}</div>
    <div class="newtab">${icons.plus}</div>
    <div class="ctrls"><div>${icons.min}</div><div>${icons.max}</div><div>${icons.x}</div></div>
  </div>
  <div class="bar">
    <div class="btn">${icons.back}</div><div class="btn">${icons.fwd}</div><div class="btn">${icons.reload}</div>
    <div class="url">${icons.lock}<span>de-pindot.vercel.app</span></div>
  </div>
  <div class="content"></div>
</div>
<div class="phone"><div class="screen">
  <img src="${phoneShot}" alt="">
  <div class="status"><b>9:41</b><span>${icons.signal}${icons.wifi}${icons.battery}</span></div>
  <div class="island"></div>
</div></div>`;

const dataUri = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString("base64")}`;

async function skipGuide(page) {
  await page.getByRole("button", { name: /Skip/ }).click();
}

(async () => {
  const browser = await chromium.launch();

  // 1. Phone: the Study tools at iPhone 15 size, below the status bar.
  const phoneCtx = await browser.newContext({ bypassCSP: true, viewport: { width: phone.width, height: phone.height - phone.statusBar }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const q = await phoneCtx.newPage();
  await q.goto(site);
  await q.addStyleTag({ content: hideBars });
  await skipGuide(q);
  await q.locator('button[aria-label="Buksan ang mga gamit sa pag-aaral"]').click();
  await q.waitForTimeout(1000);
  const phoneShot = path.join(work, "phone.png");
  await q.screenshot({ path: phoneShot });
  await phoneCtx.close();

  // 2. Desktop: a slow warm-up test, then the recorded one, so it is a new personal best.
  const ctx = await browser.newContext({ bypassCSP: true, viewport: { width: 1000, height: 620 }, recordVideo: { dir: work, size: { width: 1000, height: 620 } } });
  const p = await ctx.newPage();
  const t0 = Date.now();
  await p.goto(site);
  await p.addStyleTag({ content: hideBars });
  await skipGuide(p);
  await p.getByRole("button", { name: "Lumipat sa mode na bilang ng salita" }).click();
  for (let i = 0; i < 6 && (await p.locator("#word-count-value").innerText()).trim() !== "15"; i++) {
    await p.locator("#word-count-setting").click();
    await p.waitForTimeout(400);
  }
  const box = p.getByRole("textbox", { name: "Type the displayed words" });
  const words = async () => (await p.locator('[aria-label="Mga salitang ita-type"] > div > *').allInnerTexts()).map((x) => x.replace(/\s/g, "")).slice(0, 15);
  await box.pressSequentially((await words()).join(" "), { delay: 160 });
  await p.waitForTimeout(1500);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(1500);
  const start = (Date.now() - t0) / 1000;
  const w = await words();
  w[6] = w[6].slice(0, -1) + (w[6].at(-1) === "a" ? "o" : "a"); // one typo, for 99% accuracy
  await box.pressSequentially(w.join(" "), { delay: 85 });
  await p.waitForTimeout(4500);
  const end = (Date.now() - t0) / 1000;
  const video = await p.video().path();
  await ctx.close();

  // 3. The still frame around both, at 2x for sharp text.
  const frameCtx = await browser.newContext({ viewport: canvas, deviceScaleFactor: 2 });
  const f = await frameCtx.newPage();
  await f.setContent(frameHtml(dataUri(path.join(root, "public", "favicon.svg"), "image/svg+xml"), dataUri(phoneShot, "image/png")));
  await f.waitForTimeout(300);
  const bg = path.join(work, "bg.png");
  await f.screenshot({ path: bg });
  await browser.close();

  // 4. Put the recording into the window and encode the GIF at 1000 px wide.
  const contentTop = win.top + 38 + 40;
  const out = path.join(root, "docs", "screenshots", "hero.gif");
  execFileSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y",
    "-loop", "1", "-i", bg,
    "-ss", String(start - 0.3), "-t", String(end - start + 0.3), "-i", video,
    "-filter_complex",
    `[0]scale=${canvas.width}:-1[b];[1]crop=1000:420:0:0,scale=${win.width}:${win.contentHeight}:flags=lanczos[v];[b][v]overlay=${win.left}:${contentTop}:shortest=1,fps=12,scale=1000:-1:flags=lanczos,split[a][c];[a]palettegen=max_colors=128:stats_mode=diff[pal];[c][pal]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`,
    out,
  ]);
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`Wrote ${path.relative(root, out)} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
})();
