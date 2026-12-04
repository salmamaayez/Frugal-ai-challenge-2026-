/* Construction de la visite à rebours : parcours en largeur des prérequis depuis la racine 2046,
   puis tri par année décroissante (2046 → projections → découvertes réelles). */
(function (G) {
  'use strict';
  var M = G.Musee = G.Musee || {};
  var RANG = { fiction: 0, projection: 1, reel: 2 };

  function atteignables(donnees, racine) {
    var vus = {}, file = [racine], ordre = [];
    while (file.length) {
      var id = file.shift();
      if (vus[id] || !donnees.etapes[id]) continue;
      vus[id] = true;
      ordre.push(id);
      file.push.apply(file, donnees.etapes[id].prerequis || []);
    }
    return ordre;
  }

  M.construireFrise = function (donnees, racine) {
    return atteignables(donnees, racine).map(function (id, rangBfs) {
      return { id: id, rangBfs: rangBfs, e: donnees.etapes[id] };
    }).sort(function (a, b) {
      return (b.e.annee - a.e.annee) || (RANG[a.e.statut] - RANG[b.e.statut]) || (a.rangBfs - b.rangBfs);
    }).map(function (x) {
      return Object.assign({ id: x.id }, x.e);
    });
  };

  // Salles dans lesquelles une étape apparaît (pour les renvois « Aussi dans la salle »).
  var cache = null;
  M.sallesContenant = function (donnees, etapeId) {
    if (!cache) {
      cache = {};
      donnees.salles.forEach(function (s) {
        atteignables(donnees, s.racine).forEach(function (id) { (cache[id] = cache[id] || []).push(s.id); });
      });
    }
    return cache[etapeId] || [];
  };
})(typeof window !== 'undefined' ? window : globalThis);
