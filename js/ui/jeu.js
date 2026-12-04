/* Pages du jeu relié : liste des salles, analyse d'un item, simulateur « Et si… ? », import des fichiers JSON. */
(() => {
  'use strict';
  const ui = window.Musee.ui, { M, D, $, t, T, tr, esc, nombre, badge, lienExterne, etat, ctx } = ui;
  const R = M.reglesAnalyse;
  const niveau = n => `${t('n' + n)} (${n}/4)`;
  const lienItem = (it, texte) => `<a href="#/jeu/${encodeURIComponent(it.id)}">${esc(texte)}</a>`;
  const salleDe = item => ctx.jeu.salles.find(s => s.items.includes(item));

  /* ---------------- Données du jeu : fichiers importés sur l'appareil, sinon data/jeu.js ---------------- */
  function chargerJeu(donnees) {
    if (!donnees) { try { donnees = JSON.parse(localStorage.getItem(ui.CLE_JEU)); } catch (e) { donnees = null; } }
    ctx.jeu = donnees && donnees.salles && donnees.salles.length ? donnees : (M.jeu || null);
    ctx.indexJeu = ctx.jeu ? M.indexerJeu(ctx.jeu, M.briques) : null;
    ctx.analyses = {};
  }
  ui.chargerJeu = chargerJeu;
  ui.analyse = item => ctx.analyses[item.id] || (ctx.analyses[item.id] = M.analyserItem(item, ctx.jeu, M.briques));
  chargerJeu();

  /* ---------------- Liste des salles du jeu ---------------- */
  function vueJeu() {
    const jeu = ctx.jeu;
    let html = `<h1>${T('jeuTitre')}</h1><p class="intro">${T('jeuIntro')}</p>`;
    if (etat.mode !== 'jeu') return html + `<p>${T('jeuDesactive')}</p>` + ui.choixMode();
    if (jeu) {
      if (ui.langue().code !== 'fr') html += `<p class="note">${T('jeuFrancais')}</p>`;
      html += jeu.salles.map(s => `<h2>${T('jeuSalle', { a: s.debut, b: s.fin })}</h2>
        <ul class="salles items">${s.items.map(carteItem).join('')}</ul>`).join('');
    }
    return html + `<h2>${T('importTitre')}</h2>
      <p>${T('importAide')}</p>
      <p><label for="import-jeu">${T('importChoisir')}</label><br><input type="file" id="import-jeu" accept=".json,application/json" multiple></p>
      ${jeu ? `<p class="meta">${T(jeu.source === 'import' ? 'jeuImporte' : 'jeuFourni')}</p>` : ''}
      ${jeu && jeu.source === 'import' && M.jeu ? `<p><button type="button" data-action="reset-jeu">${T('importRetour')}</button></p>` : ''}
      <div id="import-msg" aria-live="polite"></div>
      ${ui.choixMode()}`;
  }

  function carteItem(it) {
    const v = ui.analyse(it).evaluation.verdict;
    return `<li><a href="#/jeu/${encodeURIComponent(it.id)}">
      <span class="numero">${it.annee}</span><span class="titre-salle" lang="fr">${esc(it.nom)}</span>
      <span class="resume"><span class="verdict-mini verdict-${v}">${T('v_' + v)}</span></span><span class="meta">${T('analyser')}</span></a></li>`;
  }

  /* ---------------- Origine réelle d'une brique ---------------- */
  // Soit une étape du musée (réutilisée, avec lien vers sa salle), soit une découverte sourcée de data/briques.js.
  function origine(b) {
    const o = b.origine;
    if (!o) return null;
    if (o.etape && D.etapes[o.etape]) {
      const e = D.etapes[o.etape], salles = M.sallesContenant(D, o.etape);
      return { annee: e.annee, titre: tr(e.titre), url: e.source && e.source.url, source: e.source && e.source.titre,
               salle: salles.length ? ui.salleParId(salles[0]) : null };
    }
    return { annee: o.annee, titre: tr(o.titre), url: o.url, source: o.url.replace(/^https:\/\/(www\.)?/, '').split('/')[0] };
  }
  const lienOrigine = o => (o.url ? ' ' + lienExterne(o.url, o.source) : '') +
    (o.salle ? ` · ${T('voirMusee')} <a href="#/salle/${encodeURIComponent(o.salle.id)}">${esc(ui.numeroSalle(o.salle))} · ${esc(tr(o.salle.titre))}</a>` : '');

  /* ---------------- Simulateur « Et si… ? » ---------------- */
  // Hypothèses de la page ouverte ; seules les valeurs différentes de celles de l'équipe sont gardées.
  let sim = null;
  const hypotheses = item => {
    if (!sim || sim.id !== item.id) sim = { id: item.id, maturites: {} };
    return sim;
  };
  const modifie = s => s.annee != null || s.pas != null || Object.keys(s.maturites).length > 0;
  const analyseSimulee = item => {
    const s = hypotheses(item);
    return modifie(s) ? M.analyserItem(item, ctx.jeu, M.briques, s) : ui.analyse(item);
  };

  function vueSimulateur(item, a) {
    const s = hypotheses(item), ev = a.evaluation;
    const curseur = (cle, libelle, min, max, valeur, affiche) =>
      `<label class="curseur"><span>${esc(libelle)} : <output>${esc(affiche)}</output></span>
        <input type="range" data-sim="${cle}" min="${min}" max="${max}" step="1" value="${valeur}"></label>`;
    return `<h2 id="t-sim">${T('simTitre')}</h2>
      <p class="meta">${T('simIntro')}</p>
      <div class="curseurs">
        ${curseur('annee', t('simAnnee'), 2027, 2070, a.item.annee, a.item.annee)}
        ${curseur('pas', t('simPas'), 3, 12, ev.pas, ev.pas)}
        ${ev.details.map(d => curseur('m:' + d.id, t('simNiveau', { b: tr(d.brique.nom) }), 1, 4, d.maturite, niveau(d.maturite))).join('')}
      </div>
      <p><button type="button" data-action="sim-reset"${modifie(s) ? '' : ' hidden'}>${T('simReset')}</button></p>`;
  }

  function simuler(el) {
    const item = ui.itemParId(sim && sim.id);
    if (!item) return;
    const base = ui.analyse(item), cle = el.dataset.sim, v = +el.value;
    if (cle === 'annee') sim.annee = v === item.annee ? null : v;
    else if (cle === 'pas') sim.pas = v === R.pas ? null : v;
    else {
      const id = cle.slice(2), brique = base.briques.find(x => x.brique.id === id).brique;
      if (v === brique.maturite) delete sim.maturites[id]; else sim.maturites[id] = v;
    }
    el.previousElementSibling.querySelector('output').textContent = cle.indexOf('m:') === 0 ? niveau(v) : v;
    const avant = $('#zone-avis').dataset.verdict;
    majAnalyse(item);
    const apres = $('#zone-avis').dataset.verdict;
    if (apres !== avant) ui.annoncer(t('verdictTitre') + ' : ' + t('v_' + apres));
  }

  // Recalcule les zones qui dépendent des hypothèses, sans toucher aux curseurs (le focus reste en place).
  function majAnalyse(item) {
    const a = analyseSimulee(item), zone = $('#zone-avis');
    zone.dataset.verdict = a.evaluation.verdict;
    zone.innerHTML = vueAvis(a, ui.analyse(item));
    $('#zone-chemin').innerHTML = vueChemin(a);
    const reset = $('[data-action="sim-reset"]');
    if (reset) reset.hidden = !modifie(sim);
  }

  /* ---------------- Analyse d'un item ---------------- */
  function vueAnalyse(id) {
    const item = ui.itemParId(id);
    if (!item) return null;
    const a = analyseSimulee(item), s = salleDe(item), dj = ctx.derniereJeu;
    return `<p><a href="#/jeu">${T('retourJeu')}</a></p>
      <h1 lang="fr">${esc(item.nom)}</h1>
      <p class="chapeau">${item.annee} · ${T('jeuSalle', { a: s.debut, b: s.fin })} ${badge('fiction', t('itemFiction'))}</p>
      ${dj && dj.id === item.id ? `<p class="rappel">${T('reponseA', { q: dj.q })} · ${T('score', { s: nombre(dj.score, 2) })}</p>` : ''}
      ${ui.langue().code !== 'fr' ? `<p class="note">${T('jeuFrancais')}</p>` : ''}
      <div id="zone-avis" data-verdict="${a.evaluation.verdict}">${vueAvis(a, ui.analyse(item))}</div>
      ${a.evaluation.details.length ? `<section class="simulateur" aria-labelledby="t-sim">${vueSimulateur(item, a)}</section>` : ''}
      ${vueLecture(a)}
      ${vueBriques(a)}
      <div id="zone-chemin">${vueChemin(a)}</div>
      ${vueVigilance(a)}
      <p class="note">${T('methodeAnalyse')}</p>`;
  }

  // 1. Avis, ses raisons, l'année où l'item devient plausible, et la comparaison avec l'avis de l'équipe.
  function vueAvis(a, base) {
    const ev = a.evaluation, v = ev.verdict, raisons = [];
    if (v !== 'inconnu') {
      if (ev.motAmbition) raisons.push(t('raisonAmbition', { m: ev.motAmbition }));
      raisons.push(ev.pire
        ? t('raisonPire', { b: tr(ev.pire.brique.nom), m: niveau(ev.pire.maturite), c: niveau(ev.cible), n: ev.pire.ecart, h: ev.pire.anneeHabituelle, a: a.item.annee })
        : t('raisonPret', { c: niveau(ev.cible) }));
      if (ev.penalite) raisons.push(t('raisonPenalite', { n: ev.immatures.length, p: ev.penalite }));
    }
    const simule = a !== base;
    return `<section class="verdict verdict-${v}" aria-labelledby="t-verdict">
      <h2 id="t-verdict">${T(simule ? 'simModifie' : 'verdictTitre')} : ${T('v_' + v)}</h2>
      <p>${T('vx_' + v)}</p>
      ${raisons.length ? `<ul>${raisons.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      ${ev.anneePlausible ? `<p class="cle">${esc(ev.immatures.length ? t('anneePlausible', { a: ev.anneePlausible }) : t('anneePlausibleDeja'))}</p>` : ''}
      ${simule ? `<p class="meta">${T('simBase', { v: t('v_' + base.evaluation.verdict) })}</p>` : ''}
      <p class="meta">${T('regles', { pas: ev.pas })}</p></section>`;
  }

  // 2. Ce que dit la description : chaque phrase rangée selon son rôle (rétro-ingénierie du texte).
  const vueLecture = a => `<h2>${T('lectureTitre')}</h2><dl class="lecture">
    ${['annonce', 'fonctionnement', 'appuis', 'impact', 'limites'].filter(r => a.phrases[r].length)
      .map(r => `<dt>${T('r_' + r)}</dt>` + a.phrases[r].map(p => `<dd lang="fr">${esc(p)}</dd>`).join('')).join('')}</dl>`;

  // 3. Technologies reconnues, avec leur niveau estimé en 2026 et leur origine réelle.
  const vueBriques = a => `<h2>${T('briquesTitre')}</h2><div class="tableau"><table><thead><tr>
      <th>${T('colBrique')}</th><th>${T('colNiveau')}</th><th>${T('colOrigine')}</th></tr></thead><tbody>
    ${a.briques.map(({ brique: b, via }) => {
      const o = origine(b);
      return `<tr><td>${esc(tr(b.nom))}${via === 'prerequis' ? ` <small>${T('viaPrerequis')}</small>` : ''}${b.role === 'contexte' ? ` <small>${T('viaContexte')}</small>` : ''}</td>
        <td>${esc(niveau(b.maturite))}</td><td>${o ? `${o.annee} · ${esc(o.titre)}${lienOrigine(o)}` : T('sansOrigine')}</td></tr>`;
    }).join('')}</tbody></table></div><p class="meta">${T('niveauxNote')}</p>`;

  // 4. Chemin reconstruit : racines réelles → 2026 → jalons → item → 2046 → années 2050 et 2060.
  function vueChemin(a) {
    const ev = a.evaluation, item = a.item, pire = ev.pire ? tr(ev.pire.brique.nom) : '', chemin = [], vus = new Set();
    const ajouter = (annee, ordre, st, cleBadge, titre, plus = {}) => chemin.push(Object.assign({ annee, ordre, st, badge: t(cleBadge), titre }, plus));

    a.briques.forEach(({ brique }) => {
      const o = origine(brique);
      if (!o || vus.has(o.titre)) return;
      vus.add(o.titre);
      ajouter(o.annee, 0, 'reel', 'c_racine', o.titre, { texte: tr(brique.nom), html: lienOrigine(o) });
    });
    if (ev.details.length) ajouter(R.annee, 1, 'projection', 'c_2026', t('c_2026titre'), { texte: ev.details.map(d => `${tr(d.brique.nom)} : ${t('n' + d.maturite)}`).join(' · ') });
    const parAnnee = {};                           // un seul jalon par année, même si plusieurs briques progressent
    a.jalons.forEach(j => (parAnnee[j.annee] = parAnnee[j.annee] || []).push(t('c_jalonTexte', { b: tr(j.brique.nom), n: t('n' + j.niveau) })));
    Object.keys(parAnnee).forEach(an => ajouter(+an, 2, 'projection', 'c_jalon', parAnnee[an].join(' · ')));
    a.liens.forEach(l => ajouter(l.item.annee, l.avant ? 2 : 4, 'fiction', l.avant ? 'c_avant' : 'c_apres', l.item.nom,
      { lang: 'fr', texte: l.communes.map(b => tr(b.nom)).join(' · '), html: ' ' + lienItem(l.item, t('analyser')) }));
    ajouter(item.annee, 3, 'fiction', 'c_item', item.nom, { lang: 'fr', actuel: true });
    const v = ev.verdict;
    if (v === 'inconnu') ajouter(2050, 5, 'projection', 'c_persp', t('p_inconnu'), { libelle: t('decennie', { d: 2050 }) });
    else {
      if (item.annee < 2046) ajouter(2046, 5, 'projection', 'c_persp', t(`p_${v}_46`, { b: pire }));
      [2050, 2060].forEach(d => ajouter(d, 5, 'projection', 'c_persp', t(`p_${v}_${d % 100}`, { b: pire }), { libelle: t('decennie', { d }) }));
    }
    chemin.sort((x, y) => (x.annee - y.annee) || (x.ordre - y.ordre));

    return `<h2>${T('cheminTitre', { a: item.annee })}</h2><ol class="frise">${chemin.map(c => `<li class="st-${c.st}">
      <article class="etape${c.actuel ? ' trouvee' : ''}"><p class="annee">${esc(c.libelle || c.annee)}</p>
        <div class="corps"><h3${c.lang ? ` lang="${c.lang}"` : ''}>${esc(c.titre)}</h3>
        <p class="cartel">${badge(c.st, c.badge)}</p>
        ${c.texte || c.html ? `<p class="meta">${esc(c.texte || '')}${c.html || ''}</p>` : ''}</div></article></li>`).join('')}</ol>`;
  }

  // 5. Points à surveiller : vigilances des briques + limites que la description reconnaît elle-même.
  function vueVigilance(a) {
    const lignes = a.briques.filter(x => x.brique.vigilance).map(({ brique: b }) => `<li>${esc(tr(b.nom) + ' : ' + tr(b.vigilance))}</li>`)
      .concat(a.phrases.limites.map(p => `<li>${T('ditDescription')} <q lang="fr">${esc(p)}</q></li>`));
    return lignes.length ? `<h2>${T('vigilanceTitre')}</h2><ul>${lignes.join('')}</ul>` : '';
  }

  /* ---------------- Import des fichiers du jeu (lus sur l'appareil, aussi en double-clic) ---------------- */
  function importer(fichiers) {
    Promise.all([...fichiers].map(f => f.text().then(txt => {
      try { return M.lireSalleJeu(f.name, JSON.parse(txt.replace(/^﻿/, ''))); }
      catch (e) { return { salle: null, erreurs: [f.name + ' : JSON invalide'] }; }
    }))).then(res => {
      const erreurs = res.flatMap(r => r.erreurs);
      if (erreurs.length) {
        $('#import-msg').innerHTML = `<p>${T('importErreur')}</p><ul>${erreurs.map(e => `<li>${esc(e)}</li>`).join('')}</ul>`;
        return;
      }
      // Une salle importée remplace la salle de même période ; une nouvelle période s'ajoute.
      const salles = (ctx.jeu ? ctx.jeu.salles : []).filter(s => !res.some(r => r.salle.id === s.id))
        .concat(res.map(r => r.salle)).sort((x, y) => x.debut - y.debut);
      const donnees = { source: 'import', salles };
      try { localStorage.setItem(ui.CLE_JEU, JSON.stringify(donnees)); } catch (e) { /* valable pour cette visite */ }
      ui.chargerJeu(donnees);
      ui.rendre();
      ui.annoncer(t('importOk', { n: res.length }));
    });
  }

  /* ---------------- Inscription auprès du noyau (remplace la page d'attente de musee.js) ---------------- */
  ui.route('jeu', id => id ? vueAnalyse(id) : vueJeu());
  ui.action('reset-jeu', () => {
    try { localStorage.removeItem(ui.CLE_JEU); } catch (e) { /* stockage bloqué */ }
    ui.chargerJeu(M.jeu || null);
    ui.rendre();
  });
  ui.action('sim-reset', () => {
    const item = ui.itemParId(sim && sim.id);
    if (!item) return;
    sim = { id: item.id, maturites: {} };
    $('.simulateur').innerHTML = vueSimulateur(item, ui.analyse(item));
    majAnalyse(item);
    ui.annoncer(t('simReset'));
  });
  ui.ecouter('input', el => { if (el.dataset.sim) simuler(el); });
  ui.ecouter('change', el => { if (el.id === 'import-jeu' && el.files.length) importer(el.files); });
})();
