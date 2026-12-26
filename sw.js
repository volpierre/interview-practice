// Keeps a copy of the app on the phone. VERSION changes with every build, so a new upload replaces the old copy.
const CACHE = 'interview-eb22e400b4', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const FONT = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..112,400..800&display=swap';
async function fonts(c) { // nice to have: without it the app uses the phone's own font
  try { const r = await fetch(FONT); if (!r.ok) return; await c.put(FONT, r.clone()); const u = [...new Set((await r.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [])]; await Promise.all(u.map(x => fetch(x).then(f => f.ok && c.put(x, f)))); } catch { }
}
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(CACHE); await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))); await fonts(c); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('interview-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const page = e.request.mode === 'navigate';
  e.respondWith((async () => { const c = await caches.open(CACHE); return (await c.match(page ? './' : e.request, { ignoreVary: true })) || fetch(e.request); })());
});
