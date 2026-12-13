/* Parcours « La HT de zéro à héros » : architectures de jeux de barres en 3D, phase par phase
   (simple barre, barre tronçonnée, double barre + couplage, disjoncteur et demi)
   Appareils manœuvrables, schéma unifilaire synchronisé, courant animé, phases écartées, visite guidée. */
{
const HZ = window.HZ = window.HZ || {};
const PH = [0xff6b57, 0xffd23f, 0x5ab0ff], PHS = ['#ff6b57', '#ffd23f', '#5ab0ff'], PHN = ['L1', 'L2', 'L3'], DEAD = 0x5d686d, EARTH = 0x2fbf71;
const DX = [-3, 0, 3], HB = 9.2, HC = 6.2;
const esc = s => window.U.esc(s);
const INFO = {
  bus: ['Jeux de barres', 'Trois tubes d\'aluminium, un par phase, posés sur des isolateurs. Toute travée raccordée prend chacune de ses trois phases sur le tube de la même phase.'],
  sel: ['Sectionneurs de barre (pantographes)', 'Un par phase, juste sous le tube de sa phase : le bras se déplie jusqu\'au tube pour connecter, se replie pour séparer. Touchez-en un pour le manœuvrer.'],
  dj: ['Disjoncteurs', 'Trois pôles, un par phase, commandés ensemble. L\'anneau rouge = fermé, vert = ouvert. Touchez-en un pour le manœuvrer.'],
  tc: ['Transformateurs de courant', 'Un par phase : le conducteur de la phase traverse leur tête.'],
  sl: ['Sectionneurs de ligne et de terre', 'À rotation centrale : les deux colonnes tournent pour séparer la ligne. La lame verte met la ligne à la terre.'],
  lig: ['Lignes (arrivées)', 'Trois conducteurs par ligne, un par phase : ce sont les sources, alimentées par les postes voisins.'],
  tfo: ['Transformateurs (départs)', 'Chaque transformateur reçoit ses trois phases sur ses trois traversées HT.'],
  po: ['Portiques', 'Les lignes s\'y accrochent par des chaînes d\'isolateurs avant d\'entrer dans le poste.'],
  cond: ['Connexions', 'Tubes et câbles nus qui relient les appareils, un par phase. Les couleurs L1, L2, L3 sont ajoutées pour suivre chaque phase ; en vrai, tout est en aluminium nu, avec des repères de phase.'],
  hum: ['Technicien', '1,80 m, pour l\'échelle.']
};

function build(THREE, K, part, api, spec) {
  const Lb = HZ.D3.lib, COL = Lb.COL;
  const S = { subs: [[], [], []], N: {}, D: {}, flows: [], u: { w: [], b: [], t: [] }, src: new Set(), load: new Set(), Z: {}, fault: new Set(), busy: false, ex: 0, exT: 0, iso: -1, tm: [] };
  const sub = (pid, i) => { const g = part(pid), k = '_p' + i; if (!g[k]) { g[k] = new THREE.Group(); g.add(g[k]); S.subs[i].push(g[k]); } return g[k]; };
  const N = id => S.N[id] || (S.N[id] = { id, w: [] });
  const wire = (pid, nid, i, a, b, r = 0.07) => { const m = K.seg(a, b, r, PH[i], { metalness: 0.45, roughness: 0.4 }); sub(pid, i).add(m); N(nid).w.push([m, i]); return m; };
  const sagw = (pid, nid, i, a, b, sg) => { const m = K.sag(a, b, sg, 0.06, PH[i]); sub(pid, i).add(m); N(nid).w.push([m, i]); return m; };
  const dg = (pid, i, id) => { const g = new THREE.Group(); g.userData.dev = id; sub(pid, i).add(g); return g; };
  const D = (id, a, b, ty, lab, x2, z2, o) => { N(a); N(b); return (S.D[id] = { id, a, b, ty, on: true, lab, an: [], ind: [], x2, z2, o }); };
  const mz = Z => (Z[0] + Z[1] + Z[2]) / 3;
  const W2 = (x1, z1, x2, z2, n) => S.u.w.push([x1, z1, x2, z2, n]);
  /* jeu de barres */
  const bus = (id, Z, x0, x1, xs, lab, lp = 'al') => { S.Z[id] = Z; N(id); Z.forEach((z, i) => { wire('bus', id, i, [x0, HB, z], [x1, HB, z], 0.13); xs.forEach(x => { const g = sub('bus', i); Lb.sup(K, g, x, z, 6.9); g.add(K.ins(2.2, 0.19, COL.por, x, 6.9, z)); }); }); S.u.b.push([x0, x1, mz(Z), id, lab, lp]); };
  /* sectionneur de barre (pantographe) : relie le tube de la phase i au conducteur de travée situé dessous */
  const sel = (id, busId, nb, pos, lab, x2, z2) => { const d = D(id, busId, nb, 'ds', lab, x2, z2, 'p'); pos.forEach(([x, z], i) => { d.an.push(Lb.panto(K, dg('sel', i, id), x, z, HB, 3)); }); return d; };
  /* disjoncteur : un pôle par phase, tête horizontale selon l'axe ax */
  const cb = (id, a, b, pos, ax, lab, x2, z2) => { const d = D(id, a, b, 'cb', lab, x2, z2, ax === 'x' ? 'h' : 'v'); pos.forEach(([x, z], i) => { const g = dg('dj', i, id); Lb.aisCB(K, g, x, z, ax, HC + 0.6); const r = K.ring(0.36, 0.07, COL.red, x, HC, z, ax === 'x' ? 'x' : 'z'); g.add(r); d.ind.push(r); if (i === 1) g.add(K.box(0.6, 0.9, 0.6, 0x5b656a, x + (ax === 'x' ? 0 : 0.8), 0.95, z + (ax === 'x' ? 0.8 : 0))); }); return d; };
  const ct = (pos, nid, ax = 'z') => pos.forEach(([x, z], i) => { const g = sub('tc', i); Lb.sup(K, g, x, z, 2.6); g.add(K.ins(2.3, 0.28, COL.por, x, 2.6, z), K.cyl(0.45, 0.45, 0.8, 0x9aa4a8, x, 5.35, z, ax === 'z' ? 'x' : 'z', { metalness: 0.5 })); g.add(K.seg([x, HC, z], [x, 5.7, z], 0.03, COL.alu)); });
  /* sectionneur de ligne à rotation centrale + sectionneur de terre côté ligne (axe z) */
  const sl = (id, a, b, X, z1, z2, lab) => { const d = D(id, a, b, 'ds', lab, X, (z1 + z2) / 2, 'v'), e = D(id + 'T', b, 'E', 'es', lab.replace('sectionneur de ligne', 'sectionneur de terre'), X + 2.8, z2, 'e'); e.on = false;
    DX.forEach((dx, i) => { const x = X + dx, g = dg('sl', i, id), cols = [z1, z2].map((z, k) => { Lb.sup(K, g, x, z, 2.6); const c = new THREE.Group(); c.add(K.ins(3.0, 0.19, COL.por, 0, 0, 0)); c.add(K.box(0.09, 0.09, Math.abs(z2 - z1) / 2 + 0.05, COL.alu, 0, 3.15, (k ? -1 : 1) * Math.sign(z2 - z1) * (Math.abs(z2 - z1) / 4), { metalness: 0.6 })); c.position.set(x, 2.6, z); g.add(c); return c; });
      g.add(K.seg([x, HC, z1], [x, 5.85, z1], 0.03, COL.alu), K.seg([x, HC, z2], [x, 5.85, z2], 0.03, COL.alu));
      d.an.push({ k: 1, t: 1, set: k => { cols[0].rotation.y = (1 - k) * Math.PI / 2; cols[1].rotation.y = -(1 - k) * Math.PI / 2; } });
      const ge = dg('sl', i, id + 'T'), bl = new THREE.Group(); bl.add(K.box(0.07, 3.3, 0.07, 0x46a06f, 0, 1.65, 0)); bl.position.set(x + 0.55, 2.7, z2); ge.add(bl, K.box(0.22, 0.22, 0.3, COL.steel, x + 0.55, 2.6, z2), K.seg([x + 0.55, 2.5, z2], [x + 0.55, 0.05, z2 + 0.5], 0.03, 0x2a8a3a));
      e.an.push({ k: 0, t: 0, set: k => { bl.rotation.z = -(1 - k) * 1.45; } }); });
    return d; };
  const gantry = (X, zG, dir, nid, lab) => { const po = part('po'); [-5.5, 5.5].forEach(o => po.add(K.box(0.5, 13.5, 0.5, COL.steel, X + o, 6.75, zG))); po.add(K.box(11.6, 0.5, 0.5, COL.steel, X, 13.3, zG));
    DX.forEach((dx, i) => { const x = X + dx; sub('po', i).add(K.ins(1.5, 0.14, COL.comp, x, 11.55, zG)); sagw('lig', nid, i, [x, 11.55, zG], [x, 12.5, zG + dir * 34], 1.4); }); S.u.t.push([lab, X, zG + dir * (dir < 0 ? 11.6 : 10.6), nid]); };
  const tfoX = (X, zT, dir, nid, lab) => { const t = part('tfo'); t.add(K.box(6, 3.2, 2.6, COL.tank, X, 2.0, zT, { metalness: 0.4 }), K.box(6.3, 0.12, 2.9, COL.tank, X, 3.66, zT), K.cyl(0.45, 0.45, 3.4, COL.tank, X + 0.4, 4.6, zT + dir * 1.0, 'x')); for (let k = 0; k < 9; k++) t.add(K.box(0.05, 2.4, 0.9, 0x7b8a90, X - 2.4 + k * 0.6, 2.1, zT + dir * 1.8));
    [-2, 0, 2].forEach((o, i) => { sub('tfo', i).add(K.ins(2.4, 0.24, COL.por, X + o, 3.7, zT - dir * 0.5)); }); S.load.add(nid); S.u.t.push([lab, X, zT + dir * 3, nid]); };
  const parts = { part, K, sub };
  const flow = (bay, pts3, kind, cond) => { pts3.forEach((pts, i) => { const g = sub('flow', i), P = pts.map(p => new THREE.Vector3(...p)), L = []; let tot = 0; for (let k = 1; k < P.length; k++) { tot += P[k].distanceTo(P[k - 1]); L.push(tot); } const dots = []; const n = Math.max(3, Math.round(tot / 4)); for (let k = 0; k < n; k++) { const m = K.sph(0.22, PH[i], 0, 0, 0, { emissive: PH[i], emissiveIntensity: 0.9 }); m.userData.keepE = true; g.add(m); dots.push(m); } S.flows.push({ bay, i, P, L, tot, dots, off: Math.random() * tot, cond, kind }); }); };
  const at = (F, s) => { let k = 0; while (k < F.L.length - 1 && F.L[k] < s) k++; const s0 = k ? F.L[k - 1] : 0, f = (s - s0) / ((F.L[k] - s0) || 1); return F.P[k].clone().lerp(F.P[k + 1], Math.max(0, Math.min(1, f))); };

  /* ---- travées génériques (axe z) ---- */
  const lineBay = (id, X, dir, buses, on, lab, z) => {
    const n1 = id + '.1', n2 = id + '.2', n3 = id + '.L', zs = buses.map(b => S.Z[b]);
    const far = i => dir < 0 ? Math.max(...zs.map(Z => Z[i])) : Math.min(...zs.map(Z => Z[i]));
    DX.forEach((dx, i) => wire('cond', n1, i, [X + dx, HC, far(i)], [X + dx, HC, z.cb - dir * 0.8]));
    buses.forEach(b => { const d = sel(id + '.S' + b, b, n1, DX.map((dx, i) => [X + dx, S.Z[b][i]]), `${lab} : sectionneur vers ${S.lab[b]}`, X, mz(S.Z[b])); if (b !== on) d.on = false; });
    cb(id + '.DJ', n1, n2, DX.map(dx => [X + dx, z.cb]), 'z', `${lab} : disjoncteur`, X, z.cb);
    DX.forEach((dx, i) => wire('cond', n2, i, [X + dx, HC, z.cb + dir * 0.8], [X + dx, HC, z.s1])); ct(DX.map(dx => [X + dx, z.ct]), n2);
    sl(id + '.SL', n2, n3, X, z.s1, z.s2, `${lab} : sectionneur de ligne`);
    DX.forEach((dx, i) => wire('cond', n3, i, [X + dx, HC, z.s2], [X + dx, 11.55, z.g]));
    gantry(X, z.g, dir, n3, lab); D(id + '.R', id + '.F', n3, 'cb', `${lab} : disjoncteur du poste d'en face`, X, z.g + dir * 5.5, 'v'); S.src.add(id + '.F'); if (!S.capP || X > S.capP[0]) S.capP = [X, z.g + dir * 5.5];
    const ends = Math.min(...zs.map(Z => mz(Z))), ende = Math.max(...zs.map(Z => mz(Z))); W2(X, dir < 0 ? ende : ends, X, z.cb, n1); W2(X, z.cb, X, z.s1, n2); W2(X, z.s2, X, z.g + dir * 4, n3); W2(X, z.g + dir * 7, X, z.g + dir * 8.6, id + '.F');
    const pts = (b, i) => { const x = X + DX[i]; return [[x, 12.5, z.g + dir * 20], [x, 11.55, z.g], [x, HC, z.s2], [x, HC, z.s1], [x, HC, z.cb + dir * 0.8], [x, HC, z.cb - dir * 0.8], [x, HC, S.Z[b][i]], [x, HB, S.Z[b][i]]]; };
    buses.forEach(b => flow(id, [0, 1, 2].map(i => pts(b, i)), 'in', () => S.D[id + '.S' + b].on));
  };
  const tfoBay = (id, X, dir, buses, on, lab, z) => {
    const n1 = id + '.1', n2 = id + '.2', zs = buses.map(b => S.Z[b]);
    const far = i => dir < 0 ? Math.max(...zs.map(Z => Z[i])) : Math.min(...zs.map(Z => Z[i]));
    DX.forEach((dx, i) => wire('cond', n1, i, [X + dx, HC, far(i)], [X + dx, HC, z.cb - dir * 0.8]));
    buses.forEach(b => { const d = sel(id + '.S' + b, b, n1, DX.map((dx, i) => [X + dx, S.Z[b][i]]), `${lab} : sectionneur vers ${S.lab[b]}`, X, mz(S.Z[b])); if (b !== on) d.on = false; });
    cb(id + '.DJ', n1, n2, DX.map(dx => [X + dx, z.cb]), 'z', `${lab} : disjoncteur`, X, z.cb);
    DX.forEach((dx, i) => { wire('cond', n2, i, [X + dx, HC, z.cb + dir * 0.8], [X + dx, HC, z.ct + dir * 1.2]); wire('cond', n2, i, [X + dx, HC, z.ct + dir * 1.2], [X + [-2, 0, 2][i], 6.2, z.t - dir * 0.5]); }); ct(DX.map(dx => [X + dx, z.ct]), n2);
    tfoX(X, z.t, dir, n2, lab);
    const ends = Math.min(...zs.map(Z => mz(Z))), ende = Math.max(...zs.map(Z => mz(Z))); W2(X, dir < 0 ? ende : ends, X, z.cb, n1); W2(X, z.cb, X, z.t, n2);
    const pts = (b, i) => { const x = X + DX[i]; return [[x, HB, S.Z[b][i]], [x, HC, S.Z[b][i]], [x, HC, z.cb - dir * 0.8], [x, HC, z.cb + dir * 0.8], [x, HC, z.ct + dir * 1.2], [X + [-2, 0, 2][i], 6.2, z.t - dir * 0.5]]; };
    buses.forEach(b => flow(id, [0, 1, 2].map(i => pts(b, i)), 'out', () => S.D[id + '.S' + b].on));
  };

  /* ---- scènes ---- */
  S.lab = spec.lab || {};
  const res = spec.make({ S, bus, sel, cb, ct, sl, wire, W2, lineBay, tfoBay, gantry, tfoX, flow, mz, N, D, K, part, sub, COL, Lb });
  part('sol', true).add(K.ground(spec.gw || 90, spec.gd || 110, COL.grav, spec.gx || 0, spec.gz || 0)); part('hum').add(K.human(...(res.hum || [-16, 4]), 0.6));
  const lay = [0, 1, 2].map(i => part('lay' + i, true)); lay.forEach(g => { g.visible = false; });

  /* ---- électricité : sous tension, terre, courant ---- */
  const conn = (skip, from) => { const adj = {}; Object.values(S.D).forEach(d => { if (d.on && d.ty !== 'es' && d.id !== skip) { (adj[d.a] = adj[d.a] || []).push(d.b); (adj[d.b] = adj[d.b] || []).push(d.a); } }); const seen = new Set(from), q = [...from]; while (q.length) { const x = q.shift(); (adj[x] || []).forEach(y => { if (!seen.has(y)) { seen.add(y); q.push(y); } }); } return seen; };
  const comp = (n, skip) => conn(skip, [n]);
  let live = new Set(), earth = new Set(), carry = new Set();
  const solve = () => {
    live = conn(null, [...S.src]);
    earth = new Set(); Object.values(S.D).forEach(d => { if (d.ty === 'es' && d.on) comp(d.a).forEach(x => earth.add(x)); });
    carry = new Set(); [...S.load].forEach(l => { if (live.has(l)) comp(l).forEach(x => carry.add(x)); });
    Object.values(S.N).forEach(n => n.w.forEach(([m, i]) => m.material.color.setHex(earth.has(n.id) ? EARTH : live.has(n.id) ? PH[i] : DEAD)));
    Object.values(S.D).forEach(d => { d.ind.forEach(r => r.material.color.setHex(d.on ? COL.red : COL.green)); d.an.forEach(a => { a.t = d.on ? 1 : 0; }); });
    S.flows.forEach(F => { F.act = F.cond() && (F.kind === 'in' ? live.has(F.bay + '.L') && S.D[F.bay + '.DJ'].on && S.D[F.bay + '.SL'].on && carry.has(F.bay + '.1') : (spec.flowOut ? spec.flowOut(F, live) : live.has(F.bay + '.2'))); F.dots.forEach(m => { m.visible = F.act; }); });
    drawU(); api.req();
  };
  /* ---- règles de manœuvre ---- */
  const term = set => [...set].some(x => S.src.has(x) || S.load.has(x));
  const side = (d, n) => comp(n, d.id);
  const tryOp = d => {
    if (S.busy) return 'Une manœuvre est en cours : patientez.';
    const A = side(d, d.a), B = d.b === 'E' ? new Set() : side(d, d.b), liveA = [...A].some(x => S.src.has(x)), liveB = [...B].some(x => S.src.has(x)), eA = [...A].some(x => earth.has(x)) || false, eB = [...B].some(x => earth.has(x));
    if (d.ty === 'es') { if (!d.on && live.has(d.a)) return `<b>Refusé :</b> ${esc(d.lab)} ne peut pas se fermer : la ligne est encore sous tension. Il faut ouvrir le disjoncteur de la travée, le sectionneur de ligne, <b>et le disjoncteur du poste d'en face</b> (au bout de la ligne, sur le schéma).`; d.on = !d.on; return `${esc(d.lab)} ${d.on ? 'fermé : la ligne côté poste est reliée à la terre (en vert).' : 'ouvert.'}`; }
    if (d.on) {
      if (A.has(d.b)) { d.on = false; return `${esc(d.lab)} ouvert sans couper aucun courant : il existait un autre chemin.`; }
      if (d.ty === 'ds' && term(A) && term(B) && (liveA || liveB)) return `<b>Refusé par l'interverrouillage :</b> ouvrir ${esc(d.lab)} couperait le courant qui le traverse. Un sectionneur n'a pas de pouvoir de coupure : on ouvre d'abord le disjoncteur.`;
      d.on = false; return `${esc(d.lab)} ouvert.`;
    }
    if (d.ty === 'cb' || d.ty === 'ds') {
      if ((liveA && eB) || (liveB && eA)) return `<b>Refusé :</b> fermer ${esc(d.lab)} mettrait une partie sous tension en court-circuit sur une mise à la terre.`;
      if (d.ty === 'cb' && (S.fault.has(d.a) || S.fault.has(d.b))) return '<b>Refusé :</b> refermer sur la barre en défaut ferait redéclencher la protection aussitôt. Appuyez sur Rétablir.';
      if (d.ty === 'ds' && liveA && liveB && !A.has(d.b)) return `<b>Refusé par l'interverrouillage :</b> les deux côtés de ${esc(d.lab)} sont sous tension mais ne sont pas reliés entre eux. On ne relie pas deux parties du réseau avec un sectionneur : il faut d'abord fermer le couplage (ou le disjoncteur concerné).`;
      d.on = true; return `${esc(d.lab)} fermé.`;
    }
    return '';
  };
  const pickDev = id => { const d = S.D[id]; if (!d) return; const m = tryOp(d); solve(); api.say(m); };
  /* ---- schéma unifilaire synchronisé (vue de dessus) ---- */
  let uEl = null;
  const drawU = () => {
    if (!uEl) return; const pts = []; S.u.w.forEach(w => pts.push([w[0], w[1]], [w[2], w[3]])); S.u.b.forEach(b => pts.push([b[0], b[2]], [b[1], b[2]])); Object.values(S.D).forEach(d => pts.push([d.x2, d.z2])); S.u.t.forEach(t => pts.push([t[1] - 1.5, t[2]], [t[1] + 1.5, t[2]]));
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), W = Math.max(330, Math.min(560, (uEl.clientWidth || 576) - 16)), sc = (W - 90) / (x1 - x0 || 1), sz = Math.min(sc, 300 / (z1 - z0 || 1)), H = Math.round((z1 - z0) * sz + 64), X = x => 45 + (x - x0) * sc, Y = z => 32 + (z - z0) * sz;
    const col = n => earth.has(n) ? '#2fbf71' : live.has(n) ? '#ff6b57' : '#6b777c';
    let h = S.u.b.map(([a, b, z, n, l, lp]) => `<line x1="${X(a)}" y1="${Y(z)}" x2="${X(b)}" y2="${Y(z)}" stroke="${col(n)}" stroke-width="7" stroke-linecap="round"/><text x="${lp === 'ar' ? X(b) + 4 : X(a) - 4}" y="${lp === 'bl' ? Y(z) + 20 : Y(z) - 8}" text-anchor="${lp === 'ar' ? 'end' : 'start'}" fill="${col(n)}" font-size="13" font-weight="700">${esc(l)}</text>`).join('');
    h += S.u.w.map(([a, b, c, d, n]) => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" stroke="${col(n)}" stroke-width="2.6"${carry.has(n) && live.has(n) ? ' class="hz-uf"' : ''}/>`).join('');
    Object.values(S.D).forEach(d => { const x = X(d.x2), y = Y(d.z2), c = col(d.a === 'E' ? d.b : (live.has(d.a) ? d.a : d.b)), g = (inner) => `<g class="hz-ud" data-d="${d.id}" style="cursor:pointer"><title>${esc(d.lab)}</title><rect x="${d.ty === 'es' ? x - 6 : x - 13}" y="${y - 13}" width="${d.ty === 'es' ? 26 : 26}" height="26" fill="transparent"/>${inner}</g>`;
      if (d.ty === 'cb') h += g(`<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="2" fill="${d.on ? c : '#0e2027'}" stroke="${c}" stroke-width="2.4"/>`);
      else if (d.o === 'p') h += g(`<circle cx="${x}" cy="${y}" r="7.5" fill="${d.on ? c : '#0e2027'}" stroke="${c}" stroke-width="2.4"/>`);
      else if (d.ty === 'es') h += g(`<line x1="${X(d.x2 - 2.8)}" y1="${y}" x2="${x - 2}" y2="${y}" stroke="#86a0a7" stroke-width="2"/>${d.on ? `<line x1="${x - 2}" y1="${y}" x2="${x + 8}" y2="${y}" stroke="#2fbf71" stroke-width="3"/>` : `<line x1="${x - 2}" y1="${y}" x2="${x + 7}" y2="${y - 7}" stroke="#86a0a7" stroke-width="2.4"/>`}<path d="M${x + 10},${y - 6}v12M${x + 13},${y - 4}v8M${x + 16},${y - 2}v4" stroke="#86a0a7" stroke-width="2"/>`);
      else { const hz = d.o === 'h'; h += g(d.on ? `<line x1="${hz ? x - 10 : x}" y1="${hz ? y : y - 10}" x2="${hz ? x + 10 : x}" y2="${hz ? y : y + 10}" stroke="${c}" stroke-width="3.4"/><circle cx="${x}" cy="${y}" r="3" fill="${c}"/>` : `<line x1="${hz ? x - 10 : x}" y1="${hz ? y : y - 10}" x2="${hz ? x + 6 : x + 8}" y2="${hz ? y - 8 : y + 6}" stroke="#86a0a7" stroke-width="3"/><circle cx="${hz ? x - 10 : x}" cy="${hz ? y : y - 10}" r="3" fill="#86a0a7"/>`); } });
    h += (S.capP ? [['← disjoncteur du poste d\'en face', S.capP[0] + 2.4, S.capP[1], null, 10.5, 'start']] : []).concat(S.u.t).map(([l, x, z, n, fs, an]) => `<text x="${X(x)}" y="${Y(z) + 5}" text-anchor="${an || 'middle'}" fill="${n ? col(n) : '#86a0a7'}" font-size="${fs || 14}" font-weight="${fs ? 500 : 700}">${esc(l)}</text>`).join('');
    uEl.querySelector('svg').setAttribute('viewBox', `0 0 ${W} ${H}`); uEl.querySelector('svg').style.minWidth = Math.min(W, 380) + 'px'; uEl.querySelector('g').innerHTML = h;
  };
  /* ---- phases : écartées, isolées ---- */
  const setIso = k => { S.iso = k; [0, 1, 2].forEach(i => S.subs[i].forEach(g => g.traverse(m => { if (m.isMesh) { if (m.userData.op0 === undefined) { m.userData.op0 = m.material.opacity; m.userData.tr0 = m.material.transparent; } const on = k < 0 || k === i; m.material.transparent = !on || m.userData.tr0; m.material.opacity = on ? m.userData.op0 : 0.1; m.material.depthWrite = on; m.material.needsUpdate = true; } }))); api.req(); };
  const EXH = spec.exh || 11;
  const tick = dt => {
    let mv = false;
    Object.values(S.D).forEach(d => d.an.forEach(a => { if (Math.abs(a.k - a.t) > 0.001) { a.k += Math.sign(a.t - a.k) * Math.min(Math.abs(a.t - a.k), dt * 0.8); a.set(a.k); mv = true; } }));
    if (Math.abs(S.ex - S.exT) > 0.001) { S.ex += Math.sign(S.exT - S.ex) * Math.min(Math.abs(S.exT - S.ex), dt * 0.9); [0, 1, 2].forEach(i => S.subs[i].forEach(g => { g.position.y = S.ex * (2 - i) * EXH; })); mv = true; }
    let fl = false; S.flows.forEach(F => { if (!F.act) return; fl = true; F.off = (F.off + dt * 5) % F.tot; F.dots.forEach((m, k) => { m.position.copy(at(F, (F.off + k * F.tot / F.dots.length) % F.tot)); }); });
    return mv || fl;
  };
  Object.values(S.D).forEach(d => d.an.forEach(a => { a.k = a.t = d.on ? 1 : 0; a.set(a.k); }));
  solve();
  const tour = spec.tour || [];
  let ti = -1;
  const showT = () => { const s = tour[ti]; if (!s) return; if (s.cam) api.cam(...s.cam); if (s.do) s.do({ setIso, ex: v => { S.exT = v; [0, 1, 2].forEach(i => { lay[i].visible = v > 0.5; }); api.btn('ex', v ? 'Rassembler les phases' : 'Écarter les phases'); api.req(); }, S, solve }); api.say(`<b>Visite ${ti + 1}/${tour.length} · ${esc(s.t)}</b><br>${s.h}<span class="hz3-tn">${ti > 0 ? '<button type="button" class="btn ghost" data-tn="-1">Précédent</button>' : ''}${ti < tour.length - 1 ? '<button type="button" class="btn" data-tn="1">Étape suivante</button>' : '<button type="button" class="btn" data-tn="0">Terminer la visite</button>'}</span>`); };
  api.onRead(e => { const b = e.target.closest('[data-tn]'); if (!b) return; const v = +b.dataset.tn; if (!v) { ti = -1; api.say('Visite terminée. Manœuvrez librement : touchez un sectionneur ou un disjoncteur, dans la maquette ou sur le schéma.'); return; } ti = Math.max(0, Math.min(tour.length - 1, ti + v)); showT(); });
  const reset = () => { S.tm.forEach(c => c()); S.tm = []; S.busy = false; S.fault.clear(); Object.values(S.D).forEach(d => { d.on = d.ty !== 'es' && d.def !== false; }); if (spec.reset) spec.reset(S); solve(); };
  Object.values(S.D).forEach(d => { d.def = d.on; }); spec.reset = spec.reset || (S2 => Object.values(S2.D).forEach(d => { d.on = d.def; }));
  const seq = (L, done) => { S.busy = true; L.forEach(([ms, txt, fn], k) => S.tm.push(window.U.clk.after(ms, () => { if (fn) fn(); solve(); api.say(txt); if (k === L.length - 1) { S.busy = false; if (done) done(); } }))); };
  const acts = [{ id: 'tour', t: 'Visite guidée', run: () => { ti = 0; showT(); return ''; } }, { id: 'ex', t: 'Écarter les phases', run: () => { S.exT = S.exT ? 0 : 1; lay.forEach(g => { g.visible = !!S.exT; }); api.btn('ex', S.exT ? 'Rassembler les phases' : 'Écarter les phases'); if (S.exT) api.cam(res.exCam[0], res.exCam[1], res.exCam[2], res.exCam[3]); return S.exT ? '<b>Phases écartées</b> : chaque étage est une phase. Les trois étages sont identiques : c\'est exactement ce que le schéma unifilaire dessine avec un seul trait.' : 'Phases rassemblées : la disposition réelle.'; } }, { id: 'iso', t: 'Une phase à la fois', run: () => { const k = S.iso >= 2 ? -1 : S.iso + 1; setIso(k); api.btn('iso', k < 0 ? 'Une phase à la fois' : k < 2 ? `Phase ${PHN[k + 1]} seule` : 'Toutes les phases'); return k < 0 ? 'Toutes les phases visibles.' : `<b>Phase ${PHN[k]} seule</b> : suivez-la de la ligne jusqu'au transformateur. Elle ne touche que le tube ${PHN[k]} du jeu de barres.`; } }]
    .concat((res.actions || []).map(a => ({ id: a.id, t: a.t, run: () => { if (S.busy) return 'Une manœuvre est en cours : patientez.'; return a.run({ S, solve, seq, reset, api }); } })))
    .concat([{ id: 'rz', t: 'Rétablir', run: () => { reset(); (res.actions || []).forEach(a => { if (a.t0) api.btn(a.id, a.t0); }); return 'Poste remis dans son état normal.'; } }]);
  lay.forEach((g, i) => g.add(K.box(0.01, 0.01, 0.01, 0x000000, 0, 0, 0)));
  return { center: res.cam[0], dist: res.cam[1], th: res.cam[2], ph: res.cam[3], lab: true, tags: (res.tags || []).concat([0, 1, 2].map(i => [`Phase ${PHN[i]}`, [res.layX || -30, HB + (2 - i) * EXH + 1.5, res.layZ || 0], 'lay' + i])), actions: acts, tick, devPick: pickDev, stop: () => S.tm.forEach(clearTimeout),
    uni: el => { uEl = el; el.innerHTML = `<p class="hz3-ut">Le schéma unifilaire, vu de dessus comme la maquette : touchez un appareil ici ou dans la 3D. <span>Rond plein = sectionneur de barre fermé, rond vide = ouvert ; carré plein = disjoncteur fermé.</span></p><div class="hz-sc"><svg class="hz-svg" role="img" aria-label="Schéma unifilaire synchronisé"><g></g></svg></div>`; el.querySelector('svg').addEventListener('click', e => { const g = e.target.closest('[data-d]'); if (g) pickDev(g.dataset.d); }); drawU(); } };
}

/* ======== les quatre architectures ======== */
const ZL = { cb: -11, ct: -15, s1: -19, s2: -21.4, g: -26 }, ZT = { cb: 11, ct: 15, t: 22 };
const MAKE = {
  s: { t: 'Simple barre en 3D : 2 lignes, 2 transformateurs, phase par phase', lab: { B: 'la barre' },
    make: ({ bus, lineBay, tfoBay }) => {
      bus('B', [-3, 0, 3], -29, 29, [-28, -14, 0, 14, 28], 'Barre (3 phases)', 'bl');
      lineBay('L1', -21, -1, ['B'], 'B', 'L1', ZL); lineBay('L2', -7, -1, ['B'], 'B', 'L2', ZL); tfoBay('T1', 7, 1, ['B'], 'B', 'T1', ZT); tfoBay('T2', 21, 1, ['B'], 'B', 'T2', ZT);
      return { cam: [[0, 4, -1], 72, 0.62, 0.95], exCam: [[0, 14, 0], 82, 0.95, 1.12], layX: -33,
        tags: [['Arrivée L1', [-21, 15, -26], 'lig'], ['Arrivée L2', [-7, 15, -26], 'lig'], ['Départ T1', [7, 8.5, 22], 'tfo'], ['Départ T2', [21, 8.5, 22], 'tfo'], ['Barre : 3 tubes', [-31, 11, 0], 'bus']],
        actions: [{ id: 'df', t: 'Défaut sur la barre', run: ({ S, seq }) => { seq([[0, '<b>Court-circuit sur la barre !</b>', () => { S.fault.add('B'); }], [900, '<b>La protection de barres ouvre tous les disjoncteurs raccordés à la barre</b> : comme il n\'y en a qu\'une, <b>tout le poste</b> est hors tension. Les lignes restent sous tension côté ligne (alimentées par les postes voisins), mais plus rien ne passe.', () => { ['L1', 'L2', 'T1', 'T2'].forEach(b => { S.D[b + '.DJ'].on = false; }); }]]); return ''; } },
          { id: 'mt', t: 'Entretenir le disjoncteur de T1', run: ({ S, seq }) => { seq([[0, '<b>1. On ouvre le disjoncteur de T1</b> : T1 n\'est plus alimenté.', () => { S.D['T1.DJ'].on = false; }], [2200, '<b>2. On ouvre le sectionneur de barre de T1</b> (bras replié) : le disjoncteur est séparé de la barre, il peut être consigné. Pendant tout l\'entretien, <b>T1 reste coupé</b> : en simple barre, un disjoncteur en entretien arrête son départ.', () => { S.D['T1.SB'].on = false; }]]); return ''; } }] };
    },
    tour: [
      { t: 'Un trait = trois conducteurs', cam: [[0, 9, 0], 34, 0.35, 1.05], h: 'Le « trait » de la barre sur le schéma, ce sont ici <b>trois tubes</b> parallèles : L1 (corail), L2 (jaune), L3 (bleu). Chaque phase a son tube.' },
      { t: 'Une ligne arrive avec ses trois phases', cam: [[-21, 8, -24], 30, 0.6, 1.05], h: 'La ligne L1 arrive sur le portique : trois conducteurs, un par phase, chacun accroché par sa chaîne d\'isolateurs. Le courant arrive du poste voisin (les petites billes).' },
      { t: 'Chaque phase suit son propre chemin', cam: [[-21, 6, -14], 26, 0.25, 1.15], h: 'Les trois phases descendent la travée côte à côte, chacune avec <b>son</b> sectionneur de ligne, <b>son</b> TC, <b>son</b> pôle de disjoncteur. Trois appareils identiques par fonction.' },
      { t: 'Le raccordement à la barre', cam: [[-21, 8, 0], 16, 0.9, 1.0], h: 'Regardez bien : la phase L1 de la travée monte vers le tube L1 <b>et seulement lui</b>, par son pantographe. Les pantographes sont donc en diagonale : chacun est juste sous le tube de sa phase. Les conducteurs des autres phases passent dessous sans toucher.', do: ({ setIso }) => setIso(-1) },
      { t: 'Une seule phase, pour voir', cam: [[0, 6, -2], 58, 0.6, 0.95], h: 'Voici la phase L1 seule : de chaque ligne vers le tube L1, puis du tube L1 vers chaque transformateur. Les phases L2 et L3 font exactement la même chose, sur leurs propres tubes.', do: ({ setIso }) => setIso(0) },
      { t: 'Trois étages identiques', cam: [[0, 14, 0], 82, 0.95, 1.12], h: 'Écartons les phases : trois « étages » identiques. Le schéma unifilaire (sous la maquette) dessine un seul de ces étages, et on sait que les deux autres sont pareils.', do: ({ setIso, ex }) => { setIso(-1); ex(1); } },
      { t: 'Le transformateur reçoit ses trois phases', cam: [[7, 5, 18], 24, 0.5, 1.05], h: 'Chaque phase arrive sur sa traversée HT. Maintenant, touchez un disjoncteur ou un sectionneur pour le manœuvrer, ou lancez un défaut sur la barre.', do: ({ ex }) => ex(0) }
    ] },
  t: { t: 'Simple barre tronçonnée en 3D : deux tronçons reliés par un disjoncteur de tronçonnement', lab: { A: 'le tronçon 1', C: 'le tronçon 2' },
    make: ({ bus, lineBay, tfoBay, sel, cb, wire, W2, mz, S }) => {
      bus('A', [-3, 0, 3], -31, -3.6, [-30, -17, -4], 'Tronçon 1'); bus('C', [-3, 0, 3], 3.6, 31, [4, 17, 30], 'Tronçon 2', 'ar');
      lineBay('L1', -23, -1, ['A'], 'A', 'L1', ZL); tfoBay('T1', -11, 1, ['A'], 'A', 'T1', ZT); lineBay('L2', 11, -1, ['C'], 'C', 'L2', ZL); tfoBay('T2', 23, 1, ['C'], 'C', 'T2', ZT);
      const Z = [-3, 0, 3]; sel('TR.SA', 'A', 'TR.1', Z.map(z => [-4.6, z]), 'Tronçonnement : sectionneur côté tronçon 1', -4.6, 0); sel('TR.SC', 'C', 'TR.2', Z.map(z => [4.6, z]), 'Tronçonnement : sectionneur côté tronçon 2', 4.6, 0);
      cb('TR.DJ', 'TR.1', 'TR.2', Z.map(z => [0, z]), 'x', 'Tronçonnement : disjoncteur', 0, 0);
      Z.forEach((z, i) => { wire('cond', 'TR.1', i, [-4.6, HC, z], [-0.8, HC, z]); wire('cond', 'TR.2', i, [0.8, HC, z], [4.6, HC, z]); }); W2(-4.6, 0, 0, 0, 'TR.1'); W2(0, 0, 4.6, 0, 'TR.2');
      return { cam: [[0, 4, -1], 74, 0.62, 0.95], exCam: [[0, 14, 0], 84, 0.95, 1.12], layX: -35,
        tags: [['Tronçon 1', [-20, 11.5, 4], 'bus'], ['Tronçon 2', [20, 11.5, 4], 'bus'], ['Tronçonnement', [0, 9.2, -4.5], 'dj'], ['L1', [-23, 15, -26], 'lig'], ['T1', [-11, 8.5, 22], 'tfo'], ['L2', [11, 15, -26], 'lig'], ['T2', [23, 8.5, 22], 'tfo']],
        actions: [{ id: 'df', t: 'Défaut sur le tronçon 1', run: ({ S, seq }) => { seq([[0, '<b>Court-circuit sur le tronçon 1 !</b>', () => { S.fault.add('A'); }], [900, '<b>La protection ouvre les disjoncteurs raccordés au tronçon 1</b> (L1, T1) <b>et le disjoncteur de tronçonnement</b>. Le tronçon 2 n\'a rien vu : L2 continue d\'alimenter T2. On n\'a perdu que la moitié du poste.', () => { ['L1', 'T1', 'TR'].forEach(b => { S.D[b + '.DJ'].on = false; }); }]]); return ''; } },
          { id: 'op', t: 'Exploiter les tronçons séparés', run: ({ S, seq }) => { seq([[0, '<b>On ouvre le disjoncteur de tronçonnement</b> : le poste devient deux petits postes indépendants. L1 alimente T1, L2 alimente T2. Utile pour limiter le courant de court-circuit ou séparer deux réseaux.', () => { S.D['TR.DJ'].on = false; }]]); return ''; } }] };
    },
    tour: [
      { t: 'Une barre coupée en deux', cam: [[0, 9, 0], 40, 0.3, 1.05], h: 'Les trois tubes sont coupés au milieu : à gauche le <b>tronçon 1</b>, à droite le <b>tronçon 2</b>. Chaque tronçon a ses trois phases.' },
      { t: 'Le disjoncteur de tronçonnement', cam: [[0, 7, 0], 16, 0.55, 1.0], h: 'Pour relier les deux tronçons, chaque phase descend du bout de son tube par un pantographe, traverse <b>son pôle de disjoncteur</b>, et remonte vers le tube de la même phase de l\'autre côté. Trois rangées identiques, une par phase.' },
      { t: 'Phase L2 seule', cam: [[0, 7, 0], 30, 0.6, 1.0], h: 'Avec la phase L2 seule, on voit le chemin complet : tube L2 du tronçon 1, pantographe, pôle L2 du disjoncteur, pantographe, tube L2 du tronçon 2.', do: ({ setIso }) => setIso(1) },
      { t: 'Deux moitiés de poste', cam: [[0, 4, -1], 74, 0.62, 0.95], h: 'Une ligne et un transformateur de chaque côté. Lancez un défaut sur le tronçon 1 : seule une moitié est perdue. Vous pouvez aussi manœuvrer chaque appareil.', do: ({ setIso }) => setIso(-1) }
    ] },
  d: { t: 'Double barre avec couplage en 3D : chaque départ choisit sa barre', lab: { B1: 'la barre 1', B2: 'la barre 2' }, gd: 130,
    make: ({ bus, lineBay, tfoBay, sel, cb, wire, W2, S }) => {
      const Z1 = [-10, -7, -4], Z2 = [4, 7, 10], zl = { cb: -17, ct: -21, s1: -25, s2: -27.4, g: -32 }, zt = { cb: 17, ct: 21, t: 28 };
      bus('B1', Z1, -31, 31, [-30, -18, -6, 6, 18, 30], 'Barre 1', 'ar'); bus('B2', Z2, -31, 31, [-30, -18, -6, 6, 18, 30], 'Barre 2', 'bl');
      lineBay('L1', -24, -1, ['B1', 'B2'], 'B1', 'L1', zl); lineBay('L2', -12, -1, ['B1', 'B2'], 'B2', 'L2', zl); tfoBay('T1', 12, 1, ['B1', 'B2'], 'B1', 'T1', zt); tfoBay('T2', 24, 1, ['B1', 'B2'], 'B2', 'T2', zt);
      sel('CP.S1', 'B1', 'CP.1', Z1.map((z, i) => [DX[i], z]), 'Couplage : sectionneur vers la barre 1', 0, -7); sel('CP.S2', 'B2', 'CP.2', Z2.map((z, i) => [DX[i], z]), 'Couplage : sectionneur vers la barre 2', 0, 7);
      cb('CP.DJ', 'CP.1', 'CP.2', DX.map(dx => [dx, 0]), 'z', 'Couplage : disjoncteur', 0, 0);
      DX.forEach((dx, i) => { wire('cond', 'CP.1', i, [dx, HC, Z1[i]], [dx, HC, -0.8]); wire('cond', 'CP.2', i, [dx, HC, 0.8], [dx, HC, Z2[i]]); }); W2(0, -7, 0, 0, 'CP.1'); W2(0, 0, 0, 7, 'CP.2');
      const tr = { id: 'tr', t: 'Transférer L1 sur la barre 2', t0: 'Transférer L1 sur la barre 2', run: ({ S, seq, api }) => { const from = S.D['L1.SB1'].on && !S.D['L1.SB2'].on ? 'B1' : S.D['L1.SB2'].on && !S.D['L1.SB1'].on ? 'B2' : null; if (!from) return 'L1 doit être sur une seule barre pour commencer.'; if (S.fault.size) return 'Rétablissez d\'abord le poste.'; const to = from === 'B1' ? 'B2' : 'B1', n = b => b === 'B1' ? 1 : 2;
        seq([[0, `<b>1. Le couplage est fermé</b> (ses trois pôles ont l'anneau rouge) : les deux barres sont reliées, phase par phase, au même potentiel.`, () => { S.D['CP.S1'].on = S.D['CP.S2'].on = S.D['CP.DJ'].on = true; }], [2600, `<b>2. On ferme les trois pantographes de L1 sous la barre ${n(to)}</b> : chaque phase de L1 touche maintenant le tube de sa phase sur les deux barres. Aucun arc : les tubes sont au même potentiel.`, () => { S.D['L1.S' + to].on = true; }], [5600, `<b>3. On ouvre les trois pantographes sous la barre ${n(from)}</b> : L1 est sur la barre ${n(to)}, sans aucune coupure.`, () => { S.D['L1.S' + from].on = false; }]], () => api.btn('tr', `Transférer L1 sur la barre ${n(from)}`)); return ''; } };
      return { cam: [[0, 4, -2], 86, 0.62, 0.95], exCam: [[0, 14, 0], 96, 0.95, 1.12], layX: -35, actions: [tr,
        { id: 'df', t: 'Défaut sur la barre 1', run: ({ S, seq }) => { const on1 = ['L1', 'L2', 'T1', 'T2'].filter(b => S.D[b + '.SB1'].on); seq([[0, '<b>Court-circuit sur la barre 1 !</b>', () => { S.fault.add('B1'); }], [900, `<b>La protection de barres ouvre les disjoncteurs des départs raccordés à la barre 1</b> (${on1.join(', ') || 'aucun'}) <b>et le couplage</b>. Elle le sait grâce à la position des pantographes : l'image des sectionneurs. La barre 2 et ses départs continuent.`, () => { on1.forEach(b => { S.D[b + '.DJ'].on = false; }); S.D['CP.DJ'].on = false; }]]); return ''; } }],
        tags: [['Barre 1 : 3 tubes', [-34, 11, -7], 'bus'], ['Barre 2 : 3 tubes', [-34, 11, 7], 'bus'], ['Couplage', [0, 9.5, 0], 'dj'], ['L1', [-24, 15, -32], 'lig'], ['L2', [-12, 15, -32], 'lig'], ['T1', [12, 8.5, 28], 'tfo'], ['T2', [24, 8.5, 28], 'tfo']] };
    },
    tour: [
      { t: 'Deux barres, six tubes', cam: [[0, 9, 0], 44, 0.3, 1.05], h: 'Deux jeux de barres, chacun avec ses trois tubes L1, L2, L3 : la <b>barre 1</b> (devant les lignes) et la <b>barre 2</b> (côté transformateurs).' },
      { t: 'Deux pantographes par phase', cam: [[-24, 8, 0], 22, 0.9, 1.0], h: 'Chaque travée a, <b>pour chaque phase</b>, un pantographe sous le tube de sa phase de la barre 1 et un autre sous celui de la barre 2 : six pantographes par travée. Ici L1 est sur la barre 1 : ses bras sont dépliés sous la barre 1, repliés sous la barre 2.' },
      { t: 'La phase L1 seule', cam: [[0, 6, 0], 62, 0.6, 0.95], h: 'Avec une seule phase, c\'est lisible : chaque travée a son conducteur qui passe sous les deux tubes L1 et ne touche que celui dont le pantographe est déplié.', do: ({ setIso }) => setIso(0) },
      { t: 'Le couplage', cam: [[0, 7, 0], 22, 0.45, 1.0], h: 'Au milieu, la travée de couplage : pour chaque phase, un pantographe sous la barre 1, un pôle de disjoncteur, un pantographe sous la barre 2. Fermé, il met les deux barres au même potentiel.', do: ({ setIso }) => setIso(-1) },
      { t: 'À vous', cam: [[0, 4, -2], 86, 0.62, 0.95], h: 'Lancez le <b>transfert de L1</b> et regardez les bras bouger, ou le <b>défaut sur la barre 1</b>. Vous pouvez aussi manœuvrer chaque appareil vous-même : l\'interverrouillage vous arrêtera si la manœuvre est dangereuse.' }
    ] },
  h: { t: 'Disjoncteur et demi en 3D : trois disjoncteurs pour deux départs', lab: { B1: 'la barre 1', B2: 'la barre 2' }, gd: 90, gw: 80, exh: 14,
    make: ({ bus, sel, cb, wire, W2, S, gantry, tfoX, flow, N, sub, K, part }) => {
      const Z1 = [-23, -20, -17], Z2 = [17, 20, 23], H2 = [12, 13.6, 15.2];
      bus('B1', Z1, -18, 18, [-17, 0, 17], 'Barre 1'); bus('B2', Z2, -18, 18, [-17, 0, 17], 'Barre 2', 'bl');
      const dia = (id, X, sideX, fa, fb) => {
        sel(id + '.S1', 'B1', id + '.a', Z1.map((z, i) => [X + DX[i], z]), `${id} : sectionneur vers la barre 1`, X, -20); sel(id + '.S2', 'B2', id + '.b', Z2.map((z, i) => [X + DX[i], z]), `${id} : sectionneur vers la barre 2`, X, 20);
        cb(id + '.DJ1', id + '.a', fa.n, DX.map(dx => [X + dx, -11]), 'z', `${id} : disjoncteur côté barre 1`, X, -11); cb(id + '.DJ2', fa.n, fb.n, DX.map(dx => [X + dx, 0]), 'z', `${id} : disjoncteur du milieu`, X, 0); cb(id + '.DJ3', fb.n, id + '.b', DX.map(dx => [X + dx, 11]), 'z', `${id} : disjoncteur côté barre 2`, X, 11);
        DX.forEach((dx, i) => { const x = X + dx; wire('cond', id + '.a', i, [x, HC, Z1[i]], [x, HC, -11.8]); wire('cond', fa.n, i, [x, HC, -10.2], [x, HC, -0.8]); wire('cond', fb.n, i, [x, HC, 0.8], [x, HC, 10.2]); wire('cond', id + '.b', i, [x, HC, 11.8], [x, HC, Z2[i]]);
          [[fa, -5.5], [fb, 5.5]].forEach(([f, zt]) => { wire('cond', f.n, i, [x, HC, zt], [x, H2[i], zt]); wire('cond', f.n, i, [x, H2[i], zt], [sideX, H2[i], zt]); }); });
        W2(X, -20, X, -11, id + '.a'); W2(X, -11, X, 0, fa.n); W2(X, 0, X, 11, fb.n); W2(X, 11, X, 20, id + '.b'); W2(X, -5.5, sideX, -5.5, fa.n); W2(X, 5.5, sideX, 5.5, fb.n);
        const s = Math.sign(sideX), po = part('po'); po.add(K.box(0.5, 16, 0.5, 0x8a949a, sideX, 8, -5.5 - 2.5), K.box(0.5, 16, 0.5, 0x8a949a, sideX, 8, -5.5 + 2.5)); H2.forEach((y, i) => { po.add(K.box(0.4, 0.3, 5.4, 0x8a949a, sideX, y + 0.5, -5.5)); sub('lig', i).add(K.ins(1.0, 0.13, 0x9aa4a8, sideX, y, -5.5)); const m = K.sag([sideX, y, -5.5 + DX[i] * 0.6], [sideX + s * 30, y + 1, -5.5 + DX[i] * 1.2], 1.4, 0.06, PH[i]); sub('lig', i).add(m); N(fa.n).w.push([m, i]); });
        S.src.add(fa.n); S.u.t.push([fa.l, sideX + s * 4, -5.5, fa.n]);
        const tx = sideX + s * 4; part('tfo').add(K.box(2.6, 3.2, 6, 0x6e7d84, tx, 2.0, 5.5, { metalness: 0.4 })); [-2, 0, 2].forEach((o, i) => { sub('tfo', i).add(K.ins(2.4, 0.24, 0x8b4a2b, tx, 3.7, 5.5 + o)); const m = K.seg([sideX, H2[i], 5.5], [tx, 6.2, 5.5 + o], 0.07, PH[i]); sub('cond', i).add(m); N(fb.n).w.push([m, i]); });
        S.load.add(fb.n); S.u.t.push([fb.l, tx + s * 3, 5.5, fb.n]);
        flow(fb.n, DX.map((dx, i) => [[X + dx, HC, 0.8], [X + dx, HC, 5.5], [X + dx, H2[i], 5.5], [sideX, H2[i], 5.5], [tx, 6.2, 5.5 + [-2, 0, 2][i]]]), 'out', () => true);
        flow(fa.n, DX.map((dx, i) => [[sideX + s * 20, H2[i] + 1, -5.5], [sideX, H2[i], -5.5], [X + dx, H2[i], -5.5], [X + dx, HC, -5.5], [X + dx, HC, -10.2]]), 'feed', () => true);
      };
      dia('D1', -8, -24, { n: 'L1', l: 'L1' }, { n: 'T1', l: 'T1' }); dia('D2', 8, 24, { n: 'L2', l: 'L2' }, { n: 'T2', l: 'T2' });
      return { cam: [[0, 5, 0], 74, 0.55, 0.95], exCam: [[0, 18, 0], 96, 0.95, 1.12], layX: -26, layZ: -20,
        tags: [['Barre 1', [-21, 11, -20], 'bus'], ['Barre 2', [-21, 11, 20], 'bus'], ['Diamètre D1', [-8, 9.5, -14], 'dj'], ['Diamètre D2', [8, 9.5, -14], 'dj'], ['L1', [-24, 17.5, -5.5], 'lig'], ['T1', [-20, 8.5, 5.5], 'tfo'], ['L2', [24, 17.5, -5.5], 'lig'], ['T2', [20, 8.5, 5.5], 'tfo']],
        actions: [{ id: 'df', t: 'Défaut sur la barre 1', run: ({ S, seq }) => { seq([[0, '<b>Court-circuit sur la barre 1 !</b>', () => { S.fault.add('B1'); }], [900, '<b>Seuls les disjoncteurs côté barre 1 s\'ouvrent</b> (un par diamètre). Toutes les lignes et tous les transformateurs restent alimentés par la barre 2 et les disjoncteurs du milieu : <b>aucun départ perdu</b>.', () => { S.D['D1.DJ1'].on = false; S.D['D2.DJ1'].on = false; }]]); return ''; } },
          { id: 'mt', t: 'Entretenir le disjoncteur du milieu de D1', run: ({ S, seq }) => { seq([[0, '<b>On ouvre le disjoncteur du milieu de D1</b> : L1 reste reliée à la barre 1, T1 reste relié à la barre 2. <b>Aucun départ coupé</b> pendant l\'entretien. (En vrai, chaque disjoncteur a aussi des sectionneurs de part et d\'autre pour le consigner ; ils ne sont pas dessinés ici.)', () => { S.D['D1.DJ2'].on = false; }]]); return ''; } }] };
    },
    flowOut: (F, live) => live.has(F.bay),
    tour: [
      { t: 'Deux barres face à face', cam: [[0, 9, 0], 56, 0.25, 1.0], h: 'La barre 1 au fond, la barre 2 devant, chacune avec ses trois tubes. Entre elles, des <b>diamètres</b>.' },
      { t: 'Un diamètre, phase par phase', cam: [[-8, 7, 0], 30, 0.9, 1.05], h: 'Pour chaque phase : pantographe sous la barre 1, puis <b>trois pôles de disjoncteur en série</b>, puis pantographe sous la barre 2. Trois rangées identiques, une par phase.' },
      { t: 'Les départs sont pris entre les disjoncteurs', cam: [[-14, 10, 0], 30, 1.2, 1.0], h: 'Entre le 1<sup>er</sup> et le 2<sup>e</sup> disjoncteur, chaque phase monte et part vers la ligne L1. Entre le 2<sup>e</sup> et le 3<sup>e</sup>, elle part vers le transformateur T1. Les trois phases partent à trois hauteurs pour ne jamais se croiser.' },
      { t: 'Phase L1 seule', cam: [[0, 8, 0], 60, 0.6, 0.95], h: 'Chaque départ est alimenté <b>des deux côtés</b> : par la barre 1 et par la barre 2. C\'est pour cela qu\'un défaut de barre ou l\'entretien d\'un disjoncteur ne coupe personne.', do: ({ setIso }) => setIso(0) },
      { t: 'À vous', cam: [[0, 5, 0], 74, 0.55, 0.95], h: 'Lancez un défaut sur la barre 1, ou l\'entretien du disjoncteur du milieu, et vérifiez que tout reste alimenté.', do: ({ setIso }) => setIso(-1) }
    ] }
};
const MOD = HZ.D3 && HZ.D3.list;
if (MOD) Object.entries(MAKE).forEach(([k, spec]) => { MOD['arch_' + k] = { t: spec.t, info: INFO, build: (THREE, K, part, api) => build(THREE, K, part, api, spec) }; });
}
