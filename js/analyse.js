/* Analyse d'un item du jeu à partir de sa seule description : 100 % local, sans modèle, explicable.
   1. Lire la description : chaque phrase reçoit un rôle (annonce, fonctionnement, appuis, impact, limites).
   2. Reconnaître les briques technologiques (data/briques.js) et leurs prérequis.
   3. Reconstruire le chemin : racines réelles sourcées → état en 2026 → jalons → item → 2046 → années 2050 et 2060.
   4. Juger la plausibilité avec des règles simples, affichées telles quelles (pas de boîte noire).
   Ce n'est pas une prédiction : c'est une lecture critique de la description, à partir de ce que l'équipe sait en 2026. */
(function (G) {
  'use strict';
  var M = G.Musee = G.Musee || {};

  /* ---------------- Règles (hypothèses de l'équipe, montrées à l'utilisateur) ---------------- */
  var REGLES = M.reglesAnalyse = {
    annee: 2026,              // point de départ : ce qu'on sait aujourd'hui
    pas: 6,                   // années pour passer d'un niveau de maturité au suivant, au rythme habituel
    cible: 3,                 // un item annonce en général une première mise en service → « premiers usages »
    cibleAmbition: 4,         // « universel », « entièrement », « permanent », « guérir »… → « déployé »
    penalite: 3,              // années perdues par brique immature supplémentaire à faire avancer en même temps
    seuilSpeculatif: -6,      // retard (en années) au-delà duquel l'item devient « très spéculatif »
    // [début de mot cherché, forme affichée]
    motsAmbition: [['universel', 'universel'], ['entierement', 'entièrement'], ['permanen', 'permanent'], ['guerir', 'guérir'],
                   ['incurable', 'incurable'], ['tous les', 'tous les'], ['fully', 'fully'], ['universal', 'universal'], ['cure', 'cure']]
  };

  /* ---------------- Outils de texte ---------------- */
  // Minuscules, sans accents ni ponctuation : « Cerveau-machine d’un » → « cerveau machine d un ».
  function aplatir(texte) {
    return ' ' + M.normaliser(texte).replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  }
  // Le motif doit commencer un mot : « rsa » trouve « RSA » mais pas « conversation ».
  function contient(plat, motif) { return plat.indexOf(' ' + aplatir(motif).trim()) >= 0; }

  M.slug = function (texte) {
    return aplatir(texte).trim().replace(/ /g, '-').slice(0, 60) || 'item';
  };

  /* ---------------- 1. Lire la description ---------------- */
  var ROLES = [
    ['limites', /\bne (constitue|signifie|remplace|correspond|garantit)\b|\bsans pretendre\b|\bdepend\b|\bneanmoins\b|\bsouleve\b|\bnecessite\b|\bpas un\b/],
    ['appuis', /\bs appuie\b|\brepose\b|\bprolonge\b|\bexistaient deja\b|\banterieure|\bexploiter\b|\baccumulees\b/],
    ['fonctionnement', /\bgrace a\b|\butilise\b|\bau moyen\b|\bcomprend\b|\bfonctionnent\b|\bdispositifs?\b|\bpermettent de produire\b|\bsysteme\b|\binstallations\b/],
    ['impact', /\bfacilite\b|\bpermet\b|\bcontribue\b|\brepresente\b|\bmarque\b|\bvise\b|\bameliorer\b|\bpourrait\b|\betudient\b|\bpeuvent\b/]
  ];
  function lirePhrases(description) {
    var phrases = String(description).split(/(?<=[.!?])\s+/).filter(function (p) { return p.trim(); });
    var parRole = { annonce: [], fonctionnement: [], appuis: [], impact: [], limites: [] };
    phrases.forEach(function (p, i) {
      if (i === 0) { parRole.annonce.push(p); return; }
      var plat = aplatir(p), role = 'fonctionnement';
      for (var k = 0; k < ROLES.length; k++) { if (ROLES[k][1].test(plat)) { role = ROLES[k][0]; break; } }
      parRole[role].push(p);
    });
    return parRole;
  }

  /* ---------------- 2. Reconnaître les briques ---------------- */
  function trouverBriques(texte, briques) {
    var plat = aplatir(texte), parId = {}, trouvees = {};
    briques.forEach(function (b) { parId[b.id] = b; });
    briques.forEach(function (b) {
      if (b.motifs.some(function (m) { return contient(plat, m); })) trouvees[b.id] = 'description';
    });
    // Fermeture : les prérequis des briques trouvées entrent aussi dans l'analyse.
    var file = Object.keys(trouvees);
    while (file.length) {
      (parId[file.shift()].requiert || []).forEach(function (r) {
        if (!trouvees[r] && parId[r]) { trouvees[r] = 'prerequis'; file.push(r); }
      });
    }
    return Object.keys(trouvees).map(function (id) { return { brique: parId[id], via: trouvees[id] }; });
  }

  function ambition(texte) {
    var plat = aplatir(texte);
    var m = REGLES.motsAmbition.filter(function (x) { return contient(plat, x[0]); })[0];
    return m ? m[1] : null;
  }

  /* ---------------- 3 et 4. Chemin et verdict ---------------- */
  // Les mots d'ambition ne sont cherchés que hors des phrases de limites (« ne constitue pas un traitement universel »).
  // hyp (simulateur « Et si… ? ») : { pas, maturites: { idBrique: niveau } } remplace les hypothèses de l'équipe.
  function evaluer(item, briquesTrouvees, phrases, hyp) {
    var pas = hyp.pas || REGLES.pas, maturites = hyp.maturites || {};
    var affirme = [item.nom].concat(phrases.annonce, phrases.fonctionnement, phrases.appuis, phrases.impact).join(' ');
    var mot = ambition(affirme);
    var cible = mot ? REGLES.cibleAmbition : REGLES.cible;
    var dispo = Math.max(0, item.annee - REGLES.annee);
    var requises = briquesTrouvees.filter(function (x) { return x.brique.role !== 'contexte'; });
    var details = requises.map(function (x) {
      var b = x.brique, maturite = maturites[b.id] || b.maturite;
      var ecart = Math.max(0, cible - maturite), besoin = ecart * pas;
      return { id: b.id, brique: b, via: x.via, maturite: maturite, ecart: ecart, besoin: besoin,
               anneeHabituelle: REGLES.annee + besoin, marge: dispo - besoin };
    });
    var immatures = details.filter(function (d) { return d.ecart > 0; });
    var penalite = Math.max(0, immatures.length - 1) * REGLES.penalite;
    var pire = immatures.slice().sort(function (a, b) { return a.marge - b.marge; })[0] || null;
    var marge = pire ? pire.marge - penalite : dispo;

    var verdict;
    if (!requises.length) verdict = 'inconnu';
    else if (marge >= 0) verdict = 'plausible';
    else if (marge >= REGLES.seuilSpeculatif) verdict = 'ambitieux';
    else verdict = 'speculatif';

    // Première année où l'item devient plausible avec ces hypothèses : il faut dispo ≥ besoin du pire + pénalité.
    var anneePlausible = requises.length ? REGLES.annee + Math.max(1, (pire ? pire.besoin : 0) + penalite) : null;

    return { verdict: verdict, marge: marge, cible: cible, motAmbition: mot, dispo: dispo, pas: pas,
             details: details, immatures: immatures, penalite: penalite, pire: pire, anneePlausible: anneePlausible };
  }

  // Jalons reconstruits : chaque brique immature monte d'un niveau à intervalles réguliers jusqu'à l'année de l'item.
  function jalons(item, ev) {
    var liste = [];
    ev.immatures.forEach(function (d) {
      for (var k = 1; k <= d.ecart; k++) {
        var annee = REGLES.annee + Math.max(1, Math.round(k * ev.dispo / d.ecart));
        if (k === d.ecart) annee = Math.min(annee, item.annee);
        liste.push({ annee: annee, brique: d.brique, niveau: d.maturite + k });
      }
    });
    return liste.sort(function (a, b) { return a.annee - b.annee; });
  }

  // Liens entre items : ils partagent une brique encore immature en 2026.
  function liensItems(item, ev, jeu, briques) {
    var miennes = ev.immatures.map(function (d) { return d.id; });
    var liens = [];
    toutesLesItems(jeu).forEach(function (autre) {
      if (autre.id === item.id) return;
      var communes = trouverBriques(autre.nom + ' ' + autre.description, briques)
        .filter(function (x) { return x.brique.maturite <= 2 && x.brique.role !== 'contexte' && miennes.indexOf(x.brique.id) >= 0; })
        .map(function (x) { return x.brique; });
      if (communes.length) liens.push({ item: autre, communes: communes, avant: autre.annee <= item.annee });
    });
    return liens.sort(function (a, b) { return a.item.annee - b.item.annee; });
  }

  function toutesLesItems(jeu) {
    return [].concat.apply([], (jeu && jeu.salles || []).map(function (s) { return s.items; }));
  }

  // hyp (optionnel) : { annee, pas, maturites } pour le simulateur ; sans hyp, ce sont les hypothèses de l'équipe.
  M.analyserItem = function (item, jeu, briques, hyp) {
    hyp = hyp || {};
    if (hyp.annee && hyp.annee !== item.annee) item = Object.assign({}, item, { annee: hyp.annee });
    var trouvees = trouverBriques(item.nom + ' ' + item.description, briques);
    var phrases = lirePhrases(item.description);
    var ev = evaluer(item, trouvees, phrases, hyp);
    return {
      item: item,
      phrases: phrases,
      briques: trouvees,                // [{ brique, via: 'description' | 'prerequis' }]
      evaluation: ev,
      jalons: jalons(item, ev),
      liens: liensItems(item, ev, jeu, briques)
    };
  };

  /* ---------------- Données du jeu ---------------- */
  // Un fichier du jeu « 2027_2036.json » : [{ nom, date_creation, description }] → une salle de 4 items.
  M.lireSalleJeu = function (nomFichier, tableau) {
    var erreurs = [];
    var periode = String(nomFichier).match(/(\d{4})\D+(\d{4})/);
    if (!periode) erreurs.push(nomFichier + ' : le nom doit contenir la période, par exemple 2027_2036.json');
    if (!Array.isArray(tableau)) { erreurs.push(nomFichier + ' : le fichier doit contenir une liste d’items'); tableau = []; }
    var debut = periode ? +periode[1] : null, fin = periode ? +periode[2] : null;
    var items = tableau.map(function (x, i) {
      var ou = nomFichier + ' > item ' + (i + 1);
      if (!x || typeof x.nom !== 'string' || !x.nom.trim()) erreurs.push(ou + ' : « nom » manquant');
      if (!x || typeof x.description !== 'string' || x.description.length < 40) erreurs.push(ou + ' : « description » manquante ou trop courte');
      var annee = x && Number(x.date_creation);
      if (!annee || isNaN(annee)) erreurs.push(ou + ' : « date_creation » manquante');
      else if (periode && (annee < debut || annee > fin)) erreurs.push(ou + ' : ' + annee + ' hors de la période ' + debut + '–' + fin);
      return { id: M.slug((x && x.nom) || 'item-' + i), nom: (x && x.nom) || '', annee: annee, description: (x && x.description) || '' };
    }).sort(function (a, b) { return a.annee - b.annee; });
    return { salle: { id: periode ? debut + '-' + fin : M.slug(nomFichier), debut: debut, fin: fin, items: items }, erreurs: erreurs };
  };

  M.itemsDuJeu = toutesLesItems;

  // Recherche dans les items du jeu : le nom compte triple, puis la description,
  // puis les noms de ses briques en fr / en / ar (le jeu est écrit en français : c'est ce qui le rend trouvable dans les 3 langues).
  M.indexerJeu = function (jeu, briques) {
    briques = briques || M.briques || [];
    return new M.Recherche(toutesLesItems(jeu), {
      texte: function (x) {
        var noms = trouverBriques(x.nom + ' ' + x.description, briques).map(function (t) {
          return [t.brique.nom.fr, t.brique.nom.en, t.brique.nom.ar].join(' ');
        });
        return [x.nom, x.nom, x.nom, x.description].concat(noms).join(' ');
      },
      seuil: SEUIL_JEU
    });
  };

  // Seuil calibré avec « node tools/tester-analyse.js » : vraies questions ≥ 0.2, pièges ≤ 0.15.
  var SEUIL_JEU = 0.18;

  /* Mode « musée + jeu » :
     - si le musée a une réponse, elle reste prioritaire (contenu sourcé), et l'item du jeu est proposé en plus (aussiJeu) ;
     - sinon, si un item du jeu répond assez bien, on ouvre son analyse (voie 'jeu') ;
     - sinon, « pas encore dans notre musée ». */
  M.repondreAvecJeu = function (donnees, moteurSalles, indexEtapes, indexJeu, question) {
    var t0 = performance.now();
    var rep = M.repondre(donnees, moteurSalles, indexEtapes, question);
    var j = indexJeu ? indexJeu.chercher(question).meilleur : null;
    if (j && j.score >= indexJeu.seuil) {
      if (rep.salle) { rep.aussiJeu = j.id; rep.scoreJeu = j.score; }
      else { rep.jeu = j.id; rep.scoreJeu = j.score; rep.voie = 'jeu'; }
    }
    rep.ms = performance.now() - t0;
    return rep;
  };
})(typeof window !== 'undefined' ? window : globalThis);
