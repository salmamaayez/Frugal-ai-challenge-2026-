/* Noyau de l'interface : état, langues, outils HTML, données, routeur et registres d'actions.
   Chaque page (musee.js, jeu.js, infos.js) s'inscrit ici avec ui.route() et ui.action() ; app.js démarre le tout.
   Scripts classiques (pas de modules ES) : l'app doit s'ouvrir en double-clic (file://). */
(() => {
  'use strict';
  const M = window.Musee, D = M.donnees;
  const $ = (sel, racine = document) => racine.querySelector(sel);
  const $$ = (sel, racine = document) => [...racine.querySelectorAll(sel)];

  /* ---------------- État et réglages (gardés sur l'appareil uniquement) ---------------- */
  const CLE = 'musee2046-reglages', CLE_JEU = 'musee2046-jeu';
  const devinerLangue = () => {
    const l = (navigator.language || 'fr').slice(0, 2);
    return ['fr', 'en', 'ar'].includes(l) ? l : 'fr';
  };
  function lireReglages() {
    const r = { langue: devinerLangue(), niveau: 'adulte', echelle: 1, contraste: false, mode: 'seul' };
    try { Object.assign(r, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) { /* stockage bloqué */ }
    // ?lang=ar et ?mode=seul|jeu : un enseignant peut partager un lien déjà réglé.
    const lang = (location.search.match(/[?&]lang=([a-z]+)/) || [])[1];
    if (lang && M.langues.some(l => l.code === lang)) r.langue = lang;
    const mode = (location.search.match(/[?&]mode=(seul|jeu)\b/) || [])[1];
    if (mode) r.mode = mode;
    return r;
  }
  const etat = lireReglages();
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* stockage bloqué */ } };

  /* ---------------- Langues et outils HTML ---------------- */
  const langue = () => M.langues.find(l => l.code === etat.langue) || M.langues[0];
  function t(cle, vars) {
    const L = langue();
    let s = M.textes[L.code][cle];
    if (s == null && L.repli) s = M.textes[L.repli][cle];
    if (s == null) s = M.textes.fr[cle];
    if (s == null) return cle;
    return vars && typeof s === 'string' ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k] != null ? vars[k] : m) : s;
  }
  const tr = o => {
    if (!o) return '';
    const L = langue();
    return o[L.code] || (L.repli && o[L.repli]) || o.fr || '';
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const T = (cle, vars) => esc(t(cle, vars));       // texte traduit, prêt à insérer dans du HTML
  const nombre = (n, dec = 0) => Number(n).toLocaleString(langue().html, { maximumFractionDigits: dec });
  const octets = n => n == null || isNaN(n) ? '—' : n < 1024 ? nombre(n) + ' o' : n < 1048576 ? nombre(n / 1024, 1) + ' Ko' : nombre(n / 1048576, 1) + ' Mo';
  const badge = (statut, texte = t(statut)) => `<span class="badge badge-${statut}">${esc(texte)}</span>`;
  const lienExterne = (url, texte) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(texte)}</a>`;
  // Icônes dessinées (SVG, un seul trait, couleur du texte) : pas d'emoji en guise d'icônes.
  const icone = {
    son: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path class="trait" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    stop: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10"/></svg>'
  };
  const annoncer = texte => {
    const zone = $('#annonce');
    zone.textContent = '';
    setTimeout(() => { zone.textContent = texte; }, 50);
  };

  /* ---------------- Données et moteur de recherche ---------------- */
  const moteur = new M.Recherche(D.salles), indexEtapes = M.indexerEtapes(D);
  // ctx : ce que la session retient (jamais envoyé). ctx.jeu reste vide tant que l'extension « jeu » n'est pas chargée.
  const ctx = { historique: [], derniere: null, derniereJeu: null, jeu: null, indexJeu: null, analyses: {} };
  const jeuActif = () => etat.mode === 'jeu' && !!ctx.jeu;
  const salleParId = id => D.salles.find(s => s.id === id);
  const itemParId = id => ctx.jeu ? M.itemsDuJeu(ctx.jeu).find(x => x.id === id) : null;
  // Une question → une réponse, sans effet de bord : sert à la recherche, à l'aperçu pendant la frappe et aux mesures.
  const repondre = q => jeuActif()
    ? M.repondreAvecJeu(D, moteur, indexEtapes, ctx.indexJeu, q)
    : M.repondre(D, moteur, indexEtapes, q);

  /* ---------------- Extension « jeu », chargée seulement en mode « Musée + jeu » ---------------- */
  // Le musée seul ne télécharge rien de tout ça (budget séparé, voir tools/budget.js).
  // Des <script> classiques : ils se chargent aussi en double-clic (file://), contrairement à fetch() ou aux modules.
  const EXTENSION_JEU = ['js/textes-jeu.js', 'data/briques.js', 'data/jeu.js', 'js/analyse.js', 'js/ui/jeu.js'];
  let extension = null;
  const chargerScript = src => new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = () => ko(new Error(src));
    document.head.appendChild(s);
  });
  const chargerExtensionJeu = () => extension || (extension = EXTENSION_JEU
    .reduce((p, src) => p.then(() => chargerScript(src)), Promise.resolve())
    .catch(e => { extension = null; throw e; }));

  /* ---------------- Réglages d'affichage ---------------- */
  function appliquerReglages() {
    const L = langue(), h = document.documentElement;
    h.lang = L.html;
    h.dir = L.dir;
    h.style.setProperty('--echelle', etat.echelle);
    h.classList.toggle('contraste', !!etat.contraste);
    document.title = t('titre');
    $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    $$('[data-t-label]').forEach(el => {
      const txt = t(el.dataset.tLabel);
      el.setAttribute('aria-label', txt);
      el.setAttribute('title', txt);
    });
    $('#choix-langue').value = L.code;
    $('#btn-contraste').setAttribute('aria-pressed', String(!!etat.contraste));
    $$('[data-route="jeu"]').forEach(a => { a.hidden = !jeuActif(); });
    $$('[data-niveau]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.niveau === etat.niveau)));
    majReseau();
  }
  function majReseau() {
    const el = $('#reseau'), en = navigator.onLine;
    el.textContent = t(en ? 'enLigne' : 'horsLigne');
    el.className = 'reseau ' + (en ? 'on' : 'off');
  }

  /* ---------------- Routeur et registres ---------------- */
  // route(nom, vue, apres) : vue(param) renvoie le HTML de la page, ou null (→ accueil) ; apres(param) agit sur le DOM rendu.
  const routes = {}, actions = {}, ecouteurs = { change: [], input: [] };
  let premierRendu = true;

  function rendre() {
    if (ui.audio) ui.audio.arreter();
    const premier = premierRendu;
    premierRendu = false;
    const [page = '', brut] = (location.hash.indexOf('#/') === 0 ? location.hash.slice(2) : '').split('/');
    const param = brut ? decodeURIComponent(brut) : '';
    const afficher = () => {
      const main = $('#contenu');
      let r = routes[page], actif = page, html = r ? r.vue(param) : null;
      if (html == null) { r = routes['']; actif = ''; html = r.vue(''); }
      main.innerHTML = html;
      if (r.apres) r.apres(param);
      $$('.nav a').forEach(a => a.dataset.route === actif ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (!premier) {
        const titre = $('h1', main);
        if (titre) { titre.setAttribute('tabindex', '-1'); titre.focus({ preventScroll: true }); }
        window.scrollTo(0, 0);
      }
    };
    // Transition douce entre les pages, si le navigateur la connaît et si l'utilisateur ne demande pas moins d'animations.
    // Filet de sécurité : si le navigateur retarde la transition, la page s'affiche quand même (une seule fois).
    const animer = !premier && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animer) return afficher();
    let fait = false;
    const une = () => { if (!fait) { fait = true; afficher(); } };
    document.startViewTransition(une);
    setTimeout(une, 400);
  }

  const ui = window.Musee.ui = {
    M, D, $, $$, etat, sauver, CLE_JEU,
    langue, t, T, tr, esc, nombre, octets, badge, lienExterne, annoncer, icone,
    // Numéro de salle, comme dans un vrai musée : « Salle 1 », « Salle 2 »…
    numeroSalle: s => t('salleNum', { n: D.salles.indexOf(s) + 1 }),
    moteur, indexEtapes, ctx, jeuActif, salleParId, itemParId, repondre, chargerExtensionJeu, EXTENSION_JEU,
    appliquerReglages, majReseau, rendre,
    route: (nom, vue, apres) => { routes[nom] = { vue, apres }; },
    action: (nom, fn) => { actions[nom] = fn; },
    ecouter: (type, fn) => { ecouteurs[type].push(fn); },
    actions, ecouteurs
  };
})();
