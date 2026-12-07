/* Parcours « La HT de zéro à héros » : visites 3D (transformateur, travée GIS, travée AIS) avec three.js embarqué */
{
const HZ = window.HZ = window.HZ || {};
let loading = null;
const three = () => window.THREE ? Promise.resolve(window.THREE) : (loading = loading || new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'js/vendor/three.min.js'; s.onload = () => res(window.THREE); s.onerror = () => { loading = null; rej(new Error('three')); }; document.head.appendChild(s); }));
const webgl = () => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };
const esc = s => window.U.esc(s);

/* ---------- briques ---------- */
function kit(THREE) {
  const K = {};
  K.mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: 0.25, roughness: 0.6 }, o));
  K.at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  K.box = (w, h, d, c, x, y, z, o) => K.at(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), K.mat(c, o)), x, y, z);
  K.cyl = (r1, r2, h, c, x, y, z, ax = 'y', o, seg = 28, extra) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, false, ...(extra || [])), K.mat(c, o)); if (ax === 'x') m.rotation.z = Math.PI / 2; if (ax === 'z') m.rotation.x = Math.PI / 2; return K.at(m, x, y, z); };
  K.ring = (r, t, c, x, y, z, ax = 'y') => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 32), K.mat(c, { metalness: 0.5 })); if (ax === 'y') m.rotation.x = Math.PI / 2; if (ax === 'x') m.rotation.y = Math.PI / 2; return K.at(m, x, y, z); };
  K.sph = (r, c, x, y, z) => K.at(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), K.mat(c)), x, y, z);
  K.ins = (h, r, c, x, y, z, n) => { const g = new THREE.Group(); n = n || Math.max(4, Math.round(h / 0.16)); g.add(K.cyl(r * 0.55, r * 0.55, h, c, 0, h / 2, 0)); for (let i = 0; i < n; i++) g.add(K.cyl(r * (i % 2 ? 0.85 : 1), r * (i % 2 ? 0.85 : 1), 0.035, c, 0, (i + 0.5) * h / n, 0)); return K.at(g, x, y, z); };
  K.seg = (a, b, r, c, o) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), K.mat(c, o)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  K.human = (x, z, rot = 0) => { const g = new THREE.Group(); g.add(K.cyl(0.2, 0.17, 0.85, 0x2d5b9a, 0, 0.43, 0)); g.add(K.cyl(0.24, 0.22, 0.62, 0xff8a00, 0, 1.15, 0)); g.add(K.sph(0.12, 0xe0b28c, 0, 1.6, 0)); g.add(K.cyl(0.15, 0.14, 0.08, 0xffd23f, 0, 1.72, 0)); g.add(K.sph(0.14, 0xffd23f, 0, 1.68, 0)); g.rotation.y = rot; return K.at(g, x, 0, z); };
  return K;
}
const COL = { tank: 0x6e7d84, steel: 0x8a949a, alu: 0xc3ccd0, por: 0x8b4a2b, comp: 0x9aa4a8, cu: 0xd4894a, hv: 0xff6b57, mv: 0x5ab0ff, core: 0x464f54, al: 0xffd23f, cab: 0xd9dde0, ground: 0x2e3d42 };

/* ---------- modèles ---------- */
const MODELS = {
  transfo(THREE, K, part) {
    const P = id => part(id);
    P('cuve').add(K.box(7, 3.6, 3, COL.tank, 0, 2.2, 0, { metalness: 0.4, roughness: 0.5 }), K.box(7.3, 0.12, 3.3, COL.tank, 0, 4.06, 0), K.box(7.4, 0.4, 3.2, 0x3b4449, 0, 0.2, 0));
    const core = P('noyau'); [-2.2, 0, 2.2].forEach(x => core.add(K.box(0.7, 2.6, 0.7, COL.core, x, 2.2, 0, { metalness: 0.6 }))); core.add(K.box(5.1, 0.55, 0.7, COL.core, 0, 3.55, 0, { metalness: 0.6 }), K.box(5.1, 0.55, 0.7, COL.core, 0, 0.85, 0, { metalness: 0.6 }));
    const cut = [Math.PI * 0.75, Math.PI * 1.5];
    [-2.2, 0, 2.2].forEach(x => { P('bt').add(K.cyl(0.62, 0.62, 2.0, COL.mv, x, 2.2, 0, 'y', { side: THREE.DoubleSide }, 32, cut)); P('ht').add(K.cyl(0.95, 0.95, 2.15, COL.hv, x, 2.2, 0, 'y', { side: THREE.DoubleSide }, 32, cut)); });
    [-2.2, 0, 2.2].forEach(x => { const g = P('trht'); g.add(K.ins(2.6, 0.24, COL.por, x, 4.1, -0.7)); g.add(K.cyl(0.08, 0.08, 0.35, COL.alu, x, 6.85, -0.7)); });
    [-2.2, 0, 2.2].forEach(x => { const g = P('trbt'); g.add(K.ins(1.5, 0.19, COL.comp, x, 4.1, 0.75)); g.add(K.cyl(0.07, 0.07, 0.3, COL.alu, x, 5.75, 0.75)); });
    const cs = P('cons'); cs.add(K.cyl(0.55, 0.55, 4, COL.tank, 0.6, 5.3, 1.25, 'x', { metalness: 0.4 })); cs.add(K.box(0.12, 1.2, 0.12, COL.steel, -0.9, 4.7, 1.25), K.box(0.12, 1.2, 0.12, COL.steel, 2.1, 4.7, 1.25));
    const bu = P('buch'); bu.add(K.cyl(0.07, 0.07, 0.75, COL.steel, 2.7, 4.5, 1.25)); bu.add(K.box(0.4, 0.3, 0.3, COL.al, 2.7, 4.5, 1.25)); bu.add(K.seg([2.6, 4.75, 1.25], [2.6, 5.1, 1.25], 0.06, COL.steel));
    const rd = P('rad'); [-1, 1].forEach(s => { for (let i = 0; i < 11; i++) rd.add(K.box(0.05, 2.7, 1.0, 0x7b8a90, -2.5 + i * 0.5, 2.3, s * 2.05)); rd.add(K.cyl(0.08, 0.08, 5.3, COL.steel, 0, 3.6, s * 1.6, 'x'), K.cyl(0.08, 0.08, 5.3, COL.steel, 0, 1.0, s * 1.6, 'x')); });
    const vt = P('vent'); [-1.8, 0, 1.8].forEach(x => { vt.add(K.cyl(0.42, 0.42, 0.18, 0x30383c, x, 0.55, -2.7, 'z')); vt.add(K.box(0.7, 0.08, 0.05, 0x9aa4a8, x, 0.55, -2.8)); vt.add(K.box(0.08, 0.7, 0.05, 0x9aa4a8, x, 0.55, -2.8)); });
    P('reg').add(K.box(0.7, 3.2, 1.3, 0x7d8b91, 3.85, 2.2, -0.4), K.cyl(0.4, 0.4, 0.4, 0x7d8b91, 3.85, 4.0, -0.4));
    P('cmd').add(K.box(0.55, 1.0, 0.75, COL.cab, 3.95, 1.2, 0.85), K.box(0.4, 0.85, 0.02, 0x2b3236, 4.23, 1.2, 0.85));
    part('hum').add(K.human(-5.2, 1.6, 0.6));
    return { center: [0, 3, 0], dist: 17, inner: { shell: ['cuve', 'rad'], hide: [] } };
  },
  gis(THREE, K, part, dx = 0) {
    const E = COL.alu, o = { metalness: 0.55, roughness: 0.35 }, g = id => part(id);
    const fl = new THREE.Group(); fl.add(K.box(4, 0.1, 7.2, 0x44514f, dx, 0.05, 0.4)); part('sol', true).add(fl);
    [['b1', -2.4], ['b2', -1.4]].forEach(([id, z]) => { const b = g(id); b.add(K.cyl(0.38, 0.38, 3.2, E, dx, 0.75, z, 'x', o)); [-1.6, 1.6].forEach(x => b.add(K.ring(0.42, 0.06, 0x9aa4a8, dx + x, 0.75, z, 'x'))); b.add(K.box(0.2, 0.36, 0.2, COL.steel, dx - 1.2, 0.2, z), K.box(0.2, 0.36, 0.2, COL.steel, dx + 1.2, 0.2, z)); });
    const sa = g('sa'); [-2.4, -1.4].forEach(z => { sa.add(K.cyl(0.3, 0.3, 1.5, E, dx, 1.85, z, 'y', o)); sa.add(K.box(0.3, 0.35, 0.3, 0x5b656a, dx + 0.42, 1.9, z)); }); sa.add(K.cyl(0.3, 0.3, 2.5, E, dx, 2.6, -1.25, 'z', o));
    const dj = g('dj'); dj.add(K.cyl(0.5, 0.5, 2.9, E, dx, 1.75, 0, 'y', o)); dj.add(K.ring(0.55, 0.07, 0x9aa4a8, dx, 3.2, 0), K.ring(0.55, 0.07, 0x9aa4a8, dx, 0.35, 0));
    g('cmd').add(K.box(0.6, 1.1, 0.75, 0x5b656a, dx - 0.75, 1.0, 0), K.box(0.02, 0.8, 0.5, 0x2b3236, dx - 1.06, 1.0, 0));
    g('tc').add(K.cyl(0.32, 0.32, 1.3, E, dx, 0.9, 1.05, 'z', o), K.cyl(0.46, 0.46, 0.45, 0x9aa4a8, dx, 0.9, 1.15, 'z', o));
    const sl = g('sl'); sl.add(K.cyl(0.34, 0.34, 1.0, E, dx, 0.9, 2.1, 'y', o), K.cyl(0.3, 0.3, 0.9, E, dx, 0.9, 1.75, 'z', o)); sl.add(K.box(0.3, 0.35, 0.3, 0x5b656a, dx + 0.45, 1.25, 2.1), K.box(0.3, 0.35, 0.3, 0x46a06f, dx - 0.45, 1.25, 2.1));
    g('tt').add(K.cyl(0.3, 0.3, 1.1, E, dx, 1.95, 2.1, 'y', o), K.cyl(0.36, 0.36, 0.12, 0x9aa4a8, dx, 2.5, 2.1));
    g('tr').add(K.cyl(0.3, 0.3, 1.2, E, dx, 0.9, 2.95, 'z', o), K.cyl(0.34, 0.34, 0.5, E, dx, 1.0, 3.6, 'y', o)); g('tr').add(K.ins(3.4, 0.3, COL.comp, dx, 1.25, 3.6)); g('tr').add(K.cyl(0.09, 0.09, 0.35, COL.alu, dx, 4.8, 3.6));
    g('lcc').add(K.box(0.9, 2.0, 0.6, COL.cab, dx + 1.4, 1.1, 0.5), K.box(0.02, 1.6, 0.42, 0x23313a, dx + 1.86, 1.15, 0.5)); [0.4, 0.8, 1.2, 1.6].forEach(y => part('lcc').add(K.box(0.03, 0.12, 0.3, 0x35d08f, dx + 1.88, y, 0.5)));
    const cu = g('cond'); const C2 = COL.cu, r = 0.07;
    cu.add(K.cyl(r, r, 3.2, C2, dx, 0.75, -2.4, 'x'), K.cyl(r, r, 3.2, C2, dx, 0.75, -1.4, 'x'));
    cu.add(K.seg([dx, 0.75, -2.4], [dx, 2.6, -2.4], r, C2), K.seg([dx, 0.75, -1.4], [dx, 1.65, -1.4], r, C2), K.seg([dx, 1.95, -1.4], [dx, 2.6, -1.4], r, C2), K.seg([dx, 2.6, -2.4], [dx, 2.6, 0], r, C2));
    cu.add(K.seg([dx, 2.6, 0], [dx, 1.85, 0], r * 1.6, C2), K.seg([dx, 1.6, 0], [dx, 0.9, 0], r * 1.6, C2), K.seg([dx, 0.9, 0], [dx, 0.9, 3.6], r, C2), K.seg([dx, 0.9, 3.6], [dx, 4.9, 3.6], r, C2));
    return { center: [dx, 1.9, 0.6], dist: 11, inner: { shell: ['b1', 'b2', 'sa', 'dj', 'tc', 'sl', 'tt', 'tr'], hide: ['cond'] }, path: ['b1', 'sa', 'dj', 'tc', 'sl', 'tr'] };
  },
  ais(THREE, K, part, dx = 0) {
    const S = COL.steel, X = [-4, 0, 4], g = id => part(id);
    const sup = (grp, x, z, h = 2.6) => { grp.add(K.box(0.35, h, 0.35, S, x, h / 2, z)); return h; };
    const bb = g('b1'); [-21, -16].forEach(z => X.forEach((x, i) => bb.add(K.cyl(0.09, 0.09, 18, COL.alu, dx, 9.2, z - 1.4 + i * 1.4, 'x')))); [-8, 8].forEach(x => [-21, -16].forEach(z => { bb.add(K.box(0.5, 6.5, 0.5, S, dx + x, 3.25, z)); bb.add(K.ins(2.2, 0.22, COL.por, dx + x, 6.5, z)); }));
    const sa = g('sa'); X.forEach(x => { sup(sa, dx + x, -12); sa.add(K.ins(2.4, 0.2, COL.por, dx + x - 0.8, 2.6, -12), K.ins(2.4, 0.2, COL.por, dx + x + 0.8, 2.6, -12), K.box(1.9, 0.1, 0.12, COL.alu, dx + x, 5.1, -12)); sa.add(K.seg([dx + x, 9.2, -16 - 1.4 + (x / 4 + 1) * 1.4], [dx + x, 5.1, -12], 0.04, COL.alu)); });
    const dj = g('dj'); X.forEach(x => { sup(dj, dx + x, -6); dj.add(K.ins(2.6, 0.24, COL.por, dx + x, 2.6, -6), K.cyl(0.28, 0.28, 1.6, 0x9aa4a8, dx + x, 5.2, -6, 'z', { metalness: 0.5 })); dj.add(K.box(0.6, 0.9, 0.6, 0x5b656a, dx + x, 1.0, -5.4)); dj.add(K.seg([dx + x, 5.1, -12], [dx + x, 5.2, -6.8], 0.04, COL.alu)); });
    const tc = g('tc'); X.forEach(x => { sup(tc, dx + x, 0); tc.add(K.ins(3.0, 0.3, COL.por, dx + x, 2.6, 0), K.cyl(0.55, 0.55, 0.9, 0x9aa4a8, dx + x, 6.0, 0, 'y', { metalness: 0.5 })); tc.add(K.seg([dx + x, 5.2, -5.2], [dx + x, 6.3, 0], 0.04, COL.alu)); });
    const sl = g('sl'); X.forEach(x => { sup(sl, dx + x, 6); sl.add(K.ins(2.4, 0.2, COL.por, dx + x - 0.8, 2.6, 6), K.ins(2.4, 0.2, COL.por, dx + x + 0.8, 2.6, 6), K.box(1.9, 0.1, 0.12, COL.alu, dx + x, 5.1, 6), K.box(0.08, 1.6, 0.08, 0x46a06f, dx + x + 1.1, 3.4, 6.5)); sl.add(K.seg([dx + x, 6.3, 0], [dx + x, 5.1, 6], 0.04, COL.alu)); });
    const tt = g('tt'); X.forEach(x => { sup(tt, dx + x, 11); tt.add(K.ins(3.2, 0.26, COL.por, dx + x, 2.6, 11), K.cyl(0.4, 0.4, 0.5, 0x9aa4a8, dx + x, 6.0, 11)); tt.add(K.seg([dx + x, 5.1, 6], [dx + x, 6.3, 11], 0.04, COL.alu)); });
    const pf = g('pf'); X.forEach(x => { sup(pf, dx + x, 15); pf.add(K.ins(3.0, 0.2, COL.comp, dx + x, 2.6, 15)); pf.add(K.seg([dx + x, 6.3, 11], [dx + x, 5.6, 15], 0.04, COL.alu)); });
    const po = g('po'); [-8, 8].forEach(x => po.add(K.box(0.7, 14, 0.7, S, dx + x, 7, 19))); po.add(K.box(17, 0.7, 0.7, S, dx, 13.6, 19)); X.forEach(x => { po.add(K.ins(1.6, 0.16, COL.comp, dx + x, 11.6, 19)); po.add(K.seg([dx + x, 11.6, 19], [dx + x, 5.6, 15], 0.04, COL.alu)); po.add(K.seg([dx + x, 11.6, 19], [dx + x, 10.5, 30], 0.04, COL.alu)); });
    const gr = new THREE.Group(); gr.add(K.box(22, 0.08, 56, 0x4a5552, dx, 0.04, 3)); part('sol', true).add(gr);
    return { center: [dx, 4, 0], dist: 52 };
  },
  compare(THREE, K, part) {
    const a = MODELS.ais(THREE, K, part, 6), b = MODELS.gis(THREE, K, part, -14);
    part('hum').add(K.human(-11.6, 1.2, 0.5), K.human(1.2, -6, 0.5));
    return { center: [-3, 3, 0], dist: 62 };
  }
};
const INFO = {
  transfo: { cuve: ['Cuve', 'Remplie d\'huile minérale : l\'huile isole les parties sous tension et emporte la chaleur.'], noyau: ['Noyau magnétique', 'Tôles d\'acier feuilletées : il canalise le flux magnétique d\'un enroulement à l\'autre.'], bt: ['Enroulement BT (90 kV)', 'Au plus près du noyau, en cuivre. Moins de spires, plus de courant.'], ht: ['Enroulement HT (225 kV)', 'Autour de l\'enroulement BT. Plus de spires, moins de courant. Coupé ici pour voir dedans.'], trht: ['Traversées 225 kV', 'Elles font sortir le conducteur à travers le couvercle en l\'isolant de la cuve à la terre.'], trbt: ['Traversées 90 kV', 'Plus courtes : la tension à isoler est plus faible.'], cons: ['Conservateur', 'Réservoir d\'expansion : l\'huile se dilate en chauffant, il absorbe la variation de volume.'], buch: ['Relais Buchholz', 'Sur le tuyau du conservateur : il capte les gaz d\'un défaut interne, donne l\'alarme puis déclenche.'], rad: ['Radiateurs', 'L\'huile chaude y circule et cède sa chaleur à l\'air.'], vent: ['Ventilateurs', 'Ils démarrent quand la charge augmente : refroidissement forcé (ONAF).'], reg: ['Régleur en charge', 'Il change de prise sur l\'enroulement pour ajuster la tension, sans couper le courant.'], cmd: ['Commande du régleur', 'Moteur et automatisme qui manœuvrent le régleur, sur ordre du régulateur de tension.'], hum: ['Technicien', '1,80 m, pour l\'échelle.'] },
  gis: { b1: ['Jeu de barres 1', 'Enveloppe métallique à la terre remplie de SF6 ; à l\'intérieur, les conducteurs des 3 phases. Il continue vers les autres travées.'], b2: ['Jeu de barres 2', 'Le second jeu de barres du schéma double barre.'], sa: ['Sectionneurs d\'aiguillage', 'Un vers chaque barre : on choisit sur quelle barre se raccorde la travée.'], dj: ['Disjoncteur', 'La chambre de coupure dans le SF6. C\'est lui qui coupe les courants de court-circuit.'], cmd: ['Commande du disjoncteur', 'Mécanisme à ressorts : il stocke l\'énergie pour ouvrir en quelques dizaines de ms.'], tc: ['Transformateurs de courant', 'Des tores autour du conducteur : ils donnent l\'image du courant aux protections et aux compteurs.'], sl: ['Sectionneur de ligne et de terre', 'Isole la travée côté ligne et la met à la terre pour travailler. Le boîtier vert commande la mise à la terre.'], tt: ['Transformateur de tension', 'Donne l\'image de la tension (100 V) aux protections et aux mesures.'], tr: ['Traversée SF6/air', 'Sortie vers la ligne aérienne. Ailleurs, la sortie peut être un câble souterrain.'], lcc: ['Armoire de commande locale', 'Commande de proximité de la travée, verrouillages, souvent les IED de protection et de contrôle.'], cond: ['Conducteur', 'Le chemin du courant à l\'intérieur des enveloppes (une phase représentée).'], hum: ['Technicien', '1,80 m, pour l\'échelle.'] },
  ais: { b1: ['Jeux de barres', 'Tubes ou câbles nus, isolés par l\'air et par des isolateurs en porcelaine.'], sa: ['Sectionneurs d\'aiguillage', 'Lame visible : on voit d\'un coup d\'œil si le circuit est ouvert.'], dj: ['Disjoncteur', 'Un pôle par phase, chambre de coupure en haut de colonne isolante.'], tc: ['Transformateurs de courant', 'Un par phase, sur colonne isolante.'], sl: ['Sectionneur de ligne et de terre', 'Le bras vert met la ligne à la terre.'], tt: ['Transformateurs de tension', 'Un par phase.'], pf: ['Parafoudres', 'Ils protègent l\'entrée du poste contre la foudre venant de la ligne.'], po: ['Portique d\'arrivée', 'La ligne aérienne arrive sur ce portique en acier.'], hum: ['Technicien', '1,80 m, pour l\'échelle.'] }
};
INFO.compare = { b1: ['Jeux de barres', 'À droite, des tubes nus isolés par l\'air ; à gauche, sous enveloppe métallique remplie de SF6.'], b2: ['Second jeu de barres (GIS)', 'Le schéma double barre, en version blindée.'], sa: ['Sectionneurs d\'aiguillage', 'Lame visible à l\'air libre, ou enfermée dans le SF6.'], dj: ['Disjoncteurs', 'Trois pôles sur colonnes isolantes, ou une chambre de coupure sous enveloppe.'], tc: ['Transformateurs de courant', 'Trois colonnes à l\'air libre, ou de simples tores autour du conducteur.'], sl: ['Sectionneurs de ligne et de terre', 'Même fonction dans les deux technologies.'], tt: ['Transformateurs de tension', 'Même fonction dans les deux technologies.'], pf: INFO.ais.pf, po: INFO.ais.po, tr: INFO.gis.tr, cmd: INFO.gis.cmd, lcc: INFO.gis.lcc, hum: ['Techniciens', '1,80 m : comparez la taille des deux travées.'] };
const TITLE = { transfo: 'Transformateur de puissance 225/90 kV', gis: 'Travée GIS double barre', ais: 'Travée AIS à l\'air libre', compare: 'Même fonction, deux technologies : AIS (à droite) et GIS (à gauche), à la même échelle' };

HZ.D3 = {};
HZ.D3.mount = function (el, o) {
  const md = (o && o.model) || 'transfo', info = INFO[md];
  let dead = false, cleanup = () => {};
  el.innerHTML = `<div class="hz3"><div class="hz3-cv"><div class="hz3-wait">Chargement de la maquette 3D…</div></div><div class="hz3-bt"></div><div class="hz3-parts"></div><p class="hz-read">${esc(TITLE[md])}. Glissez pour tourner, pincez ou utilisez la molette pour zoomer, touchez une pièce pour savoir à quoi elle sert.</p></div>`;
  const cv = el.querySelector('.hz3-cv'), bt = el.querySelector('.hz3-bt'), pl = el.querySelector('.hz3-parts'), rd = el.querySelector('.hz-read');
  const fallback = msg => { cv.innerHTML = `<div class="hz3-wait">${msg}</div>`; pl.innerHTML = Object.entries(info).map(([k, [t, d]]) => `<p class="note"><b>${t}</b> : ${d}</p>`).join(''); };
  if (!webgl()) { fallback('La 3D n\'est pas disponible sur cet appareil ou ce navigateur. Voici les pièces de la maquette :'); return () => {}; }
  three().then(THREE => {
    if (dead) return;
    const K = kit(THREE), scene = new THREE.Scene(), root = new THREE.Group(); scene.add(root);
    scene.background = new THREE.Color(0x0e2027);
    scene.add(new THREE.HemisphereLight(0xdfefff, 0x1a2a2f, 1.25)); const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(8, 14, 10); scene.add(dl); const dl2 = new THREE.DirectionalLight(0x9fc4ff, 0.5); dl2.position.set(-10, 6, -8); scene.add(dl2);
    const parts = {};
    const part = (id, deco) => { if (!parts[id]) { const g = new THREE.Group(); g.userData.part = deco ? null : id; root.add(g); parts[id] = g; } return parts[id]; };
    const conf = MODELS[md](THREE, K, part);
    const grid = new THREE.GridHelper(80, 80, 0x2c4650, 0x1c3038); grid.position.y = 0.001; scene.add(grid);
    root.traverse(m => { if (m.isMesh) m.material = m.material.clone(); });
    const cam = new THREE.PerspectiveCamera(38, 1.6, 0.1, 500), tgt = new THREE.Vector3(...conf.center);
    const v0 = { th: md === 'compare' ? 0.95 : 0.8, ph: 1.08, d: conf.dist }; let th = v0.th, ph = v0.ph, dist = v0.d;
    const ren = new THREE.WebGLRenderer({ antialias: true }); ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.outputColorSpace = THREE.SRGBColorSpace;
    cv.innerHTML = ''; cv.appendChild(ren.domElement); ren.domElement.setAttribute('aria-label', TITLE[md] + ' : maquette 3D'); ren.domElement.setAttribute('role', 'img');
    let raf = 0, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, sel = null, inner = false, tour = null;
    const place = () => { cam.position.set(tgt.x + dist * Math.sin(ph) * Math.sin(th), tgt.y + dist * Math.cos(ph), tgt.z + dist * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); };
    const frame = () => { raf = 0; if (dead) return; if (auto) { th += 0.0025; } place(); ren.render(scene, cam); if (auto) raf = requestAnimationFrame(frame); };
    const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const size = () => { const w = cv.clientWidth || 600, h = Math.max(260, Math.min(470, Math.round(w * 0.62))); ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); req(); };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    const glow = (id, on) => { const g = parts[id]; if (!g) return; g.traverse(m => { if (m.isMesh) { m.material.emissive = new THREE.Color(on ? 0x8a5a00 : 0x000000); m.material.emissiveIntensity = on ? 0.9 : 0; } }); };
    const choose = id => { if (sel) glow(sel, false); sel = id && info[id] ? id : null; if (sel) glow(sel, true); pl.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.p === sel))); rd.innerHTML = sel ? `<b>${info[sel][0]}</b> : ${info[sel][1]}` : esc(TITLE[md]) + '. Touchez une pièce.'; req(); };
    const setInner = on => { inner = on; (conf.inner.shell || []).forEach(id => parts[id] && parts[id].traverse(m => { if (m.isMesh) { m.material.transparent = on; m.material.opacity = on ? 0.16 : 1; m.material.depthWrite = !on; m.material.needsUpdate = true; } })); (conf.inner.hide || []).forEach(id => { if (parts[id]) parts[id].visible = on; }); req(); };
    if (conf.inner) setInner(false);
    pl.innerHTML = Object.keys(info).filter(k => parts[k]).map(k => `<button type="button" data-p="${k}" aria-pressed="false">${info[k][0]}</button>`).join('');
    pl.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { auto = false; choose(b.dataset.p === sel ? null : b.dataset.p); } };
    bt.innerHTML = `<button type="button" class="btn ghost" data-a="reset">Recentrer</button>${conf.inner ? `<button type="button" class="btn ghost" data-a="in" aria-pressed="false">${md === 'transfo' ? 'Voir l\'intérieur' : 'Voir à travers les enveloppes'}</button>` : ''}${conf.path ? '<button type="button" class="btn" data-a="path">Suivre le courant</button>' : ''}`;
    bt.onclick = e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
      if (a === 'reset') { th = v0.th; ph = v0.ph; dist = v0.d; auto = false; req(); }
      if (a === 'in') { setInner(!inner); b.setAttribute('aria-pressed', String(inner)); b.textContent = inner ? 'Vue extérieure' : (md === 'transfo' ? 'Voir l\'intérieur' : 'Voir à travers les enveloppes'); }
      if (a === 'path') { clearInterval(tour); auto = false; if (!inner) { setInner(true); const ib = bt.querySelector('[data-a="in"]'); if (ib) { ib.setAttribute('aria-pressed', 'true'); ib.textContent = 'Vue extérieure'; } } let i = 0; const step = () => { if (dead) return clearInterval(tour); choose(conf.path[i]); rd.innerHTML = `<b>${i + 1}/${conf.path.length} · ${info[conf.path[i]][0]}</b> : ${info[conf.path[i]][1]}`; i++; if (i >= conf.path.length) clearInterval(tour); }; step(); tour = setInterval(step, 2600); }
    };
    /* commandes : glisser, pincer, molette, toucher */
    const cvs = ren.domElement, pts = new Map(); let moved = 0, pinch = 0;
    cvs.style.touchAction = 'none';
    cvs.addEventListener('pointerdown', e => { cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; auto = false; clearInterval(tour); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cvs.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 1) { th -= dx * 0.008; ph = Math.max(0.2, Math.min(1.5, ph - dy * 0.006)); } else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = Math.max(conf.dist * 0.3, Math.min(conf.dist * 2.2, dist * pinch / d)); pinch = d; } req(); });
    const up = e => { if (pts.size === 1 && moved < 6) { const r = cvs.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, cam); const hit = rc.intersectObjects(root.children, true).find(h => { let o2 = h.object; while (o2 && !o2.userData.part) o2 = o2.parent; return o2 && o2.visible; }); let id = null; if (hit) { let o2 = hit.object; while (o2 && !o2.userData.part) o2 = o2.parent; id = o2 && o2.userData.part; } choose(id === sel ? null : id); } pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; };
    cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = 0; });
    cvs.addEventListener('wheel', e => { e.preventDefault(); auto = false; dist = Math.max(conf.dist * 0.3, Math.min(conf.dist * 2.2, dist * (1 + Math.sign(e.deltaY) * 0.1))); req(); }, { passive: false });
    req();
    cleanup = () => { cancelAnimationFrame(raf); clearInterval(tour); ro.disconnect(); root.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); ren.dispose(); try { ren.forceContextLoss(); } catch (e) { /* */ } };
  }).catch(() => { if (!dead) fallback('La maquette 3D n\'a pas pu se charger (hors ligne avant le premier chargement ?). Voici ses pièces :'); });
  return () => { dead = true; cleanup(); };
};
}
