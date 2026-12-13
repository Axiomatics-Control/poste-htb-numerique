/* Parcours « La HT de zéro à héros » : maquettes 3D (three.js embarqué), étiquettes, animations et actions */
{
const HZ = window.HZ = window.HZ || {};
let loading = null;
const three = () => window.THREE ? Promise.resolve(window.THREE) : (loading = loading || new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/vendor/three.min.js'; s.onload = () => res(window.THREE); s.onerror = () => { loading = null; rej(new Error('three')); }; document.head.appendChild(s); }));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };
const esc = s => window.U.esc(s);
const COL = { tank: 0x6e7d84, steel: 0x8a949a, alu: 0xc3ccd0, por: 0x8b4a2b, comp: 0x9aa4a8, cu: 0xd4894a, hv: 0xff6b57, mv: 0x5ab0ff, core: 0x464f54, al: 0xffd23f, cab: 0xd9dde0, conc: 0x9a9f9c, grav: 0x56605d, dark: 0x23313a, red: 0xe0453a, green: 0x2fbf71 };

/* ---------- briques ---------- */
function kit(THREE) {
  const K = {}, V3 = a => new THREE.Vector3(...a);
  K.mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: 0.25, roughness: 0.6 }, o));
  K.at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  K.box = (w, h, d, c, x, y, z, o) => K.at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), K.mat(c, o)), x, y, z);
  K.cyl = (r1, r2, h, c, x, y, z, ax = 'y', o, seg = 24, extra) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, false, ...(extra || [])), K.mat(c, o)); if (ax === 'x') m.rotation.z = Math.PI / 2; if (ax === 'z') m.rotation.x = Math.PI / 2; return K.at(m, x, y, z); };
  K.ring = (r, t, c, x, y, z, ax = 'y', o) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 32), K.mat(c, Object.assign({ metalness: 0.5 }, o))); if (ax === 'y') m.rotation.x = Math.PI / 2; if (ax === 'x') m.rotation.y = Math.PI / 2; return K.at(m, x, y, z); };
  K.sph = (r, c, x, y, z, o) => K.at(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), K.mat(c, o)), x, y, z);
  K.ins = (h, r, c, x, y, z, n) => {
    n = n || Math.max(4, Math.round(h / 0.17)); const rc = r * 0.5, s = h / n, P = [new THREE.Vector2(0.001, 0), new THREE.Vector2(rc, 0)];
    for (let i = 0; i < n; i++) { const y0 = i * s, R = r * (i % 2 ? 0.8 : 1); P.push(new THREE.Vector2(rc, y0 + s * 0.2), new THREE.Vector2(R, y0 + s * 0.42), new THREE.Vector2(R * 0.93, y0 + s * 0.52), new THREE.Vector2(rc, y0 + s * 0.64)); }
    P.push(new THREE.Vector2(rc, h), new THREE.Vector2(0.001, h));
    const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.LatheGeometry(P, 18), K.mat(c, { roughness: 0.45 })));
    g.add(K.cyl(rc * 1.3, rc * 1.3, 0.08, 0x9aa4a8, 0, 0.04, 0, 'y', { metalness: 0.6 }), K.cyl(rc * 1.3, rc * 1.3, 0.08, 0x9aa4a8, 0, h - 0.04, 0, 'y', { metalness: 0.6 }));
    return K.at(g, x, y, z);
  };
  K.seg = (a, b, r, c, o, s = 10) => { const A = V3(a), B = V3(b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), s), K.mat(c, o)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  K.sag = (a, b, sag, r, c, o) => { const A = V3(a), B = V3(b), M = A.clone().add(B).multiplyScalar(0.5); M.y -= sag * 2; return new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 28, r, 6, false), K.mat(c, Object.assign({ metalness: 0.6, roughness: 0.4 }, o))); };
  K.tower = (x, z, h, wb, wt, c, lv = 6, r = 0.07) => {
    const g = new THREE.Group(), w = y => wb + (wt - wb) * y / h, pt = (y, sx, sz) => [x + sx * w(y) / 2, y, z + sz * w(y) / 2], C4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    C4.forEach(([a, b]) => g.add(K.seg(pt(0, a, b), pt(h, a, b), r * 1.6, c)));
    for (let k = 0; k < lv; k++) { const y0 = h * k / lv, y1 = h * (k + 1) / lv; for (let f = 0; f < 4; f++) { const [a, b] = C4[f], [c2, d] = C4[(f + 1) % 4]; g.add(K.seg(pt(y1, a, b), pt(y1, c2, d), r, c), K.seg(pt(y0, a, b), pt(y1, c2, d), r * 0.8, c), K.seg(pt(y0, c2, d), pt(y1, a, b), r * 0.8, c)); } }
    return g;
  };
  K.human = (x, z, rot = 0) => { const g = new THREE.Group(); g.add(K.cyl(0.2, 0.17, 0.85, 0x2d5b9a, 0, 0.43, 0)); g.add(K.cyl(0.24, 0.22, 0.62, 0xff8a00, 0, 1.15, 0)); g.add(K.sph(0.12, 0xe0b28c, 0, 1.6, 0)); g.add(K.sph(0.14, 0xffd23f, 0, 1.68, 0)); g.rotation.y = rot; return K.at(g, x, 0, z); };
  K.ground = (w, d, c = COL.grav, x = 0, z = 0) => K.box(w, 0.1, d, c, x, -0.05, z, { roughness: 0.95, metalness: 0 });
  return K;
}
const sup = (K, g, x, z, h = 2.6, c = COL.steel) => { g.add(K.box(0.32, h, 0.32, c, x, h / 2, z), K.box(0.7, 0.06, 0.7, c, x, 0.03, z)); return h; };

/* ---------- équipements ---------- */
function tfo(K, P, ox = 0, oz = 0) {
  const T = (id, ...m) => { const g = P(id); m.forEach(x => { x.position.x += ox; x.position.z += oz; g.add(x); }); };
  T('cuve', K.box(7, 3.6, 3, COL.tank, 0, 2.2, 0, { metalness: 0.4, roughness: 0.5 }), K.box(7.3, 0.12, 3.3, COL.tank, 0, 4.06, 0), K.box(7.4, 0.4, 3.2, 0x3b4449, 0, 0.2, 0));
  [-2.2, 0, 2.2].forEach(x => T('noyau', K.box(0.7, 2.6, 0.7, COL.core, x, 2.2, 0, { metalness: 0.6 }))); T('noyau', K.box(5.1, 0.55, 0.7, COL.core, 0, 3.55, 0, { metalness: 0.6 }), K.box(5.1, 0.55, 0.7, COL.core, 0, 0.85, 0, { metalness: 0.6 }));
  const cut = [Math.PI * 0.75, Math.PI * 1.5], DS = window.THREE.DoubleSide;
  [-2.2, 0, 2.2].forEach(x => { T('bt', K.cyl(0.62, 0.62, 2.0, COL.mv, x, 2.2, 0, 'y', { side: DS }, 32, cut)); T('ht', K.cyl(0.95, 0.95, 2.15, COL.hv, x, 2.2, 0, 'y', { side: DS }, 32, cut)); });
  [-2.2, 0, 2.2].forEach(x => T('trht', K.ins(2.6, 0.26, COL.por, x, 4.1, -0.7), K.cyl(0.08, 0.08, 0.35, COL.alu, x, 6.85, -0.7)));
  [-2.2, 0, 2.2].forEach(x => T('trbt', K.ins(1.5, 0.2, COL.comp, x, 4.1, 0.75), K.cyl(0.07, 0.07, 0.3, COL.alu, x, 5.75, 0.75)));
  T('cons', K.cyl(0.55, 0.55, 4, COL.tank, 0.6, 5.3, 1.25, 'x', { metalness: 0.4 }), K.box(0.12, 1.2, 0.12, COL.steel, -0.9, 4.7, 1.25), K.box(0.12, 1.2, 0.12, COL.steel, 2.1, 4.7, 1.25));
  T('buch', K.cyl(0.07, 0.07, 0.75, COL.steel, 2.7, 4.5, 1.25), K.box(0.4, 0.3, 0.3, COL.al, 2.7, 4.5, 1.25));
  [-1, 1].forEach(s => { for (let i = 0; i < 11; i++) T('rad', K.box(0.05, 2.7, 1.0, 0x7b8a90, -2.5 + i * 0.5, 2.3, s * 2.05)); T('rad', K.cyl(0.08, 0.08, 5.3, COL.steel, 0, 3.6, s * 1.6, 'x'), K.cyl(0.08, 0.08, 5.3, COL.steel, 0, 1.0, s * 1.6, 'x')); });
  [-1.8, 0, 1.8].forEach(x => T('vent', K.cyl(0.42, 0.42, 0.18, 0x30383c, x, 0.55, -2.7, 'z'), K.box(0.7, 0.08, 0.05, 0x9aa4a8, x, 0.55, -2.8), K.box(0.08, 0.7, 0.05, 0x9aa4a8, x, 0.55, -2.8)));
  T('reg', K.box(0.7, 3.2, 1.3, 0x7d8b91, 3.85, 2.2, -0.4), K.cyl(0.4, 0.4, 0.4, 0x7d8b91, 3.85, 4.0, -0.4));
  T('cmd', K.box(0.55, 1.0, 0.75, COL.cab, 3.95, 1.2, 0.85), K.box(0.4, 0.85, 0.02, 0x2b3236, 4.23, 1.2, 0.85));
}
function gisBay(K, P, dx, o = {}) {
  const E = COL.alu, m = { metalness: 0.55, roughness: 0.35 }, L = o.len || 3.2;
  if (o.bus !== false) [['b1', -2.4], ['b2', -1.4]].forEach(([id, z]) => { const b = P(id); b.add(K.cyl(0.38, 0.38, L, E, dx, 0.75, z, 'x', m)); [-L / 2, L / 2].forEach(x => b.add(K.ring(0.42, 0.06, 0x9aa4a8, dx + x, 0.75, z, 'x'))); b.add(K.box(0.2, 0.36, 0.2, COL.steel, dx - 1.1, 0.2, z), K.box(0.2, 0.36, 0.2, COL.steel, dx + 1.1, 0.2, z)); });
  const sa = P('sa'); [-2.4, -1.4].forEach(z => { sa.add(K.cyl(0.3, 0.3, 1.5, E, dx, 1.85, z, 'y', m)); sa.add(K.box(0.3, 0.35, 0.3, 0x5b656a, dx + 0.42, 1.9, z)); });
  if (o.type === 'vt') { sa.add(K.cyl(0.3, 0.3, 0.9, E, dx, 2.6, -1.9, 'z', m)); P('tt').add(K.cyl(0.32, 0.32, 1.1, E, dx, 3.4, -1.9, 'y', m), K.cyl(0.38, 0.38, 0.12, 0x9aa4a8, dx, 4.0, -1.9)); return; }
  sa.add(K.cyl(0.3, 0.3, 2.5, E, dx, 2.6, -1.25, 'z', m));
  P('dj').add(K.cyl(0.5, 0.5, 2.9, E, dx, 1.75, 0, 'y', m), K.ring(0.55, 0.07, 0x9aa4a8, dx, 3.2, 0), K.ring(0.55, 0.07, 0x9aa4a8, dx, 0.35, 0));
  P('cmd').add(K.box(0.6, 1.1, 0.75, 0x5b656a, dx - 0.75, 1.0, 0), K.box(0.02, 0.8, 0.5, 0x2b3236, dx - 1.06, 1.0, 0));
  P('tc').add(K.cyl(0.32, 0.32, 1.3, E, dx, 0.9, 1.05, 'z', m), K.cyl(0.46, 0.46, 0.45, 0x9aa4a8, dx, 0.9, 1.15, 'z', m));
  if (o.type === 'cp') return;
  const sl = P('sl'); sl.add(K.cyl(0.34, 0.34, 1.0, E, dx, 0.9, 2.1, 'y', m), K.cyl(0.3, 0.3, 0.9, E, dx, 0.9, 1.75, 'z', m), K.box(0.3, 0.35, 0.3, 0x5b656a, dx + 0.45, 1.25, 2.1), K.box(0.3, 0.35, 0.3, 0x46a06f, dx - 0.45, 1.25, 2.1));
  P('tt').add(K.cyl(0.3, 0.3, 1.1, E, dx, 1.95, 2.1, 'y', m), K.cyl(0.36, 0.36, 0.12, 0x9aa4a8, dx, 2.5, 2.1));
  if (o.out === 'cable') { P('tr').add(K.cyl(0.3, 0.3, 0.9, E, dx, 0.9, 2.9, 'z', m), K.cyl(0.34, 0.34, 1.6, E, dx, 0.3, 3.35, 'y', m), K.cyl(0.12, 0.12, 2.6, 0x1b1b1b, dx, -1.8, 3.35, 'y', { roughness: 0.9 })); return; }
  P('tr').add(K.cyl(0.3, 0.3, 1.2, E, dx, 0.9, 2.95, 'z', m), K.cyl(0.34, 0.34, 0.5, E, dx, 1.0, 3.6, 'y', m), K.ins(3.4, 0.3, COL.comp, dx, 1.25, 3.6), K.cyl(0.09, 0.09, 0.35, COL.alu, dx, 4.8, 3.6));
}
/* pantographe animé : set(k), k = 1 fermé, 0 ouvert */
function panto(K, g, x, z, top, base = 3) {
  sup(K, g, x, z, base); g.add(K.ins(2.4, 0.22, COL.por, x, base, z));
  const y0 = base + 2.45, arm = new window.THREE.Group(); arm.add(K.box(0.07, 1, 0.07, COL.alu, -0.25, 0, 0, { metalness: 0.6 }), K.box(0.07, 1, 0.07, COL.alu, 0.25, 0, 0, { metalness: 0.6 })); arm.children[0].rotation.z = 0.3; arm.children[1].rotation.z = -0.3;
  const head = K.box(0.6, 0.08, 0.12, COL.alu, x, top - 0.12, z, { metalness: 0.7 }); g.add(arm, head, K.box(0.45, 0.35, 0.3, 0x5b656a, x, base - 0.5, z + 0.3));
  const set = k => { const L = (top - 0.12 - y0) * (0.25 + 0.75 * k); arm.scale.set(1, L, 1); arm.position.set(x, y0 + L / 2, z); head.position.y = y0 + L; };
  return { set, k: 1, t: 1 };
}
function aisCB(K, g, x, z, ax = 'z', top = 5.6) { sup(K, g, x, z, 2.6); g.add(K.ins(2.0, 0.24, COL.por, x, 2.6, z), K.cyl(0.3, 0.3, 1.6, 0x9aa4a8, x, top - 0.6, z, ax, { metalness: 0.55 })); }
function aisCT(K, g, x, z) { sup(K, g, x, z, 2.6); g.add(K.ins(2.4, 0.3, COL.por, x, 2.6, z), K.cyl(0.5, 0.5, 0.9, 0x9aa4a8, x, 5.4, z, 'x', { metalness: 0.5 })); }
function aisDS(K, g, x, z1, z2, y = 5.4) { [z1, z2].forEach(z => { sup(K, g, x, z, 2.6); g.add(K.ins(2.4, 0.2, COL.por, x, 2.6, z)); }); g.add(K.seg([x, y, z1], [x, y, z2], 0.06, COL.alu, { metalness: 0.6 })); }
function aisVT(K, g, x, z) { sup(K, g, x, z, 2.2); g.add(K.box(0.7, 0.8, 0.7, 0x7d8b91, x, 2.6, z), K.ins(3.0, 0.27, COL.por, x, 3.0, z)); }
function aisSA(K, g, x, z) { sup(K, g, x, z, 2.6); g.add(K.ins(2.6, 0.22, COL.comp, x, 2.6, z), K.ring(0.5, 0.04, 0x9aa4a8, x, 5.0, z)); }
const ied = (K, g, x, y, z, w = 0.46, h = 0.17) => { g.add(K.box(w, h, 0.25, 0xcfd5d8, x, y, z), K.box(0.11, 0.08, 0.01, 0x1e5aa8, x - 0.1, y + 0.01, z + 0.13, { emissive: 0x1e5aa8, emissiveIntensity: 0.5 })); [0, 1, 2, 3].forEach(i => g.add(K.box(0.015, 0.015, 0.01, [0x35d08f, 0x35d08f, 0xffd23f, 0xff6b57][i], x + 0.08 + i * 0.03, y + 0.04, z + 0.13, { emissive: [0x35d08f, 0x35d08f, 0xffd23f, 0x220000][i], emissiveIntensity: 0.6 }))); };
const HUM = ['Technicien', '1,80 m, pour l\'échelle.'];

/* ---------- maquettes ---------- */
const MOD = {};
MOD.transfo = { t: 'Transformateur de puissance 225/90 kV', info: { cuve: ['Cuve', 'Remplie d\'huile minérale : l\'huile isole les parties sous tension et emporte la chaleur.'], noyau: ['Noyau magnétique', 'Tôles d\'acier feuilletées : il canalise le flux magnétique d\'un enroulement à l\'autre.'], bt: ['Enroulement BT (90 kV)', 'Au plus près du noyau, en cuivre. Moins de spires, plus de courant.'], ht: ['Enroulement HT (225 kV)', 'Autour de l\'enroulement BT. Plus de spires, moins de courant. Découpé ici pour voir dedans.'], trht: ['Traversées 225 kV', 'Elles font sortir le conducteur à travers le couvercle en l\'isolant de la cuve, qui est à la terre.'], trbt: ['Traversées 90 kV', 'Plus courtes : la tension à isoler est plus faible.'], cons: ['Conservateur', 'Réservoir d\'expansion : l\'huile se dilate en chauffant, il absorbe la variation de volume.'], buch: ['Relais Buchholz', 'Sur le tuyau du conservateur : il capte les gaz d\'un défaut interne, donne l\'alarme puis déclenche.'], rad: ['Radiateurs', 'L\'huile chaude y circule et cède sa chaleur à l\'air.'], vent: ['Ventilateurs', 'Ils démarrent quand la charge augmente : refroidissement forcé (ONAF).'], reg: ['Régleur en charge', 'Il change de prise sur l\'enroulement pour ajuster la tension, sans couper le courant.'], cmd: ['Commande du régleur', 'Moteur et automatisme qui manœuvrent le régleur, sur ordre du régulateur de tension.'], hum: HUM },
  build(THREE, K, part) { tfo(K, part); part('hum').add(K.human(-5.2, 1.6, 0.6)); return { center: [0, 3, 0], dist: 17, inner: { shell: ['cuve', 'rad'], hide: [], t: 'Voir l\'intérieur' } }; } };
MOD.gis = { t: 'Travée GIS double barre', info: { b1: ['Jeu de barres 1', 'Enveloppe métallique à la terre remplie de SF6 ; à l\'intérieur, les conducteurs des 3 phases. Il continue vers les autres travées.'], b2: ['Jeu de barres 2', 'Le second jeu de barres du schéma double barre.'], sa: ['Sectionneurs d\'aiguillage', 'Un vers chaque barre : on choisit sur quelle barre se raccorde la travée.'], dj: ['Disjoncteur', 'La chambre de coupure dans le SF6. C\'est lui qui coupe les courants de court-circuit.'], cmd: ['Commande du disjoncteur', 'Mécanisme à ressorts : il stocke l\'énergie pour ouvrir en quelques dizaines de ms.'], tc: ['Transformateurs de courant', 'Des tores autour du conducteur : ils donnent l\'image du courant aux protections et aux compteurs.'], sl: ['Sectionneur de ligne et de terre', 'Isole la travée côté ligne et la met à la terre pour travailler. Le boîtier vert commande la mise à la terre.'], tt: ['Transformateur de tension', 'Donne l\'image de la tension (100 V) aux protections et aux mesures.'], tr: ['Traversée SF6/air', 'Sortie vers la ligne aérienne. Ailleurs, la sortie peut être un câble souterrain.'], lcc: ['Armoire de commande locale', 'Commande de proximité de la travée, verrouillages, souvent les IED de protection et de contrôle.'], cond: ['Conducteur', 'Le chemin du courant à l\'intérieur des enveloppes (une phase représentée).'], hum: HUM },
  build(THREE, K, part, api, dx = 0) {
    part('sol', true).add(K.box(4, 0.1, 7.2, 0x44514f, dx, 0.05, 0.4)); gisBay(K, part, dx);
    part('lcc').add(K.box(0.9, 2.0, 0.6, COL.cab, dx + 1.4, 1.1, 0.5), K.box(0.02, 1.6, 0.42, 0x23313a, dx + 1.86, 1.15, 0.5)); [0.4, 0.8, 1.2, 1.6].forEach(y => part('lcc').add(K.box(0.03, 0.12, 0.3, 0x35d08f, dx + 1.88, y, 0.5)));
    const cu = part('cond'), C2 = COL.cu, r = 0.07;
    cu.add(K.cyl(r, r, 3.2, C2, dx, 0.75, -2.4, 'x'), K.cyl(r, r, 3.2, C2, dx, 0.75, -1.4, 'x'), K.seg([dx, 0.75, -2.4], [dx, 2.6, -2.4], r, C2), K.seg([dx, 0.75, -1.4], [dx, 1.65, -1.4], r, C2), K.seg([dx, 1.95, -1.4], [dx, 2.6, -1.4], r, C2), K.seg([dx, 2.6, -2.4], [dx, 2.6, 0], r, C2), K.seg([dx, 2.6, 0], [dx, 1.85, 0], r * 1.6, C2), K.seg([dx, 1.6, 0], [dx, 0.9, 0], r * 1.6, C2), K.seg([dx, 0.9, 0], [dx, 0.9, 3.6], r, C2), K.seg([dx, 0.9, 3.6], [dx, 4.9, 3.6], r, C2));
    part('hum').add(K.human(dx - 2.2, 2.2, 0.6));
    return { center: [dx, 1.9, 0.6], dist: 11, inner: { shell: ['b1', 'b2', 'sa', 'dj', 'tc', 'sl', 'tt', 'tr'], hide: ['cond'], t: 'Voir à travers les enveloppes' }, path: ['b1', 'sa', 'dj', 'tc', 'sl', 'tr'] };
  } };
MOD.ais = { t: 'Travée AIS à l\'air libre', info: { b1: ['Jeux de barres', 'Tubes nus, isolés par l\'air, portés par des isolateurs en porcelaine.'], sa: ['Sectionneurs d\'aiguillage', 'Lame visible : on voit d\'un coup d\'œil si le circuit est ouvert.'], dj: ['Disjoncteur', 'Un pôle par phase, chambre de coupure en haut de colonne isolante.'], tc: ['Transformateurs de courant', 'Un par phase, sur colonne isolante.'], sl: ['Sectionneur de ligne et de terre', 'Le bras vert met la ligne à la terre.'], tt: ['Transformateurs de tension', 'Un par phase.'], pf: ['Parafoudres', 'Ils protègent l\'entrée du poste contre la foudre venant de la ligne.'], po: ['Portique d\'arrivée', 'La ligne aérienne arrive sur ce portique en acier.'], malt: ['Mise à la terre portative (MALT-CC)', 'Trois pinces sur les phases, reliées entre elles et à la terre : la dernière étape de la consignation.'], hum: HUM },
  build(THREE, K, part, api, dx = 0) {
    const S = COL.steel, X = [-4, 0, 4], g = id => part(id);
    const bb = g('b1'); [-21, -16].forEach(z => X.forEach((x, i) => bb.add(K.cyl(0.09, 0.09, 18, COL.alu, dx, 9.2, z - 1.4 + i * 1.4, 'x')))); [-8, 8].forEach(x => [-21, -16].forEach(z => { bb.add(K.box(0.5, 6.5, 0.5, S, dx + x, 3.25, z)); bb.add(K.ins(2.2, 0.22, COL.por, dx + x, 6.5, z)); }));
    const sa = g('sa'); X.forEach(x => { sup(K, sa, dx + x, -12); sa.add(K.ins(2.4, 0.2, COL.por, dx + x - 0.8, 2.6, -12), K.ins(2.4, 0.2, COL.por, dx + x + 0.8, 2.6, -12), K.box(1.9, 0.1, 0.12, COL.alu, dx + x, 5.1, -12)); sa.add(K.seg([dx + x, 9.2, -16 - 1.4 + (x / 4 + 1) * 1.4], [dx + x, 5.1, -12], 0.04, COL.alu)); });
    const dj = g('dj'); X.forEach(x => { aisCB(K, dj, dx + x, -6); dj.add(K.box(0.6, 0.9, 0.6, 0x5b656a, dx + x, 1.0, -5.4)); dj.add(K.seg([dx + x, 5.1, -12], [dx + x, 5.0, -6.8], 0.04, COL.alu)); });
    const tc = g('tc'); X.forEach(x => { aisCT(K, tc, dx + x, 0); tc.add(K.seg([dx + x, 5.0, -5.2], [dx + x, 5.6, 0], 0.04, COL.alu)); });
    const sl = g('sl'); X.forEach(x => { aisDS(K, sl, dx + x, 5.2, 6.8); sl.add(K.box(0.08, 1.6, 0.08, 0x46a06f, dx + x + 0.5, 3.4, 6.8)); sl.add(K.seg([dx + x, 5.6, 0], [dx + x, 5.4, 5.2], 0.04, COL.alu)); });
    const tt = g('tt'); X.forEach(x => { aisVT(K, tt, dx + x, 11); tt.add(K.seg([dx + x, 5.4, 6.8], [dx + x, 6.0, 11], 0.04, COL.alu)); });
    const pf = g('pf'); X.forEach(x => { aisSA(K, pf, dx + x, 15); pf.add(K.seg([dx + x, 6.0, 11], [dx + x, 5.2, 15], 0.04, COL.alu)); });
    const po = g('po'); [-8, 8].forEach(x => po.add(K.box(0.7, 14, 0.7, S, dx + x, 7, 19))); po.add(K.box(17, 0.7, 0.7, S, dx, 13.6, 19)); X.forEach(x => { po.add(K.ins(1.6, 0.16, COL.comp, dx + x, 11.6, 19)); po.add(K.seg([dx + x, 11.6, 19], [dx + x, 5.2, 15], 0.04, COL.alu)); po.add(K.sag([dx + x, 11.6, 19], [dx + x, 13, 40], 0.6, 0.05, COL.alu)); });
    part('sol', true).add(K.ground(22, 60, COL.grav, dx, 8));
    const ml = g('malt'); ml.visible = false; X.forEach(x => { ml.add(K.box(0.18, 0.25, 0.18, COL.al, dx + x, 5.25, 8.6)); ml.add(K.sag([dx + x, 5.2, 8.6], [dx + x * 0.3, 0.3, 9.4], 0.4, 0.035, 0x2a8a3a, { metalness: 0.2 })); }); ml.add(K.box(0.4, 0.15, 0.25, COL.al, dx, 0.1, 9.4));
    part('hum').add(K.human(dx + 6, -3, 0.6));
    return { center: [dx, 4, 0], dist: 52, actions: [{ id: 'malt', t: 'Poser la MALT-CC', run: () => { ml.visible = !ml.visible; api.btn('malt', ml.visible ? 'Retirer la MALT-CC' : 'Poser la MALT-CC'); api.pick(ml.visible ? 'malt' : null); return ml.visible ? '<b>MALT-CC posée</b> : les trois phases sont reliées entre elles et à la terre, au plus près de la zone de travail.' : 'MALT-CC retirée.'; } }] };
  } };
MOD.compare = { t: 'Même fonction, deux technologies : AIS (à droite) et GIS (à gauche), à la même échelle', info: { b1: ['Jeux de barres', 'À droite, des tubes nus isolés par l\'air ; à gauche, sous enveloppe métallique remplie de SF6.'], b2: ['Second jeu de barres (GIS)', 'Le schéma double barre, en version blindée.'], sa: ['Sectionneurs d\'aiguillage', 'Lame visible à l\'air libre, ou enfermée dans le SF6.'], dj: ['Disjoncteurs', 'Trois pôles sur colonnes isolantes, ou une chambre de coupure sous enveloppe.'], tc: ['Transformateurs de courant', 'Trois colonnes à l\'air libre, ou de simples tores autour du conducteur.'], sl: ['Sectionneurs de ligne et de terre', 'Même fonction dans les deux technologies.'], tt: ['Transformateurs de tension', 'Même fonction dans les deux technologies.'], pf: ['Parafoudres', 'Ils protègent l\'entrée du poste contre la foudre venant de la ligne.'], po: ['Portique d\'arrivée', 'La ligne aérienne arrive sur ce portique en acier.'], tr: ['Traversée SF6/air', 'La sortie de la travée GIS vers la ligne.'], cmd: ['Commande du disjoncteur', 'Mécanisme à ressorts.'], lcc: ['Armoire de commande locale', 'Commande de proximité de la travée GIS.'], hum: ['Techniciens', '1,80 m : comparez la taille des deux travées.'] },
  build(THREE, K, part, api) { MOD.ais.build(THREE, K, part, api, 6); MOD.gis.build(THREE, K, part, api, -14); part('cond').visible = false; part('malt').visible = false; return { center: [-3, 3, 0], dist: 62, lab: false, tags: [['Travée AIS', [6, 16, 0]], ['Travée GIS', [-14, 6.5, 0.6]]] }; } };

MOD.poste = { t: 'Poste AIS 225 kV en double barre : 2 lignes, 2 transformateurs et un couplage',
  info: { b1: ['Jeu de barres 1', 'Trois tubes d\'aluminium, un par phase, portés par des isolateurs. En corail : la barre 1 et les départs qui y sont raccordés.'], b2: ['Jeu de barres 2', 'Le second jeu de barres. En bleu : la barre 2 et ses départs.'], sa: ['Sectionneurs pantographes', 'Sous chaque phase de chaque barre, un bras se déplie jusqu\'au tube (fermé) ou se replie (ouvert) : c\'est l\'aiguillage, visible de loin.'], l1: ['Travée ligne L1', 'Disjoncteur, TC, sectionneur de ligne et de terre, TT, parafoudres, puis le portique et la ligne.'], l2: ['Travée ligne L2', 'Même constitution que L1.'], cp: ['Travée de couplage', 'Un disjoncteur entre la barre 1 et la barre 2 : il relie ou sépare les deux barres.'], t1: ['Travée transformateur T1', 'Disjoncteur, TC et parafoudres côté 225 kV du transformateur 1.'], t2: ['Travée transformateur T2', 'Même constitution que T1.'], tfo: ['Transformateurs 225/90 kV', 'Ils alimentent le poste 90 kV (non représenté).'], po: ['Portiques d\'arrivée', 'Les lignes aériennes s\'y accrochent avant d\'entrer dans le poste.'], py: ['Pylône double terne', 'Il porte les deux lignes, L1 à gauche et L2 à droite.'], bat: ['Bâtiment de commande', 'Protections, contrôle-commande, SCADA, télécoms, batteries et services auxiliaires.'], clo: ['Clôture', 'Le poste est un lieu fermé, accessible aux seules personnes autorisées.'], hum: HUM },
  build(THREE, K, part, api) {
    const P = 3.5, DX = [-P, 0, P], B1 = [-8, -5, -2], B2 = [2, 5, 8], HB = 9.5, HC = 6.3, BAYS = [['l1', -26, 'L'], ['l2', -13, 'L'], ['cp', 0, 'C'], ['t1', 13, 'T'], ['t2', 26, 'T']];
    part('sol', true).add(K.ground(112, 132, COL.grav, 4, -16), K.box(6, 0.12, 132, 0x3a4240, 40, 0, -16, { roughness: 1 }));
    const CB = {}, PT = {}, C = { b1: [], b2: [] }, F = {};
    [['b1', B1], ['b2', B2]].forEach(([id, Z]) => { const g = part(id); Z.forEach(z => { const m = K.cyl(0.13, 0.13, 66, COL.hv, 0, HB, z, 'x', { metalness: 0.5 }); g.add(m); C[id].push(m); [-33, -6.5, 6.5, 33].forEach(x => { sup(K, g, x, z, 7.1); g.add(K.ins(2.3, 0.2, COL.por, x, 7.1, z)); }); }); });
    BAYS.forEach(([id, X, ty]) => {
      const g = part(id), sa = part('sa'); F[id] = { a: [], b: [] }; PT[id] = {};
      DX.forEach((d, i) => { const x = X + d; PT[id]['b1' + i] = panto(K, sa, x, B1[i], HB); PT[id]['b2' + i] = panto(K, sa, x, B2[i], HB); });
      if (ty === 'C') { DX.forEach((d, i) => { const x = X + d; aisCB(K, g, x, 0, 'z', HC); F[id].a.push(K.seg([x, HC, B1[i]], [x, HC, -0.8], 0.06, COL.hv)); F[id].b.push(K.seg([x, HC, 0.8], [x, HC, B2[i]], 0.06, COL.mv)); }); g.add(...F[id].a, ...F[id].b); g.add(K.box(0.6, 0.9, 0.6, 0x5b656a, X, 1.0, 0.8)); CB[id] = K.ring(0.34, 0.06, COL.red, X, HC - 0.6, 0, 'z'); g.add(CB[id]); return; }
      const s = ty === 'L' ? -1 : 1, zc = s * 13;
      DX.forEach(d => { const x = X + d; F[id].a.push(K.seg([x, HC, B1[0]], [x, HC, B2[2]], 0.06, COL.hv)); F[id].a.push(K.seg([x, HC, s < 0 ? B1[0] : B2[2]], [x, HC, zc - s * 0.8], 0.06, COL.hv)); aisCB(K, g, x, zc, 'z', HC); });
      g.add(K.box(0.6, 0.9, 0.6, 0x5b656a, X, 1.0, zc - s * 0.8)); CB[id] = K.ring(0.34, 0.06, COL.red, X, HC - 0.6, zc, 'z'); g.add(CB[id]);
      if (ty === 'L') {
        DX.forEach(d => { const x = X + d; aisCT(K, g, x, -18); aisDS(K, g, x, -22.5, -24.5); g.add(K.box(0.08, 1.5, 0.08, 0x46a06f, x + 0.45, 3.4, -24.5)); aisVT(K, g, x, -29); aisSA(K, g, x, -33);
          F[id].b.push(K.seg([x, HC, zc - 0.8 * s], [x, HC, -36.4], 0.06, COL.hv)); [[-18, 5.85], [-23.5, 5.45], [-29, 6.0], [-33, 5.25]].forEach(([z, y]) => g.add(K.seg([x, HC, z], [x, y, z], 0.03, COL.alu))); });
        const po = part('po'); [-6.5, 6.5].forEach(o => po.add(K.box(0.6, 14, 0.6, COL.steel, X + o, 7, -38))); po.add(K.box(13.6, 0.6, 0.6, COL.steel, X, 13.7, -38)); DX.forEach(d => { po.add(K.ins(1.6, 0.15, COL.comp, X + d, 11.8, -38)); F[id].b.push(K.seg([X + d, HC, -36.4], [X + d, 11.8, -38], 0.05, COL.hv)); });
      } else {
        DX.forEach((d, i) => { const x = X + d; aisCT(K, g, x, 18); aisSA(K, g, x, 22); F[id].b.push(K.seg([x, HC, zc + 0.8], [x, HC, 24], 0.06, COL.hv)); F[id].b.push(K.seg([x, HC, 24], [X + (i - 1) * 2.2, 7.0, 31.3], 0.05, COL.hv)); [[18, 5.85], [22, 5.6]].forEach(([z, y]) => g.add(K.seg([x, HC, z], [x, y, z], 0.03, COL.alu))); });
        tfo(K, () => part('tfo'), X, 32); part('tfo').add(K.box(0.6, 3, 8, 0x3a4240, X, 1.5, 38.5));
      }
      g.add(...F[id].a, ...F[id].b);
    });
    const py = part('py'), PX = -19.5, PZ = -88; py.add(K.tower(PX, PZ, 30, 6, 2.2, COL.steel, 7)); py.add(K.seg([PX, 30, PZ], [PX, 36, PZ], 0.12, COL.steel));
    [23, 27, 31].forEach((y, i) => py.add(K.box([5, 6, 5][i] * 2 + 2.2, 0.35, 0.5, COL.steel, PX, y, PZ)));
    [['l1', -1, -26], ['l2', 1, -13]].forEach(([id, sd, X]) => { [23, 27, 31].forEach((y, i) => { const tip = PX + sd * ([5, 6, 5][i] + 1.1); py.add(K.ins(2.2, 0.14, COL.comp, tip, y - 2.4, PZ)); const m = K.sag([X + DX[i], 11.8, -38], [tip, y - 2.4, PZ], 2.2, 0.05, COL.hv); F[id].b.push(m); part(id).add(m); }); });
    part('bat').add(K.box(18, 5, 12, 0xe7e2d6, 50, 2.5, -4), K.box(18.6, 0.4, 12.6, 0x8e8a80, 50, 5.2, -4), K.box(1.4, 2.4, 0.1, 0x6b4f3a, 45, 1.2, 2.05), K.box(10, 1.0, 0.1, 0x9fc4dc, 52, 3.2, 2.05, { metalness: 0.4, roughness: 0.2 }));
    const clo = part('clo'); [[4, -68, 108, 0], [4, 48, 108, 0], [-50, -10, 116, 1], [58, -10, 116, 1]].forEach(([x, z, l, r]) => clo.add(K.box(r ? 0.06 : l, 2.4, r ? l : 0.06, 0x9aa4a8, x, 1.2, z, { transparent: true, opacity: 0.35 })));
    part('hum').add(K.human(-21, -11, 0.5));
    const st = { on: { l1: 'b1', t1: 'b1', l2: 'b2', t2: 'b2' }, cb: { l1: 1, l2: 1, cp: 1, t1: 1, t2: 1 }, bus: { b1: 1, b2: 1 }, busy: false };
    const HEX = { b1: COL.hv, b2: COL.mv, both: COL.vio || 0xc792ff, off: 0x6b7479 };
    const paint = () => {
      ['b1', 'b2'].forEach(b => C[b].forEach(m => m.material.color.setHex(st.bus[b] ? HEX[b] : HEX.off)));
      ['l1', 'l2', 't1', 't2'].forEach(id => { const b = st.on[id], live = b === 'both' ? (st.bus.b1 || st.bus.b2) : !!(b && st.bus[b]), c = b === 'both' ? 0xc792ff : HEX[b]; F[id].a.forEach(m => m.material.color.setHex(live ? c : HEX.off)); F[id].b.forEach(m => m.material.color.setHex(live && st.cb[id] ? c : HEX.off)); CB[id].material.color.setHex(st.cb[id] ? COL.red : COL.green); });
      F.cp.a.forEach(m => m.material.color.setHex(st.bus.b1 ? HEX.b1 : HEX.off)); F.cp.b.forEach(m => m.material.color.setHex(st.bus.b2 ? HEX.b2 : HEX.off)); CB.cp.material.color.setHex(st.cb.cp ? COL.red : COL.green); api.req();
    };
    const pos = () => { ['l1', 'l2', 't1', 't2'].forEach(id => [0, 1, 2].forEach(i => { PT[id]['b1' + i].t = st.on[id] === 'b1' || st.on[id] === 'both' ? 1 : 0; PT[id]['b2' + i].t = st.on[id] === 'b2' || st.on[id] === 'both' ? 1 : 0; })); [0, 1, 2].forEach(i => { PT.cp['b1' + i].t = 1; PT.cp['b2' + i].t = 1; }); };
    pos(); Object.values(PT).forEach(o => Object.values(o).forEach(p => { p.k = p.t; p.set(p.k); })); paint();
    let tm = null; const steps = (L, done) => { st.busy = true; let i = 0; const f = () => { if (i >= L.length) { st.busy = false; if (done) done(); return; } const [msg, fn] = L[i++]; fn(); pos(); paint(); api.say(msg); api.req(); tm = window.U.clk.after(2600, f); }; f(); };
    return { center: [0, 3, -20], dist: 108, th: 1.3, ph: 0.95, lab: true, stop: () => tm && tm(),
      tags: [['Barre 1', [-36, 11, -5], 'b1'], ['Barre 2', [-36, 11, 5], 'b2'], ['L1', [-26, 16, -38], 'l1'], ['L2', [-13, 16, -38], 'l2'], ['Couplage', [0, 8.5, 0], 'cp'], ['T1', [13, 9, 32], 't1'], ['T2', [26, 9, 32], 't2'], ['Bâtiment de commande', [50, 7, -4], 'bat'], ['Pylône double terne', [-19.5, 38, -88], 'py']],
      actions: [
        { id: 'tr', t: 'Transférer L1 sur la barre 2', run: () => { if (st.busy) return ''; if (!st.bus.b1 || !st.bus.b2) return 'Rétablissez d\'abord le poste.'; const to = st.on.l1 === 'b1' ? 'b2' : 'b1', from = st.on.l1, n = b => b === 'b1' ? 1 : 2;
          steps([['<b>1. Le couplage est fermé</b> (anneau rouge) : les deux barres sont reliées, au même potentiel. C\'est la condition pour transférer sans coupure.', () => { st.cb.cp = 1; }], [`<b>2. On ferme les pantographes de L1 vers la barre ${n(to)}</b> : L1 est un instant raccordée aux deux barres (en violet). Pas d'arc : les deux barres sont au même potentiel.`, () => { st.on.l1 = 'both'; }], [`<b>3. On ouvre les pantographes vers la barre ${n(from)}</b> : L1 est maintenant sur la barre ${n(to)}, sans que ses clients aient vu la moindre coupure.`, () => { st.on.l1 = to; }]], () => api.btn('tr', `Transférer L1 sur la barre ${n(from)}`)); return ''; } },
        { id: 'df', t: 'Défaut sur la barre 1', run: () => { if (st.busy) return ''; const lost = ['l1', 'l2', 't1', 't2'].filter(id => st.on[id] === 'b1'); st.bus.b1 = 0; lost.forEach(id => { st.cb[id] = 0; }); st.cb.cp = 0; paint(); return `<b>Défaut sur la barre 1</b> : la protection de barres 87BB ouvre en quelques dizaines de ms les disjoncteurs des départs raccordés à la barre 1 (${lost.map(x => x.toUpperCase()).join(', ') || 'aucun'}) et le couplage (anneaux verts = ouverts). Les départs de la barre 2 restent en service.`; } },
        { id: 'rz', t: 'Rétablir', run: () => { if (st.busy) return ''; Object.assign(st.on, { l1: 'b1', t1: 'b1', l2: 'b2', t2: 'b2' }); Object.keys(st.cb).forEach(k => { st.cb[k] = 1; }); st.bus.b1 = 1; st.bus.b2 = 1; pos(); paint(); api.btn('tr', 'Transférer L1 sur la barre 2'); return 'Poste rétabli : L1 et T1 sur la barre 1 (corail), L2 et T2 sur la barre 2 (bleu), couplage fermé (anneau rouge = fermé).'; } }],
      tick: dt => { let mv = false; Object.values(PT).forEach(o => Object.values(o).forEach(p => { if (Math.abs(p.k - p.t) > 0.001) { p.k += Math.sign(p.t - p.k) * Math.min(Math.abs(p.t - p.k), dt * 0.9); p.set(p.k); mv = true; } })); return mv; } };
  } };

MOD.gis9 = { t: 'Poste GIS 225 kV dans son bâtiment : 9 travées en double barre (exemple de disposition)',
  info: { b1: ['Jeu de barres 1', 'Il court tout le long du poste, sous enveloppe métallique.'], b2: ['Jeu de barres 2', 'Parallèle au premier.'], tl: ['Travées lignes', 'Chacune : sectionneurs d\'aiguillage, disjoncteur, TC, sectionneur de ligne et de terre, TT, sortie par câble.'], tt: ['Travées transformateurs', 'Elles alimentent les transformateurs 225/90 kV par câble.'], cp: ['Travée de couplage', 'Le disjoncteur qui relie les deux barres.'], tvb: ['Travées TT de barres', 'Un transformateur de tension par barre, pour mesurer la tension de chaque barre.'], sa: ['Sectionneurs d\'aiguillage', 'Deux par travée, un vers chaque barre.'], lcc: ['Armoires de commande locale', 'Une par travée, face à l\'appareillage.'], pont: ['Pont roulant', 'Pour lever et remplacer un module lors des travaux.'], bat: ['Bâtiment', 'Le GIS est presque toujours à l\'intérieur : abri, propreté, accès contrôlé.'], cab: ['Galerie des câbles', 'Sous le plancher : les câbles HT partent vers les lignes et les transformateurs.'], hum: HUM },
  build(THREE, K, part) {
    const B = [['tl', 'Ligne 1'], ['tl', 'Ligne 2'], ['tt', 'Transfo 1'], ['tvb', 'TT barre 1'], ['cp', 'Couplage'], ['tvb', 'TT barre 2'], ['tt', 'Transfo 2'], ['tl', 'Ligne 3'], ['tl', 'Ligne 4']], pitch = 3.2, x0 = -(B.length - 1) * pitch / 2, W = B.length * pitch + 4, tags = [];
    B.forEach(([ty, nm], i) => { const dx = x0 + i * pitch, map = n => n === 'b1' || n === 'b2' ? part(n) : n === 'sa' ? part('sa') : part(ty); gisBay(K, map, dx, { len: pitch, type: ty === 'cp' ? 'cp' : ty === 'tvb' ? 'vt' : '', out: 'cable' }); if (ty !== 'tvb') part('lcc').add(K.box(0.9, 2.0, 0.6, COL.cab, dx, 1.0, 5.2), K.box(0.6, 1.5, 0.02, 0x23313a, dx, 1.1, 4.89)); tags.push([nm, [dx, ty === 'tvb' ? 4.6 : 3.9, ty === 'tvb' ? -1.9 : 0.2], ty]); });
    const bt = part('bat'); bt.add(K.box(W, 0.3, 11, 0xb9bdb8, 0, -0.15, 1.2), K.box(W, 8, 0.25, 0xd9d5cc, 0, 4, -4.4, { transparent: true, opacity: 0.55 }), K.box(0.25, 8, 11, 0xd9d5cc, -W / 2, 4, 1.2, { transparent: true, opacity: 0.35 }), K.box(0.25, 8, 11, 0xd9d5cc, W / 2, 4, 1.2, { transparent: true, opacity: 0.35 }));
    part('pont').add(K.box(W, 0.3, 0.3, COL.steel, 0, 7.2, -4.0), K.box(W, 0.3, 0.3, COL.steel, 0, 7.2, 6.4), K.box(0.5, 0.45, 10.6, 0xe3b21d, 3, 7.0, 1.2), K.box(0.8, 0.5, 0.8, 0x5b656a, 3, 6.6, 1.0), K.cyl(0.03, 0.03, 2.2, 0x222222, 3, 5.3, 1.0));
    const cb = part('cab'); cb.add(K.box(W, 2.6, 11, 0x5d6662, 0, -1.6, 1.2, { transparent: true, opacity: 0.25 })); B.forEach(([ty], i) => { if (ty === 'tl' || ty === 'tt') cb.add(K.seg([x0 + i * pitch, -3, 3.35], [x0 + i * pitch, -3, 7.5], 0.12, 0x1b1b1b)); });
    part('hum').add(K.human(x0 + 3 * pitch + 1.2, 6.2, 2.6));
    return { center: [0, 2, 1], dist: 34, th: 0.55, ph: 1.05, lab: true, tags, inner: { shell: ['b1', 'b2', 'sa', 'tl', 'tt', 'cp', 'tvb'], hide: [], t: 'Rendre les enveloppes transparentes' } };
  } };

MOD.pylone = { t: 'Ligne aérienne 225 kV : pylônes double terne',
  info: { fut: ['Fût en treillis', 'Cornières d\'acier boulonnées : léger, résistant au vent, facile à monter.'], cons: ['Consoles (bras)', 'Elles écartent les conducteurs du fût : à 225 kV, il faut plusieurs mètres d\'air.'], ch: ['Chaînes d\'isolateurs', 'Elles portent les conducteurs et les isolent du pylône, qui est à la terre.'], c1: ['Terne 1 (circuit 1)', 'Trois conducteurs, un par phase : une ligne triphasée complète.'], c2: ['Terne 2 (circuit 2)', 'Une seconde ligne triphasée sur les mêmes pylônes : c\'est le « double terne ».'], cg: ['Câble de garde', 'Au sommet, relié à la terre : il capte la foudre avant les conducteurs. Il contient souvent des fibres optiques (OPGW) pour les protections et la conduite.'], fd: ['Fondations', 'Massifs en béton sous chaque pied.'], pl: ['Plaque de danger et numéro', 'Chaque pylône est numéroté ; la plaque rappelle le danger de mort.'], hum: HUM },
  build(THREE, K, part) {
    const TW = [0, -70], arms = [[22, 5], [27, 6.2], [32, 5]];
    TW.forEach(z => { part('fut').add(K.tower(0, z, 34, 7, 2, COL.steel, 8)); part('fut').add(K.seg([0, 34, z], [0, 39, z], 0.15, COL.steel), K.seg([-1, 34, z], [0, 39, z], 0.07, COL.steel), K.seg([1, 34, z], [0, 39, z], 0.07, COL.steel));
      arms.forEach(([y, a]) => { part('cons').add(K.box(a * 2 + 2, 0.4, 0.6, COL.steel, 0, y, z)); [-1, 1].forEach(s => part('cons').add(K.seg([s * (a + 1), y, z], [s * 1, y + 2, z], 0.07, COL.steel))); });
      [[-3.5, -3.5], [3.5, -3.5], [3.5, 3.5], [-3.5, 3.5]].forEach(([x, dz]) => part('fd').add(K.box(1.4, 0.8, 1.4, COL.conc, x, 0.3, z + dz)));
      part('pl').add(K.box(0.5, 0.35, 0.04, COL.al, 0, 3, z + 2.6));
      arms.forEach(([y, a]) => [-1, 1].forEach(s => part('ch').add(K.ins(2.4, 0.15, COL.comp, s * (a + 0.7), y - 2.6, z, 12)))); });
    arms.forEach(([y, a]) => [-1, 1].forEach(s => { const x = s * (a + 0.7), yy = y - 2.6, g = part(s < 0 ? 'c1' : 'c2'); g.add(K.sag([x, yy, TW[0]], [x, yy, TW[1]], 3.2, 0.06, COL.alu), K.sag([x, yy, TW[0]], [x, yy - 1, 30], 2, 0.06, COL.alu), K.sag([x, yy, TW[1]], [x, yy - 1, -100], 2, 0.06, COL.alu)); }));
    part('cg').add(K.sag([0, 39, TW[0]], [0, 39, TW[1]], 2.4, 0.04, 0x9aa4a8), K.sag([0, 39, TW[0]], [0, 38, 30], 1.6, 0.04, 0x9aa4a8));
    part('sol', true).add(K.ground(60, 150, 0x4a5a45, 0, -35)); part('hum').add(K.human(3, 5, 0.4));
    return { center: [0, 18, -18], dist: 70, th: 0.9, ph: 1.15, lab: true, anchors: { c1: [-7, 26, -35], c2: [7, 26, -35], cg: [0, 38.5, -35], ch: [6.5, 20, 0], cons: [-6.6, 33, 0], hum: [3, 2.2, 5], pl: [0, 4, 2.6], fd: [3.5, 1.4, 3.5] } };
  } };

MOD.disj = { t: 'Disjoncteur 225 kV à l\'air libre, et sa chambre de coupure en coupe',
  info: { pole: ['Pôles', 'Un pôle par phase : trois colonnes identiques, commandées ensemble (ou séparément pour le réenclenchement monophasé).'], col: ['Colonnes isolantes', 'Elles portent la chambre à la bonne hauteur et l\'isolent de la terre.'], ch: ['Chambres de coupure', 'En porcelaine ou composite, remplies de SF6 sous pression : c\'est là que l\'arc est coupé.'], cmd: ['Commande à ressorts', 'Le moteur réarme un ressort ; une bobine libère l\'énergie pour ouvrir ou fermer en quelques dizaines de ms.'], tr: ['Tringlerie', 'Elle transmet le mouvement de la commande aux trois pôles.'], dens: ['Densimètres SF6', 'Ils surveillent la quantité de gaz : alarme, puis blocage si le SF6 manque.'], ind: ['Indicateur de position', 'Rouge = fermé, vert = ouvert, sur de nombreux appareils : visible du sol.'], env: ['Enveloppe (en coupe)', 'Coupée pour voir l\'intérieur de la chambre.'], cf: ['Contact fixe', 'Relié à la borne haute.'], cm: ['Contact mobile', 'Tiré vers le bas par la commande à l\'ouverture.'], buse: ['Buse de soufflage', 'Elle canalise le jet de SF6 sur l\'arc.'], arc: ['Arc électrique', 'Il apparaît à la séparation des contacts et s\'éteint au passage du courant par zéro.'], hum: HUM },
  build(THREE, K, part, api) {
    const X = [-3.5, 0, 3.5]; let k = 1, t = 1;
    X.forEach(x => { sup(K, part('pole'), x, 0, 2.6); part('col').add(K.ins(2.2, 0.26, COL.por, x, 2.6, 0)); part('ch').add(K.ins(2.0, 0.3, COL.por, x, 4.85, 0), K.box(0.5, 0.12, 0.3, COL.alu, x, 6.9, 0), K.box(0.5, 0.12, 0.3, COL.alu, x, 4.85, 0.35)); part('dens').add(K.cyl(0.12, 0.12, 0.06, 0xf4f4f4, x + 0.2, 2.2, 0.2, 'z')); });
    part('cmd').add(K.box(0.9, 1.4, 0.7, 0x7d8b91, 0, 1.0, 0.8), K.box(0.7, 1.1, 0.02, 0x5b656a, 0, 1.0, 1.16)); part('tr').add(K.seg([-3.5, 2.4, 0.2], [3.5, 2.4, 0.2], 0.05, 0x5b656a));
    const ind = K.box(0.25, 0.18, 0.03, COL.red, 0, 1.55, 1.17); part('ind').add(ind);
    const cx = 9, cy = 1.5, H = 4;
    part('sol', true).add(K.box(2.2, 0.3, 2.2, COL.conc, cx, 0.15, 0), K.ground(24, 8, COL.grav, 3, 0));
    part('env').add(K.cyl(0.9, 0.9, H, 0xb9c4c8, cx, cy + H / 2, 0, 'y', { side: THREE.DoubleSide, transparent: true, opacity: 0.35, depthWrite: false }, 32, [0, Math.PI * 1.4]), K.cyl(1.0, 1.0, 0.2, 0x9aa4a8, cx, cy, 0), K.cyl(1.0, 1.0, 0.2, 0x9aa4a8, cx, cy + H, 0));
    part('cf').add(K.cyl(0.16, 0.16, 1.3, COL.cu, cx, cy + 3.05, 0, 'y', { metalness: 0.6 }), K.cyl(0.32, 0.32, 0.12, COL.cu, cx, cy + 3.7, 0));
    const mv = new THREE.Group(); mv.add(K.cyl(0.12, 0.12, 1.6, COL.cu, 0, 0, 0, 'y', { metalness: 0.6 })); part('cm').add(mv);
    const bz = new THREE.Group(); bz.add(K.cyl(0.32, 0.22, 0.7, 0xf2eee2, 0, 0, 0, 'y', { roughness: 0.8 })); part('buse').add(bz);
    const rod = K.cyl(0.07, 0.07, 1.5, 0xe8d9a8, cx, cy + 0.85, 0); part('cm').add(rod);
    const arcM = K.cyl(0.07, 0.11, 1, COL.al, cx, 0, 0, 'y', { emissive: 0xffc400, emissiveIntensity: 1.2 }); arcM.userData.keepE = true; arcM.visible = false; part('arc').add(arcM);
    const set = () => { const dy = (1 - k) * 0.9; mv.position.set(cx, cy + 1.65 - dy, 0); bz.position.set(cx, cy + 2.45 - dy, 0); rod.position.y = cy + 0.75 - dy; arcM.visible = k < 0.98 && k > 0.35 && t === 0; arcM.scale.y = Math.max(0.05, dy * 1.1); arcM.position.y = cy + 2.42 - dy / 2; };
    set(); part('hum').add(K.human(-6, 2, 0.5));
    return { center: [3, 3.2, 0], dist: 18, th: 0.35, ph: 1.15, lab: true, only: ['ch', 'col', 'cmd', 'env', 'cf', 'cm', 'buse', 'arc'], anchors: { env: [cx - 1.3, cy + H, 0], cf: [cx + 0.9, cy + 3.2, 0.6], cm: [cx + 0.9, cy + 1.2, 0.6], buse: [cx + 1.1, cy + 2.2, 0.6], arc: [cx - 1, cy + 2.2, 0.6] },
      actions: [{ id: 'op', t: 'Ouvrir le disjoncteur', run: () => { t = t ? 0 : 1; api.btn('op', t ? 'Ouvrir le disjoncteur' : 'Fermer le disjoncteur'); ind.material.color.setHex(t ? COL.red : COL.green); return t ? 'Fermeture : le contact mobile remonte et vient s\'emmancher dans le contact fixe.' : 'Ouverture : la commande tire le contact mobile vers le bas. <b>Un arc apparaît entre les contacts</b>, la buse dirige le SF6 sur lui, et il s\'éteint au passage du courant par zéro.'; } }],
      tick: dt => { if (Math.abs(k - t) < 0.001) { if (arcM.visible) { arcM.visible = false; return true; } return false; } k += Math.sign(t - k) * Math.min(Math.abs(t - k), dt * (t ? 1.2 : 0.7)); set(); return true; } };
  } };

MOD.sect = { t: 'Trois sectionneurs à l\'air libre : rotation centrale, pantographe, sectionneur de terre',
  info: { rc: ['Sectionneur à rotation centrale', 'Les deux colonnes tournent d\'un quart de tour : les bras se séparent au milieu. Très répandu sur les travées.'], pt: ['Sectionneur pantographe', 'Le bras se déplie verticalement jusqu\'au conducteur du dessus : utilisé sous les jeux de barres.'], st: ['Sectionneur de terre', 'Une lame qui se lève et vient pincer le conducteur : elle le relie à la terre.'], cmd: ['Commandes motorisées', 'Un moteur manœuvre le sectionneur, à distance ou sur place ; une manivelle permet le secours.'], con: ['Conducteurs', 'Les tubes ou câbles du poste, sous tension en service.'], hum: HUM },
  build(THREE, K, part, api) {
    const rc = part('rc'); [-1.3, 1.3].forEach(z => sup(K, rc, -7, z, 2.6)); rc.add(K.box(0.3, 0.2, 3.4, COL.steel, -7, 2.7, 0));
    const cols = [-1.3, 1.3].map((z, i) => { const g = new THREE.Group(); g.add(K.ins(2.3, 0.2, COL.por, 0, 0, 0)); g.add(K.box(0.1, 0.1, 1.25, COL.alu, 0, 2.4, (i ? -1 : 1) * 0.62, { metalness: 0.6 })); g.position.set(-7, 2.8, z); rc.add(g); return g; });
    part('con').add(K.seg([-7, 5.3, -3.5], [-7, 5.3, -1.3], 0.06, COL.alu), K.seg([-7, 5.3, 1.3], [-7, 5.3, 3.5], 0.06, COL.alu));
    const pa = panto(K, part('pt'), 0, 0, 8.2); part('con').add(K.cyl(0.1, 0.1, 6, COL.alu, 0, 8.25, 0, 'x'));
    const st = part('st'); [-1.6, 1.6].forEach(z => { sup(K, st, 7, z, 2.6); st.add(K.ins(2.3, 0.2, COL.por, 7, 2.6, z)); }); part('con').add(K.cyl(0.08, 0.08, 5, COL.alu, 7, 4.95, 0, 'z')); st.add(K.box(0.18, 0.25, 0.25, COL.alu, 7, 4.75, 0));
    const blade = new THREE.Group(); blade.add(K.box(0.07, 2.2, 0.07, 0x46a06f, 0, 1.1, 0)); blade.position.set(7.6, 2.6, 0); st.add(blade, K.box(0.2, 0.2, 0.3, COL.steel, 7.6, 2.5, 0), K.seg([7.6, 2.5, 0], [7.6, 0.05, 0.8], 0.03, 0x2a8a3a));
    part('cmd').add(K.box(0.45, 0.6, 0.35, 0x5b656a, -7, 1.2, 0.5), K.box(0.45, 0.6, 0.35, 0x5b656a, 0.5, 1.2, 0.4), K.box(0.45, 0.6, 0.35, 0x46a06f, 7.6, 1.2, 0.5));
    part('sol', true).add(K.ground(26, 14)); part('hum').add(K.human(3.6, 3, 0.4));
    let a = 1, at = 1, e = 0, et = 0;
    const set = () => { cols[0].rotation.y = (1 - a) * Math.PI / 2; cols[1].rotation.y = -(1 - a) * Math.PI / 2; pa.set(a); blade.rotation.z = (1 - e) * 1.45; };
    set();
    return { center: [0, 3.6, 0], dist: 24, th: 0.5, ph: 1.15, lab: true, anchors: { rc: [-7, 6.3, 0], pt: [0, 9.3, 0], st: [7, 6.2, 0] },
      actions: [{ id: 's', t: 'Ouvrir les sectionneurs', run: () => { at = at ? 0 : 1; api.btn('s', at ? 'Ouvrir les sectionneurs' : 'Fermer les sectionneurs'); return at ? 'Fermeture : les bras se rejoignent. Toujours à vide : le disjoncteur est ouvert.' : 'Ouverture : on voit la coupure. <b>Toujours après l\'ouverture du disjoncteur</b> : un sectionneur ne coupe pas de courant.'; } },
        { id: 't', t: 'Fermer le sectionneur de terre', run: () => { et = et ? 0 : 1; api.btn('t', et ? 'Ouvrir le sectionneur de terre' : 'Fermer le sectionneur de terre'); return et ? 'La lame se lève et pince le conducteur : il est relié à la terre. Seulement après vérification d\'absence de tension ; l\'interverrouillage l\'interdit si le circuit peut être sous tension.' : 'Sectionneur de terre ouvert.'; } }],
      tick: dt => { let m = false; if (Math.abs(a - at) > 0.001) { a += Math.sign(at - a) * Math.min(Math.abs(at - a), dt * 0.6); m = true; } if (Math.abs(e - et) > 0.001) { e += Math.sign(et - e) * Math.min(Math.abs(et - e), dt * 0.6); m = true; } if (m) set(); return m; } };
  } };

MOD.mesure = { t: 'Transformateurs de mesure : TC et TT capacitif à l\'air libre, TC sous enveloppe GIS',
  info: { tci: ['TC : colonne isolante', 'Remplie d\'huile ou de gaz : elle isole la tête, à 225 kV, de la base reliée à la terre.'], tct: ['TC : tête', 'Elle contient les noyaux secondaires, enroulés autour du conducteur primaire.'], tcp: ['TC : primaire', 'Le conducteur de la ligne traverse la tête de P1 à P2 : c\'est le « primaire ».'], tcn: ['TC : noyaux secondaires', 'Plusieurs tores indépendants : un pour le comptage (bleu), plusieurs pour les protections (corail).'], tcb: ['TC : boîte à bornes', 'Les fils des secondaires y arrivent, puis partent vers les armoires de protection.'], ttc: ['TT capacitif : diviseur', 'Une pile de condensateurs divise la tension.'], ttb: ['TT capacitif : base', 'Un transformateur intermédiaire donne 100 V / √3 aux bornes secondaires.'], gtc: ['TC de GIS', 'Les tores sont enfilés autour du conducteur, dans l\'enveloppe.'], hum: HUM },
  build(THREE, K, part) {
    sup(K, part('tci'), -3, 0, 2.6); part('tci').add(K.ins(2.6, 0.32, COL.por, -3, 2.6, 0));
    part('tct').add(K.cyl(0.55, 0.55, 1.1, 0x9aa4a8, -3, 5.75, 0, 'x', { metalness: 0.5, side: THREE.DoubleSide }), K.box(0.22, 0.3, 0.12, COL.alu, -3.7, 5.75, 0), K.box(0.22, 0.3, 0.12, COL.alu, -2.3, 5.75, 0));
    part('tcp').add(K.cyl(0.07, 0.07, 1.6, COL.cu, -3, 5.75, 0, 'x'));
    [[-3.3, COL.mv], [-3.0, COL.hv], [-2.7, COL.hv]].forEach(([x, c]) => part('tcn').add(K.ring(0.26, 0.07, c, x, 5.75, 0, 'x')));
    part('tcn').add(K.seg([-3, 5.55, 0], [-3, 2.9, 0], 0.03, 0x222222)); part('tcb').add(K.box(0.5, 0.45, 0.3, 0x7d8b91, -3, 2.3, 0.35));
    part('ttb').add(K.box(1, 0.9, 0.8, 0x7d8b91, 3, 0.85, 0), K.box(0.4, 0.35, 0.05, 0x5b656a, 3, 0.85, 0.42), K.box(1.2, 0.4, 1, COL.conc, 3, 0.2, 0));
    part('ttc').add(K.ins(3.6, 0.3, COL.por, 3, 1.3, 0)); for (let i = 0; i < 9; i++) part('ttc').add(K.cyl(0.15, 0.15, 0.25, 0x2f5a8a, 3, 1.55 + i * 0.37, 0)); part('ttc').add(K.cyl(0.08, 0.08, 0.3, COL.alu, 3, 5.05, 0));
    part('gtc').add(K.cyl(0.42, 0.42, 2, COL.alu, 8, 1.2, 0, 'x', { metalness: 0.55, side: THREE.DoubleSide }), K.ring(0.46, 0.06, 0x9aa4a8, 7, 1.2, 0, 'x'), K.ring(0.46, 0.06, 0x9aa4a8, 9, 1.2, 0, 'x'), K.box(1.2, 0.7, 0.5, COL.steel, 8, 0.35, 0), K.cyl(0.06, 0.06, 2.2, COL.cu, 8, 1.2, 0, 'x'));
    [7.7, 8.0, 8.3].forEach((x, i) => part('gtc').add(K.ring(0.25, 0.06, i ? COL.hv : COL.mv, x, 1.2, 0, 'x')));
    part('sol', true).add(K.ground(18, 8, COL.grav, 2.5, 0)); part('hum').add(K.human(0, 2.4, 0.3));
    return { center: [2.5, 3.2, 0], dist: 17, th: 0.35, ph: 1.2, lab: true, only: ['tci', 'tct', 'tcb', 'ttc', 'ttb', 'gtc'], inner: { shell: ['tct', 'ttc', 'gtc'], hide: [], t: 'Voir l\'intérieur' }, anchors: { tci: [-3, 4.2, 0.4], tct: [-3, 6.55, 0], tcb: [-3, 2.6, 0.5], ttc: [3, 5.4, 0], ttb: [3, 1.5, 0.4], gtc: [8, 1.9, 0] } };
  } };

MOD.parafoudre = { t: 'Parafoudre 225 kV à oxyde de zinc',
  info: { cor: ['Colonne isolante', 'Une enveloppe composite à ailettes, en deux éléments empilés.'], zno: ['Pastilles d\'oxyde de zinc', 'Empilées dans la colonne : isolantes en service normal, très conductrices au-dessus d\'un seuil de tension.'], ann: ['Anneau de répartition', 'Il répartit la tension le long de la colonne.'], sup: ['Socle isolant', 'Il isole le parafoudre de la terre pour pouvoir mesurer le courant qui le traverse.'], cpt: ['Compteur de décharges', 'Il compte les écoulements de foudre et mesure le courant de fuite : un indicateur de vieillissement.'], ter: ['Liaison à la terre', 'Courte et directe vers le réseau de terre du poste.'], hum: HUM },
  build(THREE, K, part) {
    sup(K, part('sup'), 0, 0, 2.6); part('sup').add(K.cyl(0.25, 0.25, 0.25, 0x5b656a, 0, 2.72, 0));
    part('cor').add(K.ins(1.7, 0.3, COL.comp, 0, 2.85, 0), K.ins(1.7, 0.3, COL.comp, 0, 4.6, 0), K.cyl(0.08, 0.08, 0.3, COL.alu, 0, 6.45, 0));
    for (let i = 0; i < 16; i++) part('zno').add(K.cyl(0.1, 0.1, 0.18, 0x3b3f42, 0, 3.0 + i * 0.205, 0, 'y', { metalness: 0.2, roughness: 0.8 }));
    part('ann').add(K.ring(0.7, 0.04, 0x9aa4a8, 0, 5.9, 0), K.seg([0, 6.2, 0], [0.7, 5.9, 0], 0.025, 0x9aa4a8), K.seg([0, 6.2, 0], [-0.7, 5.9, 0], 0.025, 0x9aa4a8));
    part('cpt').add(K.box(0.3, 0.35, 0.18, 0x7d8b91, 0.35, 1.6, 0.2), K.cyl(0.11, 0.11, 0.02, 0xf4f4f4, 0.35, 1.62, 0.3, 'z'));
    part('ter').add(K.seg([0.2, 2.7, 0], [0.35, 1.8, 0.2], 0.03, COL.cu), K.seg([0.35, 1.4, 0.2], [0.6, 0.02, 0.6], 0.03, COL.cu));
    part('sol', true).add(K.ground(6, 6)); part('hum').add(K.human(-1.4, 1.2, 0.5));
    return { center: [0, 3.3, 0], dist: 12, th: 0.6, ph: 1.35, lab: true, inner: { shell: ['cor'], hide: [], t: 'Voir l\'intérieur' }, anchors: { cor: [0.45, 5.4, 0], zno: [-0.4, 3.9, 0.3], ann: [0.75, 6.1, 0], sup: [-0.3, 2.5, 0.3], cpt: [0.45, 1.85, 0.3], ter: [0.6, 0.9, 0.5] } };
  } };

MOD.armoire = { t: 'Armoire de protection d\'une travée ligne (exemple)',
  info: { cais: ['Armoire', 'Une par travée, dans le bâtiment de commande : environ 0,8 m de large et plus de 2 m de haut.'], ied1: ['Protection principale 1', 'Par exemple la différentielle de ligne (87L).'], ied2: ['Protection principale 2', 'Par exemple la protection de distance (21) : deux protections indépendantes pour la sécurité.'], bcu: ['Contrôle-commande de travée', 'L\'IED qui commande les appareils, gère les verrouillages et remonte les informations au SCADA.'], ess: ['Boîtes d\'essai', 'Pour isoler l\'IED et injecter des courants et tensions d\'essai en sécurité avec une valise d\'essai.'], mcb: ['Disjoncteurs auxiliaires', 'Ils protègent les alimentations en courant continu des IED, des bobines et des moteurs.'], bor: ['Borniers', 'Les fils venus du poste (TC, TT, positions, ordres) y sont raccordés et repérés.'], fib: ['Fibres optiques', 'Liaison au réseau du poste (IEC 61850) et à la protection d\'en face.'], cab: ['Câbles', 'Ils arrivent par le bas, depuis le caniveau.'], porte: ['Porte vitrée', 'Elle laisse voir les voyants sans ouvrir l\'armoire.'], hum: HUM },
  build(THREE, K, part) {
    const W = 0.8, H = 2.2, D = 0.8, ca = part('cais');
    ca.add(K.box(W, 0.1, D, 0x5b656a, 0, 0.05, 0), K.box(W, 0.05, D, 0xd9dde0, 0, H, 0), K.box(0.03, H, D, 0xd9dde0, -W / 2, H / 2, 0), K.box(0.03, H, D, 0xd9dde0, W / 2, H / 2, 0), K.box(W, H, 0.03, 0xd9dde0, 0, H / 2, -D / 2), K.box(W - 0.06, H - 0.1, 0.02, 0xeeeeee, 0, H / 2, -D / 2 + 0.05));
    const z = -D / 2 + 0.2; ied(K, part('ied1'), 0, 1.75, z); ied(K, part('ied2'), 0, 1.5, z); ied(K, part('bcu'), 0, 1.2, z, 0.46, 0.25);
    for (let i = 0; i < 6; i++) part('ess').add(K.box(0.06, 0.12, 0.08, i % 2 ? 0xe46b2e : 0xf2f2f2, -0.17 + i * 0.07, 0.95, z + 0.02));
    part('mcb').add(K.box(0.6, 0.03, 0.05, 0x9aa4a8, 0, 0.72, z - 0.03)); for (let i = 0; i < 8; i++) part('mcb').add(K.box(0.05, 0.09, 0.06, 0xf4f4f4, -0.25 + i * 0.07, 0.72, z));
    part('bor').add(K.box(0.62, 0.03, 0.05, 0x9aa4a8, 0, 0.42, z - 0.03)); for (let i = 0; i < 24; i++) part('bor').add(K.box(0.018, 0.07, 0.05, i % 6 ? 0x8f969a : 0xe8b54a, -0.27 + i * 0.024, 0.42, z));
    part('fib').add(K.box(0.2, 0.08, 0.12, 0x5b656a, 0.26, 1.98, z), K.sag([0.26, 1.95, z + 0.06], [0.06, 1.78, z + 0.13], 0.03, 0.006, COL.al), K.sag([0.26, 1.95, z + 0.06], [0.06, 1.53, z + 0.13], 0.05, 0.006, COL.al));
    for (let i = 0; i < 6; i++) part('cab').add(K.seg([-0.25 + i * 0.1, 0.05, z - 0.02], [-0.25 + i * 0.1, 0.38, z], 0.012, 0x1d1d1d));
    const door = new THREE.Group(); door.add(K.box(W, H - 0.05, 0.03, 0xd9dde0, W / 2, 0, 0, { transparent: true, opacity: 0.25, depthWrite: false })); door.position.set(-W / 2, H / 2, D / 2); door.rotation.y = -1.9; part('porte').add(door);
    const c2 = part('deco', true); c2.add(K.box(W, H, D, 0xd9dde0, W + 0.02, H / 2, 0), K.box(W - 0.1, H - 0.25, 0.01, 0x2c3a40, W + 0.02, H / 2, D / 2 + 0.005, { transparent: true, opacity: 0.6 })); ied(K, c2, W + 0.02, 1.7, D / 2 - 0.12); ied(K, c2, W + 0.02, 1.45, D / 2 - 0.12);
    part('sol', true).add(K.box(4, 0.04, 4, 0x6f7a7c, 0.4, -0.02, 0.6));
    return { center: [0.2, 1.2, 0], dist: 4.2, th: 0.35, ph: 1.25, lab: true, grid: false, anchors: { ied1: [0.35, 1.8, -0.1], ied2: [0.35, 1.53, -0.1], bcu: [0.35, 1.25, -0.1], ess: [0.35, 0.98, -0.1], mcb: [0.35, 0.74, -0.1], bor: [0.35, 0.45, -0.1], fib: [0.3, 2.06, -0.1], cais: [0, 2.35, 0] } };
  } };

MOD.salle = { t: 'Salle de contrôle-commande d\'un poste numérique (exemple)',
  info: { arm: ['Armoires de travée', 'Une par travée : protections et contrôle-commande de chaque ligne, transformateur, couplage, barres.'], res: ['Armoires réseau', 'Les commutateurs Ethernet des réseaux A et B (redondance PRP).'], srv: ['Serveurs SCADA et passerelle', 'Le SCADA du poste et la passerelle vers le dispatching.'], tel: ['Télécoms', 'Liaisons vers les postes voisins et le dispatching (fibre, téléprotection).'], gps: ['Horloge GPS', 'Elle donne l\'heure exacte à tous les IED : indispensable pour dater les événements à la milliseconde.'], op: ['Poste opérateur', 'Les écrans du SCADA : synoptiques, alarmes, commandes.'], cab: ['Chemins de câbles', 'Fibres et câbles circulent au-dessus des armoires ou sous un faux plancher.'], hum: HUM },
  build(THREE, K, part) {
    part('sol', true).add(K.box(16, 0.1, 9, 0x8a9396, 0, -0.05, 0), K.box(16, 3.4, 0.15, 0xe9e6df, 0, 1.7, -4.5));
    const cab = (g, x, z, rz, c = 0xd9dde0, scr = 0x2c3a40) => { g.add(K.box(0.8, 2.2, 0.8, c, x, 1.1, z)); g.add(K.box(0.7, 1.9, 0.01, scr, x, 1.15, z + rz * 0.41, { transparent: true, opacity: 0.75 })); ied(K, g, x, 1.75, z + rz * 0.28); ied(K, g, x, 1.5, z + rz * 0.28); };
    for (let i = 0; i < 9; i++) cab(part('arm'), -6.4 + i * 0.82, -1.6, 1);
    for (let i = 0; i < 2; i++) { cab(part('res'), -6.4 + i * 0.82, 1.6, -1, 0xc9d3d8); for (let k = 0; k < 6; k++) part('res').add(K.box(0.02, 0.02, 0.01, 0x35d08f, -6.6 + i * 0.82 + k * 0.06, 1.95, 1.6 - 0.42, { emissive: 0x35d08f, emissiveIntensity: 0.8 })); }
    for (let i = 0; i < 2; i++) cab(part('srv'), -4.76 + i * 0.82, 1.6, -1, 0x30383c, 0x111a1e);
    cab(part('tel'), -3.12, 1.6, -1, 0xd9dde0); part('gps').add(K.box(0.3, 0.2, 0.1, 0xf4f4f4, 2, 2.6, -4.4), K.cyl(0.06, 0.08, 0.15, 0xf4f4f4, 2, 3.5, -4.4), K.seg([2, 2.7, -4.4], [2, 3.4, -4.4], 0.01, 0x222222));
    const op = part('op'); op.add(K.box(2.4, 0.06, 0.9, 0xb8a98c, 3.6, 0.75, 2.2), K.box(0.06, 0.72, 0.8, 0x5b656a, 2.5, 0.37, 2.2), K.box(0.06, 0.72, 0.8, 0x5b656a, 4.7, 0.37, 2.2));
    [3.1, 4.1].forEach(x => op.add(K.box(0.9, 0.55, 0.04, 0x111111, x, 1.15, 1.9), K.box(0.84, 0.49, 0.01, 0x1d6fb8, x, 1.15, 1.93, { emissive: 0x1d6fb8, emissiveIntensity: 0.55 }), K.box(0.06, 0.3, 0.06, 0x333333, x, 0.9, 1.88)));
    op.add(K.cyl(0.3, 0.3, 0.08, 0x333333, 3.6, 0.48, 2.9), K.box(0.5, 0.5, 0.08, 0x333333, 3.6, 0.8, 3.15));
    part('cab').add(K.box(9, 0.08, 0.45, 0x9aa4a8, -3, 2.65, -1.6), K.box(4, 0.08, 0.45, 0x9aa4a8, -4.8, 2.65, 1.6), K.box(0.45, 0.08, 3.2, 0x9aa4a8, -7, 2.65, 0));
    part('hum').add(K.human(-1, 0, 0.8));
    return { center: [-1.5, 1.2, 0], dist: 13, th: 0.3, ph: 1.05, lab: true, grid: false, anchors: { arm: [-3, 2.5, -1.6], res: [-6, 2.5, 1.6], srv: [-4.4, 2.5, 1.6], tel: [-3.1, 2.5, 1.6] } };
  } };

MOD.alternateur = { t: 'Alternateur triphasé : comment naissent les trois phases',
  info: { rot: ['Rotor (électroaimant)', 'Entraîné par la turbine, il tourne : son pôle nord (clair) et son pôle sud (foncé) balaient les bobines.'], sta: ['Stator', 'La partie fixe, en tôles d\'acier, qui porte les bobines.'], p1: ['Bobines de la phase L1', 'Quand un pôle passe devant elles, le flux varie : une tension apparaît, positive puis négative.'], p2: ['Bobines de la phase L2', 'Décalées d\'un tiers de tour : même tension, un tiers de période plus tard.'], p3: ['Bobines de la phase L3', 'Encore un tiers de tour plus loin : la troisième phase.'], arb: ['Arbre', 'Il transmet la rotation de la turbine. À 50 Hz, un rotor à 2 pôles tourne à 3 000 tours par minute.'] },
  build(THREE, K, part, api) {
    const ringG = new THREE.LatheGeometry([[2.05, -0.8], [2.6, -0.8], [2.6, 0.8], [2.05, 0.8], [2.05, -0.8]].map(([a, b]) => new THREE.Vector2(a, b)), 64), ringM = new THREE.Mesh(ringG, K.mat(0x5d6b70, { side: THREE.DoubleSide, metalness: 0.4 })); ringM.rotation.x = Math.PI / 2; part('sta').add(ringM);
    const PH = [['p1', COL.hv], ['p3', COL.mv], ['p2', COL.al]];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + k * Math.PI / 3, [id, c] = PH[k % 3], m = K.box(0.55, 0.45, 1.5, c, 1.75 * Math.cos(a), 1.75 * Math.sin(a), 0); m.rotation.z = a; part(id).add(m); }
    const rot = new THREE.Group(); rot.add(K.box(2.6, 0.9, 1.3, 0x7d8b91, 0, 0, 0), K.box(0.5, 0.92, 1.32, 0xeeeeee, 1.1, 0, 0), K.box(0.5, 0.92, 1.32, 0x30383c, -1.1, 0, 0)); part('rot').add(rot);
    part('arb').add(K.cyl(0.18, 0.18, 6, 0x9aa4a8, 0, 0, 0, 'z', { metalness: 0.7 }));
    let run = true, ang = 0;
    return { center: [0, 0, 0], dist: 9, th: 0.35, ph: 1.25, lab: true, grid: false, only: ['rot', 'sta', 'p1', 'p2', 'p3'], anchors: { p1: [0, 2.4, 0.9], p2: [-2.1, -1.2, 0.9], p3: [2.1, -1.2, 0.9], rot: [0.4, 0.7, 0.8], arb: [0, 0, 3], sta: [2.4, 1.6, 0.9] },
      actions: [{ id: 'r', t: 'Pause', run: () => { run = !run; api.btn('r', run ? 'Pause' : 'Reprendre'); return run ? 'Le rotor tourne (fortement ralenti).' : 'Rotor arrêté : sans variation de flux, plus de tension.'; } }],
      tick: dt => { if (!run) return false; ang += dt * 1.2; rot.rotation.z = ang; return true; } };
  } };

MOD.aux = { t: 'Les auxiliaires du poste : batteries, chargeurs, services auxiliaires (exemple)',
  info: { bat: ['Batteries', 'Elles alimentent protections, commandes et disjoncteurs même si tout le réseau est coupé (souvent 110 ou 127 V continu, 48 V pour les télécoms).'], chg: ['Redresseurs-chargeurs', 'Ils alimentent les équipements en continu et maintiennent les batteries chargées. Souvent doublés.'], tcc: ['Tableau courant continu', 'Il distribue le continu vers chaque armoire, protégé départ par départ.'], tsa: ['Transformateur des services auxiliaires', 'Il fournit le 400/230 V du poste (éclairage, moteurs, ventilation, chargeurs) à partir du réseau HTA.'], tbt: ['Tableau basse tension', 'La distribution 400/230 V des services auxiliaires.'], ge: ['Groupe électrogène', 'Secours des services auxiliaires si le transformateur auxiliaire est perdu.'], hum: HUM },
  build(THREE, K, part) {
    part('sol', true).add(K.box(18, 0.1, 9, 0x8a9396, 0, -0.05, 0), K.box(0.15, 3, 9, 0xe9e6df, 2, 1.5, 0, { transparent: true, opacity: 0.35 }));
    const b = part('bat'); [-1.2, 0.2].forEach(z => { b.add(K.box(4.2, 0.06, 0.6, 0x5b656a, -5, 0.4, z), K.box(4.2, 0.06, 0.6, 0x5b656a, -5, 1.1, z)); [0.45, 1.15].forEach(y => { for (let i = 0; i < 12; i++) b.add(K.box(0.28, 0.5, 0.45, 0xdedede, -6.9 + i * 0.35, y + 0.27, z), K.box(0.04, 0.04, 0.04, i % 2 ? COL.red : 0x222222, -6.95 + i * 0.35, y + 0.54, z + 0.12)); }); });
    [-1.6, -0.8].forEach(x => part('chg').add(K.box(0.75, 2, 0.6, 0xd9dde0, x, 1, -3.6), K.box(0.25, 0.15, 0.01, 0x1d6fb8, x, 1.6, -3.29, { emissive: 0x1d6fb8, emissiveIntensity: 0.5 })));
    part('tcc').add(K.box(1.4, 2, 0.5, 0xc9d3d8, 0.5, 1, -3.6)); for (let i = 0; i < 10; i++) part('tcc').add(K.box(0.05, 0.09, 0.03, 0xf4f4f4, 0.05 + i * 0.1, 1.3, -3.34));
    part('tbt').add(K.box(1.6, 2, 0.5, 0xd9dde0, -3.6, 1, -3.6)); for (let i = 0; i < 12; i++) part('tbt').add(K.box(0.05, 0.09, 0.03, 0xf4f4f4, -4.2 + i * 0.1, 1.3, -3.34));
    const t = part('tsa'); t.add(K.box(1.6, 1.4, 1.1, COL.tank, 5.5, 0.9, -1.5), K.box(1.8, 0.2, 1.3, 0x3b4449, 5.5, 0.1, -1.5)); [-0.5, 0, 0.5].forEach(x => t.add(K.ins(0.5, 0.1, COL.por, 5.5 + x, 1.6, -1.8), K.ins(0.3, 0.08, COL.comp, 5.5 + x, 1.6, -1.15))); for (let i = 0; i < 6; i++) t.add(K.box(0.04, 1.1, 0.4, 0x7b8a90, 4.9 + i * 0.24, 0.9, -0.75));
    part('ge').add(K.box(2.6, 1.6, 1.2, 0xd8c24a, 5.5, 0.85, 2), K.cyl(0.1, 0.1, 1.2, 0x5b656a, 6.4, 2.2, 2), K.box(0.05, 1.1, 0.9, 0x5b656a, 4.18, 0.9, 2));
    part('hum').add(K.human(-2.2, 1.4, 0.4));
    return { center: [0, 1, -0.5], dist: 15, th: 0.45, ph: 1.05, lab: true };
  } };

/* ---------- moteur ---------- */
HZ.D3 = { list: MOD, lib: { COL, sup, panto, aisCB, aisCT, aisDS, aisVT, aisSA, tfo, kit } };
HZ.D3.mount = function (el, o) {
  const md = MOD[(o && o.model) || 'transfo'] || MOD.transfo, info = md.info;
  let dead = false, cleanup = () => {};
  el.innerHTML = `<div class="hz3"><div class="hz3-cv"><div class="hz3-wait">Chargement de la maquette 3D…</div><div class="hz3-lbls"></div></div><div class="hz3-bt"></div><details class="hz3-pd"${el.clientWidth >= 600 ? ' open' : ''}><summary>Tous les éléments de la maquette</summary><div class="hz3-parts"></div></details><p class="hz-read">${esc(md.t)}. Glissez pour tourner, pincez ou utilisez la molette pour zoomer, touchez un élément pour savoir à quoi il sert.</p></div>`;
  const cv = el.querySelector('.hz3-cv'), bt = el.querySelector('.hz3-bt'), pl = el.querySelector('.hz3-parts'), rd = el.querySelector('.hz-read'), lb = el.querySelector('.hz3-lbls');
  const fallback = msg => { cv.innerHTML = `<div class="hz3-wait">${msg}</div>`; const pd = el.querySelector('.hz3-pd'); if (pd) pd.open = true; pl.innerHTML = Object.entries(info).map(([k, [t, d]]) => `<p class="note"><b>${t}</b> : ${d}</p>`).join(''); };
  if (!webgl()) { fallback('La 3D n\'est pas disponible sur cet appareil ou ce navigateur. Voici les éléments de la maquette :'); return () => {}; }
  three().then(THREE => {
    if (dead) return;
    const K = kit(THREE), scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
    scene.background = new THREE.Color(0x0e2027);
    scene.add(new THREE.HemisphereLight(0xdfefff, 0x1a2a2f, 1.25)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(8, 14, 10); scene.add(dl); const dl2 = new THREE.DirectionalLight(0x9fc4ff, 0.5); dl2.position.set(-10, 6, -8); scene.add(dl2);
    const parts = {};
    const part = (id, deco) => { if (!parts[id]) { const g = new THREE.Group(); g.userData.part = deco ? null : id; root.add(g); parts[id] = g; } return parts[id]; };
    let raf = 0, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, sel = null, inner = false, tour = null, last = performance.now();
    let reqF = () => {}, camT = null, readH = null; const api = { req: () => reqF(), say: h => { if (h) rd.innerHTML = h; }, btn: (id, t) => { const b = bt.querySelector(`[data-x="${id}"]`); if (b) b.textContent = t; }, pick: id => choose(id), cam: (c, d, t2, p2) => { camT = { c: new THREE.Vector3(...c), d, th: t2, ph: p2 }; auto = false; reqF(); }, onRead: f => { readH = f; }, wide: () => cv.clientWidth >= 560 };
    rd.addEventListener('click', e => { if (readH) readH(e); });
    const conf = md.build(THREE, K, part, api);
    if (conf.grid !== false) { const grid = new THREE.GridHelper(240, 120, 0x2c4650, 0x1c3038); grid.position.y = -0.11; scene.add(grid); }
    const cam = new THREE.PerspectiveCamera(38, 1.6, 0.1, 900), tgt = new THREE.Vector3(...conf.center);
    const v0 = { th: conf.th ?? 0.8, ph: conf.ph ?? 1.08, d: conf.dist }; let th = v0.th, ph = v0.ph, dist = v0.d;
    const ren = new THREE.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.outputColorSpace = THREE.SRGBColorSpace;
    cv.querySelector('.hz3-wait').remove(); cv.insertBefore(ren.domElement, lb); if (conf.uni) { const ud = document.createElement('div'); ud.className = 'hz3-uni'; cv.after(ud); conf.uni(ud); } ren.domElement.setAttribute('aria-label', md.t + ' : maquette 3D'); ren.domElement.setAttribute('role', 'img');
    const anch = {}; Object.keys(info).forEach(k => { if (!parts[k]) return; if (conf.anchors && conf.anchors[k]) { anch[k] = new THREE.Vector3(...conf.anchors[k]); return; } const b = new THREE.Box3().setFromObject(parts[k]); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()); anch[k] = new THREE.Vector3(c.x, b.max.y + 0.08 * (b.max.y - b.min.y) + 0.1, c.z); });
    const tags = (conf.tags || Object.entries(anch).filter(([k]) => k !== 'hum' && (!conf.only || conf.only.includes(k))).map(([k, p]) => [info[k][0], p, k])).map(([t, p, id]) => ({ t, p: p.isVector3 ? p : new THREE.Vector3(...p), id }));
    lb.innerHTML = tags.map((g, i) => `<button type="button" class="hz3-l" data-i="${i}">${esc(g.t)}</button>`).join('');
    let labOn = (conf.lab ?? true) && cv.clientWidth >= 560;
    const v = new THREE.Vector3();
    const placeLabels = () => { lb.hidden = !labOn; if (!labOn) return; const w = ren.domElement.clientWidth, h = ren.domElement.clientHeight; [...lb.children].forEach((b, i) => { v.copy(tags[i].p).project(cam); const pg = tags[i].id && parts[tags[i].id], vis = v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02 && !(pg && !pg.visible); b.style.display = vis ? '' : 'none'; if (vis) b.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; b.classList.toggle('on', !!sel && tags[i].id === sel); }); };
    lb.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; auto = false; const id = tags[+b.dataset.i].id; if (id && info[id]) choose(id === sel ? null : id); };
    const place = () => { cam.position.set(tgt.x + dist * Math.sin(ph) * Math.sin(th), tgt.y + dist * Math.cos(ph), tgt.z + dist * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); };
    const frame = now => { raf = 0; if (dead) return; const t2 = now || performance.now(), dt = Math.min(0.05, (t2 - last) / 1000); last = t2; if (auto) th += dt * 0.15; let mv = false; if (camT) { const f = 1 - Math.exp(-dt * 3.2); let dth = camT.th - th; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); th += dth * f; ph += (camT.ph - ph) * f; dist += (camT.d - dist) * f; tgt.lerp(camT.c, f); if (Math.abs(dth) < 0.002 && Math.abs(camT.ph - ph) < 0.002 && Math.abs(camT.d - dist) < 0.05 && tgt.distanceTo(camT.c) < 0.05) camT = null; mv = true; } const K = window.U.clk, anim = conf.tick ? conf.tick(K.paused ? 0 : dt * K.sp) : false; if (anim) K.now(); place(); ren.render(scene, cam); placeLabels(); if (auto || anim || mv) raf = requestAnimationFrame(frame); };
    const req = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }; reqF = req;
    const size = () => { const w = cv.clientWidth || 600, h = Math.max(280, Math.min(520, Math.round(w * 0.64))); ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); req(); };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    const glow = (id, on) => { const g = parts[id]; if (!g) return; g.traverse(m => { if (m.isMesh && !m.userData.keepE) { if (m.userData.e0 === undefined) { m.userData.e0 = m.material.emissive.getHex(); m.userData.ei = m.material.emissiveIntensity; } m.material.emissive.setHex(on ? 0x8a5a00 : m.userData.e0); m.material.emissiveIntensity = on ? 0.9 : m.userData.ei; } }); };
    function choose(id) { if (sel) glow(sel, false); sel = id && info[id] ? id : null; if (sel) glow(sel, true); pl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === sel))); if (sel) rd.innerHTML = `<b>${info[sel][0]}</b> : ${info[sel][1]}`; req(); }
    const setInner = on => { inner = on; (conf.inner.shell || []).forEach(id => parts[id] && parts[id].traverse(m => { if (m.isMesh) { if (m.userData.op0 === undefined) { m.userData.op0 = m.material.opacity; m.userData.tr0 = m.material.transparent; } m.material.transparent = on || m.userData.tr0; m.material.opacity = on ? 0.16 : m.userData.op0; m.material.depthWrite = !on && !m.userData.tr0; m.material.needsUpdate = true; } })); (conf.inner.hide || []).forEach(id => { if (parts[id]) parts[id].visible = on; }); req(); };
    if (conf.inner) setInner(false);
    pl.innerHTML = Object.keys(info).filter(k => parts[k]).map(k => `<button type="button" data-p="${k}" aria-pressed="false">${info[k][0]}</button>`).join('');
    pl.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { auto = false; choose(b.dataset.p === sel ? null : b.dataset.p); } };
    bt.innerHTML = `${(conf.actions || []).map(a => `<button type="button" class="btn" data-x="${a.id}">${esc(a.t)}</button>`).join('')}${conf.path ? '<button type="button" class="btn" data-a="path">Suivre le courant</button>' : ''}${conf.inner ? `<button type="button" class="btn ghost" data-a="in" aria-pressed="false">${conf.inner.t}</button>` : ''}<button type="button" class="btn ghost" data-a="lab" aria-pressed="${labOn}">${labOn ? 'Masquer les étiquettes' : 'Afficher les étiquettes'}</button><button type="button" class="btn ghost" data-a="reset">Recentrer</button>`;
    bt.onclick = e => {
      const x = e.target.closest('[data-x]'); if (x) { auto = false; const a = conf.actions.find(y => y.id === x.dataset.x), m = a.run(); if (m) rd.innerHTML = m; req(); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'reset') { th = v0.th; ph = v0.ph; dist = v0.d; auto = false; req(); }
      if (a === 'lab') { labOn = !labOn; b.setAttribute('aria-pressed', String(labOn)); b.textContent = labOn ? 'Masquer les étiquettes' : 'Afficher les étiquettes'; req(); }
      if (a === 'in') { setInner(!inner); b.setAttribute('aria-pressed', String(inner)); b.textContent = inner ? 'Vue extérieure' : conf.inner.t; }
      if (a === 'path') { clearInterval(tour); auto = false; if (!inner && conf.inner) { setInner(true); const ib = bt.querySelector('[data-a="in"]'); if (ib) { ib.setAttribute('aria-pressed', 'true'); ib.textContent = 'Vue extérieure'; } } let i = 0; const step = () => { if (dead) return clearInterval(tour); choose(conf.path[i]); rd.innerHTML = `<b>${i + 1}/${conf.path.length} · ${info[conf.path[i]][0]}</b> : ${info[conf.path[i]][1]}`; i++; if (i >= conf.path.length) clearInterval(tour); }; step(); tour = setInterval(step, 2600); }
    };
    const cvs = ren.domElement, pts = new Map(); let moved = 0, pinch = 0;
    cvs.style.touchAction = 'none';
    cvs.addEventListener('pointerdown', e => { cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; auto = false; clearInterval(tour); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cvs.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 1) { th -= dx * 0.008; ph = Math.max(0.15, Math.min(1.52, ph - dy * 0.006)); } else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = Math.max(conf.dist * 0.12, Math.min(conf.dist * 2.2, dist * pinch / d)); pinch = d; } req(); });
    const up = e => { if (pts.size === 1 && moved < 6) { const r = cvs.getBoundingClientRect(), p2 = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(p2, cam); let id = null; if (conf.devPick) { for (const h of rc.intersectObjects(root.children, true)) { let o3 = h.object, dv = null, vis = true; while (o3) { if (!o3.visible) vis = false; if (!dv && o3.userData.dev) dv = o3.userData.dev; o3 = o3.parent; } if (vis && dv) { conf.devPick(dv); pts.delete(e.pointerId); req(); return; } if (vis) break; } } for (const h of rc.intersectObjects(root.children, true)) { let o2 = h.object, vis = true; while (o2 && !o2.userData.part) { if (!o2.visible) vis = false; o2 = o2.parent; } if (o2 && o2.visible && vis && info[o2.userData.part]) { id = o2.userData.part; break; } } choose(id === sel ? null : id); } pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
    cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = 0; });
    cvs.addEventListener('wheel', e => { e.preventDefault(); auto = false; dist = Math.max(conf.dist * 0.12, Math.min(conf.dist * 2.2, dist * (1 + Math.sign(e.deltaY) * 0.1))); req(); }, { passive: false });
    req();
    cleanup = () => { cancelAnimationFrame(raf); clearInterval(tour); if (conf.stop) conf.stop(); ro.disconnect(); root.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); ren.dispose(); try { ren.forceContextLoss(); } catch (e) { /* */ } };
  }).catch(err => { console.error(err); if (!dead) fallback('La maquette 3D n\'a pas pu se charger. Voici ses éléments :'); });
  return () => { dead = true; cleanup(); };
};
}
