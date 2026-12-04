/* Budget de poids : node tools/budget.js
   Deux budgets, vérifiés séparément (la frugalité est vérifiée, pas seulement promise) :
   - le MUSÉE (app de base) : tout ce qui est chargé en mode « Musée seul » ;
   - l'extension JEU : chargée seulement en mode « Musée + jeu » (liste EXTENSION_JEU lue dans js/ui/noyau.js).
   Échoue si l'un des deux est dépassé. Les modèles optionnels (niveaux 2 et 3) ne sont pas comptés ici. */
'use strict';
var fs = require('fs'), path = require('path'), zlib = require('zlib');

var BUDGETS = {
  musee: { brut: 200, gzip: 60 },   // ce qui coûte vraiment en données mobiles : la taille gzip
  // ≈ 25 Ko gzip avec 2 salles ; chaque salle de 4 items ajoute ≈ 1,6 Ko gzip : marge pour 3 salles de plus.
  jeu: { brut: 100, gzip: 30 }
};
var RACINE = path.join(__dirname, '..');
var IGNORER = ['.git', 'tools', 'docs', 'README.md', 'PRODUCT.md', 'DESIGN.md', '.impeccable', 'node_modules', '.vercel'];

// Source unique : la liste que le noyau charge réellement.
var noyau = fs.readFileSync(path.join(RACINE, 'js', 'ui', 'noyau.js'), 'utf8');
var EXTENSION = JSON.parse(noyau.match(/EXTENSION_JEU = (\[[^\]]*\])/)[1].replace(/'/g, '"'));

function lister(dossier) {
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap(function (f) {
    if (IGNORER.indexOf(f.name) >= 0) return [];
    var p = path.join(dossier, f.name);
    return f.isDirectory() ? lister(p) : [p];
  });
}

var totaux = { musee: { brut: 0, gzip: 0, n: 0 }, jeu: { brut: 0, gzip: 0, n: 0 } };
console.log('Fichier'.padEnd(28) + 'Partie'.padEnd(8) + 'Taille'.padStart(10) + 'gzip'.padStart(10));
lister(RACINE).forEach(function (p) {
  var nom = path.relative(RACINE, p).replace(/\\/g, '/');
  var partie = EXTENSION.indexOf(nom) >= 0 ? 'jeu' : 'musee';
  var octets = fs.readFileSync(p), gz = zlib.gzipSync(octets, { level: 9 }).length;
  totaux[partie].brut += octets.length; totaux[partie].gzip += gz; totaux[partie].n++;
  console.log(nom.padEnd(28) + partie.padEnd(8) + (octets.length / 1024).toFixed(1).padStart(8) + ' Ko' + (gz / 1024).toFixed(1).padStart(7) + ' Ko');
});
var manquants = EXTENSION.filter(function (f) { return !fs.existsSync(path.join(RACINE, f)); });
if (manquants.length) console.log('✖ Fichiers de l’extension introuvables : ' + manquants.join(', '));

console.log('-'.repeat(56));
var ok = !manquants.length;
Object.keys(BUDGETS).forEach(function (partie) {
  var t = totaux[partie], b = BUDGETS[partie];
  var bon = t.brut / 1024 <= b.brut && t.gzip / 1024 <= b.gzip;
  ok = ok && bon;
  console.log((bon ? '✔ ' : '✖ ') + (partie === 'musee' ? 'Musée (app de base)' : 'Extension jeu').padEnd(22) +
    (t.brut / 1024).toFixed(1).padStart(7) + ' Ko' + (t.gzip / 1024).toFixed(1).padStart(7) + ' Ko gzip' +
    '   budget ' + b.brut + ' / ' + b.gzip + ' Ko' + (bon ? '' : '  DÉPASSÉ'));
});
process.exit(ok ? 0 : 1);
