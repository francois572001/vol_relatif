// Service worker : met l'appli en cache pour qu'elle marche sans connexion.
// La version vient de version.js : la modifier déclenche la mise à jour sur les appareils.
importScripts('version.js');
const CACHE = 'vol-relatif-v' + self.VERSION_APPLI;
const FICHIERS = ['./', 'index.html', 'styles.css', 'version.js', 'figures.js', 'blocs.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

// On ne supprime que les anciens caches de cette appli : « Carnet de sauts » partage la même adresse github.io.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(k => k.startsWith('vol-relatif-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Copie locale d'abord : ouverture immédiate, avec ou sans réseau.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const local = await cache.match(e.request, { ignoreSearch: true });
    if (local) return local;
    try { return await fetch(e.request); }
    catch { return (e.request.mode === 'navigate' && await cache.match('index.html')) || Response.error(); }
  })());
});
