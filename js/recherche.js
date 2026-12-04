/* Niveau 1 « léger » : recherche TF-IDF sur trigrammes de caractères + mots entiers.
   Aucun modèle, quelques Ko, instantané. Les trigrammes tolèrent pluriels, fautes et préfixes arabes
   (voiture/voitures, سيارة/السيارات). En dessous du seuil, le moteur dit « je ne sais pas ». */
(function (G) {
  'use strict';
  var M = G.Musee = G.Musee || {};

  // Seuil calibré avec « node tools/tester-recherche.js » : le relancer après chaque ajout de salle.
  var SEUIL = 0.10;
  // Seuil d'une étape à l'intérieur de la salle trouvée : en dessous, on répond avec le résumé de la salle.
  var SEUIL_ETAPE = 0.06;
  // Seuil d'une étape cherchée dans tout le musée quand aucune salle ne correspond (« Whisper », « Phi-3 »…).
  // Plus strict : c'est la seule porte d'entrée sans le filtre de la salle. Pièges ≤ 0.08, vraies questions ≥ 0.16.
  var SEUIL_ETAPE_SEULE = 0.12;

  var MOTS_VIDES = (
    'le la les l un une des de du d et ou a au aux en est sont ete etait comment pourquoi quand que qu qui quoi ' +
    'ce cette ces dans sur pour par avec sans se s sa son ses leur leurs il elle on nous vous ils elles je j tu me m ' +
    'mon ma mes ton ta tes y ne n pas plus devenu devenue devenus devenues devenir realite elle t ' +
    'the a an of to in on for with without is are was were be been how why when what which who did does do it its ' +
    'this that these those become became reality my your can could ' +
    'كيف لماذا متى ما ماذا من في على الى عن مع بدون دون هل هو هي كان كانت اصبح اصبحت ذلك هذا هذه التي الذي و'
  ).split(/\s+/);

  function normaliser(texte) {
    return String(texte || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')       // accents latins
      .replace(/[ً-ٰٟـ]/g, '')            // voyelles courtes, hamza combinante, tatweel
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  }

  var VIDES = {};
  MOTS_VIDES.forEach(function (m) { VIDES[normaliser(m)] = true; });

  function mots(texte) {
    return normaliser(texte).split(/[^\p{L}\p{N}]+/u).map(function (m) {
      // préfixes arabes fréquents : ال / وال / بال / لل
      return m.length > 4 ? m.replace(/^(وال|بال|ال|لل)/, '') : m;
    }).filter(function (m) { return m.length > 1 && !VIDES[m] && !/^\d+$/.test(m); });
  }

  function ajouter(carte, cle, n) { carte.set(cle, (carte.get(cle) || 0) + n); }

  function traits(texte) {
    var compte = new Map();
    mots(texte).forEach(function (m) {
      ajouter(compte, 'w:' + m, 2);                      // le mot entier compte plus qu'un trigramme
      var p = '#' + m + '#';
      for (var i = 0; i + 3 <= p.length; i++) ajouter(compte, p.slice(i, i + 3), 1);
    });
    return compte;
  }

  function ponderer(compte, idf, idfInconnu) {
    var v = new Map(), norme = 0;
    compte.forEach(function (n, cle) {
      var x = (1 + Math.log(n)) * (idf.get(cle) || idfInconnu);
      norme += x * x;
      if (idf.has(cle)) v.set(cle, x);                   // un trait inconnu pèse dans la norme : il fait baisser le score
    });
    norme = Math.sqrt(norme) || 1;
    v.forEach(function (x, cle) { v.set(cle, x / norme); });
    return v;
  }

  function texteSalle(s) {
    var morceaux = [];
    ['titre', 'resume', 'exemple'].forEach(function (champ) {
      Object.keys(s[champ] || {}).forEach(function (l) { morceaux.push(s[champ][l]); });
    });
    Object.keys(s.motsCles || {}).forEach(function (l) { morceaux.push(s.motsCles[l].join(' ')); });
    return morceaux.join(' ');
  }

  // Texte d'une étape : le titre compte double (il résume l'étape), puis les deux versions et les technologies.
  function texteEtape(e) {
    var morceaux = [];
    ['titre', 'titre', 'enfant', 'adulte', 'technologies'].forEach(function (champ) {
      Object.keys(e[champ] || {}).forEach(function (l) { morceaux.push(e[champ][l]); });
    });
    if (e.source) morceaux.push(e.source.titre);
    return morceaux.join(' ');
  }

  // documents : [{ id, ... }] ; options.texte : document → texte à indexer (par défaut : une salle).
  function Recherche(documents, options) {
    options = options || {};
    this.seuil = options.seuil != null ? options.seuil : SEUIL;
    var texte = options.texte || texteSalle;
    this.ids = documents.map(function (d) { return d.id; });
    var bruts = documents.map(function (d) { return traits(texte(d)); });
    var df = new Map();
    bruts.forEach(function (c) { c.forEach(function (_, k) { ajouter(df, k, 1); }); });
    var N = documents.length, idf = new Map();
    df.forEach(function (n, k) { idf.set(k, Math.log((N + 1) / (n + 1)) + 1); });
    this.idf = idf;
    this.idfInconnu = Math.log(N + 1) + 1;
    var self = this;
    this.vecteurs = bruts.map(function (c) { return ponderer(c, idf, self.idfInconnu); });
  }

  // parmi (optionnel) : ne garder que ces identifiants (ex. les étapes d'une salle).
  Recherche.prototype.chercher = function (question, parmi) {
    var t0 = performance.now();
    var q = ponderer(traits(question), this.idf, this.idfInconnu);
    var resultats = [];
    this.vecteurs.forEach(function (v, i) {
      if (parmi && parmi.indexOf(this.ids[i]) < 0) return;
      var s = 0;
      q.forEach(function (x, k) { var y = v.get(k); if (y) s += x * y; });
      resultats.push({ id: this.ids[i], score: s });
    }, this);
    resultats.sort(function (a, b) { return b.score - a.score; });
    var meilleur = resultats[0] || null;
    return {
      resultats: resultats,
      meilleur: meilleur,
      sur: !!meilleur && meilleur.score >= this.seuil,
      methode: 'TF-IDF',
      ms: performance.now() - t0
    };
  };

  // Index de toutes les étapes du musée : sert à trouver l'étape qui répond, à l'intérieur d'une salle.
  M.indexerEtapes = function (donnees, options) {
    var docs = Object.keys(donnees.etapes).map(function (id) { return Object.assign({ id: id }, donnees.etapes[id]); });
    return new Recherche(docs, Object.assign({ texte: texteEtape, seuil: SEUIL_ETAPE }, options));
  };

  /* Répondre à une question à partir de la base des salles :
     1. chercher la salle (son thème) ;
     2. si une salle est sûre : chercher, PARMI SES ÉTAPES, celle qui répond le mieux ;
     3. sinon : chercher une étape précise dans tout le musée (seuil plus strict), et ouvrir la salle qui la contient ;
     4. sinon : « pas encore dans notre musée ».
     Renvoie { salle, etape, scoreSalle, scoreEtape, voie: 'salle' | 'etape' | null, resultats, ms }. */
  M.repondre = function (donnees, moteurSalles, indexEtapes, question) {
    var t0 = performance.now();
    var r = moteurSalles.chercher(question);
    var rep = { salle: null, etape: null, scoreSalle: r.meilleur ? r.meilleur.score : 0, scoreEtape: 0, voie: null, resultats: r.resultats };
    var scoreDe = function (id) { return (r.resultats.filter(function (x) { return x.id === id; })[0] || { score: 0 }).score; };

    if (r.sur) {
      var salle = donnees.salles.filter(function (s) { return s.id === r.meilleur.id; })[0];
      var ids = M.construireFrise(donnees, salle.racine).map(function (e) { return e.id; });
      var e = indexEtapes.chercher(question, ids).meilleur;
      rep.salle = salle.id;
      rep.voie = 'salle';
      if (e && e.score >= SEUIL_ETAPE) { rep.etape = e.id; rep.scoreEtape = e.score; }
    } else {
      var g = indexEtapes.chercher(question).meilleur;
      var salles = g ? M.sallesContenant(donnees, g.id) : [];
      if (g && g.score >= SEUIL_ETAPE_SEULE && salles.length) {
        rep.salle = salles.sort(function (a, b) { return scoreDe(b) - scoreDe(a); })[0];
        rep.etape = g.id;
        rep.scoreEtape = g.score;
        rep.scoreSalle = scoreDe(rep.salle);
        rep.voie = 'etape';
      }
    }
    rep.ms = performance.now() - t0;
    return rep;
  };

  M.Recherche = Recherche;
  M.normaliser = normaliser;
  M.mots = mots;
})(typeof window !== 'undefined' ? window : globalThis);
