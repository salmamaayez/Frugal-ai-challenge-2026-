/* Vérifie la base du musée avant chaque commit : node tools/valider.js
   Code de sortie 1 s'il y a une erreur (bloquant), 0 sinon (les avertissements ne bloquent pas). */
'use strict';
require('../data/musee.js');
var D = globalThis.Musee.donnees;

var erreurs = [], avertissements = [];
var LANGUES = ['fr', 'en', 'ar'];
var CHAMPS = ['titre', 'enfant', 'adulte', 'obstacles', 'technologies'];
var STATUTS = ['reel', 'projection', 'fiction'];

function err(m) { erreurs.push(m); }
function avert(m) { avertissements.push(m); }
function textes(objet, ou) {
  if (!objet || typeof objet !== 'object') return err(ou + ' : manquant');
  LANGUES.forEach(function (l) {
    if (!objet[l] || !String(objet[l]).trim()) err(ou + ' : traduction « ' + l + ' » manquante');
  });
}

var E = D.etapes;
Object.keys(E).forEach(function (id) {
  var e = E[id], ou = 'étape ' + id;
  if (STATUTS.indexOf(e.statut) < 0) err(ou + ' : statut invalide « ' + e.statut + ' »');
  if (typeof e.annee !== 'number') err(ou + ' : année manquante');
  CHAMPS.forEach(function (c) { textes(e[c], ou + ' > ' + c); });
  if (!Array.isArray(e.prerequis)) err(ou + ' : prerequis doit être une liste');

  if (e.statut === 'reel') {
    if (e.annee > 2026) err(ou + ' : une étape « reel » ne peut pas dater d’après 2026');
    if (!e.source || !/^https:\/\//.test(e.source.url || '')) err(ou + ' : étape réelle sans source https');
  }
  if (e.statut === 'projection' && !(e.annee > 2026 && e.annee < 2046)) err(ou + ' : une projection doit être entre 2027 et 2045');
  if (e.statut === 'fiction' && e.annee !== 2046) err(ou + ' : une fiction doit dater de 2046');

  (e.prerequis || []).forEach(function (p) {
    if (!E[p]) return err(ou + ' : prérequis inconnu « ' + p + ' »');
    if (E[p].annee > e.annee) err(ou + ' : le prérequis « ' + p + ' » (' + E[p].annee + ') est postérieur');
  });
});

// Cycles (parcours en profondeur avec couleurs)
var couleur = {};
function visiter(id, chemin) {
  if (couleur[id] === 1) return err('cycle : ' + chemin.concat(id).join(' → '));
  if (couleur[id] === 2 || !E[id]) return;
  couleur[id] = 1;
  (E[id].prerequis || []).forEach(function (p) { visiter(p, chemin.concat(id)); });
  couleur[id] = 2;
}
Object.keys(E).forEach(function (id) { visiter(id, []); });

// Salles
var atteintes = {}, ids = {};
D.salles.forEach(function (s) {
  var ou = 'salle ' + s.id;
  if (ids[s.id]) err(ou + ' : identifiant en double');
  ids[s.id] = true;
  textes(s.titre, ou + ' > titre');
  textes(s.resume, ou + ' > resume');
  textes(s.exemple, ou + ' > exemple');
  if (!E[s.racine]) return err(ou + ' : racine inconnue « ' + s.racine + ' »');
  if (E[s.racine].statut !== 'fiction') err(ou + ' : la racine doit être une fiction 2046');
  if (!s.motsCles || !s.motsCles.fr || !s.motsCles.fr.length) err(ou + ' : mots-clés manquants');
  if (!s.motsCles.has || !s.motsCles.has.length) avert(ou + ' : lexique hassaniya vide');

  var file = [s.racine], vus = {}, n = 0;
  while (file.length) {
    var id = file.shift();
    if (vus[id] || !E[id]) continue;
    vus[id] = true; atteintes[id] = true; n++;
    file.push.apply(file, E[id].prerequis || []);
  }
  if (n < 4 || n > 9) avert(ou + ' : ' + n + ' étapes (viser 4 à 9)');
});

Object.keys(E).forEach(function (id) {
  if (!atteintes[id]) avert('étape ' + id + ' : jamais atteinte depuis une salle');
  if (!E[id].titre || !E[id].titre.has) avert('étape ' + id + ' : pas encore de version hassaniya');
});

// Briques technologiques (analyse des items du jeu)
require('../data/briques.js');
var B = globalThis.Musee.briques || [], idsB = {};
B.forEach(function (b) { idsB[b.id] = true; });
B.forEach(function (b) {
  var ou = 'brique ' + b.id;
  textes(b.nom, ou + ' > nom');
  if (!(b.maturite >= 1 && b.maturite <= 4)) err(ou + ' : maturité entre 1 et 4');
  if (!b.motifs || !b.motifs.length) err(ou + ' : motifs manquants');
  (b.requiert || []).forEach(function (r) { if (!idsB[r]) err(ou + ' : requiert une brique inconnue « ' + r + ' »'); });
  if (b.vigilance) textes(b.vigilance, ou + ' > vigilance');
  var o = b.origine;
  if (!o) return avert(ou + ' : pas d’origine sourcée');
  if (o.etape) { if (!E[o.etape] || E[o.etape].statut !== 'reel') err(ou + ' : l’origine doit être une étape réelle du musée'); return; }
  if (!(o.annee <= 2026)) err(ou + ' : une origine réelle date d’avant 2026');
  if (!/^https:\/\//.test(o.url || '')) err(ou + ' : origine sans source https');
  textes(o.titre, ou + ' > origine');
});

// Données du jeu (générées par tools/importer-jeu.js)
require('../data/jeu.js');
var J = globalThis.Musee.jeu;
if (J) {
  var vusItems = {};
  J.salles.forEach(function (s) {
    if (s.items.length !== 4) avert('jeu ' + s.id + ' : ' + s.items.length + ' items (le jeu en prévoit 4 par salle)');
    s.items.forEach(function (x) {
      if (vusItems[x.id]) err('jeu : identifiant d’item en double « ' + x.id + ' »');
      vusItems[x.id] = true;
    });
  });
}

var nbHas = avertissements.filter(function (a) { return /hassaniya/.test(a); }).length;
console.log('Salles : ' + D.salles.length + ' · Étapes : ' + Object.keys(E).length + ' · Briques : ' + B.length +
  (J ? ' · Jeu : ' + J.salles.length + ' salles, ' + Object.keys(vusItems).length + ' items' : ''));
avertissements.filter(function (a) { return !/hassaniya/.test(a); }).forEach(function (a) { console.log('  ⚠ ' + a); });
if (nbHas) console.log('  ⚠ ' + nbHas + ' éléments sans hassaniya (à compléter par un locuteur)');
erreurs.forEach(function (e) { console.log('  ✖ ' + e); });
console.log(erreurs.length ? '✖ ' + erreurs.length + ' erreur(s)' : '✔ Données valides');
process.exit(erreurs.length ? 1 : 0);
