// Guarda la app para que abra rápido. Los datos siempre se piden en vivo.
const CACHE = 'tablero-tt-v1';
const ARCHIVOS = ['./', 'index.html', 'chart.umd.js', 'config.js', 'manifest.webmanifest', '../img/logo.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // datos y fuentes: directo a internet
  // Primero internet (así los cambios llegan solos); si no hay conexión, lo guardado.
  e.respondWith(fetch(e.request).then((r) => {
    const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});
