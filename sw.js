// Cache-first service worker: all modules are cached at install so the app works offline.
const PREFIX = 'belajar-kfr-tahap2-';
const CACHE = PREFIX + 'v15'; // naikkan angka ini setiap kali ada file yang berubah
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "theme.css",
  "theme.js",
  "fonts/schibsted-grotesk.woff2",
  "fonts/inter.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "modules/tendinopati.html",
  "modules/tendinopati-bawah.html",
  "modules/mtps-dry-needling.html",
  "modules/osteoarthritis.html",
  "modules/rheumatoid-arthritis.html",
  "modules/ankylosing-spondylitis.html",
  "modules/artritis-sle-gout-oa.html",
  "modules/osteoporosis.html",
  "modules/mi-chf.html",
  "modules/revaskularisasi-jantung.html",
  "modules/pjb-katup-jantung.html",
  "modules/rangkuman-jantung.html",
  "modules/paru-restriktif.html",
  "modules/ppok-inhalasi.html",
  "modules/gagal-napas.html",
  "modules/rehabilitasi-icu.html",
  "modules/terapi-latihan.html",
  "modules/geriatri.html",
  "modules/return-to-work.html",
  "modules/rehabilitasi-berbasis-masyarakat.html",
  "modules/pretest-tahap-2.html",
  "modules/dokumen.html",
  "modules/vendor/kfr3d.js"
];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // About 60 MB in total: fetch one by one and keep what is done, so an interrupted download resumes.
    const c = await caches.open(CACHE);
    for (const f of FILES) if (!(await c.match(f))) await c.add(new Request(f, { cache: 'no-cache' }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
