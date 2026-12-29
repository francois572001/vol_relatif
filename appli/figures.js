'use strict';
/* Données et dessin des figures.
   Repère : case de 400 x 400, relevée sur la planche française VR4_Figures.jpg.
   p : pour chaque chuteur (1 à 4) [x, y, cap], cap en degrés (0 = tête en haut, 90 = tête à droite).
   g : prises. L/R = main gauche/droite du chuteur (vu de dessus).
       "1R=2L"   main droite de 1 avec main gauche de 2
       "3L>2Rj"  main gauche de 3 sur la jambe droite de 2
       "3R>4Lb"  main droite de 3 sur le bras gauche de 4
       "4R>2Rj.7"  impose l'endroit de la prise : 0 = genou (ou coude), 1 = pied (ou main)
   m : facultatif, position d'une main libre en [avant, côté] par rapport au corps.
   c : facultatif, ce qui est placé exactement sur la croix : une main, par exemple "3R", ou "milieu" des chuteurs
   e : facultatif, avec c : taille voulue, réduite s'il le faut pour ne pas toucher le texte (0.94 par défaut à quatre) */
const VR4_FIGURES = [
  { k: 'A', n: 'UNIPOD', p: [[199, 93, 180], [198, 200, 0], [115, 273, 90], [187, 335, 0]],
    g: ['1R=2L', '1L=2R', '3L>2Lj', '3R>4Lb', '4R>2Rj.7'], m: { '4L': [33, -20] } },
  { k: 'B', n: 'STAIRSTEP DIAMOND', p: [[211, 134, 90], [309, 200, 270], [91, 200, 90], [189, 266, 270]],
    g: ['1R=2R', '2L>4Rj', '3L>1Rj', '3R=4R'] },
  { k: 'C', n: 'MURPHY FLAKE', p: [[190, 50, 0], [273, 128, 270], [198, 188, 0], [198, 318, 0]],
    g: ['2R>1Rj.0', '2L>3Rb.0', '3L>1Lj', '4L>3Lj', '4R>3Rj'], m: { '3R': [42, 22] } },
  { k: 'D', n: 'YUAN', p: [[237, 132, 55], [268, 190, 235], [122, 194, 25], [172, 281, 270]],
    g: ['1R>2Rj', '2R>1Rj', '2L>4Rj.75', '3R>1Lj', '4R>3Rj'] },
  { k: 'E', n: 'MEEKER', p: [[223, 120, 85], [250, 198, 230], [135, 202, 55], [166, 282, 265]],
    g: ['1R>2Rj.15', '2R=3R', '2L>4Rj.75', '3L>1Rj.75', '4R>3Rj.0'] },
  { k: 'F', n: 'OPEN ACCORDIAN', p: [[157, 85, 222], [250, 193, 225], [130, 210, 48], [273, 308, 0]],
    g: ['1L=3L', '3R=2R', '2L=4L'], c: '3R' },
  { k: 'G', n: 'CATACCORD', p: [[200, 101, 90], [192, 166, 270], [203, 245, 0], [203, 375, 0]],
    g: ['1R>2Rj', '2R>1Rj', '3L>2Lb', '3R>2Lj', '4L>3Lj', '4R>3Rj'] },
  { k: 'H', n: 'BOW', p: [[212, 92, 90], [247, 180, 342], [155, 180, 20], [203, 290, 0]],
    g: ['3L>1Rj', '2R>1Rb', '3R=2L', '4L>3Rj', '4R>2Lj'] },
  { k: 'J', n: 'DONUT', p: [[195, 118, 90], [272, 214, 180], [104, 200, 0], [185, 294, 270]],
    g: ['1R>2Rj', '2R>4Rj', '4R>3Rj', '3R>1Rj'], c: 'milieu', e: 1.08 },
  { k: 'K', n: 'HOOK', p: [[240, 107, 90], [227, 188, 0], [141, 290, 117], [215, 303, 16]],
    g: ['2L>1Rj', '2R>1Rb', '4L>2Lj', '4R>2Rj', '3L>4Lb', '3R>4Lj'] },
  { k: 'L', n: 'ADDER', p: [[190, 98, 45], [266, 274, 270], [112, 177, 45], [162, 239, 313]],
    g: ['3L>1Lj', '3R>1Rj', '4R>3Rb', '4L>3Rj', '2R>4Rj', '2L>4Lj'] },
  { k: 'M', n: 'STAR', p: [[200, 107, 180], [290, 198, 270], [110, 198, 90], [200, 289, 0]],
    g: ['1L=2R', '1R=3L', '2L=4R', '3R=4L'] },
  { k: 'N', n: 'CRANK', p: [[170, 112, 136], [233, 162, 45], [152, 245, 45], [200, 310, 313]],
    g: ['1L>2Lb', '1R>2Lj', '3L>2Lj', '3R>2Rj', '4R>3Rb', '4L>3Rj'] },
  { k: 'O', n: 'SATELLITE', p: [[192, 125, 137], [270, 205, 315], [127, 171, 45], [227, 272, 45]],
    g: ['1L=2R', '1R=2L', '3L>1Rj', '3R>1Rb', '4L>2Lb', '4R>2Lj'] },
  { k: 'P', n: 'SIDEBODY', p: [[190, 92, 45], [238, 152, 315], [193, 220, 45], [238, 283, 315]],
    g: ['2L>1Rj', '2R>1Rb', '3L>2Lb', '3R>2Lj', '4L>3Rj', '4R>3Rb'] },
  { k: 'Q', n: 'PHALANX', p: [[172, 78, 45], [262, 168, 45], [140, 202, 45], [232, 288, 45]],
    g: ['3L>1Rj', '3R>2Lj', '4L>2Rj'] },
];

// VR3 : planche de vivelachute.org, version décembre 2026. Les figures n'y ont qu'une lettre, pas de nom.
const VR3_FIGURES = [
  { k: 'A', p: [[210, 210, 135], [153, 237, 315], [237, 153, 315]],
    g: ['2R>1Rj.8', '1R>2Rj.8', '3L>1Lj.8', '1L>3Lj.8'] },
  { k: 'B', p: [[154, 114, 315], [197, 271, 37], [236, 196, 315]],
    g: ['3R>1Rj.5', '3L>1Lj.5', '2L>3Lb.0', '2R>3Lj.5'] },
  { k: 'C', p: [[131, 131, 315], [176, 259, 315], [259, 176, 315]],
    g: ['3L>1Rj.7', '2R>1Lj.7'] },
  { k: 'D', p: [[152, 151, 170], [209, 259, 315], [245, 153, 192]],
    g: ['1L=3R', '2R=3R', '1L=2R'] },
  { k: 'E', p: [[222, 202, 135], [151, 245, 45], [249, 145, 315]],
    g: ['2L>1Rj.6', '2R>1Rb.0', '3L>1Lj.8', '1L>3Lj.8'] },
  { k: 'F', p: [[138, 126, 0], [139, 246, 0], [218, 135, 270]],
    g: ['2L>1Lj.6', '2R>1Rj.7', '3R>1Rb.0', '3L>1Rj.0'] },
  { k: 'G', p: [[205, 195, 45], [121, 279, 45], [279, 121, 225]],
    g: ['2L>1Lj.6', '2R>1Rj.6', '1L=3R', '1R=3L'] },
  { k: 'H', p: [[291, 109, 45], [119, 281, 45], [247, 237, 45]],
    g: ['3L>1Rj.7', '2R>3Lj.7'] },
  { k: 'J', p: [[213, 213, 135], [143, 257, 45], [257, 143, 225]],
    g: ['2L>1Rj.5', '2R>1Rb.0', '3R>1Lj.5', '3L>1Lb.0'] },
  { k: 'K', p: [[141, 125, 0], [200, 247, 0], [259, 125, 0]],
    g: ['2L>1Rj.7', '2R>3Lj.7'] },
  { k: 'L', p: [[214, 149, 45], [146, 271, 285], [237, 207, 232]],
    g: ['3R>1Rj.8', '1R>3Rj.8', '3L>2Rj.7'] },
  { k: 'M', p: [[202, 193, 35], [84, 259, 35], [320, 126, 35]],
    g: ['1R>3Lj.7', '2R>1Lj.7'] },
  { k: 'N', p: [[175, 127, 42], [184, 256, 0], [258, 165, 180]],
    g: ['1R>3Rj.5', '2L>1Rj.6', '2R=3R'] },
  { k: 'O', p: [[171, 136, 0], [229, 252, 0], [229, 148, 180]],
    g: ['1R>3Rj.5', '2L=3R', '2R=3L', '3R>1Rj.5'] },
  { k: 'P', p: [[153, 153, 168], [181, 267, 212], [247, 153, 192]],
    g: ['1L=3R', '1L>2Rj.7', '3R>2Rj.7'] },
  { k: 'Q', p: [[171, 134, 0], [171, 258, 0], [229, 142, 180]],
    g: ['1R>3Rj.5', '3R>1Rj.3', '2L>1Lj.7', '2R>1Rj.8'] },
  { k: 'R', p: [[138, 124, 308], [221, 254, 10], [259, 161, 322]],
    g: ['3L>1Rj.8', '2L>1Lj.8', '2R>3Lj.3'] },
  { k: 'S', p: [[159, 147, 45], [115, 275, 45], [285, 125, 225]],
    g: ['1R=3R', '2L>1Rj.7'] },
  { k: 'T', p: [[160, 139, 135], [133, 254, 0], [234, 202, 235]],
    g: ['1R=3R', '2R=3R', '1R=2R'] },
  { k: 'U', p: [[192, 200, 255], [110, 298, 75], [290, 108, 250]],
    g: ['3L>1Rj.7', '1L=2L'] },
  { k: 'Z', p: [[136, 135, 120], [200, 245, 0], [264, 135, 240]],
    g: ['1L=3R', '1R=2L', '3L=2R'] },
];

const FIGURES = { VR3: VR3_FIGURES, VR4: VR4_FIGURES };

const Dessin = (() => {
  // Couleurs des chuteurs : 1 rouge, 2 vert, 3 bleu, 4 noir. bord = contour, trait = détails du sac
  const COUL = [
    { c: '#f0291c', bord: '#111', trait: '#111' },
    { c: '#25c42e', bord: '#111', trait: '#111' },
    { c: '#1877e6', bord: '#111', trait: '#111' },
    { c: '#1c1d20', bord: '#000', trait: '#c9ced4' },
  ];
  // Squelette, en [avant, côté]
  const S = { epaule: [17, 12], coude: [28, 37], main: [52, 37], hanche: [-20, 7], genou: [-47, 19], pied: [-80, 23] };
  const HAUT = Math.hypot(11, 25), AVANT = 24;   // longueurs bras et avant-bras
  const ECHELLE = n => n === 3 ? 1.1 : 0.94;   // un peu plus grand à trois chuteurs

  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  function chuteur([x, y, cap]) {
    const h = cap * Math.PI / 180, f = [Math.sin(h), -Math.cos(h)], r = [Math.cos(h), Math.sin(h)];
    const pt = (a, c) => [x + f[0] * a + r[0] * c, y + f[1] * a + r[1] * c];
    const m = { x, y, cap, r, tete: pt(32, 0), pt };
    for (const [cote, s] of [['L', -1], ['R', 1]]) {
      m[cote] = {};
      for (const j in S) m[cote][j] = pt(S[j][0], s * S[j][1]);
    }
    return m;
  }

  // Point le plus proche de p sur [a,b], limité à la portion t0..t1
  function proche(p, a, b, t0, t1) {
    const d = [b[0] - a[0], b[1] - a[1]];
    const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2);
    return mix(a, b, Math.min(t1, Math.max(t0, t)));
  }

  // Place la main sur la cible, coude vers l'extérieur du corps. Renvoie ce qui manque pour l'atteindre.
  function tendre(m, cote, cible) {
    const b = m[cote], e = b.epaule, s = cote === 'L' ? -1 : 1;
    const d0 = dist(e, cible), max = HAUT + AVANT - 0.5, d = Math.min(d0, max);
    const u = [(cible[0] - e[0]) / d0, (cible[1] - e[1]) / d0];
    const a = (HAUT ** 2 - AVANT ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, HAUT ** 2 - a * a));
    const c = [1, -1].map(k => [e[0] + u[0] * a - u[1] * h * k, e[1] + u[1] * a + u[0] * h * k]);
    const ext = q => ((q[0] - e[0]) * m.r[0] + (q[1] - e[1]) * m.r[1]) * s;
    b.coude = ext(c[0]) > ext(c[1]) ? c[0] : c[1];
    b.main = [e[0] + u[0] * d, e[1] + u[1] * d];
    return d0 - d;
  }

  function poser(fig) {
    const eq = fig.p.map(chuteur), repos = fig.p.map(chuteur);
    for (const q in fig.m || {}) { const c = eq[+q[0] - 1]; tendre(c, q[1], c.pt(...fig.m[q])); }
    let manque = {};
    for (let i = 0; i < 6; i++) {
      manque = {};
      for (const g of fig.g) {
        const a = +g[0] - 1, ca = g[1], b = +g[3] - 1, cb = g[4];
        if (g[2] === '=') {
          const milieu = mix(repos[a][ca].main, repos[b][cb].main, 0.5);
          manque[g] = Math.max(tendre(eq[a], ca, milieu), tendre(eq[b], cb, milieu));
        } else {
          const t = eq[b][cb], p = repos[a][ca].main;
          if (g.length > 6) {
            const [de, vers] = g[5] === 'j' ? [t.genou, t.pied] : [t.coude, t.main];
            manque[g] = tendre(eq[a], ca, mix(de, vers, +g.slice(6)));
            continue;
          }
          const q = g[5] === 'j'
            ? [proche(p, t.hanche, t.genou, 0.6, 1), proche(p, t.genou, t.pied, 0, 0.6)]
            : [proche(p, t.epaule, t.coude, 0.5, 1), proche(p, t.coude, t.main, 0, 0.6)];
          manque[g] = tendre(eq[a], ca, dist(p, q[0]) < dist(p, q[1]) ? q[0] : q[1]);
        }
      }
    }
    return { eq, manque };
  }

  // Nom sur une ou deux lignes, en bas à droite
  const CORPS = 27, LIGNE = 29;
  const lignes = (n = '') => n.includes('|') ? n.split('|') : n.length > 11 && n.includes(' ') ? n.split(' ') : [n];
  // largeur d'un nom en Arial gras (en millièmes du corps, 722 pour les autres lettres)
  const LARGEURS = { I: 278, J: 556, ' ': 278, F: 611, L: 611, T: 611, Z: 611, E: 667, P: 667, S: 667, V: 667, X: 667, Y: 667, G: 778, O: 778, Q: 778, M: 833, W: 944 };
  const largeur = s => [...s].reduce((l, c) => l + (LARGEURS[c] || 722), 0) * CORPS / 1000;
  // reduc : taille du nom, plus petite pour les blocs
  function zones(fig, reduc = 1) {
    if ((fig.c || fig.origine) && fig.n) { // figure centrée sur la croix ou tournée : au plus près du texte, ligne par ligne
      const l = lignes(fig.n);
      return [[0, 0, 42, 46], ...l.map((s, i) => { const y = 388 - (l.length - 1 - i) * LIGNE; return [385 - largeur(s), y - 24, 400, y + 4]; })];
    }
    const l = lignes(fig.n), w = Math.max(...l.map(s => s.length)) * 19 * reduc + 14;
    return [[0, 0, String(fig.k).length > 1 ? 62 : 42, 46], [400 - w, 400 - l.length * LIGNE * reduc - 12, 400, 400]].slice(0, fig.n ? 2 : 1);
  }

  // Disques couvrant chaque chuteur, pour garantir qu'il ne touche ni le cadre, ni la lettre, ni le nom
  function disques(eq) {
    const o = [];
    for (const m of eq) {
      o.push([m.tete, 9], [m.pt(10, 0), 17], [m.pt(-10, 0), 14]);
      for (const c of ['L', 'R']) {
        const b = m[c];
        for (const t of [0, .5, 1]) o.push([mix(b.epaule, b.coude, t), 7], [mix(b.coude, b.main, t), 7],
          [mix(b.hanche, b.genou, t), 8], [mix(b.genou, b.pied, t), 9]);
      }
    }
    return o;
  }
  const pas = [];
  for (let x = -18; x <= 18; x += 3) for (let y = -42; y <= 42; y += 3) pas.push([x, y]);
  pas.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  // vues : liste de [disques, zones interdites] qui doivent toutes tenir avec le même cadrage
  function cadrer(vues, max) {
    // bords : seuls comptent les disques extrêmes ; zones : seuls ceux qui peuvent les atteindre
    let g = 1e9, d = -1e9, h = 1e9, b = -1e9;
    for (const [ds] of vues) for (const [q, r] of ds) {
      g = Math.min(g, q[0] - 200 - r); d = Math.max(d, q[0] - 200 + r); h = Math.min(h, q[1] - 200 - r); b = Math.max(b, q[1] - 200 + r);
    }
    for (let e = max; e > 0.4; e -= 0.01) {
      const place = pas.filter(([x, y]) => g * e + x >= -194 && h * e + y >= -194 && d * e + x <= 194 && b * e + y <= 194);
      if (!place.length) continue;
      const genants = [];
      for (const [ds, zs] of vues) for (const [q, r0] of ds) {
        const x = 200 + (q[0] - 200) * e, y = 200 + (q[1] - 200) * e, r = r0 * e + 3;
        for (const z of zs) if (x > z[0] - r - 18 && x < z[2] + r + 18 && y > z[1] - r - 42 && y < z[3] + r + 42) genants.push([x, y, r, z]);
      }
      const s = place.find(([dx, dy]) => genants.every(([x, y, r, z]) => {
        const cx = Math.max(z[0], Math.min(x + dx, z[2])), cy = Math.max(z[1], Math.min(y + dy, z[3]));
        return Math.hypot(x + dx - cx, y + dy - cy) >= r;
      }));
      if (s) return { e, dx: s[0], dy: s[1] };
    }
    return { e: 0.4, dx: 0, dy: 0 };
  }
  // Vue tournée : l'image standard pivote autour de la croix, sans se décaler.
  // Si elle sort de la case ou touche la lettre ou le nom, elle rétrécit vers la croix.
  function cadrerTourne(vues, std, angle) {
    const [x, y] = tournerPoint([200 + std.dx, 200 + std.dy], angle);
    for (let z = 1; ; z -= 0.01) {
      const c = { e: std.e * z, dx: (x - 200) * z, dy: (y - 200) * z };
      if (z < 0.5 || vues.every(([ds, zs]) => ds.every(([q, r0]) => {
        const px = 200 + (q[0] - 200) * c.e + c.dx, py = 200 + (q[1] - 200) * c.e + c.dy, r = r0 * c.e;
        return px >= r + 4 && py >= r + 4 && px <= 396 - r && py <= 396 - r
          && zs.every(n => Math.hypot(px - Math.max(n[0], Math.min(px, n[2])), py - Math.max(n[1], Math.min(py, n[3]))) >= r);
      }))) return c;
    }
  }

  /* ---------- Orientation : 0 = documents de la fédération, 1 à 4 = ce chuteur a la tête en haut ---------- */
  let orientation = 0;
  const tournes = [new Map(), new Map(), new Map(), new Map(), new Map()];
  const tournerPoint = ([x, y], a) => {
    const h = a * Math.PI / 180, c = Math.cos(h), s = Math.sin(h);
    return [200 + (x - 200) * c - (y - 200) * s, 200 + (x - 200) * s + (y - 200) * c];
  };
  const tournerFig = (f, a) => ({ ...f, origine: f, angle: a, p: f.p.map(([x, y, cap]) => [...tournerPoint([x, y], a), cap + a]) });
  // f : figure ou bloc. Un bloc garde le même angle du départ à l'arrivée, celui du chuteur au départ.
  function orienter(f) {
    const chute = (f.d ? f.d.dep : f).p[orientation - 1];
    if (!chute || !chute[2]) return f; // standard, pas de n° 4 en VR3, ou tête déjà en haut
    const deja = tournes[orientation];
    if (!deja.has(f)) {
      const a = -chute[2], d = f.d;
      deja.set(f, !d ? tournerFig(f, a) : { ...f, origine: f, angle: a, d: {
        ...d, dep: tournerFig(d.dep, a), inter: tournerFig(d.inter, a), ...(d.arr && { arr: tournerFig(d.arr, a) }),
        fleches: d.fleches.map(x => ({ ...x, tourne: true, c: tournerPoint(x.c, a), de: x.de + a, a: x.a + a, ...(x.ou && { ou: tournerPoint(x.ou, a) }) })),
      } });
    }
    return deja.get(f);
  }

  const n1 = v => Math.round(v * 10) / 10;
  const P = p => n1(p[0]) + ' ' + n1(p[1]);
  const trait = (pts, w, c) => `<path d="M${pts.map(P).join('L')}" stroke="${c}" stroke-width="${w}"/>`;
  const TORSE = 'M-14 -22Q0 -27 14 -22L17 -13L11 22Q0 26 -11 22L-17 -13Z';

  function ombre(m) {
    let s = '';
    for (const c of ['L', 'R']) s += trait([m[c].hanche, m[c].genou, m[c].pied], 14, '#000') + trait([m[c].epaule, m[c].coude, m[c].main], 10, '#000');
    return s + trait([m.pt(12, 0), m.pt(-12, 0)], 26, '#000') + trait([m.tete, m.tete], 17, '#000');
  }
  function corps(m, i) {
    const { c, bord, trait: t } = COUL[i];
    let s = '';
    for (const k of ['L', 'R']) {
      const b = m[k], tibia = mix(b.genou, b.pied, 0.35);
      s += (i === 3 ? trait([b.genou, b.pied], 19, '#fff') : '') + trait([b.hanche, b.genou, b.pied], 15, bord) + trait([b.hanche, b.genou, tibia], 11, c)
        + trait([mix(b.genou, b.pied, 0.8), b.pied], 16, bord);
      if (i === 3) s += trait([mix(b.genou, b.pied, 0.3), mix(b.genou, b.pied, 0.42)], 9, t);
    }
    s += `<g transform="translate(${n1(m.x)} ${n1(m.y)}) rotate(${m.cap})"><path d="${TORSE}" fill="${c}" stroke="${bord}" stroke-width="4"/>`
      + `<path d="M-9 -15Q0 -20 9 -15L10 -8Q8 8 0 15Q-8 8 -10 -8Z" fill="${c}" stroke="${t}" stroke-width="2.6"/>`
      + `<path d="M0 -10V6" stroke="${t}" stroke-width="3.4"/></g>`;
    s += trait([m.pt(20, 0), m.pt(28, 0)], 6, bord);
    s += `<g transform="translate(${P(m.tete)}) rotate(${m.cap})"><ellipse rx="8.5" ry="10" fill="${c}" stroke="${bord}" stroke-width="3"/><path d="M-5.5 -4Q0 -9 5.5 -4" stroke="${t}" stroke-width="2.6"/></g>`;
    return s;
  }
  function bras(m, i) {
    const { c, bord } = COUL[i];
    // liseré blanc : sépare les membres qui se croisent
    return ['L', 'R'].map(k => { const b = m[k], l = [b.epaule, b.coude, b.main]; return trait([mix(b.epaule, b.coude, 0.45), b.coude, b.main], 15, '#fff') + trait(l, 12, bord) + trait(l, 8, c); }).join('');
  }
  function mains(m, i) {
    return ['L', 'R'].map(k => `<circle cx="${n1(m[k].main[0])}" cy="${n1(m[k].main[1])}" r="6.5" fill="${COUL[i].c}" stroke="#111" stroke-width="3"/>`).join('');
  }

  const memo = new Map();
  function calcul(fig) {
    if (!memo.has(fig)) {
      const r = poser(fig), vues = [[disques(r.eq), zones(fig)]];
      const e = fig.e || ECHELLE(r.eq.length), moy = i => fig.p.reduce((s, q) => s + q[i], 0) / fig.p.length;
      const pivot = fig.c === 'milieu' ? [moy(0), moy(1)] : fig.c && r.eq[fig.c[0] - 1][fig.c[1]].main;
      memo.set(fig, { ...r, cadre: fig.origine ? cadrerTourne(vues, calcul(fig.origine).cadre, fig.angle)
        : pivot ? cadrerTourne(vues, { e, dx: (200 - pivot[0]) * e, dy: (200 - pivot[1]) * e }, 0) : cadrer(vues, e) });
    }
    return memo.get(fig);
  }

  /* options : titre = false masque la lettre et le nom (questions) */
  function svg(fig, { titre = true } = {}) {
    fig = orienter(fig);
    const { eq, cadre } = calcul(fig);
    return image(fig, eq, cadre, { titre });
  }

  function image(fig, eq, { e, dx, dy }, { titre = true, reduc = 1, dessus = '', genre = 'Figure', haut, niveau = 1, cadreN1 = false } = {}) {
    // haut : numéros des chuteurs qui passent au-dessus des autres ; ils sont dessinés après, avec une ombre plus décalée (niveau de 0 à 1)
    const couche = (garder, ox, oy, op) => {
      const q = f => eq.map((m, i) => garder(i + 1) ? f(m, i) : '').join('');
      return `<g opacity="${op}" transform="translate(${ox} ${oy})">${q(ombre)}</g>` + q(corps) + q(bras) + q(mains);
    };
    const l = lignes(fig.n);
    const texte = titre ? `<g class="fig-txt" font-family="Arial, Helvetica, sans-serif" font-weight="700" fill="#000" font-size="${CORPS * reduc}">`
      + `<text x="13" y="37" font-size="33">${fig.k}</text>`
      + l.map((s, i) => `<text class="fig-nom" x="389" y="${388 - (l.length - 1 - i) * LIGNE * reduc}" text-anchor="end">${s}</text>`).join('') + '</g>' : '';
    return `<svg class="fig" viewBox="0 0 400 400" role="img" aria-label="${titre ? `${genre} ${fig.k}${fig.n ? ', ' + l.join(' ') : ''}` : `${genre} à reconnaître`}">`
      + `<rect class="fig-fond" width="400" height="400"/>`
      + `<path class="fig-croix" d="M200 0V400M0 200H400M0 0L400 400M400 0L0 400" stroke-width="4"/>`
      + `<g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${n1(200 - 200 * e + dx)} ${n1(200 - 200 * e + dy)}) scale(${n1(e * 100) / 100})">`
      + (haut ? couche(n => !haut.includes(n), 4, 5, '.2') + couche(n => haut.includes(n), n1(4 + 5 * niveau), n1(5 + 7 * niveau), n1(20 + 10 * niveau) / 100) : couche(() => true, 4, 5, '.2')) + dessus + `</g>`
      + texte + (titre && cadreN1 ? `<rect class="cadre-n1" x="3.5" y="3.5" width="393" height="393" fill="none" stroke="#8e24aa" stroke-width="7"/></svg>`
        : `<rect x="2" y="2" width="396" height="396" fill="none" stroke="#000" stroke-width="4"/></svg>`);
  }
  /* ---------- Blocs : départ, inter, arrivée et séquence animée ---------- */
  const REDUC = 0.82, DUREES = [900, 1000, 3800, 1600]; // départ, écartement, rotations (avec rapprochement à la fin), arrivée
  const rad = a => a * Math.PI / 180;
  const versLocal = (m, p) => { // position d'une main en [avant, côté]
    const h = rad(m.cap), d = [p[0] - m.x, p[1] - m.y];
    return [d[0] * Math.sin(h) - d[1] * Math.cos(h), d[0] * Math.cos(h) + d[1] * Math.sin(h)];
  };
  const cle = fig => poser(fig).eq.map(m => ({ x: m.x, y: m.y, cap: m.cap, L: versLocal(m, m.L.main), R: versLocal(m, m.R.main) }));
  const monter = pose => pose.map(q => {
    const m = chuteur([q.x, q.y, q.cap]);
    for (const c of ['L', 'R']) tendre(m, c, m.pt(...q[c]));
    return m;
  });
  const melanger = (a, b, t) => a.map((q, i) => ({
    x: q.x + (b[i].x - q.x) * t, y: q.y + (b[i].y - q.y) * t, cap: q.cap + (b[i].cap - q.cap) * t,
    L: mix(q.L, b[i].L, t), R: mix(q.R, b[i].R, t),
  }));
  // Fait tourner chaque groupe d'un bloc autour de son centre : les prises du groupe restent en place
  // orbite : angle dont les groupes se déplacent en plus autour du centre commun, pour échanger leurs places
  function tourner(pose, rot, t, orbite = 0) {
    const r = pose.map(q => ({ ...q }));
    if (orbite) {
      const moy = (l, c) => l.reduce((s, q) => s + q[c], 0) / l.length, a = rad(orbite * t);
      const ox = moy(pose, 'x'), oy = moy(pose, 'y');
      for (const [qui] of rot) {
        const g = qui.map(n => r[n - 1]), x = moy(g, 'x') - ox, y = moy(g, 'y') - oy;
        const mx = x * Math.cos(a) - y * Math.sin(a) - x, my = x * Math.sin(a) + y * Math.cos(a) - y;
        for (const q of g) { q.x += mx; q.y += my; }
      }
    }
    for (const [qui, angle] of rot) {
      const g = qui.map(n => r[n - 1]), a = rad(angle * t);
      const cx = g.reduce((s, q) => s + q.x, 0) / g.length, cy = g.reduce((s, q) => s + q.y, 0) / g.length;
      for (const q of g) {
        const x = q.x - cx, y = q.y - cy;
        q.x = cx + x * Math.cos(a) - y * Math.sin(a); q.y = cy + x * Math.sin(a) + y * Math.cos(a); q.cap += angle * t;
      }
    }
    return r;
  }

  // Bloc sans groupes rigides : chacun va de l'inter à l'arrivée en se repérant sur le chuteur « ref ».
  // Ceux qui le tiennent à l'inter pivotent autour de leur prise, qui reste fermée.
  const enPlace = (m, [a, c]) => { const h = rad(m.cap); return [m.x + a * Math.sin(h) + c * Math.cos(h), m.y - a * Math.cos(h) + c * Math.sin(h)]; };
  function accompagner(k, { inter, ref }, t) {
    const [de, a] = [k[1], k[3]], m = melanger(de, a, t), n = ref - 1;
    const tient = {};
    for (const g of inter.g) { const r = g.match(/^(\d)([LR])>(\d)/); if (r && +r[3] === ref) tient[r[1] - 1] = r[2]; }
    return m.map((q, i) => {
      if (i === n) return q;
      const c = tient[i];
      if (c) {
        const p = enPlace(m[n], versLocal(de[n], enPlace(de[i], de[i][c]))), o = enPlace({ x: 0, y: 0, cap: q.cap }, q[c]);
        return { ...q, x: p[0] - o[0], y: p[1] - o[1] };
      }
      const p = enPlace(m[n], mix(versLocal(de[n], [de[i].x, de[i].y]), versLocal(a[n], [a[i].x, a[i].y]), t));
      return { ...q, x: p[0], y: p[1] };
    });
  }

  // À partir de la fraction « fin » de la rotation, les groupes se rapprochent en tournant,
  // et la rotation s'achève exactement dans la position d'arrivée, mains en place
  const doux = t => t * t * (3 - 2 * t);
  const FIN = 0.6;
  function pivoter(k, d, t) {
    if (d.ref) return accompagner(k, d, t);
    const { rot, orbite, fin = FIN, fluide } = d;
    const pose = tourner(k[1], rot, t, orbite);
    if (t <= fin) return pose;
    const u = (t - fin) / (1 - fin), s = fluide ? u * u : doux(u); // fluide : ralentit en même temps que la rotation
    return pose.map((q, i) => ({ ...q, x: q.x + (k[3][i].x - k[2][i].x) * s, y: q.y + (k[3][i].y - k[2][i].y) * s,
      L: mix(q.L, k[3][i].L, s), R: mix(q.R, k[3][i].R, s) }));
  }

  const surArc = (f, a, r = f.r) => [f.c[0] + r * Math.cos(rad(a)), f.c[1] + r * Math.sin(rad(a))];
  // vue tournée : le texte reste horizontal, il lui faut plus de place à côté d'une flèche verticale
  const texteArc = f => f.ou || surArc(f, (f.de + f.a) / 2, f.r + 30 + (f.tourne ? 12 * Math.abs(Math.cos(rad((f.de + f.a) / 2))) : 0));
  function fleche(f) {
    const s = Math.sign(f.a - f.de), pts = [], de = f.de + (f.deux ? s * 6 : 0);
    for (let i = 0; i <= 24; i++) pts.push(surArc(f, de + (f.a - s * 6 - de) * i / 24));
    const tete = (a, s) => `<path d="M${[surArc(f, a + s * 2), surArc(f, a - s * 11, f.r + 11), surArc(f, a - s * 11, f.r - 11)].map(P).join('L')}Z" fill="#111" stroke="#111" stroke-width="2"/>`;
    const t = texteArc(f);
    return trait(pts, 11, '#fff') + trait(pts, 6, '#111') + tete(f.a, s) + (f.deux ? tete(f.de, -s) : '')
      + `<text x="${n1(t[0])}" y="${n1(t[1] + 8)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="24" fill="#111">${f.t}</text>`;
  }

  function calculBloc(b) {
    if (memo.has(b)) return memo.get(b);
    const { dep, inter, arr = dep, rot, orbite, fin = FIN, fleches, ref } = b.d;
    const k = [cle(dep), cle(inter)];
    k.push(ref ? cle(arr) : tourner(k[1], rot, 1, orbite), cle(arr));
    // mêmes caps à un nombre entier de tours près, pour ne pas tourner à l'envers en se rapprochant
    k[2].forEach((q, i) => { q.cap -= 360 * Math.round((q.cap - k[3][i].cap) / 360); });
    const zone = n => zones({ k: b.n, n }, REDUC);
    const vues = [[disques(monter(k[0])), zone(b.dep)], [disques(monter(k[3])), zone(b.arr)]];
    for (let i = 0; i <= 12; i++) vues.push([disques(monter(ref ? pivoter(k, b.d, i / 12) : tourner(k[1], rot, i / 12, orbite))), zone('(INTER)')]);
    for (let i = 1; i <= 12; i++) vues.push([disques(monter(pivoter(k, b.d, fin + (1 - fin) * i / 12))), zone('(INTER)')]);
    const df = [];
    for (const f of fleches) { for (let i = 0; i <= 8; i++) df.push([surArc(f, f.de + (f.a - f.de) * i / 8), 10]); 
      const c = texteArc(f);
      if (!f.tourne) df.push([c, 24]);
      else if (f.t) df.push([[c[0] - 16, c[1]], 18], [[c[0] + 16, c[1]], 18]);
    }
    vues.push([df, zone('(INTER)')]);
    const r = { k, cadre: b.origine ? cadrerTourne(vues, calculBloc(b.origine).cadre, b.angle) : cadrer(vues, ECHELLE(4)) };
    memo.set(b, r);
    return r;
  }
  const imageBloc = (b, titre, nom, pose, dessus, haut, niveau) => image({ k: b.n, n: nom }, monter(pose), calculBloc(b).cadre, { titre, reduc: REDUC, dessus, genre: 'Bloc', haut, niveau, cadreN1: b.n1 }); // encadré violet : bloc proposé seulement en N1, masqué dans une question du quiz

  // etape : 'depart', 'inter' ou 'arrivee' ; titre : false cache le numéro et le nom (quiz)
  function bloc(b, etape, titre = true) {
    b = orienter(b);
    const { k } = calculBloc(b);
    if (etape === 'depart') return imageBloc(b, titre, b.dep, k[0]);
    if (etape === 'arrivee') return imageBloc(b, titre, b.arr, k[3]);
    return imageBloc(b, titre, '(INTER)', k[1], b.d.fleches.map(fleche).join(''));
  }
  const dureeBloc = DUREES.reduce((a, b) => a + b);
  // Image de la séquence complète à l'instant ms
  function sequence(b, ms, titre = true) {
    let i = 0;
    while (i < 3 && ms >= DUREES[i]) ms -= DUREES[i++];
    if (i === 0) return bloc(b, 'depart', titre);
    if (i === 3) return bloc(b, 'arrivee', titre);
    b = orienter(b);
    const { k } = calculBloc(b);
    const t = doux(Math.min(1, ms / DUREES[i]));
    return imageBloc(b, titre, '(INTER)', i === 1 ? melanger(k[0], k[1], t) : pivoter(k, b.d, t), '', i === 2 ? b.d.haut : undefined, doux(Math.min(1, t / 0.1, (1 - t) / 0.1)));
  }

  return { svg, calcul, bloc, sequence, dureeBloc, calculBloc, orienter, regler: n => { orientation = n; } };
})();
