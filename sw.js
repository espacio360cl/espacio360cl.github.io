// Permite instalar Espacio 360 como app y abrirla sin internet.
// Siempre busca primero la versión nueva; usa la guardada solo si no hay conexión.
const C = "espacio360-2";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "marca/icono.svg"])).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || e.request.headers.has("range")) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await fetch(e.request);
      if (r.ok && r.type === "basic") { const k = r.clone(); e.waitUntil(c.put(e.request, k).then(async () => { const l = await c.keys(); for (const x of l.slice(2, Math.max(2, l.length - 160))) await c.delete(x); }).catch(() => {})); }
      return r;
    } catch (x) {
      const g = await c.match(e.request) || await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === "navigate" && await c.match("./"));
      if (g) return g; throw x;
    }
  })());
});
