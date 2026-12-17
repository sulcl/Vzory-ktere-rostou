/* Vzory, které rostou — offline cache.
   Při každém publikování zvyš číslo cache (vzory-v13 -> vzory-v14 ...),
   jinak se nainstalované aplikaci nová verze nenabídne. */
const CACHE = 'vzory-v13';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // Stažení zálohy musí jít pro čerstvý soubor na server, ne do cache.
  if (url.searchParams.has('stahnout')) return;
  if (event.request.mode === 'navigate') {
    // Stránka: nejdřív síť (čerstvá verze), offline záloha z cache.
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request))
  );
});
