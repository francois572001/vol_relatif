'use strict';
/* Vol relatif : application. Les figures et leur dessin sont dans figures.js. */
let FIGS = VR4_FIGURES; // figures de la discipline choisie
const parLettre = k => FIGS.find(f => f.k === k);
const nom = f => f.n ? `${f.k} - ${f.n}` : f.k; // les figures du VR3 n'ont pas de nom
// Un programme mélange des lettres (figures) et, en VR4, des numéros (blocs)
const estBloc = k => typeof k === 'number';
const parNumero = n => VR4_BLOCS.find(b => b.n === n && b.d);
const existe = (d, k) => estBloc(k) ? d === 'VR4' && !!parNumero(k) : FIGURES[d].some(f => f.k === k);
const $ = s => document.querySelector(s);
const vue = $('#vue');

/* ---------- Données enregistrées sur l'appareil ---------- */
const CLE = 'vol-relatif/1';
const etat = { discipline: 'VR4', niveau: 'N2', programmes: { VR3: [], VR4: [] }, sujet: 'figures', questions: 10, choix: 4, fond: 'blanc', orientation: 0 };
try {
  const lu = JSON.parse(localStorage.getItem(CLE)) || {};
  if (lu.programme) lu.programmes = { VR4: lu.programme }; // enregistré avant l'ajout du VR3
  for (const d in FIGURES) {
    const p = (lu.programmes || {})[d];
    if (Array.isArray(p)) etat.programmes[d] = p.filter(k => existe(d, k));
  }
  if (lu.discipline in FIGURES) etat.discipline = lu.discipline;
  if (lu.questions >= 1 && lu.questions <= 22) etat.questions = Math.round(lu.questions);
  if (lu.choix >= 2 && lu.choix <= 6) etat.choix = Math.round(lu.choix);
  if (lu.niveau === 'N1') etat.niveau = 'N1';
  if (lu.sujet === 'blocs') etat.sujet = 'blocs';
  if (lu.fond === 'ciel') etat.fond = 'ciel';
  if ([1, 2, 3, 4].includes(lu.orientation)) etat.orientation = lu.orientation;
} catch { /* première ouverture ou stockage indisponible */ }
const programme = () => etat.programmes[etat.discipline];
function choisir(d) { etat.discipline = d; FIGS = FIGURES[d]; }
choisir(etat.discipline);
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage indisponible */ } };
Dessin.regler(etat.orientation);
const COULEURS = ['#f0291c', '#25c42e', '#1877e6', '#1c1d20']; // chuteurs 1 à 4
const appliquerFond = () => document.body.classList.toggle('ciel', etat.fond === 'ciel');

// Boutons VR3 / VR4, communs aux trois écrans
const boutonsDiscipline = () => `<div class="bascule disc" role="group" aria-label="Discipline">${Object.keys(FIGURES).map(d => `<button class="btn" data-disc="${d}" aria-pressed="${d === etat.discipline}">${d}</button>`).join('')}</div>`;
function brancherDiscipline(ecran) {
  vue.querySelectorAll('[data-disc]').forEach(b => { b.onclick = () => { choisir(b.dataset.disc); garder(); ecranPropre(ecran); }; });
}

/* ---------- Écran : figures ---------- */
function ecranFigures() {
  entete(`Figures ${etat.discipline}`);
  vue.innerHTML = `${boutonsDiscipline()}<div class="grille">${FIGS.map(f => `<a class="case" href="#/figure/${etat.discipline}/${f.k}">${Dessin.svg(f)}</a>`).join('')}</div>`;
  brancherDiscipline(ecranFigures);
}

function ecranFigure(d, k) {
  if (!(d in FIGURES)) return aller('figures');
  choisir(d); garder();
  const i = FIGS.findIndex(f => f.k === k);
  if (i < 0) return aller('figures');
  const f = FIGS[i], voisin = d => FIGS[(i + d + FIGS.length) % FIGS.length].k;
  entete(`${d} : ${nom(f)}`, 'figures');
  vue.innerHTML = `
    <div class="grande">${Dessin.svg(f)}</div>
    <div class="rang">
      <button class="btn" data-va="${voisin(-1)}" aria-label="Figure précédente">&#8592; ${voisin(-1)}</button>
      <button class="btn fort" id="ajout"></button>
      <button class="btn" data-va="${voisin(1)}" aria-label="Figure suivante">${voisin(1)} &#8594;</button>
    </div>
    <p class="legende">${COULEURS.slice(0, f.p.length).map((c, n) => `<span><i style="background:${c}"></i>Chuteur ${n + 1}</span>`).join('')}</p>`;
  const b = $('#ajout');
  const libelle = () => { b.textContent = programme().includes(f.k) ? 'Retirer du programme' : 'Ajouter au programme'; };
  libelle();
  b.onclick = () => {
    if (programme().includes(f.k)) etat.programmes[d] = programme().filter(x => x !== f.k);
    else programme().push(f.k);
    garder(); libelle();
  };
  // remplace l'adresse : « Retour » ramène à la liste, pas à la figure précédente
  const va = l => { history.replaceState(null, '', `#/figure/${d}/${l}`); afficher(); };
  vue.querySelectorAll('[data-va]').forEach(x => { x.onclick = () => va(x.dataset.va); });
  clavier = e => { if (e.key === 'ArrowLeft') va(voisin(-1)); if (e.key === 'ArrowRight') va(voisin(1)); };
  glisser($('.grande'), d => va(voisin(d)));
}

function glisser(el, fait) {
  let x0, y0;
  el.style.touchAction = 'pan-y';
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) fait(dx < 0 ? 1 : -1);
  });
}

/* ---------- Écrans : blocs ---------- */
const nomBloc = b => { const [d, a] = [b.dep, b.arr].map(s => s.replace('|', ' ')); return d === a ? d : `${d} → ${a}`; };

const blocsDuNiveau = () => VR4_BLOCS.filter(b => etat.niveau === 'N1' || !b.n1);
const boutonsNiveau = () => `<div class="bascule disc" role="group" aria-label="Niveau">${['N1', 'N2'].map(n => `<button class="btn" data-niv="${n}" aria-pressed="${n === etat.niveau}">${n}</button>`).join('')}</div>`;

function ecranBlocs() {
  entete('Blocs VR4');
  const liste = blocsDuNiveau();
  vue.innerHTML = `${boutonsNiveau()}
    <p class="doux centre">${liste.length} blocs en ${etat.niveau}${etat.niveau === 'N1' ? `, dont ${liste.filter(b => b.n1).length} <span class="n1">encadrés en violet</span> : seulement en N1` : ''}</p>
    <div class="grille">${liste.map(b => b.d
      ? `<a class="case" href="#/bloc/${b.n}" aria-label="Bloc ${b.n}, ${nomBloc(b)}">${Dessin.bloc(b, 'depart')}</a>`
      : `<div class="case absent"><b>${b.n}</b><span>${nomBloc(b)}</span><small>À venir</small></div>`).join('')}</div>`;
  vue.querySelectorAll('[data-niv]').forEach(x => { x.onclick = () => { etat.niveau = x.dataset.niv; garder(); ecranPropre(ecranBlocs); }; });
}

// Joue la séquence d'un bloc dans un cadre ; un nouvel appel, ou arreter(cadre), interrompt le précédent
const arreter = cadre => (cadre.tour = (cadre.tour || 0) + 1);
function jouer(cadre, b, titre = true) {
  const moi = arreter(cadre);
  let debut;
  const image = h => {
    if (moi !== cadre.tour || !cadre.isConnected) return;
    debut ??= h;
    cadre.innerHTML = Dessin.sequence(b, h - debut, titre);
    if (h - debut < Dessin.dureeBloc) requestAnimationFrame(image);
  };
  cadre.innerHTML = Dessin.sequence(b, 0, titre);
  requestAnimationFrame(image);
}

function ecranBloc(n) {
  const b = VR4_BLOCS.find(x => x.n === +n && x.d);
  if (!b) return aller('blocs');
  entete(`Bloc ${b.n}`, 'blocs');
  vue.innerHTML = `
    <div class="bloc"><p class="centre nom"><b>${nomBloc(b)}</b></p>
    <div class="grande"></div>
    <div class="etapes" role="group" aria-label="Étape affichée">
      <button class="btn" data-etape="sequence">&#9654; Séquence</button>
      <button class="btn" data-etape="depart">Départ</button>
      <button class="btn" data-etape="inter">Inter</button>
      <button class="btn" data-etape="arrivee">Arrivée</button>
    </div>
    <p class="centre explic">${b.d.txt}</p>
    <div class="rang"><button class="btn fort" id="ajout"></button></div></div>`;
  const a = $('#ajout'), dedans = () => etat.programmes.VR4.includes(b.n);
  const libelle = () => { a.textContent = dedans() ? 'Retirer du programme' : 'Ajouter au programme'; };
  libelle();
  a.onclick = () => {
    choisir('VR4');
    if (dedans()) etat.programmes.VR4 = programme().filter(x => x !== b.n);
    else programme().push(b.n);
    garder(); libelle();
  };
  const cadre = $('.grande'), boutons = [...vue.querySelectorAll('[data-etape]')];
  const montrer = etape => {
    boutons.forEach(x => x.setAttribute('aria-pressed', x.dataset.etape === etape));
    if (etape === 'sequence') return jouer(cadre, b);
    arreter(cadre);
    cadre.innerHTML = Dessin.bloc(b, etape);
  };
  boutons.forEach(x => { x.onclick = () => montrer(x.dataset.etape); });
  montrer('sequence');
}

/* ---------- Écran : programme ---------- */
// Une figure tient en une image, un bloc en trois : départ, inter, arrivée
const images = k => estBloc(k) ? ['depart', 'inter', 'arrivee'].map(e => Dessin.bloc(parNumero(k), e)).join('') : Dessin.svg(parLettre(k));
const nomme = k => estBloc(k) ? `le bloc ${k}` : `la figure ${k}`;

function ecranProgramme() {
  const p = programme(), blocs = etat.discipline === 'VR4';
  entete(`Programme ${etat.discipline}`);
  vue.innerHTML = `${boutonsDiscipline()}
    <section class="carte">
      <h2>Composer le programme du saut</h2>
      <p class="doux">Touchez les lettres${blocs ? ' et les numéros' : ''} dans l'ordre du saut.</p>
      ${blocs ? '<h3>Figures</h3>' : ''}<div class="lettres">${FIGS.map(f => `<button class="btn ${p.includes(f.k) ? 'pris' : ''}" data-plus="${f.k}" aria-label="Ajouter ${nom(f)}">${f.k}</button>`).join('')}</div>
      ${blocs ? `<h3>Blocs</h3>${boutonsNiveau()}
      <div class="lettres">${blocsDuNiveau().filter(b => b.d).map(b => `<button class="btn ${p.includes(b.n) ? 'pris' : ''}" data-bloc="${b.n}" aria-label="Ajouter le bloc ${b.n}, ${nomBloc(b)}">${b.n}</button>`).join('')}</div>` : ''}
    </section>
    ${p.length ? `
      <p class="suite">${p.join(' - ')}</p>
      <div class="rang" style="justify-content:flex-start">
        <button class="btn fort" id="voir">Afficher en plein écran</button>
        <button class="btn" id="vider">Vider</button>
      </div>
      <div class="grille">${p.map((k, i) => `<div${estBloc(k) ? ' class="triple"' : ''}><div class="vues">${images(k)}</div>
        <div class="outils">
          <button class="btn" data-bouge="${i},-1" ${i ? '' : 'disabled'} aria-label="Avancer ${nomme(k)}">&#8592;</button>
          <button class="btn" data-ote="${i}" aria-label="Retirer ${nomme(k)}">&#10005;</button>
          <button class="btn" data-bouge="${i},1" ${i < p.length - 1 ? '' : 'disabled'} aria-label="Reculer ${nomme(k)}">&#8594;</button>
        </div></div>`).join('')}</div>` : '<p class="doux">Le programme est vide.</p>'}`;
  brancherDiscipline(ecranProgramme);
  const change = () => { garder(); const y = scrollY; ecranProgramme(); scrollTo(0, y); };
  const sur = (attr, f) => vue.querySelectorAll(`[data-${attr}]`).forEach(b => { b.onclick = () => { f(b.dataset[attr]); change(); }; });
  sur('plus', k => p.push(k));
  sur('bloc', n => p.push(+n));
  sur('niv', n => { etat.niveau = n; });
  sur('ote', i => p.splice(+i, 1));
  sur('bouge', v => { const [i, d] = v.split(',').map(Number); [p[i], p[i + d]] = [p[i + d], p[i]]; });
  if (p.length) {
    $('#voir').onclick = () => { location.hash = '#/voir'; };
    $('#vider').onclick = () => { demander(`Vider le programme ${etat.discipline} ?`, 'Vider', () => { etat.programmes[etat.discipline] = []; change(); }); };
  }
}

// Question de confirmation : celle du navigateur (confirm) affiche toujours l'adresse du site
function demander(question, action, faire) {
  const d = document.createElement('dialog');
  d.className = 'demande';
  d.setAttribute('aria-labelledby', 'demande');
  d.innerHTML = `<form method="dialog"><p id="demande">${question}</p>
    <div class="bascule"><button class="btn" value="" autofocus>Annuler</button><button class="btn fort" value="oui">${action}</button></div></form>`;
  const fermer = () => d.close('');
  addEventListener('hashchange', fermer); // bouton Retour du téléphone
  d.onclose = () => { removeEventListener('hashchange', fermer); d.remove(); if (d.returnValue === 'oui') faire(); };
  document.body.append(d);
  d.showModal();
}

// Tout le programme sur un seul écran, avec les cases les plus grandes possible
function ecranVoir() {
  const p = programme();
  if (!p.length) return aller('programme');
  entete('Programme', 'programme');
  vue.innerHTML = `<div class="plein" role="dialog" aria-label="Programme du saut">
    <div class="barre"><span>${p.join(' - ')}</span><button class="ico-btn" aria-label="Fermer">&#10005;</button></div>
    <div class="planche">${p.map(k => `<div class="vues${estBloc(k) ? ' triple' : ''}">${images(k)}</div>`).join('')}</div></div>`;
  $('.plein button').onclick = () => aller('programme');
  clavier = e => { if (e.key === 'Escape') aller('programme'); };
  const pl = $('.planche'), larges = p.map(k => estBloc(k) ? 3 : 1), cases = larges.reduce((a, b) => a + b);
  const lignes = c => { // nombre de rangées avec c colonnes, sans couper un bloc
    let l = 1, x = 0;
    for (const w of larges) { if (x + w > c) { l++; x = 0; } x += w; }
    return l;
  };
  const ajuster = () => {
    const min = Math.max(...larges);
    let mieux = { t: 0, c: min };
    for (let c = min; c <= cases; c++) {
      const l = lignes(c);
      const t = Math.floor(Math.min((pl.clientWidth - 12 - 6 * (c - 1)) / c, (pl.clientHeight - 12 - 6 * (l - 1)) / l - (min > 1 ? 4 : 0))); // les 3 vues d'un bloc sont jointives, donc un peu plus grandes
      if (t > mieux.t) mieux = { t, c };
    }
    pl.style.gridTemplateColumns = `repeat(${mieux.c}, ${Math.max(mieux.t, 90)}px)`;
  };
  ajuster();
  redimension = ajuster;
}

/* ---------- Écran : apprentissage ---------- */
const melange = l => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Ce que demande le quiz : les figures de la discipline, ou les blocs du VR4 au niveau choisi
function sujetQuiz() {
  if (etat.discipline === 'VR4' && etat.sujet === 'blocs') return {
    blocs: true, mot: 'Bloc', titre: `Blocs ${etat.niveau}`, liste: blocsDuNiveau().filter(b => b.d),
    cle: b => String(b.n), nom: b => `${b.n} - ${nomBloc(b)}`,
    montrer: (cadre, b, titre) => jouer(cadre, b, titre),
    vignette: b => `<div class="triple vues">${images(b.n)}</div>`,
  };
  return {
    mot: 'Figure', titre: etat.discipline, liste: FIGS, cle: f => f.k, nom,
    montrer: (cadre, f, titre) => { cadre.innerHTML = Dessin.svg(f, { titre }); },
    vignette: f => `<div>${Dessin.svg(f)}</div>`,
  };
}

function ecranApprendre() {
  const s = sujetQuiz(), max = s.liste.length, nb = () => Math.min(etat.questions, max);
  entete('Apprendre');
  vue.innerHTML = `${boutonsDiscipline()}
    ${etat.discipline === 'VR4' ? `<div class="bascule disc" role="group" aria-label="Sujet du quiz">${[['figures', 'Figures'], ['blocs', 'Blocs']].map(([v, t]) => `<button class="btn" data-sujet="${v}" aria-pressed="${v === etat.sujet}">${t}</button>`).join('')}</div>` : ''}
    <section class="carte">
      <h2>Reconnaître les ${s.blocs ? 'blocs' : 'figures'} ${etat.discipline}</h2>
      ${s.blocs ? boutonsNiveau() : ''}
      <p class="doux">${s.blocs ? "La séquence d'un bloc se joue sans son numéro ni son nom" : `Une figure s'affiche sans ${FIGS[0].n ? 'son nom' : 'sa lettre'}`} : choisissez la bonne réponse.</p>
      <div class="reglage"><label for="q">Nombre de ${s.blocs ? 'blocs' : 'figures'} <output id="qo">${nb()}</output></label>
        <input type="range" id="q" min="1" max="${max}" value="${nb()}"></div>
      <div class="reglage"><label for="c">Nombre de réponses proposées <output id="co">${etat.choix}</output></label>
        <input type="range" id="c" min="2" max="6" value="${etat.choix}"></div>
      <button class="btn fort" id="go" style="width:100%">Commencer</button>
    </section>`;
  brancherDiscipline(ecranApprendre);
  vue.querySelectorAll('[data-sujet]').forEach(b => { b.onclick = () => { etat.sujet = b.dataset.sujet; garder(); ecranPropre(ecranApprendre); }; });
  vue.querySelectorAll('[data-niv]').forEach(b => { b.onclick = () => { etat.niveau = b.dataset.niv; garder(); ecranPropre(ecranApprendre); }; });
  $('#q').oninput = e => { etat.questions = +e.target.value; $('#qo').textContent = etat.questions; garder(); };
  $('#c').oninput = e => { etat.choix = +e.target.value; $('#co').textContent = etat.choix; garder(); };
  $('#go').onclick = () => serie(s, melange(s.liste).slice(0, nb()));
}

function serie(s, liste) {
  const rates = [];
  let n = 0;
  const quitter = () => ecranPropre(ecranApprendre);

  function question() {
    const f = liste[n];
    const props = melange([f, ...melange(s.liste.filter(x => x !== f)).slice(0, etat.choix - 1)]);
    entete(`Apprendre ${s.titre}`, quitter);
    vue.innerHTML = `<div class="quiz">
      <div class="avance"><span>${s.mot} ${n + 1} sur ${liste.length}</span>${s.blocs ? '<button class="btn" id="rejouer">&#9654; Revoir</button>' : ''}<span id="justes"></span></div>
      <div class="question"><div class="grande"></div>
      <div><div class="choix">${props.map(x => `<button class="btn" data-k="${s.cle(x)}">${s.nom(x)}</button>`).join('')}</div>
      <div class="issue"><p class="verdict" role="status"></p><button class="btn fort" id="suite" hidden>${n + 1 < liste.length ? `${s.mot} suivant${s.blocs ? '' : 'e'}` : 'Voir le résultat'}</button></div></div></div></div>`;
    const cadre = $('.grande');
    let nommer = false; // le nom n'apparaît qu'après la réponse
    s.montrer(cadre, f, nommer);
    if (s.blocs) $('#rejouer').onclick = () => s.montrer(cadre, f, nommer);
    const compter = faites => { const j = faites - rates.length; $('#justes').textContent = `${j} juste${j > 1 ? 's' : ''}`; };
    compter(n);
    scrollTo(0, 0);
    const boutons = [...vue.querySelectorAll('[data-k]')];
    boutons.forEach(b => {
      b.onclick = () => {
        const juste = b.dataset.k === s.cle(f);
        if (!juste) { rates.push(f); b.classList.add('faux'); }
        compter(n + 1);
        boutons.forEach(x => { x.disabled = true; if (x.dataset.k === s.cle(f)) x.classList.add('juste'); });
        $('.verdict').textContent = juste ? 'Juste !' : `Non, c'est ${s.nom(f)}.`;
        nommer = true;
        s.montrer(cadre, f, nommer);
        const suite = $('#suite');
        suite.hidden = false; suite.focus({ preventScroll: true }); suite.scrollIntoView({ block: 'nearest' });
      };
    });
    $('#suite').onclick = () => { n++; n < liste.length ? question() : resultat(); };
    clavier = e => { const b = boutons[+e.key - 1]; if (b && !b.disabled) b.click(); };
  }

  function resultat() {
    clavier = null;
    entete('Résultat', quitter);
    vue.innerHTML = `<section class="carte"><p class="score">${liste.length - rates.length} / ${liste.length}</p>
      <div class="rang">${rates.length ? '<button class="btn fort" id="revoir">Refaire les erreurs</button>' : ''}<button class="btn ${rates.length ? '' : 'fort'}" id="encore">Nouvelle série</button><button class="btn" id="regler">Réglages</button></div></section>
      ${rates.length ? `<h2 style="font-size:16px">À revoir</h2><div class="grille">${rates.map(s.vignette).join('')}</div>` : ''}`;
    scrollTo(0, 0);
    if (rates.length) $('#revoir').onclick = () => serie(s, melange(rates));
    $('#encore').onclick = () => serie(s, melange(s.liste).slice(0, Math.min(etat.questions, s.liste.length)));
    $('#regler').onclick = quitter;
  }
  question();
}

/* ---------- Écran : plus ---------- */
let invite = null; // proposition d'installation de Chrome / Edge
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; if (location.hash === '#/plus') afficher(); });
addEventListener('appinstalled', () => { invite = null; if (location.hash === '#/plus') afficher(); });

// Mail prérempli : l'utilisateur écrit et envoie lui-même, depuis sa messagerie. L'adresse est dans version.js.
function lienMail() {
  const u = navigator.userAgent;
  const appareil = /Android/.test(u) ? 'Android' : /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Windows/.test(u) ? 'PC Windows' : /Mac/.test(u) ? 'Mac' : 'autre';
  const corps = `Bonjour,\r\n\r\n\r\n\r\nAppareil : ${appareil}`;
  return `mailto:${ADRESSE_MAIL}?subject=${encodeURIComponent(`Vol relatif ${VERSION_APPLI}`)}&body=${encodeURIComponent(corps)}`;
}

function ecranPlus() {
  entete('Plus');
  const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  vue.innerHTML = `
    <section class="carte"><h2>Fond des figures</h2><div class="bascule">
      <button class="btn" data-fond="blanc" aria-pressed="${etat.fond === 'blanc'}">Blanc</button>
      <button class="btn" data-fond="ciel" aria-pressed="${etat.fond === 'ciel'}">Ciel</button></div></section>
    <section class="carte"><h2>Orientation des figures et des blocs</h2>
      <div class="bascule orient" role="group" aria-label="Orientation"><button class="btn" data-orient="0" aria-pressed="${!etat.orientation}">Standard</button>
      ${COULEURS.map((c, i) => `<button class="btn" data-orient="${i + 1}" aria-pressed="${etat.orientation === i + 1}" aria-label="Chuteur ${i + 1}"><i style="background:${c}"></i>${i + 1}</button>`).join('')}</div>
      <p class="doux petit">Standard : comme les documents de la fédération. 1, 2, 3 ou 4 : ce chuteur a la tête en haut, au départ pour les blocs. Le VR3 reste en standard avec le 4.</p></section>
    ${installee ? '' : `<section class="carte"><h2>Installer l'application</h2>
      ${invite ? '<button class="btn fort" id="inst">Installer</button>' : `
      <p><b>Android</b> : dans Chrome, menu &#8942;, puis « Installer l'application ».</p>
      <p><b>iPhone, iPad</b> : dans Safari, bouton Partager, puis « Sur l'écran d'accueil ».</p>
      <p><b>PC</b> : dans Chrome ou Edge, icône d'installation dans la barre d'adresse.</p>
      <p><b>Mac</b> : dans Chrome, même icône. Dans Safari, Fichier, puis « Ajouter au Dock ».</p>`}</section>`}
    ${ADRESSE_MAIL ? `<section class="carte"><h2>Envoyer un commentaire</h2>
      <p>Une erreur, une idée, un avis ? Écris-moi. La version de l'application et le type d'appareil sont déjà indiqués dans le mail.</p>
      <a class="btn fort lien" id="mail" href="${lienMail()}">&#9993; Écrire un mail</a>
      <p class="doux petit">${ADRESSE_MAIL}</p></section>` : ''}
    <section class="carte"><h2>Soutenir l'application</h2>
      <p>Offre-moi un café (ou une bière), si tu trouves cette application utile et que tu veux m'encourager à l'améliorer.</p>
      <a class="btn fort lien" href="https://paypal.me/etrexVista/4" target="_blank" rel="noopener noreferrer">&#9749; Offrir un café</a>
      <p class="doux petit">paypal.me/etrexVista/4</p></section>
    <section class="carte"><h2>Version ${VERSION_APPLI}</h2>
      <p class="doux" id="etatMaj" role="status">L'application fonctionne sans internet et se met à jour quand une connexion est disponible.</p>
      <button class="btn" id="chercher">Rechercher une mise à jour</button></section>`;
  vue.querySelectorAll('[data-fond]').forEach(b => { b.onclick = () => { etat.fond = b.dataset.fond; garder(); appliquerFond(); ecranPlus(); }; });
  vue.querySelectorAll('[data-orient]').forEach(b => { b.onclick = () => { etat.orientation = +b.dataset.orient; Dessin.regler(etat.orientation); garder(); const y = scrollY; ecranPlus(); scrollTo(0, y); $(`[data-orient="${etat.orientation}"]`).focus(); }; });
  if (invite && !installee) $('#inst').onclick = async () => { const i = invite; invite = null; await i.prompt(); if (location.hash === '#/plus') afficher(); };
  $('#chercher').onclick = async () => {
    const dire = t => { const e = $('#etatMaj'); if (e) e.textContent = t; };
    dire('Recherche en cours…');
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) return dire("Mise à jour indisponible : l'application n'est pas encore enregistrée sur cet appareil.");
      const r = await reg.update();
      dire(r.installing || r.waiting ? 'Nouvelle version trouvée, téléchargement en cours…' : !$('#maj').hidden ? 'Nouvelle version prête : touchez « Actualiser ».' : 'Vous avez la dernière version.');
    } catch { dire('Vérification impossible : pas de connexion internet.'); }
  };
}

/* ---------- Navigation ---------- */
let clavier = null, redimension = null;
function aller(ecran) { location.replace('#/' + ecran); }
function entete(titre, retour) {
  $('#titre').textContent = titre;
  const b = $('#retour');
  b.hidden = !retour;
  b.onclick = typeof retour === 'function' ? retour : () => aller(retour);
}
function ecranPropre(f, ...args) { clavier = redimension = null; f(...args); scrollTo(0, 0); }
function afficher() {
  const [ecran, ...args] = location.hash.slice(2).split('/');
  const f = { figures: ecranFigures, figure: ecranFigure, blocs: ecranBlocs, bloc: ecranBloc, programme: ecranProgramme, voir: ecranVoir, apprendre: ecranApprendre, plus: ecranPlus }[ecran] || ecranFigures;
  ecranPropre(f, ...args);
  const actif = { figure: 'figures', bloc: 'blocs', voir: 'programme' }[ecran] || ecran || 'figures';
  document.querySelectorAll('.onglets a').forEach(a => {
    const oui = a.dataset.o === actif;
    a.classList.toggle('actif', oui);
    if (oui) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
addEventListener('hashchange', afficher);
addEventListener('keydown', e => { if (clavier && !e.ctrlKey && !e.altKey && !e.metaKey) clavier(e); });
addEventListener('resize', () => { if (redimension) redimension(); });
// retoucher l'onglet « Apprendre » pendant une série revient aux réglages
document.querySelectorAll('.onglets a').forEach(a => a.addEventListener('click', () => { if (a.hash === location.hash) afficher(); }));

appliquerFond();
afficher();

/* ---------- Hors-ligne et mises à jour ---------- */
if ('serviceWorker' in navigator) {
  // la toute première prise de contrôle est l'installation, les suivantes sont des mises à jour
  let installee = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (installee) $('#maj').hidden = false; installee = true; });
  $('#maj button').onclick = () => location.reload();
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    // l'appli peut rester ouverte longtemps : on revérifie quand elle revient au premier plan
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
