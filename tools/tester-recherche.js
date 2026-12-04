/* Mesure la qualité de la recherche et aide à choisir le seuil : node tools/tester-recherche.js
   Ajoutez des questions ici à chaque nouvelle salle (positives ET pièges). Ce jeu sert aussi de preuve pour le jury. */
'use strict';
require('../data/musee.js');
require('../js/recherche.js');
var M = globalThis.Musee;

var QUESTIONS = [
  // [question, salle attendue | null si hors musée]
  ["Comment l'IA est-elle devenue accessible sans Internet ?", 'ia-de-poche'],
  ['une intelligence artificielle sur un vieux téléphone', 'ia-de-poche'],
  ['assistant intelligent hors ligne', 'ia-de-poche'],
  ['chatbot qui marche sans connexion', 'ia-de-poche'],
  ['How did AI run offline on phones?', 'ia-de-poche'],
  ['small language model on device', 'ia-de-poche'],
  ['كيف أصبح الذكاء الاصطناعي متاحا دون إنترنت؟', 'ia-de-poche'],
  ['مساعد ذكي على الهاتف بدون اتصال', 'ia-de-poche'],

  ["Comment l'IA a-t-elle appris à parler hassaniya ?", 'ia-dans-sa-langue'],
  ['traduction automatique des langues africaines', 'ia-dans-sa-langue'],
  ['reconnaissance de la voix', 'ia-dans-sa-langue'],
  ['une IA pour ceux qui ne savent pas lire', 'ia-dans-sa-langue'], // limite connue : paraphrase sans mot-clé → niveau 2 (embeddings)
  ['How can I talk to AI in my mother tongue?', 'ia-dans-sa-langue'],
  ['speech translation', 'ia-dans-sa-langue'],
  ['كيف تعلم الذكاء الاصطناعي لغتي؟', 'ia-dans-sa-langue'],
  ['ترجمة الكلام إلى العربية', 'ia-dans-sa-langue'],

  ['Comment les voitures volantes sont-elles devenues réalité ?', null],
  ['fusion nucléaire', null],
  ['recette du thiéboudienne', null],
  ['How did flying cars become real?', null],
  ['السيارات الطائرة', null],
  ["dessalement de l'eau de mer", null],
  ["médecine personnalisée par l'ADN", null],
  ['agriculture dans le désert', null]
];

var moteur = new M.Recherche(M.donnees.salles, { seuil: 0 });
var lignes = QUESTIONS.map(function (q) {
  var r = moteur.chercher(q[0]);
  return { q: q[0], attendu: q[1], obtenu: r.meilleur.id, score: r.meilleur.score, ms: r.ms };
});

function evaluer(seuil) {
  var ok = 0;
  lignes.forEach(function (l) {
    var rep = l.score >= seuil ? l.obtenu : null;
    if (rep === l.attendu) ok++;
  });
  return ok;
}

var seuilActuel = new M.Recherche(M.donnees.salles).seuil;
lignes.forEach(function (l) {
  var rep = l.score >= seuilActuel ? l.obtenu : null;
  var bon = rep === l.attendu;
  console.log((bon ? '✔' : '✖') + ' ' + l.score.toFixed(3) + '  ' + (rep || '— (pas au musée)').padEnd(20) + ' ' + l.q);
});

var meilleur = { seuil: 0, ok: -1 };
for (var s = 0; s <= 0.6; s += 0.01) {
  var ok = evaluer(s);
  if (ok > meilleur.ok) meilleur = { seuil: s, ok: ok };
}
var ms = lignes.reduce(function (a, l) { return a + l.ms; }, 0) / lignes.length;
console.log('\nSeuil actuel ' + seuilActuel + ' : ' + evaluer(seuilActuel) + '/' + lignes.length + ' bonnes réponses');
console.log('Meilleur seuil testé ' + meilleur.seuil.toFixed(2) + ' : ' + meilleur.ok + '/' + lignes.length);
console.log('Temps moyen par recherche : ' + ms.toFixed(3) + ' ms');

/* ---- Réponse complète : salle puis étape qui répond (M.repondre) ----
   [question, salle attendue | null, étape attendue | null si le résumé de la salle suffit] */
require('../js/frise.js');
var REPONSES = [
  ['comment rendre un modèle plus petit avec la quantification', 'ia-de-poche', 'quantification-2017'],
  ['qui a inventé les réseaux pour téléphone', 'ia-de-poche', 'mobilenets-2017'],
  ['small language model on device', 'ia-de-poche', 'petits-modeles-2024'],
  ['assistant intelligent hors ligne', 'ia-de-poche', 'assistants-locaux-2038'],
  ['traduction automatique des langues africaines', 'ia-dans-sa-langue', 'nllb-2022'],
  ['reconnaissance de la voix', 'ia-dans-sa-langue', 'common-voice-2017'],
  ['speech translation', 'ia-dans-sa-langue', 'traduction-hors-ligne-2034'],
  // Questions précises sans mot-clé de salle : retrouvées par l'étape, dans tout le musée.
  ["c'est quoi Whisper", 'ia-dans-sa-langue', 'whisper-2022'],
  ['Mozilla Common Voice', 'ia-dans-sa-langue', 'common-voice-2017'],
  ['Phi-3', 'ia-de-poche', 'petits-modeles-2024'],
  ['attention is all you need', null, 'transformer-2017'],          // étape commune : salle libre
  ["comment l'ordinateur reconnaît les images", null, 'apprentissage-profond-2012'],
  // Pièges : rien du tout.
  ['avancement de la production des voitures', null, null],
  ['How did flying cars become real?', null, null],
  ['agriculture dans le désert', null, null],
  ["médecine personnalisée par l'ADN", null, null]
];
var index = M.indexerEtapes(M.donnees);
var moteurReel = new M.Recherche(M.donnees.salles);
var bons = 0;
console.log('\nRéponse complète (salle → étape) :');
REPONSES.forEach(function (x) {
  var r = M.repondre(M.donnees, moteurReel, index, x[0]);
  var piege = !x[1] && !x[2];
  var bon = piege ? !r.salle : (r.etape === x[2] && (!x[1] || r.salle === x[1]));
  if (bon) bons++;
  console.log((bon ? '✔' : '✖') + ' ' + (r.voie || '—').padEnd(6) + ' ' + String(r.salle || '—').padEnd(18) + ' ' +
    String(r.etape || '—').padEnd(27) + ' ' + x[0]);
});
console.log(bons + '/' + REPONSES.length + ' réponses complètes correctes');
if (bons < REPONSES.length) process.exitCode = 1;
