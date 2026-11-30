// A small static file server for local development and the Playwright
// tests. It serves public/ and sends the same headers vercel.json gives the
// production site (Content Security Policy and the rest), so local testing
// happens under the real security rules. No dependencies.
//
//   node scripts/serve.js            -> http://localhost:5500
//   PORT=3000 node scripts/serve.js
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..", "public");
const port = Number(process.env.PORT) || 5500;

const vercel = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "vercel.json"), "utf8"));
const productionHeaders = Object.fromEntries(
  (vercel.headers.find((rule) => rule.source === "/(.*)")?.headers || [])
    // HSTS and upgrade-insecure-requests would break plain-HTTP localhost.
    .filter(({ key }) => key !== "Strict-Transport-Security")
    .map(({ key, value }) => [key, key === "Content-Security-Policy" ? value.replace(/;\s*upgrade-insecure-requests/, "") : value]),
);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".wav": "audio/wav",
  ".txt": "text/plain; charset=utf-8",
};

http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  let file = path.normalize(path.join(root, decodeURIComponent(url.pathname)));
  if (!file.startsWith(root)) {
    response.writeHead(403).end();
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  fs.readFile(file, (error, data) => {
    if (error) {
      // Like Vercel, answer a missing file with public/404.html and status 404.
      fs.readFile(path.join(root, "404.html"), (pageError, page) => {
        if (pageError) {
          response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", ...productionHeaders }).end("Not found");
          return;
        }
        response.writeHead(404, { "Content-Type": types[".html"], ...productionHeaders }).end(request.method === "HEAD" ? undefined : page);
      });
      return;
    }
    response.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
      ...productionHeaders,
    });
    response.end(request.method === "HEAD" ? undefined : data);
  });
}).listen(port, "127.0.0.1", () => {
  console.log(`de-pindot: http://localhost:${port}`);
});
