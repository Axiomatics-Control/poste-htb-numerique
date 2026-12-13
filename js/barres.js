/* Module : protection différentielle de jeux de barres 87BB (P740) */
{
const U = window.U, n = U.n;
const BG = '#0e2027', B1 = 46, B2 = 86;
const F = [
  { id: 'L1', x: 78, t: 'L', c: 4.0, ld: -0.45 }, { id: 'L2', x: 158, t: 'L', c: 5.0, ld: 0.60 },
  { id: 'L3', x: 238, t: 'L', c: 3.0, ld: 0.35 }, { id: 'TR1', x: 318, t: 'T', c: 2.5, ld: -0.10 },
  { id: 'L4', x: 548, t: 'L', c: 3.5, ld: -0.30 }, { id: 'TR2', x: 628, t: 'T', c: 2.5, ld: -0.10 }];
const CX1 = 412, CX2 = 458;
const DEF = () => ({ bar: { L1: 1, L2: 2, L3: 1, TR1: 1, L4: 2, TR2: 2 }, cpl: true, sc: 'ext', sat: 50, err: false, czOff: false, id2: 2.0, k2: 65, idcz: 2.0, kcz: 30 });
const ID1 = 0.25, K1 = 0.10;
const SC = [['charge', 'Service normal (charge)'], ['ext', 'Défaut externe sur la ligne L1'], ['b1', 'Défaut sur JDB1'], ['b2', 'Défaut sur JDB2'], ['morte', 'Défaut en zone morte du couplage']];
let S = DEF(), ph = 0;
const real = f => S.bar[f.id];
const img = f => (S.err && f.id === 'L3') ? 3 - S.bar[f.id] : S.bar[f.id];

function phys(closed, cplCB) {
  const I = {}; F.forEach(f => I[f.id] = 0);
  if (S.sc === 'charge') {
    F.forEach(f => I[f.id] = f.ld);
    if (!cplCB) [1, 2].forEach(b => { const fs = F.filter(f => real(f) === b); const s = fs.reduce((a, f) => a + I[f.id], 0); fs.forEach(f => I[f.id] -= s / fs.length); });
    const N2 = F.filter(f => real(f) === 2).reduce((a, f) => a + I[f.id], 0);
    return { I, cpl: cplCB ? N2 : 0, ctIn: cplCB, fed: false };
  }
  let bars;
  if (S.sc === 'ext') { if (!closed.has('L1')) return { I, cpl: 0, ctIn: cplCB, fed: false }; bars = new Set([real(F[0])]); }
  else if (S.sc === 'b1') bars = new Set([1]);
  else bars = new Set([2]);
  if (cplCB) { bars.add(1); bars.add(2); }
  let tot = 0;
  F.forEach(f => { if (S.sc === 'ext' && f.id === 'L1') return; if (closed.has(f.id) && bars.has(real(f))) { I[f.id] = f.c; tot += f.c; } });
  if (S.sc === 'ext') I.L1 = -tot;
  const N2 = F.filter(f => real(f) === 2).reduce((a, f) => a + I[f.id], 0);
  let cpl = 0;
  if (S.sc === 'morte') cpl = N2;
  else if (cplCB) cpl = N2 - (S.sc === 'b2' ? tot : 0);
  return { I, cpl, ctIn: cplCB, fed: tot > 0 };
}
function zones(p) {
  const z = { 1: { id: 0, ib: 0 }, 2: { id: 0, ib: 0 }, cz: { id: 0, ib: 0 } };
  F.forEach(f => { const v = p.Im[f.id], b = img(f); z[b].id += v; z[b].ib += Math.abs(v); z.cz.id += v; z.cz.ib += Math.abs(v); });
  if (p.ctIn) { z[1].id += p.cpl; z[1].ib += Math.abs(p.cpl); z[2].id -= p.cpl; z[2].ib += Math.abs(p.cpl); }
  Object.values(z).forEach(v => v.id = Math.abs(v.id));
  return z;
}
const tripZ = z => z.id > S.id2 && z.id > S.k2 / 100 * z.ib;
const tripCZ = z => z.id > S.idcz && z.id > S.kcz / 100 * z.ib;
const alarm = z => S.sc === 'charge' && z.id > ID1 && z.id > K1 * z.ib;
function run() {
  const closed = new Set(F.map(f => f.id)); let cplCB = S.cpl; const P = [], done = new Set(), tripped = [];
  for (let k = 0; k < 4; k++) {
    const p = phys(closed, cplCB);
    p.Im = { ...p.I }; if (S.sc === 'ext') p.Im.L1 = p.I.L1 * (1 - S.sat / 100);
    p.z = zones(p); p.closed = new Set(closed); p.cplCB = cplCB; p.trips = [];
    const czT = tripCZ(p.z.cz); p.dec = {};
    [1, 2].forEach(b => p.dec[b] = tripZ(p.z[b]) ? (czT || S.czOff ? 'trip' : 'bcz') : alarm(p.z[b]) ? 'alarm' : 'ok');
    p.dec.cz = S.czOff ? 'off' : czT ? 'trip' : alarm(p.z.cz) ? 'alarm' : 'ok';
    P.push(p);
    const nz = [1, 2].filter(b => p.dec[b] === 'trip' && !done.has(b));
    if (!nz.length) break;
    p.trips = nz;
    nz.forEach(b => { done.add(b); F.forEach(f => { if (img(f) === b && closed.has(f.id)) { closed.delete(f.id); tripped.push(f.id); } }); if (cplCB) { cplCB = false; tripped.push('CPL'); } });
  }
  return { P, tripped };
}
const legitSet = () => new Set(S.sc === 'b1' ? [...F.filter(f => real(f) === 1).map(f => f.id), 'CPL'] : S.sc === 'b2' ? [...F.filter(f => real(f) === 2).map(f => f.id), 'CPL'] : S.sc === 'morte' ? [...F.map(f => f.id), 'CPL'] : []);
const lblT = a => a.map(x => x === 'CPL' ? 'couplage' : x).join(', ');
/* moteur exposé aux autres onglets (check zone) */
window.BB = window.BB || {};
window.BB.eng = {
  eval(pre) { const sv = S; S = Object.assign(DEF(), pre); try { const R = run(), lg = legitSet(), last = R.P[R.P.length - 1]; return { dec: R.P[0].dec, z: R.P[0].z, tripped: R.tripped, wrong: R.tripped.filter(x => !lg.has(x)), fed: last.fed }; } finally { S = sv; } },
  lbl: lblT
};
const zz = (x, y) => `<path d="M${x - 7},${y - 12}L${x + 3},${y - 2}L${x - 3},${y + 1}L${x + 7},${y + 12}" fill="none" stroke="${BG}" stroke-width="7" stroke-linejoin="round"/><path d="M${x - 7},${y - 12}L${x + 3},${y - 2}L${x - 3},${y + 1}L${x + 7},${y + 12}" fill="none" stroke="var(--alarm)" stroke-width="3" stroke-linejoin="round"/>`;
function mimic(p, trippedSoFar) {
  const ZC = { 1: 'var(--hv)', 2: 'var(--mv)' };
  const L = (x1, y1, x2, y2, c, w = 2.4) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  const SW = (x, y1, y2, cl, c) => L(x - 5, y1, x + 5, y1, c, 2) + (cl ? L(x, y1, x, y2, c) : L(x, y2, x - 9, y1 + 3, c));
  const live = b => [...p.closed].some(id => real(F.find(f => f.id === id)) === b) || (p.cplCB && [...p.closed].length);
  let h = `<svg width="676" height="282" viewBox="0 0 676 282" role="img" aria-label="Synoptique du double jeu de barres">`;
  h += `<g opacity="${live(1) ? 1 : .35}">${L(46, B1, 668, B1, ZC[1], 5)}</g><g opacity="${live(2) ? 1 : .35}">${L(46, B2, 668, B2, ZC[2], 5)}</g>`;
  h += `<text x="6" y="${B1 + 5}" fill="var(--bink)" font-size="14" font-weight="600">JDB1</text><text x="6" y="${B2 + 5}" fill="var(--bink)" font-size="14" font-weight="600">JDB2</text>`;
  F.forEach(f => {
    const x = f.x, x1 = x - 11, x2 = x + 11, rb = real(f), c = ZC[rb], cl = p.closed.has(f.id), tr = trippedSoFar.has(f.id);
    h += `<g class="fork" data-f="${f.id}" style="cursor:pointer" tabindex="0" role="button" aria-label="Changer ${f.id} de jeu de barres">`;
    h += `<rect x="${x1 - 6}" y="${B2 + 8}" width="${x2 - x1 + 12}" height="32" fill="transparent"/>`;
    h += `<rect x="${x1 - 3.5}" y="${B2 - 4}" width="7" height="8" fill="${BG}"/>` + L(x1, B1, x1, 100, ZC[1]) + `<circle cx="${x1}" cy="${B1}" r="3.5" fill="${ZC[1]}"/>` + L(x2, B2, x2, 100, ZC[2]) + `<circle cx="${x2}" cy="${B2}" r="3.5" fill="${ZC[2]}"/>`;
    h += SW(x1, 100, 114, rb === 1, rb === 1 ? c : 'var(--dead)') + SW(x2, 100, 114, rb === 2, rb === 2 ? c : 'var(--dead)');
    h += L(x1, 114, x1, 124, rb === 1 ? c : 'var(--dead)') + L(x2, 114, x2, 124, rb === 2 ? c : 'var(--dead)') + L(x1, 124, x2, 124, c) + '</g>';
    if (S.err && f.id === 'L3') h += `<circle cx="${x + 26}" cy="106" r="9" fill="var(--alarm)"/><text x="${x + 26}" y="111" text-anchor="middle" font-size="14" font-weight="700" fill="${BG}">!</text><text x="${x + 38}" y="111" font-size="13" fill="var(--alarm)">image JDB${img(f)}</text>`;
    h += L(x, 124, x, 132, c) + `<rect x="${x - 7}" y="132" width="14" height="14" fill="${cl ? c : BG}" stroke="${tr ? 'var(--alarm)' : c}" stroke-width="${tr ? 3 : 2}"/>`;
    h += L(x, 146, x, 160, cl ? c : 'var(--dead)') + `<circle cx="${x}" cy="166" r="6" fill="none" stroke="${c}" stroke-width="2"/>` + L(x, 172, x, 192, cl ? c : 'var(--dead)');
    h += f.t === 'L' ? `<path d="M${x - 7},192L${x + 7},192L${x},204Z" fill="${cl ? c : 'var(--dead)'}"/>` : `<circle cx="${x}" cy="198" r="7" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="208" r="7" fill="none" stroke="var(--bmut)" stroke-width="2"/>`;
    const v = p.Im[f.id], vr = p.I[f.id];
    h += `<text x="${x}" y="234" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">${f.id}</text>`;
    h += `<text x="${x}" y="254" text-anchor="middle" fill="${Math.abs(v) < 1e-6 ? 'var(--bmut)' : 'var(--bink)'}" font-size="14">${v > 0 ? '+' : ''}${n(v)} kA</text>`;
    if (Math.abs(v - vr) > 1e-6) h += `<text x="${x}" y="272" text-anchor="middle" fill="var(--alarm)" font-size="13">réel ${n(vr)}</text>`;
  });
  const cc = p.cplCB ? 'var(--bink)' : 'var(--dead)', ctr = trippedSoFar.has('CPL');
  h += `<rect x="${CX1 - 3.5}" y="${B2 - 4}" width="7" height="8" fill="${BG}"/>` + L(CX1, B1, CX1, 100, 'var(--hv)') + `<circle cx="${CX1}" cy="${B1}" r="3.5" fill="var(--hv)"/>` + SW(CX1, 100, 114, true, 'var(--hv)') + L(CX1, 114, CX1, 132, 'var(--hv)');
  h += `<rect x="${CX1 - 7}" y="132" width="14" height="14" fill="${p.cplCB ? 'var(--bink)' : BG}" stroke="${ctr ? 'var(--alarm)' : 'var(--bink)'}" stroke-width="${ctr ? 3 : 2}"/>` + L(CX1, 146, CX1, 160, cc) + `<circle cx="${CX1}" cy="166" r="6" fill="none" stroke="var(--bink)" stroke-width="2"/>` + L(CX1, 172, CX1, 182, 'var(--mv)') + L(CX1, 182, CX2, 182, 'var(--mv)') + L(CX2, 182, CX2, 114, 'var(--mv)') + SW(CX2, 100, 114, true, 'var(--mv)') + L(CX2, 100, CX2, B2, 'var(--mv)') + `<circle cx="${CX2}" cy="${B2}" r="3.5" fill="var(--mv)"/>`;
  h += `<text x="${(CX1 + CX2) / 2}" y="206" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">Couplage</text><text x="${(CX1 + CX2) / 2}" y="226" text-anchor="middle" fill="var(--bink)" font-size="14">Icpl ${p.cpl > 0 ? '+' : ''}${n(p.cpl)} kA</text>`;
  if (!p.ctIn && Math.abs(p.cpl) > 1e-6) h += `<text x="${(CX1 + CX2) / 2}" y="246" text-anchor="middle" fill="var(--alarm)" font-size="13">TC exclu des zones</text>`;
  if (S.sc === 'ext' && p.closed.has('L1')) h += zz(F[0].x + 16, 184);
  if (S.sc === 'b1' && p.fed) h += zz(366, B1);
  if (S.sc === 'b2' && p.fed) h += zz(503, B2);
  if (S.sc === 'morte' && p.fed) h += zz(CX1 - 16, 153);
  return h + '</svg>';
}
function charLine(ID, k, xM, yM) {
  if (k <= 0 || ID / k >= xM) return [[0, ID], [xM, ID]];
  const x0 = ID / k; let xe = xM, ye = k * xM; if (ye > yM) { ye = yM; xe = yM / k; }
  return [[0, ID], [x0, ID], [xe, ye]];
}
const DEC = { trip: ['Déclenche', 'var(--bad)'], bcz: ['Bloqué par la check zone', 'var(--warn)'], alarm: ['Alarme ID>1', 'var(--warn)'], ok: ['Stable', 'var(--ok)'], off: ['Hors service', 'var(--mut)'] };
const VIEWS = [['sim', 'Simulateur'], ['lire', 'Lire le graphe'], ['pentes', 'Pentes et réglages'], ['cz', 'Check zone'], ['morte', 'Zone morte'], ['alarme', 'Alarme ID>1'], ['essais', 'Essais CMC 356']];
const M = {
  id: 'jeu-de-barres', tab: 'Jeu de barres 87BB',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Protection de barres 87BB et check zone</h1><p>Simulateur, lecture du graphe Id / Ibias, réglage des pentes, check zone, zone morte, alarme ID>1 et essais à la valise.</p></header><div class="sub" id="bb-tabs"></div><div id="bb-view"></div><div class="learn-here"></div>`;
    this.el = el; this.cl = null;
    const cur = U.store.get('bb.v', 'sim');
    U.sub(el.querySelector('#bb-tabs'), VIEWS, cur, v => this.view(v));
    this.view(VIEWS.some(x => x[0] === cur) ? cur : 'sim');
    el.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) { this.open(JSON.parse(b.dataset.try)); return; } const v = e.target.closest('[data-bbv]'); if (v) { e.preventDefault(); this.view(v.dataset.bbv, true); } });
  },
  view(v, scroll) {
    if (this.cl) { try { this.cl(); } catch (e) { console.error(e); } this.cl = null; }
    U.store.set('bb.v', v);
    this.el.querySelectorAll('#bb-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    const box = this.el.querySelector('#bb-view');
    if (v === 'sim' || !window.BB[v]) { box.innerHTML = '<div id="bb-sim"></div>'; this.sim(); }
    else { box.innerHTML = ''; const d = document.createElement('div'); box.appendChild(d); this.cl = window.BB[v](d, pre => this.open(pre)) || null; }
    if (scroll) this.el.querySelector('#bb-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  open(pre) { S = Object.assign(DEF(), pre); ph = 0; this.view('sim', true); },
  sim() {
    const el = this.el, box = el.querySelector('#bb-sim');
    box.innerHTML = `<div class="simgrid">
      <div class="stack16"><div class="board"><div class="scroll" id="bb-mim"></div><div class="legend"><span><i style="background:var(--hv)"></i>Zone JDB1</span><span><i style="background:var(--mv)"></i>Zone JDB2</span><span>Valeurs positives : courant entrant dans les barres. Icpl positif de JDB2 vers JDB1. Cliquez sur un aiguillage pour changer de barre.</span></div></div>
        <div id="bb-phase" class="sub" style="margin:0"></div>
        <div id="bb-verd" aria-live="polite"></div>
        <div class="card"><div class="fig" style="min-height:320px"><svg id="bb-plot" role="img" aria-label="Caractéristique Id en fonction de Ibias"></svg></div>
          <div class="scroll"><table style="margin-top:10px"><thead><tr><th>Zone</th><th class="n">Id (kA)</th><th class="n">Ibias (kA)</th><th class="n">Id / Ibias</th><th>Décision</th></tr></thead><tbody id="bb-tab"></tbody></table></div></div></div>
      <div class="card">
        <label class="ctl" for="bb-sc"><span>Scénario</span><select id="bb-sc">${SC.map(([v, l]) => `<option value="${v}" ${v === S.sc ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <div class="lbl">Disjoncteur de couplage</div>${U.seg('bb-cpl', [['1', 'Fermé'], ['0', 'Ouvert']], S.cpl ? '1' : '0', 'Couplage')}
        <div class="lbl">Aiguillage des départs (image vue par la P740)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:6px 10px">${F.map(f => `<div style="display:flex;align-items:center;gap:8px"><b style="width:34px">${f.id}</b>${U.seg('bb-a-' + f.id, [['1', 'JDB1'], ['2', 'JDB2']], S.bar[f.id], 'Aiguillage ' + f.id)}</div>`).join('')}</div>
        <div style="margin-top:12px">${U.range('bb-sat', 'Saturation du TC de L1 (défaut externe)', 0, 95, 5, S.sat, S.sat + ' %')}</div>
        <label class="chk"><input type="checkbox" id="bb-err" ${S.err ? 'checked' : ''}> Erreur d'image : contact auxiliaire faux sur L3</label>
        <label class="chk"><input type="checkbox" id="bb-czo" ${S.czOff ? 'checked' : ''}> Check zone hors service (pour la démonstration)</label>
        <div class="lbl">Réglages de la P740 (exemple)</div>
        ${U.range('bb-id2', 'ID>2, seuil des zones', 0.5, 6, 0.1, S.id2, n(S.id2) + ' kA')}
        ${U.range('bb-k2', 'k2, pente des zones', 20, 90, 1, S.k2, S.k2 + ' %')}
        ${U.range('bb-idcz', 'IDCZ>2, seuil check zone', 0.5, 6, 0.1, S.idcz, n(S.idcz) + ' kA')}
        ${U.range('bb-kcz', 'kCZ, pente check zone', 0, 90, 1, S.kcz, S.kcz + ' %')}
        <p class="note">Alarme de circuit ID>1 = ${n(ID1, 2)} kA, k1 = ${K1 * 100} %. Valeurs d'école : les vraies viennent du plan de réglages.</p>
        <button type="button" class="btn ghost" id="bb-rst">Revenir à l'exemple de départ</button>
      </div></div>`;
    const q = s => box.querySelector(s);
    q('#bb-sc').onchange = e => { S.sc = e.target.value; ph = 0; this.upd(); };
    U.onSeg(box, 'bb-cpl', v => { S.cpl = v === '1'; ph = 0; this.upd(); });
    F.forEach(f => U.onSeg(box, 'bb-a-' + f.id, v => { S.bar[f.id] = +v; ph = 0; this.upd(); }));
    [['sat', v => v + ' %'], ['id2', v => n(v) + ' kA'], ['k2', v => v + ' %'], ['idcz', v => n(v) + ' kA'], ['kcz', v => v + ' %']].forEach(([k, fm]) => q('#bb-' + k).oninput = e => { S[k] = +e.target.value; q('#bb-' + k + '-o').textContent = fm(S[k]); this.upd(); });
    q('#bb-err').onchange = e => { S.err = e.target.checked; ph = 0; this.upd(); };
    q('#bb-czo').onchange = e => { S.czOff = e.target.checked; ph = 0; this.upd(); };
    q('#bb-rst').onclick = () => { S = DEF(); ph = 0; this.sim(); };
    const flip = e => { const g = e.target.closest('.fork'); if (!g) return; const id = g.dataset.f; S.bar[id] = 3 - S.bar[id]; ph = 0; box.querySelectorAll(`#bb-a-${id} button`).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === S.bar[id]))); this.upd(); };
    q('#bb-mim').addEventListener('click', flip);
    q('#bb-mim').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(e); } });
    this.upd();
  },
  upd() {
    const box = this.el.querySelector('#bb-sim'), q = s => box.querySelector(s);
    q('#bb-sat').disabled = S.sc !== 'ext';
    const R = run(), P = R.P; if (ph >= P.length) ph = 0;
    const p = P[ph];
    const before = new Set(); for (let k = 0; k < ph; k++) P[k].trips.forEach(b => { F.forEach(f => { if (img(f) === b && P[k].closed.has(f.id)) before.add(f.id); }); if (P[k].cplCB) before.add('CPL'); });
    q('#bb-mim').innerHTML = mimic(p, before);
    const pb = q('#bb-phase');
    if (P.length > 1) {
      pb.style.display = 'flex';
      U.sub(pb, P.map((x, k) => [String(k), k === 0 ? 'Étape 1 : au défaut' : `Étape ${k + 1} : après ouverture zone ${P[k - 1].trips.map(b => 'JDB' + b).join(' + ')}`]), String(ph), v => { ph = +v; this.upd(); });
    } else { pb.style.display = 'none'; pb.innerHTML = ''; }
    // verdict global
    const last = P[P.length - 1], tr = R.tripped;
    const legit = legitSet();
    const wrong = tr.filter(x => !legit.has(x));
    const L = lblT;
    let cls, t, s;
    if (S.sc === 'charge' || S.sc === 'ext') {
      if (tr.length) { cls = 'bad'; t = 'Déclenchement à tort de la 87BB'; s = `Ouverts : ${L(tr)}. ${S.sc === 'ext' ? 'Le défaut était hors zone, sur la ligne L1.' : 'Aucun défaut sur le poste.'}${S.czOff && !window.BB.eng.eval({ ...S, czOff: false }).tripped.length ? ' Avec la check zone en service, ce déclenchement aurait été bloqué.' : ''}`; }
      else if (P[0].dec[1] === 'alarm' || P[0].dec[2] === 'alarm') { cls = 'warn'; t = 'Stable, mais alarme « défaut de circuit » (ID>1)'; s = "Un courant différentiel permanent apparaît en charge : image des sectionneurs ou circuit TC à vérifier. La check zone, elle, reste à zéro."; }
      else { cls = 'ok'; t = 'Stable : la 87BB ne déclenche pas'; s = S.sc === 'ext' ? `Le défaut est hors zone : L1 sera ouverte par ses protections de ligne. ${P[0].dec.cz === 'trip' ? 'Remarquez : la check zone seule aurait déclenché, la zone la retient.' : ''}` : 'En charge, ce qui entre dans chaque zone en ressort.'; }
    } else {
      if (last.fed) { cls = 'bad'; t = 'Défaut non éliminé par la 87BB'; s = 'Secours nécessaire : 50BF, puis zones 2 des protections de distance des postes voisins (plusieurs centaines de ms).'; }
      else if (wrong.length) { cls = 'warn'; t = `Défaut éliminé, mais ${L(wrong)} ouvert${wrong.length > 1 ? 's' : ''} à tort`; s = `Ouverts : ${L(tr)}. Avec une image fausse, un départ est compté dans la mauvaise zone : le déclenchement part vers des départs sains.`; }
      else { cls = 'ok'; t = `Défaut éliminé en ${P.length - 1} étape${P.length > 2 ? 's' : ''}`; s = `Ouverts : ${L(tr)}.${S.sc === 'morte' ? ' Zone morte : la première zone ouvre le couplage, mais le défaut reste alimenté par l\'autre barre ; une fois le DJ ouvert, son TC est exclu et la seconde zone déclenche.' : ' Seule la barre en défaut est perdue.'}`; }
    }
    q('#bb-verd').innerHTML = `<div class="verdict ${cls}">${t}<small>${s}</small></div>`;
    // tableau + graphique
    const rows = [['Zone JDB1', p.z[1], p.dec[1]], ['Zone JDB2', p.z[2], p.dec[2]], ['Check zone', p.z.cz, p.dec.cz]];
    q('#bb-tab').innerHTML = rows.map(([l, z, d]) => `<tr><td>${l}</td><td class="n">${n(z.id, 2)}</td><td class="n">${n(z.ib, 2)}</td><td class="n">${z.ib > 0 ? n(100 * z.id / z.ib, 0) + ' %' : '–'}</td><td style="color:${DEC[d][1]};font-weight:600">${DEC[d][0]}</td></tr>`).join('');
    const xM = Math.max(10, ...rows.map(r => r[1].ib * 1.15)), yM = Math.max(6, ...rows.map(r => r[1].id * 1.25), Math.max(S.id2, S.idcz) * 1.6);
    U.plot(q('#bb-plot'), {
      xMax: xM, yMax: yM, xl: 'Ibias = Σ|I| (kA)', yl: 'Id = |ΣI| (kA)', fill: charLine(S.id2, S.k2 / 100, xM, yM),
      lines: [{ p: charLine(ID1, K1, xM, yM), c: 'var(--warn)', w: 1.6, d: '2 4', l: 'ID>1, k1 (alarme)' }, { p: charLine(S.idcz, S.kcz / 100, xM, yM), c: 'var(--ink)', w: 2, d: '7 5', l: 'Check zone' }, { p: charLine(S.id2, S.k2 / 100, xM, yM), c: 'var(--hvt)', l: 'Zones : ID>2, k2' }],
      pts: [{ x: p.z.cz.ib, y: p.z.cz.id, c: 'var(--ink)', s: 'di', l: 'CZ', dy: 4 }, { x: p.z[2].ib, y: p.z[2].id, c: 'var(--mvt)', s: 'sq', l: 'JDB2', dy: 16 }, { x: p.z[1].ib, y: p.z[1].id, c: 'var(--hvt)', l: 'JDB1', dy: -6 }]
    });
  },
  steps: [
    { t: 'Le terrain', h: `<p>Un court-circuit sur un jeu de barres est le pire défaut du poste : toutes les sources y débitent en même temps. Dans l'exemple du simulateur, 20,5 kA.</p><ul><li>Il faut déclencher <b>très vite</b> : le matériel GIS et la stabilité du réseau en dépendent.</li><li>Il ne faut <b>jamais</b> déclencher à tort : perdre une barre, c'est perdre la moitié du poste.</li></ul><p class="key">Toute la protection de barres est un compromis entre ces deux exigences.</p><button type="button" class="btn ghost" data-try='{"sc":"b1"}'>Essayer : défaut sur JDB1</button>` },
    { t: 'Le principe : Kirchhoff', h: `<p>Ce qui entre dans un jeu de barres en ressort. La P740 additionne les courants de tous les départs d'une zone :</p><div class="calc">Id = |ΣI| : courant différentiel (doit valoir 0 si tout va bien)<br>Ibias = Σ|I| : courant de retenue (« combien de courant traverse la zone »)</div><p>Exemple, défaut sur JDB1 : L1 4 kA + L3 3 kA + TR1 2,5 kA + couplage 11 kA arrivent tous dans la zone. Id = 20,5 kA, Ibias = 20,5 kA, rapport 100 % : déclenchement.</p><p>Dans l'architecture P740, les unités périphériques P742 mesurent chaque départ et l'unité centrale P741 fait les sommes.</p><button type="button" class="btn ghost" data-bbv="lire">Apprendre à lire le graphe Id / Ibias</button>` },
    { t: 'La pente k2 et la saturation des TC', h: `<p>Défaut sur la ligne L1, juste à la sortie du poste : 16,5 kA entrent par les autres départs et ressortent par L1. Si le TC de L1 sature à 50 %, il ne « voit » plus que 8,25 kA.</p><div class="calc">Zone JDB1 : Id = 8,25 kA ; Ibias = 33 − 8,25 = 24,75 kA<br>Rapport = 8,25 / 24,75 = <b>33 %</b> &lt; k2 = 65 % → stable</div><p>Avec une saturation s, le rapport vaut s / (2 − s). La zone reste stable tant que s &lt; 2·k2 / (1 + k2) = <b>79 %</b>.</p><p class="key">C'est pourquoi la pente des zones est haute (manuel P740 : 65 % recommandé). Mais pas trop : sur un défaut interne dont une partie du courant ressort, le rapport tombe à (1 − r)/(1 + r).</p><button type="button" class="btn ghost" data-try='{"sc":"ext","sat":50}'>Essayer, puis montez la saturation</button> <button type="button" class="btn ghost" data-bbv="pentes">Dimensionner les pentes</button>` },
    { t: "L'image des sectionneurs", h: `<p>Les zones JDB1 et JDB2 ne sont pas figées : un départ appartient à la zone de la barre sur laquelle il est aiguillé. La P740 lit pour cela les contacts auxiliaires des sectionneurs d'aiguillage.</p><p>Si un contact ment, le courant du départ est compté dans la mauvaise zone : les deux zones voient un faux différentiel.</p><ul><li>En charge : petit Id permanent → alarme.</li><li>En défaut de barres : le mauvais départ peut être déclenché, et l'autre barre aussi.</li></ul><button type="button" class="btn ghost" data-try='{"sc":"b1","err":true}'>Essayer : défaut JDB1 + image fausse de L3</button>` },
    { t: 'La check zone', h: `<p>La check zone est une zone unique qui englobe <b>tout le poste</b> : tous les départs, sans le couplage. Elle ne dépend donc d'aucun sectionneur.</p><p>Règle de déclenchement : <b>zone ET check zone</b>. Une erreur d'image ne suffit plus à faire déclencher un poste sain.</p><p>Sa pente kCZ est plus faible (le manuel recommande autour de 20 à 30 %) car son courant de retenue additionne la charge de tout le poste : une pente forte la rendrait aveugle à un défaut de barres peu alimenté.</p><button type="button" class="btn ghost" data-try='{"sc":"ext","cpl":false,"sat":0,"err":true,"bar":{"L1":2,"L2":2,"L3":2,"TR1":1,"L4":2,"TR2":2}}'>Essayer : image fausse pendant un défaut externe</button> <button type="button" class="btn ghost" data-bbv="cz">Pourquoi elle est indispensable</button>` },
    { t: 'ID>1 : la surveillance de circuit', h: `<p>Un deuxième seuil, bas (ID>1, pente k1 d'environ 10 %), ne déclenche pas : il <b>alarme</b> après temporisation.</p><p>Il repère un circuit TC ouvert, un shunt oublié ou une image de sectionneur fausse <b>avant</b> qu'un vrai défaut ne transforme l'erreur en déclenchement intempestif.</p><p>Selon le paramétrage, cette alarme peut aussi bloquer la zone concernée.</p><button type="button" class="btn ghost" data-try='{"sc":"charge","err":true}'>Essayer : service normal avec image fausse</button> <button type="button" class="btn ghost" data-bbv="alarme">Comprendre la courbe d'alarme</button>` },
    { t: 'Zone morte du couplage et 50BF', h: `<p>Le couplage n'a souvent qu'un TC, placé d'un seul côté du disjoncteur. Un défaut entre le DJ et le TC est « vu » dans la zone JDB1, mais il est alimenté par JDB2 à travers le TC.</p><ol><li>La zone JDB1 déclenche et ouvre le couplage.</li><li>Le défaut est toujours là. Le DJ de couplage étant ouvert, la P740 exclut son TC des calculs.</li><li>La zone JDB2 voit alors le différentiel et déclenche.</li></ol><p>Même logique pour la 50BF : si un disjoncteur refuse de couper, on ouvre tous ceux qui alimentent encore le défaut.</p><button type="button" class="btn ghost" data-try='{"sc":"morte"}'>Essayer : défaut en zone morte</button> <button type="button" class="btn ghost" data-bbv="morte">Rejouer pas à pas</button>` },
    { t: 'Ce qu\'on valide en SAT', h: `<ul><li><b>Seuils</b> ID>2 et IDCZ>2 : Ibias maintenu sous ID>2 / k2.</li><li><b>Pentes</b> k2 et kCZ : Ibias au-dessus de ID>2 / k2, on monte Id jusqu'au déclenchement.</li><li><b>Sélectivité</b> : un défaut simulé sur JDB1 ne déclenche que les départs de JDB1.</li><li><b>Image des sectionneurs</b> : chaque manœuvre réelle contrôlée sur la P741.</li><li><b>Stabilité en charge</b> après mise sous tension : Id proche de zéro dans chaque zone.</li></ul><p>Méthode et points d'essai à la valise : onglet Essais CMC 356.</p><button type="button" class="btn ghost" data-bbv="essais">Préparer les essais</button>` }
  ],
  quiz: [
    { q: 'Défaut sur une ligne juste à la sortie du poste, TC de cette ligne saturé à 50 %. Avec k2 = 65 %, que fait la zone ?', o: ['Elle déclenche', 'Elle reste stable : Id/Ibias = 33 %', 'Elle alarme seulement', 'Elle se bloque définitivement'], a: 1, e: 'Rapport s/(2−s) = 0,5/1,5 = 33 % < 65 %.' },
    { q: 'Pourquoi exige-t-on « zone ET check zone » pour déclencher ?', o: ['Pour aller plus vite', 'Parce que la check zone ne dépend pas de l\'image des sectionneurs', 'Pour économiser un relais', 'Pour protéger le couplage'], a: 1, e: 'Une erreur d\'image fausse les zones, pas la check zone qui englobe tous les départs.' },
    { q: 'Défaut entre le DJ de couplage et son TC unique : comment est-il éliminé ?', o: ['Par la zone de la barre côté TC seulement', 'En deux temps : une zone, puis l\'autre après exclusion du TC', 'Par la check zone seule', 'Il n\'est pas éliminé'], a: 1, e: 'Après ouverture du DJ de couplage, son TC est exclu et la seconde zone voit le défaut.' },
    { q: 'Point de zone : Ibias = 10 kA, Id = 5 kA. Avec ID>2 = 2 kA et k2 = 65 %, la zone démarre-t-elle ?', o: ['Oui, car Id dépasse ID>2', 'Non : Id/Ibias = 50 %, sous la pente k2', 'Oui, car le point est sous la diagonale', 'On ne peut pas savoir sans la check zone'], a: 1, e: 'Il faut les deux conditions : Id > ID>2 (oui) ET Id/Ibias > k2 (50 % < 65 %, non).' },
    { q: 'Pourquoi la pente kCZ de la check zone est-elle plus basse que k2 ?', o: ['Parce que la check zone compte moins', 'Parce que son Ibias compte aussi la charge qui transite par les barres saines', 'Pour déclencher plus vite', 'Parce qu\'elle n\'a pas de seuil'], a: 1, e: 'La charge qui traverse les autres barres entre et ressort : pas de Id, mais deux fois dans Ibias. Avec une pente haute, la check zone refuserait un défaut faiblement alimenté.' },
    { q: 'Pendant un défaut externe de 100 ms, un TC sature et le point passe au-dessus de la courbe d\'alarme ID>1. Que se passe-t-il ?', o: ['Alarme immédiate', 'Rien : la temporisation d\'alarme n\'arrive pas au bout', 'Blocage définitif de la zone', 'Déclenchement'], a: 1, e: 'La temporisation de l\'alarme est choisie plus longue que le plus long défaut externe.' },
    { q: 'Alarme « défaut de circuit » : 0,4 kA de Id dans la zone JDB1 et dans la zone JDB2, rien dans la check zone. Que soupçonner ?', o: ['Un TC ouvert', 'Une erreur d\'image (contact de sectionneur)', 'Un défaut de barres', 'Une saturation de TC'], a: 1, e: 'Un départ compté dans la mauvaise zone crée le même Id dans les deux zones ; la check zone, qui ignore les sectionneurs, reste équilibrée.' },
    { q: 'Comment mesurer la pente k2 d\'une 87BB déjà réglée ?', o: ['Une injection dans une seule travée, en montant le courant', 'Deux travées de la même barre, courants en opposition, Ibias maintenu constant', 'Deux travées sur deux barres différentes', 'En injectant dans le couplage seulement'], a: 1, e: 'Une seule travée donne Id = Ibias : seuils seulement. Deux courants opposés dans la même zone placent le point sous la diagonale ; à Ibias constant, k2 = Id au déclenchement / Ibias.' },
    { q: 'Et pour mesurer la pente kCZ de la check zone ?', o: ['Même montage que pour k2', 'Les deux travées sur deux barres différentes', 'Une seule travée', 'C\'est impossible sans modifier les réglages'], a: 1, e: 'Chaque zone ne voit alors qu\'un courant (rapport 100 %) : seule la check zone voit les deux et décide.' }
  ]
};
window.APP.reg(M);
}
