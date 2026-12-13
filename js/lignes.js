/* Module : protections de ligne 21 / 87L / 85 / 25 (P444, P545) */
{
const U = window.U, n = U.n;
let Z = { len: 50, m: 90, rf: 2, z1: 80, z2: 120, z3: 180, rr: 10, pott: false };
let L = { sc: 'ext', ia: 4, ib: 2, asym: 1, ic: 0.03, is1: 0.2, k1: 30, is2: 2, k2: 150 };
let Y = { du: 4, df: 0.05, ph: 35, mode: 'vv', mu: 10, mf: 0.1, mphi: 20, tcb: 80 };
const r0 = 0.05, x0 = 0.40, CTR = 1000, VTR = 225000 / 100, KS = CTR / VTR;
const TH = Math.atan2(x0, r0);
function quad(X, R) { const t = Math.tan(TH); return [[-0.25 * R, -0.2 * R], [R - 0.2 * R / t, -0.2 * R], [R + X / t, X], [-0.25 * R, X]]; }
function inPoly(p, P) { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (c !== 0) { if (s === 0) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } } return true; }
function zonesOf() { const XL = Z.len * x0; return [['Z1', Z.z1 / 100 * XL, Z.rr, 0], ['Z2', Z.z2 / 100 * XL, 1.25 * Z.rr, 350], ['Z3', Z.z3 / 100 * XL, 1.5 * Z.rr, 800]].map(([k, X, R, t]) => ({ k, X, R, t, P: quad(X, R) })); }
function locate(m) { const p = [m / 100 * Z.len * r0 + Z.rf, m / 100 * Z.len * x0]; const zs = zonesOf(); const z = zs.find(q => inPoly(p, q.P)); return { p, z }; }
function drawRX(s) {
  const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
  const zs = zonesOf(), f = locate(Z.m), z3 = zs[2], t = Math.tan(TH);
  const Rmin = -0.45 * z3.R, Rmax = Math.max(z3.R + z3.X / t, f.p[0]) * 1.12 + 1, Xmin = -0.3 * z3.R, Xmax = Math.max(z3.X, f.p[1], 2 * Z.len * x0 * 0.55) * 1.08;
  const m = { l: 40, r: 16, t: 16, b: 34 }, sc = Math.min((W - m.l - m.r) / (Rmax - Rmin), (H - m.t - m.b) / (Xmax - Xmin));
  const ox = m.l + ((W - m.l - m.r) - sc * (Rmax - Rmin)) / 2 - Rmin * sc, oy = m.t + sc * Xmax;
  const P = ([r, x]) => [ox + r * sc, oy - x * sc];
  let o = `<line class="ax" x1="${P([Rmin, 0])[0]}" y1="${oy}" x2="${P([Rmax, 0])[0]}" y2="${oy}"/><line class="ax" x1="${ox}" y1="${P([0, Xmin])[1]}" x2="${ox}" y2="${P([0, Xmax])[1]}"/>`;
  o += `<text x="${W - 6}" y="${H - 8}" text-anchor="end">R (Ω primaire) →</text><text x="${ox + 6}" y="${m.t + 10}" style="font-weight:600">X (Ω)</text>`;
  const cols = ['var(--hvt)', 'var(--mvt)', 'var(--mut)'];
  zs.slice().reverse().forEach((q, i) => { const c = cols[2 - i]; o += `<polygon points="${q.P.map(p => P(p).join(',')).join(' ')}" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="2"/>`; const tl = P(q.P[3]); o += `<text x="${tl[0] + 6}" y="${tl[1] + 16}" style="fill:${c};font-weight:700">${q.k}</text>`; });
  const e1 = P([Z.len * r0, Z.len * x0]), e2 = P([2 * Z.len * r0, 2 * Z.len * x0]);
  o += `<line x1="${ox}" y1="${oy}" x2="${e1[0]}" y2="${e1[1]}" stroke="var(--ink)" stroke-width="3"/><line x1="${e1[0]}" y1="${e1[1]}" x2="${e2[0]}" y2="${e2[1]}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  o += `<circle cx="${e1[0]}" cy="${e1[1]}" r="4" fill="var(--ink)"/><text x="${e1[0] - 10}" y="${e1[1] - 8}" text-anchor="end" style="fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:4px">poste distant</text>`;
  const fp = P(f.p); o += `<circle cx="${fp[0]}" cy="${fp[1]}" r="8" fill="var(--warn)" stroke="var(--bg)" stroke-width="2"/><text x="${fp[0] + 12}" y="${fp[1] + 5}" style="fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px">défaut</text>`;
  s.innerHTML = o;
}
const p54 = (ib, s) => ib < s.is2 ? s.is1 + s.k1 / 100 * ib : s.is1 + s.k1 / 100 * s.is2 + s.k2 / 100 * (ib - s.is2);
function curve(fn, xM, yM) { const p = []; for (let k = 0; k <= 100; k++) { const x = xM * k / 100, y = fn(x); if (y > yM) { if (p.length) { const [a, b] = p[p.length - 1]; p.push([a + (x - a) * (yM - b) / (y - b), yM]); } break; } p.push([x, y]); } return p; }
const M = {
  id: 'lignes', tab: 'Lignes 21 · 87L · 25', t2: 'dist',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Protéger une ligne 225 kV</h1><p>Distance P444, différentielle P545, téléaction et synchronisme : placez le défaut et regardez qui déclenche, et quand.</p></header><div class="sub" id="li-sub"></div><div id="li-box"></div><div class="learn-here"></div>`;
    this.el = el;
    U.sub(el.querySelector('#li-sub'), [['dist', 'Distance 21 et téléaction'], ['l87', 'Différentielle 87L'], ['sync', 'Synchronisme 25']], this.t2, v => { this.t2 = v; this.draw(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b) return; const o = JSON.parse(b.dataset.try); this.t2 = o.tab; if (o.Z) Object.assign(Z, o.Z); if (o.L) Object.assign(L, o.L); if (o.Y) Object.assign(Y, o.Y); el.querySelectorAll('#li-sub button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === o.tab))); this.draw(); el.querySelector('#li-sub').scrollIntoView({ behavior: 'smooth' }); });
    this.draw();
  },
  draw() { cancelAnimationFrame(this.raf || 0); this['d_' + this.t2](this.el.querySelector('#li-box')); },
  d_dist(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div id="li-dv" aria-live="polite"></div><div class="card"><div class="fig" style="min-height:440px"><svg id="li-rx" role="img" aria-label="Plan R-X avec zones de distance"></svg></div><p class="note">Caractéristique quadrilatérale simplifiée. Défaut alimenté d'un seul côté : en réalité l'apport du poste distant fait paraître la résistance de défaut plus grande.</p></div>
      <div class="card"><h3 style="font-size:18px;margin-bottom:6px">Du primaire au secondaire</h3><p class="note" style="margin:0 0 8px">TC ${CTR}/1, TT 225 kV/100 V : Z sec = Z prim × ${CTR} / ${n(VTR, 0)} = Z prim × ${n(KS, 3)}</p><div class="scroll"><table><thead><tr><th>Grandeur</th><th class="n">Primaire</th><th class="n">Secondaire</th><th class="n">Temps</th></tr></thead><tbody id="li-st"></tbody></table></div></div></div>
      <div class="card">${U.range('li-m', 'Position du défaut (% de la ligne)', 0, 200, 1, Z.m, Z.m + ' %')}${U.range('li-rf', 'Résistance de défaut', 0, 25, 0.5, Z.rf, n(Z.rf) + ' Ω')}
      <label class="chk"><input type="checkbox" id="li-pott" ${Z.pott ? 'checked' : ''}> Téléaction POTT active (signal vers le poste distant)</label>
      <div class="lbl">Ligne et réglages (exemple)</div>${U.range('li-len', 'Longueur de la ligne', 10, 120, 1, Z.len, Z.len + ' km')}${U.range('li-z1', 'Portée Z1', 60, 90, 5, Z.z1, Z.z1 + ' %')}${U.range('li-z2', 'Portée Z2', 100, 160, 5, Z.z2, Z.z2 + ' %')}${U.range('li-z3', 'Portée Z3', 150, 250, 10, Z.z3, Z.z3 + ' %')}${U.range('li-rr', 'Portée résistive Z1', 2, 25, 0.5, Z.rr, n(Z.rr) + ' Ω')}
      <p class="note">Ligne : ${r0} + j${n(x0, 2)} Ω/km (valeur typique d'une ligne aérienne 225 kV).</p></div></div>`;
    const q = s => b.querySelector(s), svg = q('#li-rx');
    if (!svg._ro) { svg._ro = new ResizeObserver(() => drawRX(svg)); svg._ro.observe(svg); }
    const upd = () => {
      const f = locate(Z.m), zs = zonesOf(), ZL = Math.hypot(Z.len * r0, Z.len * x0);
      const loc = f.z ? f.z.t : null;
      let remote = null; if (Z.m <= 100) { const save = Z.m; const g = locate(100 - Z.m); remote = g.z ? g.z.t : null; Z.m = save; }
      const fast = Z.pott && Z.m <= 100 && f.z && f.z.k !== 'Z3' && remote != null && remote <= 350;
      const tl = loc == null ? null : (fast ? 0 : loc), tr = remote == null ? null : (Z.pott && Z.m <= 100 && f.z && f.z.k !== 'Z3' && remote <= 350 ? 0 : remote);
      const tx = v => v == null ? 'ne déclenche pas' : v === 0 ? 'instantané' : v + ' ms';
      let cls = 'ok', t, s;
      if (Z.m > 100) { t = `Défaut sur la ligne suivante : ${f.z ? f.z.k + ', ' + tx(loc) : 'hors zones'}`; s = "La protection de la ligne suivante doit agir d'abord ; ici on ne fait que secourir, temporisé. Le poste distant voit le défaut en arrière : pas de signal de téléaction."; cls = f.z && f.z.k === 'Z1' ? 'bad' : 'ok'; }
      else { t = `Local : ${f.z ? f.z.k : 'hors zones'}, ${tx(tl)} · Poste distant : ${tx(tr)}`; s = fast ? 'POTT : chaque extrémité voit le défaut en avant et reçoit le signal de l\'autre : déclenchement accéléré (plus le temps de transmission).' : (f.z && f.z.k === 'Z2' ? 'Fin de ligne : sans téléaction, ce poste attend la temporisation de Z2. Activez POTT.' : f.z ? 'Défaut éliminé.' : 'Défaut trop résistant pour la distance : c\'est le rôle de la 67N ou de la 87L.'); cls = f.z ? (tl > 0 || tr > 0 ? 'warn' : 'ok') : 'bad'; }
      q('#li-dv').innerHTML = `<div class="verdict ${cls}">${t}<small>Z apparente = ${n(f.p[0], 1)} + j${n(f.p[1], 1)} Ω, soit ${n(Math.hypot(...f.p) * KS, 2)} Ω au secondaire. ${s}</small></div>`;
      q('#li-st').innerHTML = [['|Z ligne|', ZL, '–'], ...zs.map(z => [z.k + ' (portée en X)', z.X, z.t ? z.t + ' ms' : 'instantané']), ['Portée résistive Z1', Z.rr, '–']].map(([a, v, tm]) => `<tr><td>${a}</td><td class="n">${n(v, 2)} Ω</td><td class="n">${n(v * KS, 2)} Ω</td><td class="n">${tm}</td></tr>`).join('');
      drawRX(svg);
    };
    [['m', v => v + ' %'], ['rf', v => n(v) + ' Ω'], ['len', v => v + ' km'], ['z1', v => v + ' %'], ['z2', v => v + ' %'], ['z3', v => v + ' %'], ['rr', v => n(v) + ' Ω']].forEach(([k, f]) => q('#li-' + k).oninput = e => { Z[k] = +e.target.value; q('#li-' + k + '-o').textContent = f(Z[k]); upd(); });
    q('#li-pott').onchange = e => { Z.pott = e.target.checked; upd(); };
    upd();
  },
  d_l87(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div id="li-lv" aria-live="polite"></div><div class="card"><div class="fig" style="min-height:320px"><svg id="li-lp" role="img" aria-label="Caractéristique de la 87L"></svg></div><p class="note">Forme de la caractéristique type P54x : Is1 + k1·Ibias puis seconde pente k2 au-delà de Is2. Ibias = ½ (|IA| + |IB|).</p></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">Situation</div>${U.seg('li-sc', [['ext', 'Défaut externe traversant'], ['int', 'Défaut interne']], L.sc, 'Situation')}<div style="margin-top:12px"></div>
      ${U.range('li-ia', 'Courant à l\'extrémité A', 0, 10, 0.1, L.ia, n(L.ia) + ' pu')}${U.range('li-ib', 'Apport de l\'extrémité B (défaut interne)', 0, 10, 0.1, L.ib, n(L.ib) + ' pu')}
      ${U.range('li-asym', 'Asymétrie du canal de communication', 0, 8, 0.5, L.asym, n(L.asym) + ' ms')}${U.range('li-ic', 'Courant capacitif de la ligne', 0, 0.3, 0.01, L.ic, n(L.ic, 2) + ' pu')}
      <div class="lbl">Réglages (exemple)</div>${U.range('li-is1', 'Is1', 0.1, 1, 0.05, L.is1, n(L.is1, 2) + ' pu')}${U.range('li-k1', 'k1', 10, 60, 5, L.k1, L.k1 + ' %')}${U.range('li-k2', 'k2', 50, 200, 10, L.k2, L.k2 + ' %')}</div></div>`;
    const q = s => b.querySelector(s);
    const upd = () => {
      const phi = L.asym * 9 * Math.PI / 180;
      let re, im, ib;
      if (L.sc === 'ext') { re = L.ia - L.ia * Math.cos(phi); im = -L.ia * Math.sin(phi) + L.ic; ib = L.ia; }
      else { re = L.ia + L.ib * Math.cos(phi); im = L.ib * Math.sin(phi) + L.ic; ib = 0.5 * (L.ia + L.ib); }
      const id = Math.hypot(re, im), lim = p54(ib, L), trip = id > lim;
      const ok = L.sc === 'ext' ? !trip : trip;
      q('#li-lv').innerHTML = `<div class="verdict ${ok ? 'ok' : 'bad'}">${L.sc === 'ext' ? (trip ? 'Déclenchement intempestif sur défaut externe' : 'Stable sur défaut externe') : (trip ? 'Défaut interne éliminé aux deux extrémités' : 'Défaut interne non vu')}<small>Id = ${n(id, 2)} pu · Ibias = ${n(ib, 2)} pu · seuil = ${n(lim, 2)} pu. Erreur de phase due à l'asymétrie : ${n(L.asym * 9, 1)}°.${L.sc === 'ext' && trip ? ' Les deux extrémités ne datent plus leurs mesures au même instant : synchronisation GPS ou canal symétrique nécessaires.' : ''}</small></div>`;
      const xM = Math.max(4, ib * 1.3), yM = Math.max(2, id * 1.3);
      U.plot(q('#li-lp'), { xMax: xM, yMax: yM, xl: 'Ibias (pu)', yl: 'Id (pu)', fill: curve(x => p54(x, L), xM, yM), lines: [{ p: curve(x => p54(x, L), xM, yM), c: 'var(--hvt)', l: 'Caractéristique 87L' }], pts: [{ x: ib, y: id, c: 'var(--ink)', l: 'Point de fonctionnement' }] });
    };
    U.onSeg(b, 'li-sc', v => { L.sc = v; upd(); });
    [['ia', v => n(v) + ' pu'], ['ib', v => n(v) + ' pu'], ['asym', v => n(v) + ' ms'], ['ic', v => n(v, 2) + ' pu'], ['is1', v => n(v, 2) + ' pu'], ['k1', v => v + ' %'], ['k2', v => v + ' %']].forEach(([k, f]) => q('#li-' + k).oninput = e => { L[k] = +e.target.value; q('#li-' + k + '-o').textContent = f(L[k]); upd(); });
    upd();
  },
  d_sync(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div class="board"><div class="scroll" id="li-ph" style="display:flex;justify-content:center"></div><div class="legend"><span><i style="background:var(--hv)"></i>Tension barres</span><span><i style="background:var(--mv)"></i>Tension ligne</span><span><i style="background:var(--lv)"></i>Fenêtre d'angle autorisée</span></div></div><div id="li-yv" aria-live="polite"></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">Situation des tensions</div>${U.seg('li-mode', [['vv', 'Barre vive, ligne vive'], ['lm', 'Barre vive, ligne morte'], ['mm', 'Barre morte, ligne morte']], Y.mode, 'Mode')}<div style="margin-top:12px"></div>
      ${U.range('li-du', 'Écart de tension ΔU', 0, 25, 0.5, Y.du, n(Y.du) + ' %')}${U.range('li-df', 'Écart de fréquence Δf', 0, 0.5, 0.01, Y.df, n(Y.df, 2) + ' Hz')}${U.range('li-ph2', 'Écart de phase Δφ', -180, 180, 1, Y.ph, Y.ph + '°')}
      <button type="button" class="btn" id="li-go">Faire glisser les phaseurs (accéléré ×5)</button>
      <div class="lbl">Réglages (exemple)</div>${U.range('li-mu', 'ΔU max', 2, 20, 1, Y.mu, Y.mu + ' %')}${U.range('li-mf', 'Δf max', 0.02, 0.5, 0.01, Y.mf, n(Y.mf, 2) + ' Hz')}${U.range('li-mphi', 'Δφ max', 5, 40, 1, Y.mphi, Y.mphi + '°')}</div></div>`;
    const q = s => b.querySelector(s);
    const upd = () => {
      const ph = ((Y.ph + 540) % 360) - 180;
      let ok, t, s;
      if (Y.mode === 'vv') { const cu = Y.du <= Y.mu, cf = Y.df <= Y.mf, cp = Math.abs(ph) <= Y.mphi; ok = cu && cf && cp; t = ok ? 'Fermeture autorisée (RSYN.Rel = vrai)' : 'Fermeture refusée'; s = `ΔU ${cu ? 'OK' : 'trop grand'} · Δf ${cf ? 'OK' : 'trop grand'} · Δφ ${cp ? 'OK' : 'hors fenêtre'}. Pendant les ${Y.tcb} ms de fermeture du disjoncteur, l'angle tourne encore de ${n(360 * Y.df * Y.tcb / 1000, 1)}°.`; }
      else if (Y.mode === 'lm') { ok = true; t = 'Fermeture autorisée : mise sous tension de la ligne'; s = 'Ligne morte, barre vive (« dead line ») : pas de synchronisme à vérifier, à condition que ce mode soit autorisé dans les réglages et par l\'exploitant.'; }
      else { ok = false; t = 'Fermeture refusée'; s = 'Aucune tension de part et d\'autre : sauf procédure particulière de reprise, on ne ferme pas « en aveugle ».'; }
      q('#li-yv').innerHTML = `<div class="verdict ${ok ? 'ok' : 'bad'}">${t}<small>${s}</small></div>`;
      const R = 95, cx = 150, cy = 130, a0 = -Y.mphi * Math.PI / 180, a1 = Y.mphi * Math.PI / 180;
      const pt = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
      let o = `<svg width="300" height="260" viewBox="0 0 300 260" role="img" aria-label="Phaseurs barres et ligne"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#ffffff22"/>`;
      if (Y.mode === 'vv') { const [xa, ya] = pt(a0, R + 10), [xb, yb] = pt(a1, R + 10); o += `<path d="M${cx},${cy}L${xa},${ya}A${R + 10},${R + 10} 0 0 1 ${xb},${yb}Z" fill="var(--lv)" fill-opacity=".22" stroke="var(--lv)" stroke-width="1.5"/>`; }
      const arr = (a, r, c, w) => { const [x, y] = pt(a, r); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`; };
      if (Y.mode !== 'mm') o += arr(0, R, 'var(--hv)', 4);
      if (Y.mode === 'vv') o += arr(ph * Math.PI / 180, R * (1 - Y.du / 100), 'var(--mv)', 3.5);
      o += `<text x="${cx}" y="252" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">Δφ = ${Math.round(ph)}°</text>`;
      q('#li-ph').innerHTML = o + '</svg>';
    };
    U.onSeg(b, 'li-mode', v => { Y.mode = v; upd(); });
    [['du', 'du', v => n(v) + ' %'], ['df', 'df', v => n(v, 2) + ' Hz'], ['ph2', 'ph', v => v + '°'], ['mu', 'mu', v => v + ' %'], ['mf', 'mf', v => n(v, 2) + ' Hz'], ['mphi', 'mphi', v => v + '°']].forEach(([id, k, f]) => q('#li-' + id).oninput = e => { Y[k] = +e.target.value; q('#li-' + id + '-o').textContent = f(Y[k]); upd(); });
    q('#li-go').after(U.clk.bar(() => q('#li-go').click()));
    q('#li-go').onclick = () => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { Y.ph = Math.round(((Y.ph + 360 * Y.df * 5 + 540) % 360) - 180); q('#li-ph2').value = Y.ph; q('#li-ph2-o').textContent = Y.ph + '°'; upd(); return; }
      cancelAnimationFrame(this.raf || 0); const K = U.clk; let last = K.now(), t0 = last;
      const step = () => { const now = K.now(), dt = (now - last) / 1000; last = now; Y.ph = ((Y.ph + 360 * Math.max(Y.df, 0.01) * 5 * dt + 540) % 360) - 180; const r = Math.round(Y.ph); const inp = q('#li-ph2'); if (!inp) return; inp.value = r; q('#li-ph2-o').textContent = r + '°'; upd(); if (now - t0 < 6000) this.raf = requestAnimationFrame(step); };
      this.raf = requestAnimationFrame(step);
    };
    upd();
  },
  steps: [
    { t: 'Le terrain', h: `<p>Les lignes 225 kV traversent des kilomètres de campagne et de littoral : foudre, végétation, oiseaux, pollution saline. Ce sont les ouvrages les plus exposés du réseau.</p><p>La plupart des défauts sont <b>monophasés et fugitifs</b> : un arc qui s'éteint une fois la ligne ouverte. D'où trois exigences : éliminer vite, aux deux extrémités, puis refermer.</p>` },
    { t: 'La distance 21 : Z = U / I', h: `<p>La protection de distance divise la tension par le courant au point de mesure. Sur défaut franc, elle obtient l'impédance de la ligne entre le poste et le défaut, donc sa distance.</p><div class="calc">Ligne 50 km, z = 0,05 + j0,40 Ω/km<br>Z<sub>L</sub> = 2,5 + j20 Ω, |Z<sub>L</sub>| = 20,2 Ω<br>Défaut à 60 % : Z mesurée ≈ 1,5 + j12 Ω</div><p>Avantage : elle n'a besoin d'aucune liaison avec l'autre poste.</p>` },
    { t: 'Zones et temporisations', h: `<ul><li><b>Z1</b> ≈ 80 % de la ligne, instantanée. On ne va pas à 100 % : les erreurs de TC, de TT et de paramètres de ligne feraient déclencher pour un défaut juste après le poste distant.</li><li><b>Z2</b> ≈ 120 %, temporisée (ex. 350 ms) : couvre la fin de ligne et secourt le poste distant.</li><li><b>Z3</b> : secours lointain, plus temporisée.</li></ul><button type="button" class="btn ghost" data-try='{"tab":"dist","Z":{"m":90,"rf":2,"pott":false}}'>Essayer : défaut à 90 %</button>` },
    { t: 'Passer au secondaire', h: `<p>Le relais ne voit que les secondaires des TC et TT. Les réglages se convertissent :</p><div class="calc">Z<sub>sec</sub> = Z<sub>prim</sub> × (rapport TC / rapport TT)<br>TC 1000/1, TT 225 kV/100 V : 1000 / 2250 = 0,444<br>Z1 = 0,8 × 20,2 Ω = 16,2 Ω prim → <b>7,2 Ω sec</b></div><p>Une erreur sur un rapport fausse toutes les portées : c'est un point de contrôle obligatoire du plan de réglages.</p>` },
    { t: 'Résistance de défaut et 67N', h: `<p>Un défaut à travers un arbre ou un sol sec ajoute une résistance. Le point se déplace vers la droite du plan R-X et peut sortir des zones.</p><p>La <b>67N</b>, directionnelle de terre, mesure le courant résiduel et sa direction : elle détecte les défauts terre très résistants que la distance ne voit plus.</p><button type="button" class="btn ghost" data-try='{"tab":"dist","Z":{"m":40,"rf":22}}'>Essayer : défaut résistant</button>` },
    { t: 'La téléaction 85', h: `<p>Pour un défaut entre 80 et 100 %, notre poste est en Z2 (temporisée) mais le poste distant est en Z1. Sans échange, notre extrémité attend 350 ms.</p><p>En <b>POTT</b> (déclenchement à sous-portée autorisé), chaque extrémité envoie un signal quand elle voit le défaut en avant. Z2 + signal reçu = déclenchement immédiat.</p><p>Pour un défaut sur la ligne suivante, le poste distant le voit en arrière : pas de signal, la sélectivité est préservée.</p><button type="button" class="btn ghost" data-try='{"tab":"dist","Z":{"m":90,"rf":2,"pott":true}}'>Essayer avec POTT</button>` },
    { t: 'La différentielle 87L', h: `<p>La P545 applique Kirchhoff à la ligne entière : chaque extrémité envoie ses courants à l'autre par fibre optique, plusieurs fois par période.</p><p>Point dur : dater les mesures. Sans GPS, le relais mesure le temps aller-retour et suppose le canal symétrique. Une asymétrie Δt produit une erreur d'angle Δt/2.</p><div class="calc">1 ms d'asymétrie → 0,5 ms → 0,5 / 20 ms × 360° = <b>9°</b><br>2 pu traversant, 5 ms d'asymétrie (45°) : Id ≈ 2 × 2 × sin(22,5°) ≈ <b>1,5 pu</b>, au-dessus du seuil de 0,8 pu</div><button type="button" class="btn ghost" data-try='{"tab":"l87","L":{"sc":"ext","ia":2,"asym":5}}'>Essayer : canal asymétrique</button>` },
    { t: 'Synchronisme 25 et réenclenchement 79', h: `<p>Après un défaut fugitif, le <b>79</b> referme le disjoncteur. Mais on ne ferme pas deux réseaux n'importe comment : le <b>25</b> vérifie ΔU, Δf et Δφ.</p><ul><li>Une extrémité referme d'abord « ligne morte, barre vive ».</li><li>L'autre referme ensuite avec contrôle de synchronisme.</li></ul><button type="button" class="btn ghost" data-try='{"tab":"sync"}'>Ouvrir le synchronoscope</button>` },
    { t: 'Ce qu\'on valide en SAT', h: `<ul><li><b>Distance</b> : portées et temps de chaque zone par injection (valise type CMC), en monophasé et polyphasé.</li><li><b>87L bout en bout</b> : valises synchronisées GPS aux deux postes, injection simultanée.</li><li><b>Téléaction</b> : émission, réception, temps de transmission avec le poste distant.</li><li><b>25 et 79</b> : fenêtres d'angle, modes ligne morte, cycles de réenclenchement.</li></ul>` }
  ],
  quiz: [
    { q: 'Pourquoi la zone 1 de distance ne couvre-t-elle que 80 % environ de la ligne ?', o: ['Pour économiser le relais', 'À cause des erreurs de mesure : éviter de déclencher pour un défaut après le poste distant', 'Parce que la ligne est plus courte au secondaire', 'Pour laisser la 87L agir'], a: 1, e: 'La marge absorbe les erreurs de TC, TT et de paramètres de ligne.' },
    { q: 'TC 1000/1 et TT 225 kV/100 V : par quoi multiplier une impédance primaire ?', o: ['2,25', '0,444', '1000', '0,1'], a: 1, e: 'Rapport TC / rapport TT = 1000 / 2250 = 0,444.' },
    { q: 'Que provoque une asymétrie de 1 ms du canal sur une 87L sans GPS ?', o: ['Rien', 'Une erreur d\'angle d\'environ 9°', 'Une erreur de 18 % sur l\'amplitude', 'Le blocage de la protection'], a: 1, e: 'Erreur de temps = Δt/2 = 0,5 ms, soit 9° à 50 Hz.' }
  ]
};
window.APP.reg(M);
}
