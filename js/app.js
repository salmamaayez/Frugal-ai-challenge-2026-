/* Démarrage : réglages de l'en-tête, événements délégués, mode hors ligne, premier rendu.
   Les pages vivent dans js/ui/ (noyau, audio, musee, jeu, infos) ; ce fichier ne fait que les brancher.
   Aucune dépendance. Fonctionne en file:// (double-clic), en http(s) et installée (PWA). */
(() => {
  'use strict';
  const ui = window.Musee.ui, { M, $, $$, etat } = ui;
  const changerReglage = (cle, valeur) => { etat[cle] = valeur; ui.sauver(); ui.appliquerReglages(); };

  function initReglages() {
    const sel = $('#choix-langue');
    sel.innerHTML = M.langues.map(l => `<option value="${l.code}" lang="${l.html}">${ui.esc(l.nom)}</option>`).join('');
    sel.addEventListener('change', () => { changerReglage('langue', sel.value); ui.rendre(); });
    $$('[data-niveau]').forEach(b => b.addEventListener('click', () => { changerReglage('niveau', b.dataset.niveau); ui.rendre(); }));
    $('#btn-plus').addEventListener('click', () => changerReglage('echelle', Math.min(1.75, +(etat.echelle + 0.125).toFixed(3))));
    $('#btn-moins').addEventListener('click', () => changerReglage('echelle', Math.max(0.875, +(etat.echelle - 0.125).toFixed(3))));
    $('#btn-contraste').addEventListener('click', () => changerReglage('contraste', !etat.contraste));
    // Lien d'évitement : ne pas toucher au hash (il sert aux routes).
    $('.passer').addEventListener('click', ev => { ev.preventDefault(); $('#contenu').focus(); });
  }

  // Un seul écouteur par type d'événement sur <main> : les pages s'inscrivent avec ui.action() et ui.ecouter().
  function initEvenements() {
    const main = $('#contenu');
    main.addEventListener('submit', ev => {
      if (ev.target.dataset.action !== 'question') return;
      ev.preventDefault();
      ui.demander($('#q').value);
    });
    main.addEventListener('click', ev => {
      const cible = ev.target.closest('[data-action], [data-cible]');
      if (!cible) return;
      if (cible.dataset.cible) {                   // lien vers une autre étape de la même frise
        ev.preventDefault();
        const el = document.getElementById(cible.dataset.cible);
        if (el) { el.scrollIntoView({ block: 'start', behavior: 'smooth' }); el.focus({ preventScroll: true }); }
        return;
      }
      const fn = ui.actions[cible.dataset.action];
      if (fn) fn(cible, ev);
    });
    ['change', 'input'].forEach(type => main.addEventListener(type, ev => ui.ecouteurs[type].forEach(fn => fn(ev.target, ev))));
    window.addEventListener('hashchange', () => { if (!location.hash || location.hash.indexOf('#/') === 0) ui.rendre(); });
    window.addEventListener('online', ui.majReseau);
    window.addEventListener('offline', ui.majReseau);
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices();   // précharge la liste des voix
  }

  // Hors ligne : Service Worker + manifeste, seulement en http(s) ; en double-clic, les fichiers sont déjà sur l'appareil.
  function initHorsLigne() {
    if (location.protocol === 'file:') return;
    const lien = document.createElement('link');
    lien.rel = 'manifest';
    lien.href = 'manifest.webmanifest';
    document.head.appendChild(lien);
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* l'app marche quand même */ }));
    }
  }

  // ?q=… : une autre application (le bouton « Le Conservateur » du musée 3D, par exemple) ouvre le musée
  // avec une question déjà posée, ex. index.html?mode=jeu&q=Le%20t%C3%A9lescope%20Kepler.
  // La question est posée une seule fois, puis retirée de l'adresse : recharger la page ne la repose pas.
  // Appelée avant le premier rendu : la question part toujours de l'accueil (sa réponse s'y affiche si le musée ne sait pas).
  function lireQuestionDeLAdresse() {
    const params = new URLSearchParams(location.search), q = (params.get('q') || '').trim().slice(0, 300);
    if (!q) return '';
    params.delete('q');
    const reste = params.toString();
    try { history.replaceState(null, '', location.pathname + (reste ? '?' + reste : '') + '#/'); } catch (e) { location.hash = '#/'; }
    return q;
  }
  function poserQuestion(q) {
    if (!q) return;
    $('#q').value = q;
    ui.demander(q);
  }

  initReglages();
  initEvenements();
  initHorsLigne();
  // En mode « Musée + jeu », l'extension se charge avant le premier rendu (fichiers locaux : quelques millisecondes).
  // Si elle manque (hors ligne avant toute visite du mode jeu), le musée seul s'affiche quand même.
  const pret = etat.mode === 'jeu' ? ui.chargerExtensionJeu().catch(() => { etat.mode = 'seul'; }) : Promise.resolve();
  pret.then(() => { const q = lireQuestionDeLAdresse(); ui.appliquerReglages(); ui.rendre(); poserQuestion(q); });
})();
