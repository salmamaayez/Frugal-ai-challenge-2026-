/* Teste l'analyse des items du jeu et la recherche en mode « musée + jeu » : node tools/tester-analyse.js
   À relancer après chaque import de fichiers du jeu ou chaque ajout de brique. Code de sortie 1 en cas d'échec. */
'use strict';
global.performance = global.performance || require('perf_hooks').performance;
['../data/musee.js', '../data/briques.js', '../data/jeu.js', '../js/recherche.js', '../js/frise.js', '../js/analyse.js'].forEach(function (f) { require(f); });
var M = globalThis.Musee, D = M.donnees;
var echecs = 0;
function verifier(ok, texte) { if (!ok) echecs++; console.log((ok ? '✔ ' : '✖ ') + texte); }
function item(motif) { return M.itemsDuJeu(M.jeu).filter(function (x) { return motif.test(x.nom); })[0]; }

/* 1. Avis attendus : [item, verdict, briques qui doivent être reconnues] */
console.log('Analyse des items :');
[
  [/couteurs/, 'ambitieux', ['ecouteurs-traducteurs', 'reconnaissance-vocale', 'traduction-automatique']],
  [/Ville/, 'plausible', ['renouvelables', 'batteries', 'reseau-intelligent']],
  [/cancer/, 'ambitieux', ['immunotherapie', 'vaccins-cancer', 'sequencage']],
  [/lunaire/, 'ambitieux', ['retour-lune', 'station-spatiale']],
  [/^Ordinateur quantique/, 'ambitieux', ['qubits', 'correction-quantique']],
  [/RSA/, 'ambitieux', ['algorithme-shor', 'qubits', 'rsa']],
  [/Métavers/, 'plausible', ['mondes-virtuels', 'realite-virtuelle', 'haptique']],
  [/Puce/, 'plausible', ['interface-cerveau']]
].forEach(function (c) {
  var it = item(c[0]), a = M.analyserItem(it, M.jeu, M.briques);
  var ids = a.briques.map(function (x) { return x.brique.id; });
  var manquantes = c[2].filter(function (id) { return ids.indexOf(id) < 0; });
  verifier(a.evaluation.verdict === c[1] && !manquantes.length,
    it.annee + ' ' + it.nom + ' → ' + a.evaluation.verdict + (manquantes.length ? ' (briques manquantes : ' + manquantes.join(', ') + ')' : ''));
});

/* 2. Cas particuliers */
console.log('\nCas particuliers :');
var cancer = M.analyserItem(item(/cancer/), M.jeu, M.briques).evaluation;
verifier(cancer.motAmbition === 'guérir', 'l’ambition ne vient pas d’une phrase de limite (« ne constitue pas un traitement universel ») : ' + cancer.motAmbition);
var rsa = M.analyserItem(item(/RSA/), M.jeu, M.briques);
verifier(rsa.liens.some(function (l) { return l.avant && /^Ordinateur quantique/.test(l.item.nom); }), 'RSA (2040) est rendu possible par l’ordinateur quantique (2038)');
verifier(!/conversation/.test(JSON.stringify(rsa.briques.filter(function (x) { return x.brique.id === 'rsa'; }).length ? '' : 'x')) &&
  !M.analyserItem(item(/couteurs/), M.jeu, M.briques).briques.some(function (x) { return x.brique.id === 'rsa'; }),
  '« conversation » ne déclenche pas la brique RSA (motifs en début de mot)');
var tot = Object.assign({}, item(/RSA/), { id: 'rsa-2030', annee: 2030 });
verifier(M.analyserItem(tot, M.jeu, M.briques).evaluation.verdict === 'speculatif', 'le même item avancé à 2030 devient « très spéculatif »');
var vide = { id: 'x', nom: 'Téléportation', annee: 2040, description: 'Dans la chronologie fictive du musée, on se déplace instantanément d’un lieu à un autre sans traverser l’espace.' };
verifier(M.analyserItem(vide, M.jeu, M.briques).evaluation.verdict === 'inconnu', 'sans technologie reconnue, le musée refuse de juger');
M.briques.forEach(function (b) {
  if (b.origine && b.origine.etape) verifier(!!D.etapes[b.origine.etape], 'brique ' + b.id + ' → étape du musée ' + b.origine.etape);
});

/* 3. Recherche en mode « musée + jeu » : [question, 'jeu:<motif>' | 'musee:<salle>' | null] */
console.log('\nRecherche (musée + jeu) :');
var moteur = new M.Recherche(D.salles), etapes = M.indexerEtapes(D), indexJeu = M.indexerJeu(M.jeu, M.briques);
[
  ['ordinateur quantique', 'jeu:^Ordinateur quantique'],
  ['casser le chiffrement RSA', 'jeu:RSA'],
  ['base sur la lune', 'jeu:lunaire'],
  ['Moon base', 'jeu:lunaire'],
  ['écouteurs qui traduisent', 'jeu:couteurs'],
  ['ville électrique', 'jeu:Ville'],
  ['guérir le cancer', 'jeu:cancer'],
  ['puce dans le cerveau', 'jeu:Puce'],
  ['interface cerveau machine', 'jeu:Puce'],
  ['métavers', 'jeu:Métavers'],
  ['الواقع الافتراضي', 'jeu:Métavers'],
  ["Comment l'IA a-t-elle appris à parler ma langue ?", 'musee:ia-dans-sa-langue'],
  ['traduction automatique des langues africaines', 'musee:ia-dans-sa-langue'],   // le musée (sourcé) reste prioritaire
  ["c'est quoi Whisper", 'musee:ia-dans-sa-langue'],
  ['voitures volantes', null],
  ['fusion nucléaire', null],
  ['recette du thiéboudienne', null],
  ['agriculture dans le désert', null],
  ["dessalement de l'eau de mer", null],
  ['avancement de la production des voitures', null]
].forEach(function (c) {
  var r = M.repondreAvecJeu(D, moteur, etapes, indexJeu, c[0]);
  var obtenu = r.jeu ? 'jeu:' + M.itemsDuJeu(M.jeu).filter(function (x) { return x.id === r.jeu; })[0].nom : r.salle ? 'musee:' + r.salle : null;
  var ok = c[1] === null ? obtenu === null
    : c[1].indexOf('jeu:') === 0 ? !!r.jeu && new RegExp(c[1].slice(4)).test(obtenu.slice(4))
    : obtenu === c[1];
  verifier(ok, (obtenu || '— pas au musée').slice(0, 45).padEnd(46) + c[0] + (r.aussiJeu ? '  (+ aussi dans le jeu)' : ''));
});

console.log(echecs ? '\n✖ ' + echecs + ' échec(s)' : '\n✔ Analyse et recherche du jeu conformes');
process.exitCode = echecs ? 1 : 0;
