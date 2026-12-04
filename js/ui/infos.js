/* Pages Mesures (appareil, poids, temps de réponse) et À propos. Tout est mesuré sur l'appareil ; rien n'est envoyé. */
(() => {
  'use strict';
  const ui = window.Musee.ui, { D, $, t, T, tr, esc, nombre, octets, ctx } = ui;

  function resultat(h) {
    const item = h.jeu && ui.itemParId(h.jeu);
    if (item) return t('resultatJeu') + ' → ' + item.nom;
    if (h.salle) return `${t('resultatSalle')} ${tr(ui.salleParId(h.salle).titre)}${h.etape ? ' → ' + tr(D.etapes[h.etape].titre) : ''}`;
    return t('resultatInconnu');
  }

  function vueMesures() {
    const oui = b => T(b ? 'oui' : 'non'), nd = T('nd'), H = ctx.historique;
    const resolues = H.length ? Math.round(100 * H.filter(h => h.methode === 'TF-IDF').length / H.length) : 100;
    const ligne = (cle, valeur) => `<dt>${T(cle)}</dt><dd>${valeur}</dd>`;
    return `<h1>${T('mesuresTitre')}</h1>
      <p class="intro">${T('mesuresIntro')}</p>
      <h2>${T('appareil')}</h2>
      <dl class="fiche">
        ${ligne('coeurs', navigator.hardwareConcurrency || nd)}
        ${ligne('memoire', navigator.deviceMemory ? '≥ ' + navigator.deviceMemory + ' Go' : nd)}
        ${ligne('webgpu', oui('gpu' in navigator))}
        ${ligne('navigateur', esc(navigator.userAgent))}
        ${ligne('ouverture', T(location.protocol === 'file:' ? 'ouvertureFichier' : 'ouvertureWeb'))}
        ${ligne('swActif', oui(navigator.serviceWorker && navigator.serviceWorker.controller))}
      </dl>
      <h2>${T('niveauIA')}</h2>
      <p>${T('methodeIA')}</p>
      <h2>${T('poids')}</h2><div id="m-poids" class="tableau"></div>
      <h2>${T('tempsReponse')}</h2>
      <p><button type="button" data-action="mesurer">${T('mesurer')}</button></p>
      <p id="m-temps" aria-live="polite"></p>
      <p>${T('sansModele', { p: resolues })}</p>
      ${H.length ? `<h3>${T('dernieres')}</h3><div class="tableau"><table><thead><tr>
        <th>${T('colQuestion')}</th><th class="n">${T('colMs')}</th><th class="n">${T('colScore')}</th><th>${T('colResultat')}</th>
        </tr></thead><tbody>${H.map(h => `<tr><td>${esc(h.q)}</td><td class="n">${nombre(h.ms, 2)}</td><td class="n">${nombre(h.score, 2)}</td><td>${esc(resultat(h))}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <h2>${T('stockage')}</h2><p id="m-stockage">—</p>`;
  }

  // Après le rendu : tailles réelles transférées (0 octet = servi depuis le cache de l'appareil) et stockage utilisé.
  function remplirMesures() {
    const zone = $('#m-poids');
    if (location.protocol === 'file:' || !performance.getEntriesByType) {
      zone.innerHTML = `<p class="note">${T('poidsFichierLocal')}</p>`;
    } else {
      let reseau = 0, taille = 0;
      const lignes = performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).map(e => {
        const r = e.transferSize || 0, d = e.decodedBodySize || 0;
        reseau += r; taille += d;
        return `<tr><td>${esc(e.name.replace(location.origin, '').split('?')[0] || '/')}</td><td class="n">${octets(d)}</td><td class="n">${octets(r)}</td><td>${T(r ? 'viaReseau' : 'viaCache')}</td></tr>`;
      }).join('');
      zone.innerHTML = `<table><thead><tr><th>${T('fichier')}</th><th class="n">${T('taille')}</th><th class="n">${T('transfert')}</th><th>${T('via')}</th></tr></thead>
        <tbody>${lignes}</tbody><tfoot><tr><th>${T('total')}</th><th class="n">${octets(taille)}</th><th class="n">${octets(reseau)}</th><th></th></tr></tfoot></table>
        <p class="note">${T('poidsNote')}</p>`;
    }
    const el = $('#m-stockage');
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then(s => { if (el.isConnected) el.textContent = t('stockageVal', { u: octets(s.usage) }); }).catch(() => {});
    } else el.textContent = t('nd');
  }

  function mesurer() {
    const questions = D.salles.flatMap(s => Object.values(s.exemple)).concat('fusion nucléaire', 'flying cars', 'السيارات الطائرة');
    const n = 200, t0 = performance.now();
    for (let i = 0; i < n; i++) ui.repondre(questions[i % questions.length]);
    $('#m-temps').textContent = t('moyenne', { ms: nombre((performance.now() - t0) / n, 3), n });
  }

  const vueAPropos = () => `<h1>${T('aproposTitre')}</h1>` + t('apropos').map(([titre, texte]) => `<h2>${esc(titre)}</h2><p>${esc(texte)}</p>`).join('');

  ui.route('mesures', vueMesures, remplirMesures);
  ui.route('a-propos', vueAPropos);
  ui.action('mesurer', mesurer);
})();
