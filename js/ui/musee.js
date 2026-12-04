/* Pages du musée : accueil (question, aperçu pendant la frappe, choix du mode) et salle (réponse + frise à rebours). */
(() => {
  'use strict';
  const ui = window.Musee.ui, { M, D, $, t, T, tr, esc, nombre, badge, lienExterne, etat, ctx, icone } = ui;
  const lienSalle = s => `<a href="#/salle/${encodeURIComponent(s.id)}">${esc(ui.numeroSalle(s))} · ${esc(tr(s.titre))}</a>`;

  /* ---------------- Accueil ---------------- */
  function vueAccueil() {
    const exemples = D.salles.map(s => tr(s.exemple));
    const jeu = ui.jeuActif() && ctx.jeu;
    const boutons = exemples.map(q => `<button type="button" data-action="exemple">${esc(q)}</button>`).join('') +
      (jeu ? `<button type="button" data-action="exemple" lang="fr">${esc(jeu.salles[jeu.salles.length - 1].items[0].nom)}</button>` : '');
    return `<div class="hero">
        <p class="surtitre">${T('sousTitre')}</p>
        <h1>${T('accroche')}</h1>
        <p class="intro">${T('intro')}</p>
        <ul class="preuves">${t('preuves').map(([v, l]) => `<li><strong>${esc(v)}</strong> ${esc(l)}</li>`).join('')}</ul>
      </div>
      ${voyage()}
      <form class="question" role="search" data-action="question">
        <label for="q">${T('questionLabel')}</label>
        <div class="invite">
          <span class="curseur-invite" aria-hidden="true">›</span>
          <input id="q" name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="${T('questionAide')}">
          <button type="submit" class="btn-plein">${T('demander')}</button>
        </div>
      </form>
      <p id="apercu" class="apercu" hidden></p>
      <p class="exemples"><span>${T('essaie')}</span> ${boutons}</p>
      <div id="reponse" class="reponse" aria-live="polite"></div>
      <h2>${T('sallesTitre')}</h2>
      <ul class="salles">${D.salles.map(carteSalle).join('')}</ul>
      ${jeu ? `<h2>${T('salleJeuTitre')}</h2><ul class="salles">${jeu.salles.map(carteSalleJeu).join('')}</ul>` : ''}
      ${choixMode()}`;
  }

  // Le voyage dans le temps du sujet national : 2006 → 2026 (réel) → 2046 (projections puis fiction). Décor, en CSS seulement.
  const voyage = () => `<div class="voyage" aria-hidden="true">
      <div class="voyage-statuts">${badge('reel')}${badge('projection')}${badge('fiction')}</div>
      <div class="voyage-barre"><span class="voyage-ici"></span></div>
      <div class="voyage-annees"><span>2006</span><span class="ici">2026 · ${T('aujourdhui')}</span><span>2046</span></div>
    </div>`;

  // Plan des salles : une ligne par salle (numéro, titre, résumé), comme le plan affiché à l'entrée d'un musée.
  const ligneSalle = (href, numero, titre, resume, meta, lang = '', extra = '') => `<li><a href="${href}">
      <span class="numero">${esc(numero)}</span><span class="titre-salle"${lang}>${esc(titre)}</span>
      <span class="resume"${lang}>${esc(resume)}</span><span class="meta">${esc(meta)}</span>${extra}</a></li>`;
  // Mini-frise d'une salle : un repère par étape, de la plus ancienne à 2046 (forme = statut). Décor : le texte dit déjà tout.
  const miniFrise = etapes => {
    const e = etapes.slice().sort((a, b) => a.annee - b.annee);
    return `<span class="mini-frise" aria-hidden="true"><span class="mini-annee">${e[0].annee}</span>
      <span class="mini-points">${e.map((x, i) => `<i class="mini-${x.statut}" style="--i:${i}"></i>`).join('')}</span>
      <span class="mini-annee">${e[e.length - 1].annee}</span></span>`;
  };
  const carteSalle = s => {
    const etapes = M.construireFrise(D, s.racine);
    return ligneSalle('#/salle/' + encodeURIComponent(s.id), ui.numeroSalle(s), tr(s.titre), tr(s.resume),
      t('nbEtapes', { n: etapes.length }), '', miniFrise(etapes));
  };
  const carteSalleJeu = s => ligneSalle('#/jeu', t('jeuSalle', { a: s.debut, b: s.fin }), s.items[0].nom,
    s.items.slice(1).map(x => x.nom).join(' · '), t('nbItems', { n: s.items.length }), ' lang="fr"');

  const choixMode = () => `<fieldset class="mode"><legend>${T('modeTitre')}</legend>
      ${['seul', 'jeu'].map(m => `<label><input type="radio" name="mode" value="${m}"${etat.mode === m ? ' checked' : ''}> ${T(m === 'seul' ? 'modeSeul' : 'modeJeu')}</label>`).join(' ')}
      <p class="meta">${T('modeAide')}</p></fieldset>`;

  // Où mène une réponse : sert à l'aperçu pendant la frappe.
  function destination(r) {
    if (r.jeu) return t('navJeu') + ' · ' + ui.itemParId(r.jeu).nom;
    if (r.salle) {
      const s = ui.salleParId(r.salle);
      return `${ui.numeroSalle(s)} · ${tr(s.titre)}${r.etape ? ' · ' + tr(D.etapes[r.etape].titre) : ''}`;
    }
    return null;
  }

  /* ---------------- Question ---------------- */
  function demander(question) {
    question = question.trim();
    const zone = $('#reponse');
    if (!question) { zone.innerHTML = `<p>${T('questionVide')}</p>`; return; }

    const r = ui.repondre(question);
    ctx.historique.unshift({ q: question, ms: r.ms, score: r.jeu ? r.scoreJeu : r.etape ? r.scoreEtape : r.scoreSalle,
                             salle: r.salle, etape: r.etape, jeu: r.jeu, methode: 'TF-IDF' });
    ctx.historique.length = Math.min(ctx.historique.length, 20);

    if (r.jeu) {
      ctx.derniereJeu = { id: r.jeu, q: question, score: r.scoreJeu };
      location.hash = '#/jeu/' + encodeURIComponent(r.jeu);
      return;
    }
    if (r.salle) {
      ctx.derniere = { salle: r.salle, etape: r.etape, q: question, scoreSalle: r.scoreSalle, scoreEtape: r.scoreEtape, aussiJeu: r.aussiJeu };
      location.hash = '#/salle/' + encodeURIComponent(r.salle);
      return;
    }
    const proches = r.resultats.filter(x => x.score > 0.02).slice(0, 3).map(x => ui.salleParId(x.id));
    zone.innerHTML = `<h2>${T('pasEncore')}</h2>` + (proches.length
      ? `<p>${T('pasEncoreTexte')}</p><ul>${proches.map(s => `<li>${lienSalle(s)}</li>`).join('')}</ul>`
      : `<p>${T('aucuneProche')}</p>`);
    ui.annoncer(t('pasEncore'));
  }

  // Le « prompt » tape tout seul les questions d'exemple, tant que personne n'écrit.
  // Chaque exemple est tapé une seule fois, puis tout s'arrête (0 % de processeur ensuite) ; rien si l'utilisateur réduit les animations.
  let minuterieInvite = 0;
  function animerInvite() {
    clearTimeout(minuterieInvite);
    const champ = $('#q');
    if (!champ || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const phrases = D.salles.map(s => tr(s.exemple)), repos = t('questionAide');
    let p = 0, n = 0, efface = false;
    const pas = () => {
      if (!champ.isConnected) return;                       // on a quitté l'accueil : on s'arrête
      if (document.activeElement === champ || champ.value) { // l'utilisateur écrit : texte d'aide normal
        champ.placeholder = repos; n = 0; efface = false;
        minuterieInvite = setTimeout(pas, 800); return;
      }
      const phrase = phrases[p];
      n += efface ? -2 : 1;
      champ.placeholder = phrase.slice(0, Math.max(n, 0)) + '▍';
      let delai = efface ? 18 : 55;
      if (!efface && n >= phrase.length) { efface = true; delai = 2400; }
      else if (efface && n <= 0) {
        efface = false; n = 0; p++;
        if (p >= phrases.length) { champ.placeholder = repos; return; }   // tous les exemples tapés : fin
        delai = 500;
      }
      minuterieInvite = setTimeout(pas, delai);
    };
    minuterieInvite = setTimeout(pas, 1800);
  }

  // Aperçu pendant la frappe : la même recherche (≈ 0,1 ms), sans l'enregistrer. Pas annoncé à chaque touche (trop bavard).
  let minuterie = 0;
  function apercu(champ) {
    clearTimeout(minuterie);
    minuterie = setTimeout(() => {
      const zone = $('#apercu'), q = champ.value.trim();
      if (!zone) return;
      if (q.length < 3) { zone.hidden = true; return; }
      const dest = destination(ui.repondre(q));
      zone.hidden = false;
      zone.innerHTML = `${T('apercu')} ` + (dest
        ? `<button type="button" class="lien" data-action="valider">${esc(dest)}</button>`
        : `<span>${T('apercuRien')}</span>`);
    }, 120);
  }

  /* ---------------- Salle : réponse puis visite à rebours ---------------- */
  function vueSalle(id) {
    const s = ui.salleParId(id);
    if (!s) return null;
    const rep = ctx.derniere && ctx.derniere.salle === s.id ? ctx.derniere : null;
    return `<p class="fil"><a href="#/">${T('retour')}</a> <span aria-hidden="true">/</span> ${esc(ui.numeroSalle(s))}</p>
      <h1>${esc(tr(s.titre))}</h1>
      ${rep ? vueReponse(s, rep) : ''}
      <p class="chapeau">${T('visite')}</p>
      <ul class="legende">${['fiction', 'projection', 'reel'].map(st => `<li>${badge(st)} ${T(st + 'Aide')}</li>`).join('')}</ul>
      <div class="actions">
        <button type="button" class="btn-plein" data-action="ecouter-tout" data-salle="${esc(s.id)}">${icone.son} ${T('ecouterTout')}</button>
        <button type="button" data-action="arreter" hidden>${icone.stop} ${T('arreter')}</button>
      </div>
      <ol class="frise">${M.construireFrise(D, s.racine).map(e => vueEtape(e, s, rep)).join('')}</ol>`;
  }

  // La réponse du musée : l'étape de la salle qui répond à la question, sinon le thème de la salle.
  function vueReponse(s, rep) {
    const e = rep.etape && D.etapes[rep.etape];
    const aussi = rep.aussiJeu && ui.jeuActif() && ui.itemParId(rep.aussiJeu);
    const corps = e
      ? `<h3 class="titre-objet">${esc(tr(e.titre))}</h3>
         <p class="cartel"><span class="annee-courte">${e.annee}</span> ${badge(e.statut)}</p>
         <p>${esc(tr(e[etat.niveau]))}</p>
         ${e.source ? `<p class="meta">${T('source')} ${lienExterne(e.source.url, e.source.titre)}</p>` : ''}
         <p class="actions"><a href="#etape-${rep.etape}" data-cible="etape-${rep.etape}">${T('voirFrise')}</a>
           <button type="button" data-action="ecouter" data-etape="${rep.etape}">${icone.son} ${T('ecouter')}</button></p>`
      : `<p>${T('sujetSalle')} ${esc(tr(s.resume))}</p>`;
    return `<section class="reponse-musee" aria-labelledby="titre-reponse">
      <p class="rappel">${T('reponseA', { q: rep.q })}</p>
      <h2 id="titre-reponse">${T('reponseTitre')}</h2>${corps}
      ${aussi ? `<p>${T('aussiJeu')} <a href="#/jeu/${encodeURIComponent(aussi.id)}" lang="fr">${esc(aussi.nom)} (${aussi.annee})</a></p>` : ''}
      <p class="meta">${T('score', { s: nombre(e ? rep.scoreEtape : rep.scoreSalle, 2) })}</p></section>`;
  }

  function vueEtape(e, salle, rep) {
    const prerequis = (e.prerequis || []).map(p => `<a href="#etape-${p}" data-cible="etape-${p}">${esc(tr(D.etapes[p].titre))}</a>`);
    const autres = M.sallesContenant(D, e.id).filter(id => id !== salle.id).map(id => lienSalle(ui.salleParId(id)));
    const source = e.source
      ? `<p class="meta">${T('source')} ${lienExterne(e.source.url, e.source.titre)}${navigator.onLine ? '' : ' ' + T('sourceEnLigne')}</p>`
      : `<p class="meta">${T('sansSource')}</p>`;
    const trouvee = rep && rep.etape === e.id;
    return `<li class="st-${e.statut}">
      <article class="etape${trouvee ? ' trouvee' : ''}" id="etape-${e.id}" tabindex="-1" aria-labelledby="titre-${e.id}">
        <p class="annee">${e.annee}</p>
        <div class="corps">
        <h2 id="titre-${e.id}">${esc(tr(e.titre))}</h2>
        <p class="cartel">${badge(e.statut)}</p>
        <p>${esc(tr(e[etat.niveau]))}</p>
        <details><summary>${T('obstaclesTech')}</summary>
          <h3>${T('obstacles')}</h3><p>${esc(tr(e.obstacles))}</p>
          <h3>${T('technologies')}</h3><p>${esc(tr(e.technologies))}</p>
        </details>
        ${prerequis.length ? `<p class="meta">${T('renduPossible')} ${prerequis.join(' · ')}</p>` : ''}
        ${autres.length ? `<p class="meta">${T('aussiDans')} ${autres.join(' · ')}</p>` : ''}
        ${source}
        <button type="button" data-action="ecouter" data-etape="${e.id}">${icone.son} ${T('ecouter')}</button>
        </div>
      </article></li>`;
  }

  /* ---------------- Inscription auprès du noyau ---------------- */
  ui.demander = demander;
  ui.choixMode = choixMode;
  ui.route('', vueAccueil, animerInvite);
  ui.route('salle', vueSalle);
  // Page « Le jeu » tant que l'extension n'est pas chargée (mode « Musée seul ») : elle propose de l'activer.
  ui.route('jeu', () => `<h1>${T('jeuTitre')}</h1><p class="intro">${T('jeuIntro')}</p><p>${T('jeuDesactive')}</p>${choixMode()}`);
  ui.action('exemple', b => { $('#q').value = b.textContent; demander(b.textContent); });
  ui.action('valider', () => demander($('#q').value));
  ui.action('ecouter-tout', b => {
    const s = ui.salleParId(b.dataset.salle);
    ui.audio.lire(M.construireFrise(D, s.racine).map(e => e.id));
  });
  ui.ecouter('input', el => { if (el.id === 'q') apercu(el); });
  // Passer en « Musée + jeu » charge l'extension (une fois) ; si elle est introuvable, on reste en « Musée seul ».
  ui.ecouter('change', el => {
    if (el.name !== 'mode') return;
    const pret = el.value === 'jeu' ? ui.chargerExtensionJeu() : Promise.resolve();
    pret.then(() => {
      etat.mode = el.value;
      ui.sauver();
      ui.appliquerReglages();
      ui.rendre();
      ui.annoncer(t(el.value === 'seul' ? 'modeSeul' : 'modeJeu'));
    }, () => {
      el.checked = false;
      $('input[name="mode"][value="seul"]').checked = true;
      ui.annoncer(t('jeuIndispo'));
      const zone = $('#reponse') || $('#contenu');
      zone.insertAdjacentHTML('beforeend', `<p class="note" role="alert">${T('jeuIndispo')}</p>`);
    });
  });
})();
