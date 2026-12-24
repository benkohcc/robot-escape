// Keeps the last version of the game on the device, so it also starts without a connection.
// The page itself is always fetched fresh when online; files in assets/ have unique names and never change.
const STORE = 'robot-escape';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(stock()); });
/** Stores the page and the files it names on the first visit, so one visit is enough to play offline. */
async function stock() {
  const box = await caches.open(STORE), page = await fetch('./'); if (!page.ok) return;
  const html = await page.clone().text(), files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m => m[1]);
  await box.put('./', page); await box.addAll(files);
}
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const fixed = u.pathname.includes('/assets/');
  e.respondWith((async () => {
    const box = await caches.open(STORE), kept = await box.match(e.request, { ignoreSearch: true }); if (fixed && kept) return kept;
    try {
      const r = await fetch(e.request);
      if (r.ok) { await box.put(e.request, r.clone()); if (e.request.mode === 'navigate') e.waitUntil(tidy(box, r.clone())); }
      return r;
    } catch (err) { if (kept) return kept; throw err; }
  })());
});
/** Drops files that the newest page no longer uses. */
async function tidy(box, page) {
  const html = await page.text(); if (!html.includes('assets/')) return;
  for (const k of await box.keys()) { const name = k.url.split('/assets/')[1]; if (name && !html.includes(name)) await box.delete(k); }
}
