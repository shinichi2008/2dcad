/* 2D作図ツール: 一度開いたら iPad の中に丸ごと取っておき、次からはネットなしでも起動する */
const CACHE = 'd2-db574430ca';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (/version[.]txt$/.test(new URL(r.url).pathname)) return;   // 版の確認はいつもネットから(取っておかない)
  if (r.mode === 'navigate') {
    // ページ本体: ネットがあれば毎回 GitHub の最新版を取りに行く(index.html を差し替えるだけで更新される)。
    // ネットがない・遅い(4秒)ときは取っておいた版で起動する
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match('index.html');
      const net = fetch(r, { cache: 'no-cache' }).then(res => { if (res && res.ok) c.put('index.html', res.clone()); return res; }).catch(() => null);
      const res = await (hit ? Promise.race([net, new Promise(ok => setTimeout(() => ok(null), 4000))]) : net);
      return (res && res.ok ? res : null) || hit || new Response('オフラインです', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }));
    return;
  }
  // そのほか(アイコンなど): 取っておいたものをすぐ返し、裏で新しい版に入れ替える
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    return hit || (await net) || new Response('オフラインです', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});
