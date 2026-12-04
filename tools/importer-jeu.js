/* Convertit les fichiers du jeu (tools/jeu/*.json, un fichier par salle) en data/jeu.js : node tools/importer-jeu.js [dossier]
   Pourquoi un .js : en double-clic (file://), le navigateur bloque fetch() ; un <script> classique, lui, se charge toujours.
   À relancer chaque fois que l'équipe du jeu envoie de nouveaux fichiers. Code de sortie 1 si un fichier est invalide. */
'use strict';
var fs = require('fs'), path = require('path');
require('../js/recherche.js');
require('../js/analyse.js');
var M = globalThis.Musee;

var dossier = path.resolve(process.argv[2] || path.join(__dirname, 'jeu'));
var sortie = path.join(__dirname, '..', 'data', 'jeu.js');
var fichiers = fs.readdirSync(dossier).filter(function (f) { return /\.json$/i.test(f); }).sort();
if (!fichiers.length) { console.error('Aucun fichier .json dans ' + dossier); process.exit(1); }

var salles = [], erreurs = [];
fichiers.forEach(function (f) {
  var tableau;
  try { tableau = JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8').replace(/^﻿/, '')); }
  catch (e) { erreurs.push(f + ' : JSON invalide (' + e.message + ')'); return; }
  var r = M.lireSalleJeu(f, tableau);
  erreurs.push.apply(erreurs, r.erreurs);
  salles.push(r.salle);
  console.log('✔ ' + f + ' : ' + r.salle.items.length + ' items (' + r.salle.debut + '–' + r.salle.fin + ')');
});
if (erreurs.length) { erreurs.forEach(function (e) { console.error('✖ ' + e); }); process.exit(1); }

var js = '/* GÉNÉRÉ par « node tools/importer-jeu.js » à partir de tools/jeu/*.json : ne pas modifier à la main. */\n' +
  '(function (G) {\n  \'use strict\';\n  var M = G.Musee = G.Musee || {};\n  M.jeu = ' +
  JSON.stringify({ source: 'fichiers', salles: salles }, null, 2).replace(/\n/g, '\n  ') +
  ';\n})(typeof window !== \'undefined\' ? window : globalThis);\n';
fs.writeFileSync(sortie, js);
console.log('→ ' + path.relative(process.cwd(), sortie) + ' (' + salles.length + ' salles)');
