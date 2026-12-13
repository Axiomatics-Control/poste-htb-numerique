// Service worker de « Poste HTB numérique »
// - Hors ligne : tous les fichiers de la version sont gardés sur l'appareil.
// - Mises à jour façon App Store : la nouvelle version se télécharge en arrière-plan,
//   puis s'installe quand on appuie sur « Mettre à jour » dans l'application.
// - Cache préfixé « phtb- » : il ne touche jamais aux caches des autres applis d'Axiomatics-Control.
const VERSION = 'phtb-1.10.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest',
  'js/core.js', 'js/heros-v.js', 'js/heros-3d.js', 'js/heros-archi.js', 'js/heros-prot.js', 'js/heros-l.js', 'js/heros.js', 'js/vendor/three.min.js', 'js/poste-cc.js', 'js/poste.js', 'js/bb-cours.js', 'js/barres.js', 'js/transfo.js', 'js/lignes.js', 'js/iec61850.js', 'js/cilo.js', 'js/tableau.js', 'js/sat.js', 'js/missions.js', 'js/omicron.js', 'js/essais61850.js', 'js/appareils.js', 'js/maj.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
  'fonts/barlow-400.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2',
  'fonts/barlow-semi-condensed-500.woff2', 'fonts/barlow-semi-condensed-600.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => { if (!self.registration.active) return self.skipWaiting(); })); // 1re installation : actif tout de suite
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('phtb-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); }); // bouton « Mettre à jour »
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json')) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(r, { ignoreSearch: true }).then(hit => hit ||
    fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; })
      .catch(() => r.mode === 'navigate' ? c.match('index.html') : Response.error()))));
});
