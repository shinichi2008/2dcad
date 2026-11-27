/* 2D作図ツール: 一度開いたら iPad の中に丸ごと取っておき、次からはネットなしでも起動する */
const CACHE = 'd2-ec6b4228f3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // 取っておいたものをすぐ返す(オフラインでも起動)。ネットがあれば裏で新しい版を取りに行く
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = r.mode === 'navigate' ? 'index.html' : r;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && res.ok && r.mode !== 'navigate') c.put(r, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || new Response('オフラインです', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});
