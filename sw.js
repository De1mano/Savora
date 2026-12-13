const CACHE_NAME = "savora-shell-v33";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/savora-icon.svg",
  "./assets/avatars/travel-sunset-car.svg",
  "./assets/avatars/electric-car.svg",
  "./assets/avatars/crossover-coupe.svg",
  "./assets/categories/tobacco-wine.svg",
  "./assets/categories/beauty-health.svg",
  "./assets/categories/beauty-care.svg",
  "./assets/categories/health-plus.svg",
  "./assets/categories/sport-fitness.svg",
  "./assets/avatars/rtx-graphics-card.svg",
  "./assets/avatars/white-console.svg",
  "./assets/avatars/vr-headset.svg",
  "./assets/avatars/tracksuit.svg",
  "./assets/avatars/savora-bag.svg",
  "./assets/avatars/gold-necklace.svg",
  "./assets/avatars/gaming-chair.svg",
  "./assets/avatars/hot-air-balloon.svg",
  "./assets/avatars/electronic-drums.svg",
  "./assets/avatars/wireless-earbuds-case.svg",
  "./assets/avatars/gaming-pc-case.svg",
  "./assets/avatars/modern-tv.svg",
  "./assets/avatars/tesla-model-s.svg",
  "./assets/avatars/ferrari-purosangue.svg",
  "./assets/avatars/smartwatch.svg",
  "./assets/avatars/tablet.svg",
  "./assets/avatars/over-ear-headphones.svg",
  "./css/tokens.css",
  "./css/global.css",
  "./css/components.css",
  "./css/pages.css",
  "./js/storage.js",
  "./js/navigation.js",
  "./js/statistics.js",
  "./js/tasks.js",
  "./js/intelligence.js",
  "./js/purchases.js",
  "./js/dreams.js",
  "./js/app.js"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("savora-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put("./index.html", copy));
      return response;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then(cached => cached || fetch(request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});
