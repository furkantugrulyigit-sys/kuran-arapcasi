// İlk açılışta her şeyi saklar, sonra internetsiz çalışır. Sürüm değişince yenisi indirilir.
const DEPO = 'kuran-arapcasi-1.0.0';
const DOSYA = ['./', 'index.html', 'manifest.webmanifest', 'css/stil.css', 'js/app.js', 'js/mantik.js', 'js/veri.js', 'js/gunluk.js', 'js/susleme.js',
  'fonts/amiri-400.woff2', 'fonts/amiri-700.woff2', 'fonts/literata.woff2', 'fonts/atkinson.woff2', 'simge/simge.svg', 'simge/simge-180.png', 'simge/simge-192.png', 'simge/simge-512.png', 'simge/simge-maske-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(DEPO).then((c) => c.addAll(DOSYA.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('kuran-arapcasi-') && x !== DEPO).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(DEPO).then((c) => c.match(e.request, { ignoreSearch: true })).then((y) => y || fetch(e.request).catch((h) => { if (e.request.mode === 'navigate') return caches.match('index.html'); throw h; })));
});
