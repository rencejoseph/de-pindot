// de-pindot service worker: makes the app work offline.
//
// Network first: every request goes to the network as usual, and a copy of
// each successful response is kept. Only when the network fails (offline,
// or no answer within a few seconds) is the saved copy used. So online users
// always get the latest version, with no "update available" step, and there
// is no risk of being stuck on an old version.
//
// Bump CACHE_NAME only to throw away all saved copies (for example, after a
// file is renamed). Files not listed in APP_SHELL are still saved the first
// time they load; the list makes sure the app works offline straight after
// it's first opened.
const CACHE_NAME = "de-pindot-v1";
const NETWORK_TIMEOUT_MS = 4000;
const APP_SHELL = [
  "/",
  "/styles.css",
  "/typing-core.js",
  "/dictation.js",
  "/recall.js",
  "/app.js",
  "/vendor/lucide-icons.js",
  "/key-press.wav",
  "/wordlists/en.json",
  "/wordlists/fil.json",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/icon-32.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

function fetchWithTimeout(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  // Every page of the app is the same document, saved under "/".
  const key = request.mode === "navigate" ? "/" : request;
  try {
    const response = await fetchWithTimeout(request);
    if (response.ok && response.type === "basic") {
      // Saving the copy can fail (for example, storage full of dictation
      // recordings); the fresh response is still good, so serve it anyway.
      try {
        await cache.put(key, response.clone());
      } catch (saveError) {
        console.warn("Could not save an offline copy:", saveError);
      }
    }
    return response;
  } catch (error) {
    const saved = await cache.match(key, { ignoreSearch: true });
    if (saved) return saved;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Only this site's own GET requests; audio range requests (partial
  // content) can't be saved, so they go straight to the network.
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;
  event.respondWith(networkFirst(request));
});
