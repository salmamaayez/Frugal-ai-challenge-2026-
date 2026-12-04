/* Audioguide : synthèse vocale du système (0 octet téléchargé). Les transitions sont des gabarits tirés de l'arbre. */
(() => {
  'use strict';
  const ui = window.Musee.ui, { D, $$, t, tr, etat, annoncer } = ui;
  let lecture = null;                              // { ids, i } pendant « Écouter toute la visite »

  function texteEtape(id) {
    const e = D.etapes[id];
    let txt = `${e.annee}. ${tr(e.titre)}. ${tr(e[etat.niveau])}`;
    if (e.prerequis && e.prerequis.length) {
      txt += ' ' + t('transition', { a: tr(e.titre), b: e.prerequis.map(p => tr(D.etapes[p].titre)).join(', ') });
    }
    return txt;
  }

  function parler(texte, fin) {
    if (!('speechSynthesis' in window)) { annoncer(t('voixIndispo')); return false; }
    const code = ui.langue().voix, s = window.speechSynthesis;
    const voix = s.getVoices().find(v => v.lang && v.lang.toLowerCase().indexOf(code) === 0);
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = voix ? voix.lang : code;
    if (voix) u.voice = voix;
    else if (s.getVoices().length) annoncer(t('voixIndispo'));
    u.rate = etat.niveau === 'enfant' ? 0.9 : 1;
    u.onend = fin || null;
    s.speak(u);
    return true;
  }

  const enLecture = actif => {
    $$('.etape.en-lecture').forEach(el => el.classList.remove('en-lecture'));
    $$('[data-action="arreter"]').forEach(b => { b.hidden = !actif; });
  };
  function suivante() {
    if (!lecture) return;
    enLecture(true);
    if (lecture.i >= lecture.ids.length) { arreter(); annoncer(t('lectureFinie')); return; }
    const id = lecture.ids[lecture.i++], el = document.getElementById('etape-' + id);
    if (el) { el.classList.add('en-lecture'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    if (!parler(texteEtape(id), suivante)) arreter();
  }
  function arreter() {
    lecture = null;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    enLecture(false);
  }

  ui.audio = {
    parler, arreter, texteEtape,
    lire: ids => { arreter(); lecture = { ids, i: 0 }; suivante(); }
  };
  ui.action('ecouter', b => { arreter(); parler(texteEtape(b.dataset.etape)); });
  ui.action('arreter', arreter);
})();
