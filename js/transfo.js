/* Module : protection transformateur 87T, harmoniques, 64REF, DGA (P645) */
{
const U = window.U, n = U.n;
const CPL = { YNd11: { h: 11, i0: [1, 0], d: 'étoile HT à la terre, triangle BT, BT en avance de 30°' }, YNd1: { h: 1, i0: [1, 0], d: 'étoile HT à la terre, triangle BT, BT en retard de 30°' }, Dyn11: { h: 11, i0: [0, 1], d: 'triangle HT, étoile BT à la terre' }, YNyn0: { h: 0, i0: [1, 1], d: 'étoile-étoile, deux neutres à la terre' }, YNyn0d11: { h: 0, i0: [1, 1], d: 'étoile-étoile + tertiaire triangle (33 kV)' } };
let A = { sn: 200, u1: 225, u2: 90, ct1: 800, ct2: 1500, cpl: 'YNyn0d11' };
const TSC = { charge: ['Charge, régleur décalé', 'Courant de charge', 0.1, 1.5, 1], ext: ['Défaut externe traversant', 'Courant traversant', 1, 8, 5], int: ['Défaut interne', 'Courant de défaut', 0.1, 15, 3], inrush: ["Enclenchement à vide (inrush)", "Courant d'enclenchement", 1, 8, 4], surex: ['Surexcitation (U/f élevé)', 'Courant magnétisant', 0.1, 1.5, 0.5] };
let T = { sc: 'inrush', i: 4, tap: 10, h2: 22, h5: 40, is1: 0.2, k1: 30, is2: 1.0, k2: 80, h2s: 15, h5s: 35, hs: 10 };
let R = { x: 30, ifm: 1, ref: 5, is1: 20 };
let D = { ch4: 80, c2h4: 150, c2h2: 2 };
const th = (ib, s) => Math.max(s.is1, ib <= s.is2 ? s.k1 / 100 * ib : s.k1 / 100 * s.is2 + s.k2 / 100 * (ib - s.is2));
function curve(fn, xM, yM, N = 120) {
  const p = []; for (let k = 0; k <= N; k++) { const x = xM * k / N, y = fn(x); if (y > yM) { if (p.length) { const [x0, y0] = p[p.length - 1]; p.push([x0 + (x - x0) * (yM - y0) / (y - y0), yM]); } break; } p.push([x, y]); }
  return p;
}
const ZD = { PD: ['Décharges partielles', '#9aa8ff'], T1: ['Défaut thermique < 300 °C', '#ffe48f'], T2: ['Défaut thermique 300 à 700 °C', '#ffc164'], T3: ['Défaut thermique > 700 °C (point chaud sévère)', '#ff8a5c'], D1: ['Décharges de faible énergie (étincelles)', '#8fd3ff'], D2: ['Décharges de forte énergie (arc)', '#4f8dff'], DT: ['Mélange de défauts thermiques et électriques', '#c9a7ff'] };
const ZP = { PD: [[98, 2, 0], [100, 0, 0], [98, 0, 2]], T1: [[98, 2, 0], [80, 20, 0], [76, 20, 4], [96, 0, 4], [98, 0, 2]], T2: [[80, 20, 0], [50, 50, 0], [46, 50, 4], [76, 20, 4]], T3: [[50, 50, 0], [0, 100, 0], [0, 85, 15], [35, 50, 15]], D1: [[87, 0, 13], [64, 23, 13], [0, 23, 77], [0, 0, 100]], D2: [[64, 23, 13], [47, 40, 13], [31, 40, 29], [0, 71, 29], [0, 23, 77]], DT: [[96, 0, 4], [76, 20, 4], [46, 50, 4], [35, 50, 15], [0, 85, 15], [0, 71, 29], [31, 40, 29], [47, 40, 13], [87, 0, 13]] };
function duval(m, e, a) {
  if (m >= 98) return 'PD';
  if (a < 4) return e < 20 ? 'T1' : e < 50 ? 'T2' : 'T3';
  if (a < 13) return e >= 50 ? 'T3' : 'DT';
  if (e < 23) return 'D1';
  if (a < 15 && e >= 50) return 'T3';
  if (a >= 29) return 'D2';
  return e < 40 ? 'D2' : 'DT';
}
function drawTri(s) {
  const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
  const L = Math.min(W - 60, (H - 50) / 0.866), h = L * 0.866, cx = W / 2, t = 22;
  const top = [cx, t], lef = [cx - L / 2, t + h], rig = [cx + L / 2, t + h];
  const P = ([m, e, a]) => [(m * top[0] + e * rig[0] + a * lef[0]) / 100, (m * top[1] + e * rig[1] + a * lef[1]) / 100];
  let o = '';
  Object.entries(ZP).forEach(([k, pts]) => { o += `<polygon points="${pts.map(q => P(q).join(',')).join(' ')}" fill="${ZD[k][1]}" fill-opacity=".55" stroke="var(--bg)" stroke-width="1.5"/>`; });
  [['T3', [22, 70, 8]], ['D1', [30, 8, 62]], ['D2', [18, 45, 37]], ['DT', [40, 45, 15]], ['T2', [64, 34, 2]]].forEach(([k, q]) => { const [x, y] = P(q); o += `<text x="${x}" y="${y + 5}" text-anchor="middle" style="fill:#11181b;font-weight:700;font-size:14px">${k}</text>`; });
  o += `<text x="${top[0]}" y="${top[1] - 6}" text-anchor="middle" style="fill:var(--ink);font-weight:600">CH4 100 %</text><text x="${lef[0]}" y="${lef[1] + 20}" text-anchor="start" style="fill:var(--ink);font-weight:600">C2H2 100 %</text><text x="${rig[0]}" y="${rig[1] + 20}" text-anchor="end" style="fill:var(--ink);font-weight:600">C2H4 100 %</text>`;
  const tot = D.ch4 + D.c2h4 + D.c2h2;
  if (tot > 0) { const [x, y] = P([100 * D.ch4 / tot, 100 * D.c2h4 / tot, 100 * D.c2h2 / tot]); o += `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="${x}" cy="${y}" r="3.5" fill="var(--ink)"/>`; }
  s.innerHTML = o;
}
const M = {
  id: 'transformateur', tab: 'Transformateur 87T', tab2: 'carac',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Protéger un transformateur de 200 MVA</h1><p>Adaptation des TC, retenue harmonique, terre restreinte et gaz dissous : les quatre outils de la P645 et du transformateur.</p></header>
      <div class="sub" id="tf-sub"></div><div id="tf-box"></div><div class="learn-here"></div>`;
    this.el = el;
    U.sub(el.querySelector('#tf-sub'), [['adapt', 'Adaptation des TC'], ['carac', 'Caractéristique et harmoniques'], ['ref', 'Terre restreinte 64REF'], ['dga', 'Gaz dissous (Duval)']], this.tab2, v => { this.tab2 = v; this.draw(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b) return; const o = JSON.parse(b.dataset.try); this.tab2 = o.tab; if (o.T) Object.assign(T, o.T); el.querySelectorAll('#tf-sub button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === o.tab))); this.draw(); el.querySelector('#tf-sub').scrollIntoView({ behavior: 'smooth' }); });
    this.draw();
  },
  draw() { this['d_' + this.tab2](this.el.querySelector('#tf-box')); },
  d_adapt(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div class="board"><div class="scroll" id="tf-ph"></div><div class="legend"><span><i style="background:var(--hv)"></i>Courant HT (secondaire TC)</span><span><i style="background:var(--mv)"></i>Courant BT (secondaire TC)</span><span><i style="background:var(--alarm)"></i>Différentiel vu sans adaptation</span></div></div>
      <div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Grandeur</th><th class="n">Côté 225 kV</th><th class="n">Côté 90 kV</th></tr></thead><tbody id="tf-at"></tbody></table></div><div id="tf-av" style="margin-top:12px"></div></div></div>
      <div class="card">${[['sn', 'Puissance assignée (MVA)'], ['u1', 'Tension HT (kV)'], ['u2', 'Tension BT (kV)'], ['ct1', 'TC côté HT : primaire (A) pour 1 A'], ['ct2', 'TC côté BT : primaire (A) pour 1 A']].map(([k, l]) => `<label class="ctl" for="tf-${k}"><span>${l}</span><input type="number" id="tf-${k}" value="${A[k]}" min="1" step="any" inputmode="decimal"></label>`).join('')}
      <label class="ctl" for="tf-cpl"><span>Couplage</span><select id="tf-cpl">${Object.keys(CPL).map(k => `<option ${k === A.cpl ? 'selected' : ''}>${k}</option>`).join('')}</select></label><p class="note" id="tf-cd"></p></div></div>`;
    const q = s => b.querySelector(s);
    const upd = () => {
      const c = CPL[A.cpl], In1 = A.sn * 1000 / (Math.sqrt(3) * A.u1), In2 = A.sn * 1000 / (Math.sqrt(3) * A.u2), i1 = In1 / A.ct1, i2 = In2 / A.ct2, sh = c.h * 30;
      q('#tf-cd').textContent = c.d + '.';
      const rows = [['Courant nominal primaire', n(In1, 0) + ' A', n(In2, 0) + ' A'], ['Courant au secondaire TC à In', n(i1, 3) + ' A', n(i2, 3) + ' A'], ["Facteur d'adaptation (1/i)", n(1 / i1, 3), n(1 / i2, 3)], ['Déphasage compensé', '0°', sh ? sh + '° (' + c.h + ' h)' : '0°'], ['Filtrage homopolaire', c.i0[0] ? 'Oui' : 'Non', c.i0[1] ? 'Oui' : 'Non']];
      q('#tf-at').innerHTML = rows.map(r => `<tr><td data-l="Grandeur">${r[0]}</td><td class="n" data-l="Côté 225 kV">${r[1]}</td><td class="n" data-l="Côté 90 kV">${r[2]}</td></tr>`).join('');
      const rad = sh * Math.PI / 180, re = i1 - i2 * Math.cos(rad), im = i2 * Math.sin(rad), id = Math.hypot(re, im);
      const warn = [In1 > A.ct1 ? 'TC HT plus petit que In : il sera en surcharge.' : '', In2 > A.ct2 ? 'TC BT plus petit que In : il sera en surcharge.' : '', (i1 < 0.3 || i2 < 0.3) ? 'Courant secondaire très faible à In : sensibilité réduite, vérifier la plage du relais.' : ''].filter(Boolean);
      q('#tf-av').innerHTML = `<div class="verdict ${id > 0.05 ? 'bad' : 'ok'}">Sans adaptation, à charge nominale : Id = ${n(id, 3)} A, soit ${n(100 * id, 0)} % du courant secondaire nominal<small>${id > 0.05 ? "La 87T verrait un « défaut » permanent en pleine charge. Avec les facteurs d'adaptation et la compensation du couplage, Id retombe à 0." : 'Les courants se compensent déjà : rapports TC et couplage sont alignés.'}${warn.length ? '<br>' + warn.join(' ') : ''}</small></div>`;
      // phaseurs (convention horloge : HT à 12 h, BT à h heures)
      const S = 70, v = (cx, cy, L, ang, col, lab, side = 0) => { const a = ang * Math.PI / 180, x = cx + L * Math.sin(a), y = cy - L * Math.cos(a), ux = Math.sin(a), uy = -Math.cos(a); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="3"/><path d="M${x},${y}L${x - 9 * ux + 5 * uy},${y - 9 * uy - 5 * ux}L${x - 9 * ux - 5 * uy},${y - 9 * uy + 5 * ux}Z" fill="${col}"/><text x="${x + 14 * ux + side * 12}" y="${y + 14 * uy + 4}" text-anchor="${side < 0 ? 'end' : side > 0 ? 'start' : 'middle'}" fill="${col}" font-size="13" font-weight="600">${lab}</text>`; };
      const sc = S / Math.max(i1, i2, 0.5);
      let o = `<svg width="520" height="230" viewBox="0 0 520 230" role="img" aria-label="Phaseurs avant et après adaptation"><circle cx="130" cy="120" r="${S}" fill="none" stroke="#ffffff22"/><circle cx="390" cy="120" r="${S}" fill="none" stroke="#ffffff22"/>`;
      o += `<text x="130" y="18" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">Avant : courants secondaires bruts</text><text x="390" y="18" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">Après adaptation et compensation</text>`;
      o += v(sh ? 130 : 126, 120, i1 * sc, 0, 'var(--hv)', 'HT', -1) + v(sh ? 130 : 134, 120, i2 * sc, sh, 'var(--mv)', 'BT ' + c.h + ' h', 1);
      const a = sh * Math.PI / 180; o += `<line x1="${130 + i2 * sc * Math.sin(a)}" y1="${120 - i2 * sc * Math.cos(a)}" x2="130" y2="${120 - i1 * sc}" stroke="var(--alarm)" stroke-width="2.5" stroke-dasharray="5 4"/>`;
      o += v(386, 120, S, 0, 'var(--hv)', 'HT 1 pu', -1) + v(394, 120, S, 0, 'var(--mv)', 'BT 1 pu', 1) + `<text x="390" y="220" text-anchor="middle" fill="var(--bmut)" font-size="13">Id = 0</text>`;
      q('#tf-ph').innerHTML = o + '</svg>';
    };
    ['sn', 'u1', 'u2', 'ct1', 'ct2'].forEach(k => q('#tf-' + k).oninput = e => { const v = parseFloat(e.target.value); if (v > 0) { A[k] = v; upd(); } });
    q('#tf-cpl').onchange = e => { A.cpl = e.target.value; upd(); };
    upd();
  },
  d_carac(b) {
    const sc = TSC[T.sc];
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div id="tf-cv" aria-live="polite"></div><div class="card"><div class="fig" style="min-height:500px"><svg id="tf-plot" role="img" aria-label="Caractéristique de la 87T"></svg></div><p class="note" id="tf-cn"></p></div></div>
      <div class="card"><label class="ctl" for="tf-sc"><span>Situation</span><select id="tf-sc">${Object.entries(TSC).map(([k, v]) => `<option value="${k}" ${k === T.sc ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label>
      ${U.range('tf-i', sc[1] + ' (pu)', sc[2], sc[3], 0.1, Math.min(Math.max(T.i, sc[2]), sc[3]), n(T.i) + ' pu')}
      ${U.range('tf-tap', 'Position du régleur en charge', -15, 15, 1, T.tap, T.tap + ' %')}
      ${U.range('tf-h2', "Taux d'harmonique 2 dans Id", 0, 60, 1, T.h2, T.h2 + ' %')}
      ${U.range('tf-h5', "Taux d'harmonique 5 dans Id", 0, 60, 1, T.h5, T.h5 + ' %')}
      <div class="lbl">Réglages (exemple de forme type)</div>
      ${U.range('tf-is1', 'Is1, seuil de base', 0.1, 0.5, 0.05, T.is1, n(T.is1, 2) + ' pu')}
      ${U.range('tf-k1', 'K1, première pente', 10, 50, 5, T.k1, T.k1 + ' %')}
      ${U.range('tf-k2', 'K2, seconde pente (au-delà de Is2 = 1 pu)', 50, 120, 5, T.k2, T.k2 + ' %')}
      ${U.range('tf-h2s', 'Seuil de blocage harmonique 2', 10, 30, 1, T.h2s, T.h2s + ' %')}
      ${U.range('tf-h5s', 'Seuil de blocage harmonique 5', 20, 50, 1, T.h5s, T.h5s + ' %')}
      <p class="note">Seuil non retenu Is-HS = ${T.hs} pu. La forme exacte de la caractéristique et la définition de Ibias varient selon le relais : voir le manuel.</p></div></div>`;
    const q = s => b.querySelector(s);
    q('#tf-sc').onchange = e => { T.sc = e.target.value; const s2 = TSC[T.sc]; T.i = s2[4]; T.h2 = T.sc === 'inrush' ? 22 : 3; T.h5 = T.sc === 'surex' ? 40 : 2; this.d_carac(b); };
    [['i', v => n(v) + ' pu'], ['tap', v => v + ' %'], ['h2', v => v + ' %'], ['h5', v => v + ' %'], ['is1', v => n(v, 2) + ' pu'], ['k1', v => v + ' %'], ['k2', v => v + ' %'], ['h2s', v => v + ' %'], ['h5s', v => v + ' %']].forEach(([k, f]) => q('#tf-' + k).oninput = e => { T[k] = +e.target.value; q('#tf-' + k + '-o').textContent = f(T[k]); upd(); });
    const upd = () => {
      let id, ib; const e = Math.abs(T.tap) / 100 + 0.01;
      if (T.sc === 'charge' || T.sc === 'ext') { id = e * T.i; ib = T.i * (1 - e / 2); } else { id = T.i; ib = T.i / 2; }
      const s = { is1: T.is1, k1: T.k1, is2: 1, k2: T.k2 }, lim = th(ib, s);
      let cls, t, x;
      if (id > T.hs) { cls = 'bad'; t = 'Déclenchement instantané (seuil non retenu)'; x = "Au-delà de Is-HS, aucune retenue : c'est forcément un défaut interne franc."; }
      else if (id > lim) {
        if (T.h2 >= T.h2s) { cls = T.sc === 'int' ? 'bad' : 'ok'; t = "Bloqué par l'harmonique 2"; x = T.sc === 'inrush' ? 'Le courant d\'enclenchement est riche en harmonique 2 : la protection le reconnaît et ne déclenche pas.' : 'Attention : un vrai défaut retardé par le blocage.'; }
        else if (T.h5 >= T.h5s) { cls = T.sc === 'int' ? 'bad' : 'ok'; t = "Bloqué par l'harmonique 5"; x = 'Courant magnétisant de surexcitation reconnu. La surexcitation se traite par une protection U/f dédiée (24).'; }
        else { cls = (T.sc === 'int') ? 'ok' : 'bad'; t = T.sc === 'int' ? 'Déclenchement : défaut interne éliminé' : 'Déclenchement intempestif'; x = T.sc === 'inrush' ? "Harmonique 2 trop faible (tôles modernes, rémanence) : la 87T déclenche à l'enclenchement. Parades : seuil H2 plus bas, blocage croisé entre phases." : T.sc === 'int' ? 'Le point est au-dessus de la caractéristique et sans harmoniques.' : "L'erreur de rapport du régleur dépasse ce que la pente absorbe : augmenter K1 ou Is1."; }
      } else { cls = T.sc === 'int' ? 'bad' : 'ok'; t = T.sc === 'int' ? 'Défaut interne non vu par la 87T' : 'Stable'; x = T.sc === 'int' ? 'Courant trop faible : défaut résistant ou près du neutre. C\'est le rôle de la 64REF et du Buchholz.' : 'Le point reste sous la caractéristique.'; }
      q('#tf-cv').innerHTML = `<div class="verdict ${cls}">${t}<small>Id = ${n(id, 2)} pu · Ibias = ${n(ib, 2)} pu · seuil à ce Ibias = ${n(lim, 2)} pu. ${x}</small></div>`;
      const xM = Math.max(3, ib * 1.3), yM = Math.max(2, id * 1.3);
      q('#tf-cn').textContent = T.sc === 'charge' || T.sc === 'ext' ? `Erreur de rapport prise en compte : régleur ${Math.abs(T.tap)} % + 1 % d'erreur des TC.` : 'Courant fourni par un seul côté : Ibias = Id / 2.';
      U.plot(q('#tf-plot'), { xMax: xM, yMax: yM, xl: 'Ibias (pu)', yl: 'Id (pu)', fill: curve(x2 => th(x2, s), xM, yM), lines: [{ p: curve(x2 => th(x2, s), xM, yM), c: 'var(--hvt)', l: 'Caractéristique 87T' }], pts: [{ x: ib, y: id, c: 'var(--ink)', l: 'Point de fonctionnement' }] });
    };
    upd();
  },
  d_ref(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div id="tf-rv" aria-live="polite"></div><div class="card"><div class="fig" style="min-height:320px"><svg id="tf-rp" role="img" aria-label="Courant vu par REF et 87T selon la position du défaut"></svg></div><p class="note">Modèle d'école : enroulement étoile mis à la terre par une résistance. Le défaut à x % du neutre produit un courant ≈ x dans le neutre, mais ≈ x² côté ligne (rapport des spires court-circuitées).</p></div></div>
      <div class="card">${U.range('tf-x', 'Position du défaut depuis le neutre', 1, 100, 1, R.x, R.x + ' %')}${U.range('tf-if', 'Courant de défaut terre franc aux bornes', 0.2, 2, 0.1, R.ifm, n(R.ifm) + ' pu')}${U.range('tf-rs', 'Seuil 64REF', 2, 20, 1, R.ref, R.ref + ' %')}${U.range('tf-ts', 'Seuil 87T (Is1)', 10, 40, 5, R.is1, R.is1 + ' %')}</div></div>`;
    const q = s => b.querySelector(s);
    [['x', 'x', v => v + ' %'], ['if', 'ifm', v => n(v) + ' pu'], ['rs', 'ref', v => v + ' %'], ['ts', 'is1', v => v + ' %']].forEach(([id, k, f]) => q('#tf-' + id).oninput = e => { R[k] = +e.target.value; q('#tf-' + id + '-o').textContent = f(R[k]); upd(); });
    const upd = () => {
      const x = R.x / 100, iref = x * R.ifm, it = x * x * R.ifm, sr = R.ref / 100, st = R.is1 / 100;
      const cr = Math.max(0, 100 - 100 * Math.min(1, sr / R.ifm)), ctv = Math.max(0, 100 - 100 * Math.min(1, Math.sqrt(st / R.ifm)));
      const vr = iref > sr, vt = it > st;
      q('#tf-rv').innerHTML = `<div class="verdict ${vr ? 'ok' : 'bad'}">À ${R.x} % du neutre : 64REF ${vr ? 'déclenche' : 'ne voit pas'}, 87T ${vt ? 'déclenche' : 'ne voit pas'}<small>Courant vu par la REF : ${n(iref, 2)} pu · par la 87T : ${n(it, 3)} pu. Couverture de l'enroulement : REF ${n(cr, 0)} %, 87T seulement ${n(ctv, 0)} %.</small></div>`;
      const yM = Math.max(0.5, R.ifm * 1.1);
      U.plot(q('#tf-rp'), { xMax: 100, yMax: yM, xl: 'Position du défaut depuis le neutre (%)', yl: 'Courant (pu)', vx: R.x, lines: [{ p: [[0, sr], [100, sr]], c: 'var(--mvt)', w: 1.5, d: '6 4' }, { p: [[0, st], [100, st]], c: 'var(--hvt)', w: 1.5, d: '6 4' }, { p: curve(v => v / 100 * R.ifm, 100, yM), c: 'var(--mvt)', l: '64REF ∝ x' }, { p: curve(v => (v / 100) ** 2 * R.ifm, 100, yM), c: 'var(--hvt)', l: '87T ∝ x²' }], pts: [{ x: R.x, y: iref, c: 'var(--mvt)', s: 'sq' }, { x: R.x, y: it, c: 'var(--hvt)' }] });
    };
    upd();
  },
  d_dga(b) {
    b.innerHTML = `<div class="simgrid"><div class="card"><div class="fig" style="min-height:380px"><svg id="tf-tri" role="img" aria-label="Triangle de Duval 1"></svg></div><div class="legend" style="color:var(--mut)">${Object.entries(ZD).map(([k, v]) => `<span><i style="background:${v[1]};height:10px"></i>${k}</span>`).join('')}</div></div>
      <div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Prélèvement d'huile TR1 (valeurs d'exemple, ppm)</div>${[['ch4', 'Méthane CH4'], ['c2h4', 'Éthylène C2H4'], ['c2h2', 'Acétylène C2H2']].map(([k, l]) => `<label class="ctl" for="tf-${k}"><span>${l}</span><input type="number" id="tf-${k}" value="${D[k]}" min="0" step="1" inputmode="numeric"></label>`).join('')}
      <div class="seg" role="group" aria-label="Exemples">${[['Point chaud', 80, 150, 2], ['Arc interne', 60, 70, 110], ['Étincelles', 40, 10, 30], ['Surchauffe modérée', 120, 60, 1]].map(([l, a, c, d]) => `<button type="button" data-g="${a},${c},${d}" aria-pressed="false">${l}</button>`).join('')}</div></div>
      <div id="tf-dv" aria-live="polite"></div></div></div>`;
    const q = s => b.querySelector(s), svg = q('#tf-tri');
    const upd = () => {
      const tot = D.ch4 + D.c2h4 + D.c2h2;
      if (tot <= 0) { q('#tf-dv').innerHTML = '<div class="verdict warn">Saisissez au moins une concentration.</div>'; drawTri(svg); return; }
      const m = 100 * D.ch4 / tot, e = 100 * D.c2h4 / tot, a = 100 * D.c2h2 / tot, z = duval(m, e, a);
      q('#tf-dv').innerHTML = `<div class="verdict ${z === 'T1' || z === 'PD' ? 'warn' : 'bad'}">Zone ${z} : ${ZD[z][0]}<small>CH4 ${n(m, 1)} % · C2H4 ${n(e, 1)} % · C2H2 ${n(a, 1)} %. Le triangle ne s'interprète que si les gaz dépassent les valeurs typiques (IEC 60599) ou augmentent d'un prélèvement à l'autre ; la tendance compte autant que la zone.</small></div>`;
      drawTri(svg);
    };
    if (!svg._ro) { svg._ro = new ResizeObserver(() => drawTri(svg)); svg._ro.observe(svg); }
    ['ch4', 'c2h4', 'c2h2'].forEach(k => q('#tf-' + k).oninput = e => { const v = parseFloat(e.target.value); D[k] = v >= 0 ? v : 0; upd(); });
    b.querySelectorAll('[data-g]').forEach(btn => btn.onclick = () => { const [a, c, d] = btn.dataset.g.split(',').map(Number); D = { ch4: a, c2h4: c, c2h2: d }; ['ch4', 'c2h4', 'c2h2'].forEach(k => q('#tf-' + k).value = D[k]); upd(); });
    upd();
  },
  steps: [
    { t: 'Le terrain', h: `<p>TR1 et TR2 font chacun 200 MVA. Un transformateur de cette taille coûte plusieurs millions et se remplace en de longs mois. Il est donc surveillé par plusieurs protections complémentaires :</p><ul><li><b>87T</b> différentielle et <b>64REF</b> terre restreinte (P645) ;</li><li><b>Buchholz</b> (63), températures d'huile et d'enroulement (26/49) ;</li><li><b>DGA</b> : analyse en continu des gaz dissous dans l'huile.</li></ul>` },
    { t: 'Comparer deux courants qui ne se ressemblent pas', h: `<p>La 87T applique Kirchhoff comme la 87BB, mais les deux côtés ne portent pas le même courant :</p><ol><li>Rapport de tension : 513 A côté 225 kV, 1 283 A côté 90 kV.</li><li>Rapports de TC différents.</li><li>Déphasage dû au couplage (YNd11 : 30°).</li><li>Courant homopolaire présent d'un seul côté lors d'un défaut terre externe.</li></ol><p class="key">Le relais doit donc adapter amplitude, phase et homopolaire avant de comparer.</p><button type="button" class="btn ghost" data-try='{"tab":"adapt"}'>Ouvrir le calcul d'adaptation</button>` },
    { t: "L'adaptation en chiffres", h: `<div class="calc">TC HT 800/1 : 513 / 800 = <b>0,641 A</b> → facteur 1/0,641 = 1,56<br>TC BT 1500/1 : 1 283 / 1 500 = <b>0,855 A</b> → facteur 1,17<br>Après adaptation : 1 pu de chaque côté à In.</div><p>Le déphasage est compensé par une matrice interne choisie selon le couplage (indice horaire × 30°). Le filtrage homopolaire est activé du côté où le neutre est à la terre.</p><p>Essayez YNd11 dans le calculateur : sans compensation, la 87T verrait environ 44 % de différentiel à pleine charge.</p>` },
    { t: 'Le régleur en charge et la pente K1', h: `<p>Le régleur change le rapport de transformation de quelques pour cent pour tenir la tension 90 kV. Mais le relais est réglé sur le rapport nominal.</p><div class="calc">Régleur à +10 %, TC 1 % : Id ≈ 11 % du courant traversant<br>Avec K1 = 30 %, il reste une marge confortable.</div><p>Sur un défaut externe violent, les TC saturent un peu : la seconde pente K2, plus forte, absorbe cette erreur.</p><button type="button" class="btn ghost" data-try='{"tab":"carac","T":{"sc":"ext","i":5,"h2":3,"h5":2}}'>Essayer : défaut traversant à 5 pu</button>` },
    { t: "L'enclenchement et l'harmonique 2", h: `<p>À la mise sous tension, le noyau se sature : un fort courant magnétisant n'entre que d'un côté. Pour la 87T, c'est un différentiel pur.</p><p>Ce courant est très déformé et riche en <b>harmonique 2</b> (fréquemment plus de 15 à 20 %). Le relais mesure le taux H2 et bloque si le seuil est dépassé.</p><p class="key">Piège : certaines tôles modernes donnent des inrush pauvres en H2. Baissez le taux à 12 % dans le simulateur.</p><button type="button" class="btn ghost" data-try='{"tab":"carac","T":{"sc":"inrush","i":4,"h2":22,"h5":3}}'>Essayer : enclenchement à vide</button>` },
    { t: 'La surexcitation et l\'harmonique 5', h: `<p>Si la tension monte ou la fréquence baisse (U/f élevé), le noyau sature en permanence. Le courant magnétisant contient alors beaucoup d'<b>harmonique 5</b>.</p><p>La 87T bloque sur H5 (souvent vers 35 %) : ce n'est pas un défaut interne. La surexcitation elle-même relève d'une protection U/f dédiée (24).</p>` },
    { t: 'La terre restreinte 64REF', h: `<p>Un défaut à la terre près du neutre d'un enroulement étoile produit peu de courant côté ligne. Dans le modèle d'école, le courant de neutre varie comme x, celui vu par la 87T comme x².</p><div class="calc">Défaut à 30 % du neutre, défaut franc = 1 pu :<br>REF voit 0,30 pu ; 87T voit 0,09 pu, sous son seuil de 0,2 pu</div><p>La 64REF compare le courant du neutre à la somme des courants de phase du même enroulement : elle est stable sur défaut externe et couvre presque tout l'enroulement.</p><button type="button" class="btn ghost" data-try='{"tab":"ref"}'>Ouvrir la simulation REF</button>` },
    { t: 'Buchholz et gaz dissous', h: `<p>Un défaut naissant (arc faible, point chaud) décompose l'huile en gaz bien avant de devenir un court-circuit.</p><ul><li>Le <b>Buchholz</b> recueille ces gaz : alarme sur accumulation lente, déclenchement sur un mouvement d'huile brutal.</li><li>Le système <b>DGA</b> mesure en continu les gaz dissous (H2, CH4, C2H2, C2H4…). Le triangle de Duval (IEC 60599) oriente le diagnostic.</li></ul><button type="button" class="btn ghost" data-try='{"tab":"dga"}'>Ouvrir le triangle de Duval</button>` },
    { t: 'Ce qu\'on valide en SAT', h: `<ul><li><b>Adaptation et couplage</b> : injection triphasée traversante HT/BT avec le bon déphasage, Id ≈ 0.</li><li><b>Seuils et pentes</b> : points de la caractéristique.</li><li><b>Blocage H2/H5</b> : injection 50 Hz + 100 Hz (ou 250 Hz), taux de blocage mesuré.</li><li><b>REF</b> : stabilité sur défaut externe simulé, déclenchement sur défaut interne.</li><li><b>Mécanique</b> : Buchholz (injection d'air), températures, remontée DGA vers zenon.</li></ul>` }
  ],
  quiz: [
    { q: 'Pourquoi la 87T se bloque-t-elle sur un fort taux d\'harmonique 2 ?', o: ['Pour ignorer le courant d\'enclenchement', 'Pour ignorer la surexcitation', 'Pour détecter les défauts terre', 'Pour compenser le régleur'], a: 0, e: 'L\'inrush est riche en H2 ; la surexcitation, elle, se reconnaît à l\'harmonique 5.' },
    { q: 'TC 800/1 côté 225 kV, transformateur 200 MVA : courant secondaire à In ?', o: ['0,513 A', '0,641 A', '0,855 A', '1,0 A'], a: 1, e: '513 A / 800 = 0,641 A.' },
    { q: 'Pourquoi ajouter une 64REF alors qu\'on a une 87T ?', o: ['Pour aller plus vite sur les défauts francs', 'Parce que la 87T voit mal les défauts terre près du neutre', 'Pour remplacer le Buchholz', 'Pour bloquer l\'inrush'], a: 1, e: 'Près du neutre, le courant vu côté ligne varie comme x² : la 87T reste sous son seuil.' }
  ]
};
window.APP.reg(M);
}
