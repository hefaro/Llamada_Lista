const CACHE_NAME = 'guardian-v3'; // Sube la versión cada vez que hagas cambios grandes
const assets = [
  './',
  './index.html',
  './style.css',
  './comunicacion_com5A.js',
  './seguridad.js',
  './gestionClave.js',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/tabulator-tables@5.5.0/dist/css/tabulator_modern.min.css',
  'https://unpkg.com/tabulator-tables@5.5.0/dist/js/tabulator.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(assets);
    })
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});