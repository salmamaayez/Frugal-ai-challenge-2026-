/* Service Worker écrit à la main (≈ 2 Ko, sans Workbox).
   - Fichiers de l'app : mis en cache à l'installation, servis depuis le cache puis rafraîchis en arrière-plan.
   - Extension « jeu » : PAS pré-téléchargée (le musée seul n'en a pas besoin) ; mise en cache au premier passage en mode jeu.
   Changer VERSION à chaque déploiement qui modifie la liste des fichiers. */
var VERSION = 'musee2046-v16';
var FICHIERS = [
  './',
  'index.html',
  'css/style.css',
  'js/textes.js',
  'data/musee.js',
  'js/recherche.js',
  'js/frise.js',
  'js/ui/noyau.js',
  'js/ui/audio.js',
  'js/ui/musee.js',
  'js/ui/infos.js',
  'js/app.js',
  'icone.svg',
  'manifest.webmanifest'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  if (url.origin === self.location.origin) {
    // Cache d'abord (réponse instantanée, 0 octet réseau), mise à jour discrète en arrière-plan.
    ev.respondWith(caches.open(VERSION).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (enCache) {
        var reseau = fetch(req).then(function (rep) {
          if (rep && rep.ok) cache.put(req, rep.clone());
          return rep;
        }).catch(function () {
          return enCache || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
        });
        if (enCache) { ev.waitUntil(reseau.catch(function () {})); return enCache; }
        return reseau;
      });
    }));
  }
});
