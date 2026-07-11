/* わが家の家系図 — オフライン用サービスワーカー（network-first） */
const CACHE = "familytree-v2";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon.svg", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// オンライン時は常に最新を取得（更新を確実に反映）。失敗時のみキャッシュにフォールバック。
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(resp => {
      const copy = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return resp;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match("./index.html")))
  );
});
