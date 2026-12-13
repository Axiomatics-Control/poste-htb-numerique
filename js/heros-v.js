/* Parcours « La HT de zéro à héros » : schémas, animations et petits jeux */
{
const HZ = window.HZ = window.HZ || {}; const V = HZ.V = {};
const C = { ink: '#dbe6e9', mut: '#86a0a7', hv: '#ff6b57', mv: '#5ab0ff', lv: '#35d08f', al: '#ffd23f', vio: '#c792ff', pn: '#16323b', bg: '#0e2027', wa: '#4aa8ff', dk: '#0a171c', cu: '#d4894a' };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const n = (x, d = 1) => window.U.n(x, d), esc = s => window.U.esc(s);
const col = c => C[c] || c;
const DEF = `<defs>${Object.keys(C).map(k => `<marker id="hz-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10Z" fill="${C[k]}"/></marker>`).join('')}</defs>`;
const S = (w, h, inner, lab, min = 400) => `<div class="hz-sc"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(lab)}" class="hz-svg" style="min-width:${Math.min(min, w)}px">${DEF}${inner}</svg></div>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" fill="${col(o.c || 'ink')}" font-size="${o.s || 15}" font-weight="${o.w || 500}"${o.id ? ` id="${o.id}"` : ''}>${s}</text>`;
const L = (x1, y1, x2, y2, c = 'ink', w = 2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col(c)}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const P = (d, c = 'ink', w = 2, o = '') => `<path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 6}" fill="${col(o.f || 'pn')}" stroke="${col(o.c || 'ink')}" stroke-width="${o.w || 1.5}" ${o.x || ''}/>`;
const A = (d, c = 'ink', w = 2) => `<path d="${d}" fill="none" stroke="${col(c)}" stroke-width="${w}" marker-end="url(#hz-${c})"/>`;
const gnd = (x, y, c = 'mut') => P(`M${x - 10},${y}h20M${x - 6},${y + 5}h12M${x - 2.5},${y + 10}h5`, c, 2);
const bolt = (x, y, s = 1, c = 'al') => `<path d="M${x},${y} l${-7 * s},${14 * s} h${6 * s} l${-5 * s},${14 * s} l${13 * s},${-18 * s} h${-6 * s} l${5 * s},${-10 * s}z" fill="${col(c)}"/>`;
const ctl = h => `<div class="hz-ctl">${h}</div>`;
const rng = (id, lab, min, max, step, val, out) => window.U.range(id, lab, min, max, step, val, out);
const seg = (id, o, v, l) => window.U.seg(id, o, v, l);
function loop(fn) { if (RM) { fn(1.2, true); return () => {}; } let id, on = true; const K = window.U.clk, t0 = K.now(); const f = () => { if (!on) return; fn(Math.max(0, (K.now() - t0) / 1000)); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => { on = false; cancelAnimationFrame(id); }; }
const $ = (el, s) => el.querySelector(s);
const read = (el, h) => { const r = $(el, '.hz-read'); if (r) r.innerHTML = h; };
const coil = (x, y, k, c = 'ink', vert = true) => { let d = `M${x},${y}`; for (let i = 0; i < k; i++) d += vert ? 'a7,5 0 1,1 0,10' : 'a5,7 0 1,1 10,0'; return P(d, c, 2.2); };
const sw = (x, y1, y2, closed, c = 'ink') => closed ? L(x, y1, x, y2, c, 3) : L(x, y2, x - 16, y1 + 6, c, 3) + L(x - 6, y1, x + 6, y1, c, 3);
const cbx = (x, y, s, closed, c = 'ink') => `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="3" fill="${closed ? col(c) : C.bg}" stroke="${col(c)}" stroke-width="2.2"/>`;
HZ.C = C; HZ.VH = { C, RM, n, esc, col, S, T, L, P, R, A, gnd, bolt, ctl, rng, seg, loop, $, read, coil, sw, cbx };

/* ---------- Niveau 0 ---------- */
V.eau = el => {
  const path = 'M120,62 H380 Q400,62 400,82 V220 Q400,240 380,240 H120 Q100,240 100,220 V82 Q100,62 120,62Z';
  el.innerHTML = S(540, 300, `<path d="${path}" fill="none" stroke="#2b4a55" stroke-width="30"/><path id="hz-pp" d="${path}" fill="none" stroke="${C.wa}" stroke-opacity=".28" stroke-width="22"/>
    <rect id="hz-r1" x="389" y="112" width="0" height="76" rx="3" fill="#5f7d87"/><rect id="hz-r2" x="411" y="112" width="0" height="76" rx="3" fill="#5f7d87"/><g id="hz-dots"></g>
    <circle cx="100" cy="151" r="34" fill="${C.pn}" stroke="${C.ink}" stroke-width="2"/><g id="hz-imp">${[0, 60, 120].map(a => `<line x1="100" y1="151" x2="${100 + 24 * Math.cos(a * Math.PI / 180)}" y2="${151 + 24 * Math.sin(a * Math.PI / 180)}" stroke="${C.ink}" stroke-width="3"/><line x1="100" y1="151" x2="${100 - 24 * Math.cos(a * Math.PI / 180)}" y2="${151 - 24 * Math.sin(a * Math.PI / 180)}" stroke="${C.ink}" stroke-width="3"/>`).join('')}</g>
    ${T(100, 207, 'Pompe', { w: 700, c: 'hv' })}${T(100, 290, 'pression = tension U (volts)', { c: 'hv' })}
    ${T(426, 140, 'Passage étroit', { a: 'start', w: 700, c: 'al' })}${T(426, 160, '= résistance R', { a: 'start', c: 'al' })}${T(426, 180, '(ohms)', { a: 'start', c: 'al' })}
    ${A('M200,30 H300', 'wa', 2.5)}${T(250, 22, 'débit = courant I (ampères)', { c: 'wa', w: 600 })}
    ${T(250, 156, 'I = U / R', { s: 28, w: 700, c: 'al' })}${T(250, 186, '', { id: 'hz-iv', s: 18, w: 600 })}`, 'Analogie hydraulique : la pompe, le tuyau et le passage étroit') +
    ctl(rng('hz-u', 'Tension U (pression de la pompe)', 0, 24, 1, 12, '12 V') + rng('hz-rr', 'Résistance R (étroitesse du passage)', 1, 12, 1, 4, '4 Ω'));
  const pp = $(el, '#hz-pp'), len = pp.getTotalLength(), G = $(el, '#hz-dots'), N = 18;
  G.innerHTML = Array.from({ length: N }, () => `<circle r="5" fill="${C.wa}"/>`).join('');
  const dots = [...G.children]; let U = 12, Rr = 4, off = 0, last = 0;
  const upd = () => { const I = U / Rr, w = 1 + 9 * (Rr - 1) / 11; $(el, '#hz-r1').setAttribute('width', w); $(el, '#hz-r2').setAttribute('x', 411 - w); $(el, '#hz-r2').setAttribute('width', w); $(el, '#hz-iv').textContent = `${U} V / ${Rr} Ω = ${n(I, I < 10 ? 2 : 1)} A`; $(el, '#hz-u-o').textContent = U + ' V'; $(el, '#hz-rr-o').textContent = Rr + ' Ω'; };
  $(el, '#hz-u').oninput = e => { U = +e.target.value; upd(); }; $(el, '#hz-rr').oninput = e => { Rr = +e.target.value; upd(); }; upd();
  return loop(t => { const dt = Math.min(0.05, t - last); last = t; off = (off + dt * 14 * U / Rr) % len; dots.forEach((d, i) => { const p = pp.getPointAtLength((off + i * len / N) % len); d.setAttribute('cx', p.x); d.setAttribute('cy', p.y); }); $(el, '#hz-imp').setAttribute('transform', `rotate(${(off * 2) % 360} 100 151)`); });
};
function ladder(el, o) {
  const y = v => 320 - (Math.log10(v) - o.lo) / (o.hi - o.lo) * 280;
  let h = (o.bands || []).map(([a, b, l, c]) => `<rect x="60" y="${y(b)}" width="470" height="${y(a) - y(b)}" fill="${col(c)}" fill-opacity=".1"/>` + T(522, y(b) + 18, l, { a: 'end', c, w: 700, s: 14 })).join('');
  h += L(80, 30, 80, 330, 'mut', 2);
  for (let k = Math.ceil(o.lo); k <= o.hi; k++) h += L(74, y(10 ** k), 86, y(10 ** k), 'mut', 1.5) + T(68, y(10 ** k) + 5, o.fmt(10 ** k), { a: 'end', c: 'mut', s: 13 });
  o.items.forEach(([v, l, c], i) => { const yy = y(v), x = 120 + (o.alt ? (i % 2) * 170 : 0); h += L(80, yy, x - 6, yy, c, 1.5, 'stroke-dasharray="3 3"') + `<circle cx="80" cy="${yy}" r="5" fill="${col(c)}"/>` + T(x, yy + 5, l, { a: 'start', c, w: 600, s: 14 }); });
  el.innerHTML = S(540, 345, T(80, 18, o.title, { a: 'start', w: 700 }) + h, o.title);
}
V.ohm = el => {
  const F = { U: ['U = R × I', 'La tension se cache en haut : on multiplie ce qui est en bas.', 'Exemple : 4 Ω parcourus par 3 A → U = 4 × 3 = 12 V.'], R: ['R = U / I', 'Cachez R : il reste U au-dessus de I, on divise.', 'Exemple : 230 V et 0,43 A → R = 230 / 0,43 ≈ 535 Ω.'], I: ['I = U / R', 'Cachez I : il reste U au-dessus de R, on divise.', 'Exemple : 230 V sur 529 Ω → I = 230 / 529 = 0,43 A.'] };
  const g = (k, x, y, c) => `<g class="hz-ol" data-k="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="34" fill="${C.pn}" stroke="${col(c)}" stroke-width="2.5"/>${T(x, y + 13, k, { s: 38, w: 700, c })}</g>`;
  el.innerHTML = S(540, 250, `<path d="M270,16 L120,232 H420 Z" fill="${C.pn}" fill-opacity=".5" stroke="${C.ink}" stroke-width="2.5"/>${L(176, 150, 364, 150, 'ink', 2.5)}${L(270, 150, 270, 232, 'ink', 2.5)}${g('U', 270, 100, 'hv')}${g('R', 212, 192, 'al')}${g('I', 328, 192, 'wa')}${T(470, 60, 'touchez', { c: 'mut', s: 13 })}${T(470, 78, 'une lettre', { c: 'mut', s: 13 })}`, 'Triangle de la loi d\'Ohm : touchez une lettre') + '<p class="hz-read">Touchez la grandeur que vous cherchez : le triangle donne la formule.</p>';
  el.querySelector('svg').onclick = e => { const b = e.target.closest('.hz-ol'); if (!b) return; const f = F[b.dataset.k]; el.querySelectorAll('.hz-ol').forEach(x => x.style.filter = x === b ? 'drop-shadow(0 0 8px #ffd23f)' : ''); read(el, `<b>${f[0]}</b> · ${f[1]} ${f[2]}`); };
};
V.courants = el => ladder(el, { title: 'Courants : du milliampère au court-circuit (échelle ×10 par graduation)', lo: -2, hi: 5, fmt: v => v >= 1000 ? n(v / 1000, 0) + ' kA' : v >= 1 ? n(v, 0) + ' A' : n(v * 1000, 0) + ' mA',
  items: [[0.04, 'Ampoule LED : 0,04 A', 'lv'], [9, 'Bouilloire : 9 A', 'lv'], [32, 'Plaque de cuisson : 32 A', 'mv'], [513, 'Transformateur 200 MVA, côté 225 kV : 513 A', 'mv'], [1283, 'Même transformateur, côté 90 kV : 1 283 A', 'al'], [40000, 'Court-circuit en poste HTB : 40 kA', 'hv']] });
V.puissances = el => ladder(el, { title: 'Puissances : du watt au gigawatt (×10 par graduation)', lo: 0, hi: 9, fmt: v => v >= 1e9 ? n(v / 1e9, 0) + ' GW' : v >= 1e6 ? n(v / 1e6, 0) + ' MW' : v >= 1e3 ? n(v / 1e3, 0) + ' kW' : n(v, 0) + ' W',
  items: [[10, 'Ampoule LED : 10 W', 'lv'], [2000, 'Bouilloire : 2 kW', 'lv'], [11000, 'Recharge de voiture : 11 kW', 'mv'], [9e6, 'Une rame TGV : environ 9 MW', 'al'], [2e8, 'Un transformateur du poste : 200 MVA', 'hv'], [1e9, 'Une grosse centrale : 1 GW', 'hv']] });
V.echelle = el => ladder(el, { title: 'Tensions et domaines de tension (courant alternatif)', lo: 0, hi: 6, fmt: v => v >= 1000 ? n(v / 1000, 0) + ' kV' : n(v, 0) + ' V',
  alt: true, bands: [[1, 50, 'TBT', 'lv'], [50, 1000, 'BT', 'mv'], [1000, 50000, 'HTA', 'al'], [50000, 1e6, 'HTB', 'hv']],
  items: [[1.5, 'Pile : 1,5 V', 'lv'], [12, 'Batterie auto : 12 V', 'lv'], [230, 'Prise : 230 V', 'mv'], [400, 'Atelier : 400 V', 'mv'], [33000, 'Distribution : 30 ou 33 kV', 'al'], [90000, 'Répartition : 90 kV', 'hv'], [225000, 'Transport : 225 kV', 'hv'], [400000, 'Grand transport : 400 kV', 'hv']] });
V.energie = el => {
  el.innerHTML = S(540, 210, `${R(40, 40, 120, 130, { r: 10 })}${T(100, 96, 'P', { s: 34, w: 700, c: 'al' })}${T(100, 125, 'puissance', { c: 'mut' })}${T(200, 112, '×', { s: 30 })}${R(240, 40, 120, 130, { r: 10 })}${T(300, 96, 't', { s: 34, w: 700, c: 'mv' })}${T(300, 125, 'durée', { c: 'mut' })}${T(395, 112, '=', { s: 30 })}
    <rect x="430" y="40" width="80" height="130" rx="10" fill="none" stroke="${C.ink}" stroke-width="2"/><rect x="452" y="30" width="36" height="10" rx="3" fill="${C.ink}"/><rect id="hz-bat" x="436" y="164" width="68" height="0" rx="6" fill="${C.lv}"/>${T(470, 196, '', { id: 'hz-kwh', w: 700, c: 'lv', s: 17 })}`, 'Énergie = puissance × durée') +
    ctl(rng('hz-p', 'Puissance de l\'appareil', 100, 3000, 100, 2000, '2 000 W') + rng('hz-t', 'Durée de fonctionnement', 0.1, 10, 0.1, 0.1, '6 min'));
  let p = 2000, t = 0.1; const upd = () => { const e = p * t / 1000; $(el, '#hz-kwh').textContent = n(e, 2) + ' kWh'; const hh = Math.min(122, e / 30 * 122 + 2); const b = $(el, '#hz-bat'); b.setAttribute('height', hh); b.setAttribute('y', 166 - hh); $(el, '#hz-p-o').textContent = n(p, 0) + ' W'; $(el, '#hz-t-o').textContent = t < 1 ? n(t * 60, 0) + ' min' : n(t, 1) + ' h'; read(el, `${n(p, 0)} W pendant ${t < 1 ? n(t * 60, 0) + ' min' : n(t, 1) + ' h'} = <b>${n(e, 2)} kWh</b>`); };
  el.insertAdjacentHTML('beforeend', '<p class="hz-read"></p>');
  $(el, '#hz-p').oninput = e => { p = +e.target.value; upd(); }; $(el, '#hz-t').oninput = e => { t = +e.target.value; upd(); }; upd();
};
V.sinus = el => {
  el.innerHTML = S(540, 270, `<circle cx="95" cy="135" r="75" fill="none" stroke="${C.mut}" stroke-dasharray="3 4"/>${L(10, 135, 530, 135, 'mut', 1)}${L(190, 30, 190, 240, 'mut', 1)}
    <line id="hz-vec" x1="95" y1="135" x2="170" y2="135" stroke="${C.hv}" stroke-width="3.5" marker-end="url(#hz-hv)"/><line id="hz-prj" x1="170" y1="135" x2="190" y2="135" stroke="${C.hv}" stroke-dasharray="3 3"/>
    <path id="hz-sw" fill="none" stroke="${C.hv}" stroke-width="3"/>${L(190, 135 - 75 / Math.SQRT2, 530, 135 - 75 / Math.SQRT2, 'al', 1.5, 'stroke-dasharray="6 4"')}${T(528, 135 - 75 / Math.SQRT2 - 6, 'valeur efficace 230 V', { a: 'end', c: 'al', s: 13, w: 600 })}
    ${L(190, 60, 530, 60, 'mut', 1, 'stroke-dasharray="2 4"')}${T(528, 54, 'crête 325 V', { a: 'end', c: 'mut', s: 13 })}
    <g id="hz-per">${A('M195,256 H360', 'ink', 1.5)}${A('M355,256 H195', 'ink', 1.5)}${T(277, 250, '1 période = 20 ms', { s: 13, w: 600 })}</g>${T(95, 30, 'Ralenti 100 fois', { c: 'mut', s: 13 })}`, 'Tension alternative : un vecteur qui tourne et la sinusoïde qu\'il dessine') +
    ctl(seg('hz-mode', [['ac', 'Alternatif 50 Hz'], ['dc', 'Continu']], 'ac', 'Type de tension'));
  let mode = 'ac'; window.U.onSeg(el, 'hz-mode', v => { mode = v; });
  return loop(t => {
    const th = mode === 'ac' ? t * Math.PI : Math.PI / 2, x = 95 + 75 * Math.cos(th), y = 135 - 75 * Math.sin(th);
    $(el, '#hz-vec').setAttribute('x2', x); $(el, '#hz-vec').setAttribute('y2', y); $(el, '#hz-prj').setAttribute('x1', x); $(el, '#hz-prj').setAttribute('y1', y); $(el, '#hz-prj').setAttribute('y2', y);
    let d = ''; for (let k = 0; k <= 170; k++) { const xx = 190 + k * 2, yy = mode === 'ac' ? 135 - 75 * Math.sin(th - k * 2 / 170 * 2 * Math.PI) : 60; d += (k ? 'L' : 'M') + xx + ',' + yy.toFixed(1); }
    $(el, '#hz-sw').setAttribute('d', d); $(el, '#hz-per').style.display = mode === 'ac' ? '' : 'none';
  });
};
V.tri = el => {
  const PH = [['hv', 'L1'], ['al', 'L2'], ['mv', 'L3']];
  el.innerHTML = S(540, 270, `<circle cx="95" cy="135" r="75" fill="none" stroke="${C.mut}" stroke-dasharray="3 4"/>${L(190, 135, 530, 135, 'mut', 1)}${PH.map(([c], i) => `<line id="hz-v${i}" x1="95" y1="135" stroke="${C[c]}" stroke-width="3.5" marker-end="url(#hz-${c})"/><path id="hz-w${i}" fill="none" stroke="${C[c]}" stroke-width="2.6"/>`).join('')}
    <path id="hz-sum" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="8 5"/><line id="hz-uc" stroke="${C.vio}" stroke-width="3"/>${T(0, 0, '', { id: 'hz-uct', c: 'vio', w: 700, s: 14 })}
    ${PH.map(([c, l], i) => T(205 + i * 46, 30, l, { c, w: 700 })).join('')}${T(530, 30, '', { id: 'hz-st', a: 'end', w: 600, s: 14 })}`, 'Trois tensions décalées d\'un tiers de tour') +
    ctl(`<label class="chk"><input type="checkbox" id="hz-cs"> Afficher la somme des trois</label><label class="chk"><input type="checkbox" id="hz-cu"> Tension entre deux phases</label>`);
  return loop(t => {
    const th = t * 0.9, tips = [];
    PH.forEach((p, i) => { const a = th - i * 2 * Math.PI / 3, x = 95 + 75 * Math.cos(a), y = 135 - 75 * Math.sin(a); tips.push([x, y]); const v = $(el, '#hz-v' + i); v.setAttribute('x2', x); v.setAttribute('y2', y); let d = ''; for (let k = 0; k <= 170; k++) d += (k ? 'L' : 'M') + (190 + 2 * k) + ',' + (135 - 75 * Math.sin(a - k * 2 / 170 * 2 * Math.PI)).toFixed(1); $(el, '#hz-w' + i).setAttribute('d', d); });
    const s = $(el, '#hz-cs').checked, u = $(el, '#hz-cu').checked;
    $(el, '#hz-sum').setAttribute('d', s ? 'M190,135H530' : ''); $(el, '#hz-st').textContent = s ? 'somme = 0 à chaque instant' : '';
    const uc = $(el, '#hz-uc'), ut = $(el, '#hz-uct');
    if (u) { uc.setAttribute('x1', tips[0][0]); uc.setAttribute('y1', tips[0][1]); uc.setAttribute('x2', tips[1][0]); uc.setAttribute('y2', tips[1][1]); ut.setAttribute('x', 95); ut.setAttribute('y', 250); ut.textContent = 'U entre phases = V × √3'; } else { uc.setAttribute('x2', uc.getAttribute('x1') || 0); ut.textContent = ''; }
  });
};
V.biere = el => {
  el.innerHTML = S(540, 290, `<path d="M60,50 L80,250 H180 L200,50" fill="none" stroke="${C.ink}" stroke-width="2.5"/><path id="hz-beer" fill="${C.al}" fill-opacity=".85"/><path id="hz-foam" fill="#f4efe0"/>
    ${T(130, 280, 'le verre entier = S', { w: 600 })}${T(215, 0, '', { id: 'hz-tq', a: 'start', s: 14, w: 600 })}${T(215, 0, '', { id: 'hz-tp', a: 'start', s: 14, w: 600, c: 'al' })}
    <path id="hz-tri" fill="none" stroke-width="3"/><line id="hz-lp" stroke="${C.al}" stroke-width="4"/><line id="hz-lq" stroke="#f4efe0" stroke-width="4"/><line id="hz-ls" stroke="${C.hv}" stroke-width="4"/>
    ${T(0, 0, '', { id: 'hz-xp', c: 'al', w: 700 })}${T(0, 0, '', { id: 'hz-xq', w: 700, a: 'start' })}${T(0, 0, '', { id: 'hz-xs', c: 'hv', w: 700, a: 'end' })}${T(0, 0, 'φ', { id: 'hz-phi', s: 16, w: 700 })}`, 'Puissance active, réactive et apparente : l\'analogie du verre de bière') +
    ctl(rng('hz-cos', 'Facteur de puissance cos φ', 0.5, 1, 0.01, 0.9, '0,90'));
  const upd = cs => {
    const S0 = 200, P0 = S0 * cs, Q0 = S0 * Math.sqrt(1 - cs * cs), yb = 250, ytop = 50;
    const ys = yb - (yb - ytop) * cs, xl = y => 60 + (y - 50) / 200 * 20, xr = y => 200 - (y - 50) / 200 * 20;
    $(el, '#hz-beer').setAttribute('d', `M${xl(ys)},${ys}L80,250H180L${xr(ys)},${ys}Z`); $(el, '#hz-foam').setAttribute('d', `M60,50L${xl(ys)},${ys}H${xr(ys)}L200,50Z`);
    const ox = 240, oy = 240, k = 0.95, px = ox + P0 * k, qy = oy - Q0 * k;
    [['#hz-lp', ox, oy, px, oy], ['#hz-lq', px, oy, px, qy], ['#hz-ls', ox, oy, px, qy]].forEach(([id, a, b, c2, d]) => { const l = $(el, id); l.setAttribute('x1', a); l.setAttribute('y1', b); l.setAttribute('x2', c2); l.setAttribute('y2', d); });
    const st = (id, x, y, s) => { const t = $(el, id); t.setAttribute('x', x); t.setAttribute('y', y); t.textContent = s; };
    st('#hz-xp', (ox + px) / 2, oy + 22, `P = ${n(P0, 0)} MW`); st('#hz-xq', px + 8, (oy + qy) / 2 + 5, `Q = ${n(Q0, 0)} Mvar`); st('#hz-xs', (ox + px) / 2 - 8, (oy + qy) / 2 - 8, `S = ${S0} MVA`); st('#hz-phi', ox + 36, oy - 6, 'φ');
    st('#hz-tq', 215, 50 + (ys - 50) / 2, 'mousse = Q (réactif)'); st('#hz-tp', 215, ys + (250 - ys) / 2, 'bière = P (actif)');
    $(el, '#hz-cos-o').textContent = n(cs, 2);
  };
  $(el, '#hz-cos').oninput = e => upd(+e.target.value); upd(0.9);
};

/* ---------- Niveau 1 ---------- */
V.pertes = el => {
  el.innerHTML = S(560, 300, `<path d="M20,150h60v-50h18v50h20v-80l14,-10l14,10v80z" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.5"/>${T(75, 180, 'Centrale', { w: 600 })}${T(75, 198, '100 MW', { c: 'al', w: 700 })}
    ${[0, 1, 2].map(i => `<line class="hz-c" x1="150" y1="${100 + i * 16}" x2="430" y2="${100 + i * 16}" stroke-width="4"/>`).join('')}<rect id="hz-glow" x="150" y="88" width="280" height="56" fill="${C.hv}" opacity="0" rx="12"/>
    ${T(290, 78, '100 km de ligne', { c: 'mut' })}<g transform="translate(450,70)"><rect x="0" y="40" width="26" height="60" fill="${C.pn}" stroke="${C.ink}"/><rect x="30" y="20" width="30" height="80" fill="${C.pn}" stroke="${C.ink}"/><rect x="64" y="55" width="30" height="45" fill="${C.pn}" stroke="${C.ink}"/></g>${T(497, 190, 'Ville', { w: 600 })}
    <rect x="40" y="230" width="480" height="22" rx="4" fill="${C.dk}"/><rect id="hz-bu" x="40" y="230" width="480" height="22" rx="4" fill="${C.lv}"/><rect id="hz-bl" x="40" y="230" width="0" height="22" rx="4" fill="${C.hv}"/>
    ${T(40, 222, 'arrivé à la ville', { a: 'start', c: 'lv', s: 14, w: 600 })}${T(520, 222, 'perdu en chaleur', { a: 'end', c: 'hv', s: 14, w: 600 })}${T(280, 282, '', { id: 'hz-pv', w: 700, s: 17 })}`, 'Pertes en ligne selon la tension de transport') +
    ctl(seg('hz-kv', [['20', '20 kV'], ['63', '63 kV'], ['90', '90 kV'], ['225', '225 kV'], ['400', '400 kV']], '20', 'Tension de transport')) + '<p class="hz-read"></p>';
  const upd = kv => {
    const U = kv * 1e3, I = 100e6 / (Math.sqrt(3) * U), Pl = 3 * 6 * I * I / 1e6, f = Math.min(1, Pl / 100);
    el.querySelectorAll('.hz-c').forEach(l => { l.setAttribute('stroke', f > 0.5 ? C.hv : f > 0.05 ? C.al : C.ink); }); $(el, '#hz-glow').setAttribute('opacity', Math.min(0.45, f * 0.6));
    $(el, '#hz-bl').setAttribute('width', 480 * f); $(el, '#hz-bl').setAttribute('x', 520 - 480 * f); $(el, '#hz-bu').setAttribute('width', 480 * (1 - f));
    $(el, '#hz-pv').textContent = Pl >= 100 ? 'Impossible : la ligne chaufferait plus qu\'elle ne transporte' : `Pertes : ${n(Pl, Pl < 10 ? 1 : 0)} MW, soit ${n(Pl, Pl < 10 ? 1 : 0)} % de l'énergie`;
    read(el, `À ${kv} kV, il faut <b>${n(I, 0)} A</b> par phase pour transporter 100 MW. Pertes = 3 × R × I² = 3 × 6 Ω × ${n(I, 0)}² = <b>${n(Pl, Pl < 10 ? 2 : 0)} MW</b>.`);
  };
  window.U.onSeg(el, 'hz-kv', v => upd(+v)); upd(20);
};
const pylon = (x, yb, h, w, c = 'mut') => { const t = yb - h; return P(`M${x - w * 0.32},${yb}L${x - w * 0.07},${t}L${x + w * 0.07},${t}L${x + w * 0.32},${yb}`, c, 1.6) + P(`M${x - w * 0.28},${yb - h * 0.12}L${x + w * 0.2},${yb - h * 0.45}M${x + w * 0.28},${yb - h * 0.12}L${x - w * 0.2},${yb - h * 0.45}`, c, 1) + L(x - w / 2, t + h * 0.16, x + w / 2, t + h * 0.16, c, 2.2) + L(x - w * 0.36, t + h * 0.36, x + w * 0.36, t + h * 0.36, c, 2.2); };
V.reseau = el => {
  const yb = 230;
  const wire = (pts, c, cls = 'hz-flow') => `<path class="${cls}" d="M${pts.map(p => p.join(',')).join(' L')}" fill="none" stroke="${C[c]}" stroke-width="2.4" stroke-dasharray="10 8"/>`;
  el.innerHTML = S(760, 300, `${L(0, yb, 760, yb, 'mut', 1.5)}
    <path d="M18,${yb}l8,-62h28l8,62z" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.4"/><path d="M28,${yb - 72}c4,-12 18,-12 22,0" fill="none" stroke="${C.mut}" stroke-dasharray="3 3"/><rect x="66" y="${yb - 46}" width="40" height="46" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.4"/>
    <rect x="118" y="${yb - 30}" width="26" height="30" rx="3" fill="${C.pn}" stroke="${C.hv}" stroke-width="1.6"/>${pylon(200, yb, 120, 60)}${pylon(330, yb, 120, 60)}
    <rect x="390" y="${yb - 40}" width="80" height="40" fill="none" stroke="${C.mut}" stroke-dasharray="3 3"/><rect x="402" y="${yb - 30}" width="22" height="30" rx="3" fill="${C.pn}" stroke="${C.hv}"/><rect x="436" y="${yb - 26}" width="22" height="26" rx="3" fill="${C.pn}" stroke="${C.mv}"/>
    ${pylon(520, yb, 80, 44)}<rect x="560" y="${yb - 32}" width="54" height="32" fill="none" stroke="${C.mut}" stroke-dasharray="3 3"/><rect x="570" y="${yb - 24}" width="16" height="24" rx="2" fill="${C.pn}" stroke="${C.mv}"/><rect x="590" y="${yb - 20}" width="16" height="20" rx="2" fill="${C.pn}" stroke="${C.al}"/>
    ${L(650, yb, 650, yb - 60, 'mut', 3)}${L(638, yb - 60, 662, yb - 60, 'mut', 2)}<rect x="653" y="${yb - 48}" width="14" height="18" rx="2" fill="${C.pn}" stroke="${C.lv}"/>
    <path d="M690,${yb}v-26l16,-14l16,14v26z" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.4"/><path d="M726,${yb}v-20l14,-12l14,12v20z" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.4"/>
    ${wire([[106, yb - 20], [118, yb - 20]], 'al')}${wire([[144, yb - 22], [170, yb - 101], [300, yb - 101], [360, yb - 101], [413, yb - 30]], 'hv')}${wire([[458, yb - 22], [498, yb - 67], [542, yb - 67], [578, yb - 24]], 'mv')}${wire([[606, yb - 18], [640, yb - 56], [660, yb - 56]], 'al')}${wire([[667, yb - 38], [700, yb - 30], [740, yb - 24]], 'lv')}
    ${[['Production', 62, 'al'], ['Transport', 265, 'hv'], ['Répartition', 500, 'mv'], ['Distribution', 690, 'lv']].map(([t, x, c]) => T(x, 24, t, { c, w: 700, s: 16 })).join('')}
    ${[['centrale', 62], ['transfo élévateur', 131], ['pylônes de grand transport', 265], ['poste HTB', 430], ['poste source', 587], ['transfo de quartier', 660], ['clients', 722]].map(([t, x], i) => T(x, yb + 20 + (i % 2) * 16, t, { c: 'mut', s: 13 })).join('')}
    ${[['15 à 20 kV', 90, 'al'], ['225 à 400 kV', 265, 'hv'], ['63 à 90 kV', 520, 'mv'], ['20 à 33 kV', 640, 'al'], ['400 / 230 V', 722, 'lv']].map(([t, x, c]) => T(x, 290, t, { c, w: 700, s: 14 })).join('')}`, 'Le réseau électrique de la centrale au client', 560);
  return loop(t => el.querySelectorAll('.hz-flow').forEach(p => p.setAttribute('stroke-dashoffset', -t * 30)));
};
V.maille = el => {
  const N = { G1: [70, 70], G2: [70, 230], A: [230, 70], B: [230, 230], C: [390, 70], D: [390, 230], E: [500, 150] };
  const E = { m: [['G1', 'A'], ['G2', 'B'], ['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['D', 'E']], r: [['G1', 'A'], ['A', 'C'], ['C', 'E'], ['A', 'B'], ['B', 'D']] };
  let mode = 'm', cut = new Set();
  const draw = () => {
    const es = E[mode], adj = {}; Object.keys(N).forEach(k => adj[k] = []);
    es.forEach(([a, b], i) => { if (!cut.has(i)) { adj[a].push(b); adj[b].push(a); } });
    const src = mode === 'm' ? ['G1', 'G2'] : ['G1'], fed = new Set(src), q = [...src]; while (q.length) { const x = q.shift(); adj[x].forEach(y => { if (!fed.has(y)) { fed.add(y); q.push(y); } }); }
    const loads = ['A', 'B', 'C', 'D', 'E'], ok = loads.filter(k => fed.has(k)).length;
    let h = es.map(([a, b], i) => { const [x1, y1] = N[a], [x2, y2] = N[b], c = cut.has(i); return `<g class="hz-ed" data-i="${i}" style="cursor:pointer"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="22"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c ? C.hv : C.ink}" stroke-width="${c ? 2 : 3}" ${c ? 'stroke-dasharray="6 6"' : ''}/>${c ? T((x1 + x2) / 2, (y1 + y2) / 2 - 8, '✂', { c: 'hv', s: 18 }) : ''}</g>`; }).join('');
    h += Object.entries(N).map(([k, [x, y]]) => { const g = k[0] === 'G'; if (g && !src.includes(k)) return ''; return g ? `<circle cx="${x}" cy="${y}" r="20" fill="${C.pn}" stroke="${C.al}" stroke-width="2.5"/>${T(x, y + 5, '~', { c: 'al', s: 20, w: 700 })}${T(x, y + 40, 'centrale', { c: 'al', s: 13 })}` : `<circle cx="${x}" cy="${y}" r="16" fill="${fed.has(k) ? C.lv : C.hv}" fill-opacity=".25" stroke="${fed.has(k) ? C.lv : C.hv}" stroke-width="2.5"/>${T(x, y + 5, k, { w: 700 })}${fed.has(k) ? '' : T(x, y + 36, 'privé de courant', { c: 'hv', s: 13, w: 600 })}`; }).join('');
    $(el, '#hz-g').innerHTML = h;
    read(el, `<b>${ok} villes alimentées sur 5.</b> ${mode === 'm' ? 'Réseau maillé : coupez une ligne, puis une autre… le courant passe par un autre chemin.' : 'Réseau en antenne : une seule ligne coupée prive tout ce qui est en aval.'}`);
  };
  el.innerHTML = S(560, 290, '<g id="hz-g"></g>', 'Réseau maillé ou en antenne : touchez une ligne pour la couper') + ctl(seg('hz-net', [['m', 'Réseau maillé (HTB)'], ['r', 'Réseau en antenne']], 'm', 'Type de réseau') + '<button type="button" class="btn ghost" id="hz-rep">Réparer toutes les lignes</button>') + '<p class="hz-read"></p>';
  $(el, '#hz-g').onclick = e => { const g = e.target.closest('.hz-ed'); if (!g) return; const i = +g.dataset.i; cut.has(i) ? cut.delete(i) : cut.add(i); draw(); };
  window.U.onSeg(el, 'hz-net', v => { mode = v; cut = new Set(); draw(); }); $(el, '#hz-rep').onclick = () => { cut = new Set(); draw(); }; draw();
};
V.freq = el => {
  el.innerHTML = S(540, 250, `<path d="M120,190 A150,150 0 0,1 420,190" fill="none" stroke="${C.mut}" stroke-width="14" stroke-opacity=".3"/><path d="M243,46 A150,150 0 0,1 297,46" fill="none" stroke="${C.lv}" stroke-width="14"/>
    ${[49, 49.5, 50, 50.5, 51].map(f => { const a = Math.PI - (f - 49) / 2 * Math.PI; return T(270 + 178 * Math.cos(a), 196 - 178 * Math.sin(a) + 4, n(f, 1), { c: 'mut', s: 13 }); }).join('')}
    <line id="hz-nd" x1="270" y1="190" x2="270" y2="60" stroke="${C.al}" stroke-width="4" marker-end="url(#hz-al)"/><circle cx="270" cy="190" r="8" fill="${C.al}"/>${T(270, 228, '', { id: 'hz-fv', s: 22, w: 700, c: 'al' })}${T(270, 246, 'fréquence du réseau', { c: 'mut', s: 13 })}`, 'Fréquence du réseau et équilibre production consommation') +
    ctl(rng('hz-pr', 'Production des centrales', 900, 1100, 5, 1000, '1 000 MW') + rng('hz-co', 'Consommation des clients', 900, 1100, 5, 1000, '1 000 MW')) + '<p class="hz-read"></p>';
  let p = 1000, c = 1000; const upd = () => { const f = Math.max(49, Math.min(51, 50 + (p - c) / 200)), a = Math.PI - (f - 49) / 2 * Math.PI; $(el, '#hz-nd').setAttribute('x2', 270 + 130 * Math.cos(a)); $(el, '#hz-nd').setAttribute('y2', 190 - 130 * Math.sin(a)); $(el, '#hz-fv').textContent = n(f, 2) + ' Hz'; $(el, '#hz-pr-o').textContent = n(p, 0) + ' MW'; $(el, '#hz-co-o').textContent = n(c, 0) + ' MW'; read(el, p === c ? 'Production = consommation : la fréquence reste à 50 Hz.' : p > c ? 'Trop de production : les machines accélèrent, la fréquence monte.' : 'Il manque de la production : les machines ralentissent, la fréquence baisse. Trop bas, des délestages coupent des clients pour sauver le réseau.'); };
  $(el, '#hz-pr').oninput = e => { p = +e.target.value; upd(); }; $(el, '#hz-co').oninput = e => { c = +e.target.value; upd(); }; upd();
};

/* ---------- Niveau 2 ---------- */
V.missions = el => {
  const M = [['Transformer', 'Changer de tension : 225 kV vers 90 kV et 33 kV, grâce aux transformateurs de puissance.', `<circle cx="20" cy="26" r="13" fill="none" stroke="${C.hv}" stroke-width="3"/><circle cx="34" cy="26" r="13" fill="none" stroke="${C.mv}" stroke-width="3"/>`],
    ['Aiguiller', 'Relier les lignes et les transformateurs entre eux par les jeux de barres, et choisir par où passe l\'énergie.', `<path d="M4,12h48M14,12v28M28,12v28M42,12v28" stroke="${C.al}" stroke-width="3.5" fill="none"/>`],
    ['Protéger', 'Détecter un défaut en quelques millisecondes et ouvrir les bons disjoncteurs, et seulement eux.', `<path d="M27,4l19,7v12c0,12-8,20-19,25c-11-5-19-13-19-25v-12z" fill="none" stroke="${C.lv}" stroke-width="3"/><path d="M29,15l-6,12h6l-4,11l10-15h-6l4-8z" fill="${C.al}"/>`],
    ['Mesurer et piloter', 'Mesurer courants et tensions, compter l\'énergie, et permettre la conduite à distance depuis le dispatching.', `<rect x="5" y="8" width="44" height="30" rx="4" fill="none" stroke="${C.mv}" stroke-width="3"/><path d="M11,30l9-10l8,6l14-12" stroke="${C.lv}" stroke-width="3" fill="none"/><path d="M20,46h14" stroke="${C.mv}" stroke-width="3"/>`]];
  el.innerHTML = `<div class="hz-tiles">${M.map(([t, d, ic], i) => `<button type="button" data-i="${i}"><svg width="54" height="50" viewBox="0 0 54 50" aria-hidden="true">${ic}</svg><b>${t}</b></button>`).join('')}</div><p class="hz-read">Touchez une mission pour la découvrir.</p>`;
  el.querySelector('.hz-tiles').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; el.querySelectorAll('.hz-tiles button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); read(el, `<b>${M[b.dataset.i][0]}</b> : ${M[b.dataset.i][1]}`); };
};
V.unif = el => {
  const draw = m => {
    let h = L(40, 40, 520, 40, 'hv', 5) + T(46, 30, 'jeu de barres 225 kV', { a: 'start', c: 'hv', s: 13, w: 600 });
    const xs = m === '3' ? [250, 280, 310] : [280];
    xs.forEach((x, i) => { const c = m === '3' ? ['hv', 'al', 'mv'][i] : 'ink'; h += L(x, 40, x, 70, c, 2.4) + sw(x, 70, 104, false, c) + L(x, 104, x, 132, c, 2.4) + cbx(x, 150, 26, true, c) + L(x, 163, x, 196, c, 2.4) + `<circle cx="${x}" cy="208" r="11" fill="none" stroke="${col(c)}" stroke-width="2.2"/>` + L(x, 196, x, 270, c, 2.4) + `<path d="M${x - 7},264l7,12l7,-12" fill="none" stroke="${col(c)}" stroke-width="2.4"/>`; });
    if (m === '1') h += P('M268,240l24,-10M268,247l24,-10M268,254l24,-10', 'al', 2) + T(300, 250, '3 traits = 3 phases', { a: 'start', c: 'al', s: 14, w: 600 });
    h += T(m === '3' ? 340 : 310, 92, 'sectionneur', { a: 'start', c: 'mut', s: 14 }) + T(m === '3' ? 340 : 310, 155, 'disjoncteur', { a: 'start', c: 'mut', s: 14 }) + T(m === '3' ? 340 : 310, 213, 'transformateur de courant', { a: 'start', c: 'mut', s: 14 }) + T(280, 296, 'vers la ligne', { c: 'mut', s: 14 });
    $(el, '#hz-g').innerHTML = h;
  };
  el.innerHTML = S(540, 305, '<g id="hz-g"></g>', 'Le même départ en triphasé et en unifilaire') + ctl(seg('hz-m', [['3', 'Dessin des 3 phases'], ['1', 'Schéma unifilaire']], '3', 'Représentation'));
  window.U.onSeg(el, 'hz-m', draw); draw('3');
};
const SYM = { bb: ['Jeu de barres', 'Le gros trait : le « carrefour » où se rejoignent tous les départs.'], sa: ['Sectionneur', 'Un interrupteur d\'isolement. Il s\'ouvre à vide, jamais en charge, et montre une coupure sûre.'], dj: ['Disjoncteur', 'Le carré : le seul appareil capable de couper un courant de court-circuit.'], tc: ['Transformateur de courant (TC)', 'Le cercle traversé par le conducteur : il ramène le courant à 1 A pour les protections.'], st: ['Sectionneur de terre', 'Un sectionneur relié à la terre : il met le départ à la terre pour travailler en sécurité.'], tt: ['Transformateur de tension (TT)', 'Deux cercles en dérivation : il ramène la tension à 100 V pour les mesures.'], pf: ['Parafoudre', 'Relié à la terre, il écoule les surtensions de foudre.'], tr: ['Transformateur de puissance', 'Deux cercles entrelacés : il change la tension, ici 225 kV vers 90 kV.'], li: ['Départ ligne', 'La flèche : la ligne aérienne ou le câble qui part vers un autre poste.'] };
V.symboles = el => {
  const g = (k, inner) => `<g class="hz-sy" data-s="${k}" style="cursor:pointer">${inner}</g>`;
  const x = 150, x2 = 400;
  const svg = g('bb', `<rect x="20" y="22" width="500" height="22" fill="transparent"/>${L(30, 33, 510, 33, 'hv', 6)}`) +
    L(x, 33, x, 60) + g('sa', `<rect x="${x - 26}" y="58" width="44" height="40" fill="transparent"/>${sw(x, 60, 94, false)}`) + L(x, 94, x, 112) + g('dj', cbx(x, 128, 30, true)) + L(x, 143, x, 168) +
    g('tc', `<circle cx="${x}" cy="180" r="12" fill="${C.bg}" stroke="${C.ink}" stroke-width="2.2"/>`) + L(x, 168, x, 230) + L(x, 192, x, 230) + g('st', `<rect x="${x - 90}" y="200" width="70" height="66" fill="transparent"/>${L(x, 212, x - 50, 212)}${sw(x - 50, 212, 246, false)}${gnd(x - 50, 250)}`) +
    g('tt', `<rect x="${x + 14}" y="226" width="74" height="44" fill="transparent"/>${L(x, 238, x + 30, 238)}<circle cx="${x + 42}" cy="238" r="11" fill="none" stroke="${C.ink}" stroke-width="2"/><circle cx="${x + 58}" cy="238" r="11" fill="none" stroke="${C.ink}" stroke-width="2"/>`) +
    L(x, 230, x, 288) + g('pf', `<rect x="${x + 16}" y="262" width="52" height="58" fill="transparent"/>${L(x, 272, x + 40, 272)}<rect x="${x + 33}" y="278" width="14" height="24" fill="none" stroke="${C.ink}" stroke-width="2"/>${L(x + 40, 302, x + 40, 308)}${gnd(x + 40, 310)}`) +
    g('li', `<rect x="${x - 16}" y="286" width="32" height="40" fill="transparent"/><path d="M${x - 9},300l9,16l9,-16" fill="none" stroke="${C.ink}" stroke-width="2.6"/>${L(x, 288, x, 314)}`) +
    L(x2, 33, x2, 60) + sw(x2, 60, 94, false) + L(x2, 94, x2, 112) + cbx(x2, 128, 30, true) + L(x2, 143, x2, 190) + g('tr', `<rect x="${x2 - 30}" y="186" width="60" height="70" fill="transparent"/><circle cx="${x2}" cy="208" r="18" fill="none" stroke="${C.hv}" stroke-width="2.6"/><circle cx="${x2}" cy="232" r="18" fill="none" stroke="${C.mv}" stroke-width="2.6"/>`) + L(x2, 250, x2, 300, 'mv', 2.4) + T(x2 + 30, 300, 'vers 90 kV', { a: 'start', c: 'mv', s: 13 });
  el.innerHTML = S(540, 330, svg + '<g id="hz-hi"></g>', 'Schéma unifilaire : touchez un symbole') + ctl('<button type="button" class="btn" id="hz-defi">Lancer le défi : trouvez les symboles</button>') + '<p class="hz-read">Touchez un symbole pour savoir ce que c\'est.</p>';
  let quest = null, score = 0; const order = ['dj', 'st', 'tc', 'tr', 'sa'];
  const ask = () => read(el, quest < order.length ? `Défi ${quest + 1}/5 : touchez <b>${SYM[order[quest]][0].toLowerCase()}</b>.` : `Défi terminé : <b>${score}/5</b> du premier coup.`);
  el.querySelector('svg').onclick = e => {
    const s = e.target.closest('.hz-sy'); if (!s) return; const k = s.dataset.s;
    el.querySelectorAll('.hz-sy').forEach(x => x.style.filter = x === s ? 'drop-shadow(0 0 6px #ffd23f)' : '');
    if (quest == null || quest >= order.length) { read(el, `<b>${SYM[k][0]}</b> : ${SYM[k][1]}`); return; }
    if (k === order[quest]) { if (!s._miss) score++; quest++; ask(); } else { el.querySelector(`.hz-sy[data-s="${order[quest]}"]`)._miss = true; read(el, `Non, ça c'est <b>${SYM[k][0].toLowerCase()}</b>. Cherchez encore : <b>${SYM[order[quest]][0].toLowerCase()}</b>.`); }
  };
  $(el, '#hz-defi').onclick = () => { quest = 0; score = 0; el.querySelectorAll('.hz-sy').forEach(x => { x._miss = false; x.style.filter = ''; }); ask(); };
};
V.barres = (el, sp = {}) => {
  const SC = {
    s: { n: 'Simple barre', dj: 4, bar: 'Les 4 départs sont perdus : tout le poste s\'éteint jusqu\'à la réparation.', ent: 'Le départ du disjoncteur en entretien est arrêté pendant tout l\'entretien.' },
    st: { n: 'Simple barre tronçonnée', dj: 5, bar: 'Le disjoncteur de tronçonnement s\'ouvre : seuls L1 et T1, sur le tronçon en défaut, sont perdus. L\'autre moitié du poste continue.', ent: 'Le départ du disjoncteur en entretien est arrêté.' },
    d: { n: 'Double barre + couplage', dj: 5, bar: 'La protection de barres ouvre les départs de la barre 1 et le couplage : L1 et T1 sont coupés, puis l\'exploitant les reprend sur la barre 2 par les sectionneurs d\'aiguillage, en quelques minutes.', ent: 'Le départ du disjoncteur en entretien est arrêté. Mais on peut entretenir une barre entière sans rien couper.' },
    h: { n: 'Disjoncteur et demi', dj: 6, bar: 'Les disjoncteurs côté barre 1 s\'ouvrent : aucun départ n\'est perdu, le courant passe par la barre 2.', ent: 'Aucun départ n\'est coupé : le courant contourne le disjoncteur en entretien.' },
    r: { n: 'Anneau', dj: 4, bar: 'Il n\'y a pas de jeu de barres. Prenons un défaut sur la ligne L1 : ses deux disjoncteurs voisins s\'ouvrent, seul L1 est coupé.', ent: 'L\'anneau s\'ouvre, mais aucun départ n\'est coupé. Attention : un second défaut pendant l\'entretien peut couper le poste en deux.' } };
  let sc = sp.sc || 's', ev = null;
  const draw = () => {
    let h = ''; const lost = new Set(); const F = ['L1', 'T1', 'L2', 'T2'];
    if (ev === 'bar') { if (sc === 's') F.forEach(f => lost.add(f)); if (sc === 'd' || sc === 'st') { lost.add('L1'); lost.add('T1'); } if (sc === 'r') lost.add('L1'); }
    if (ev === 'ent' && (sc === 's' || sc === 'st' || sc === 'd')) lost.add('L1');
    const fc = f => lost.has(f) ? 'hv' : 'lv';
    const feeder = (x, yTop, f, open) => L(x, yTop, x, yTop + 30) + cbx(x, yTop + 46, 24, !open, open ? 'al' : 'ink') + L(x, yTop + 58, x, 250, fc(f), 2.4) + T(x, 272, f, { c: fc(f), w: 700 }) + (lost.has(f) ? T(x, 290, 'coupé', { c: 'hv', s: 13, w: 600 }) : '');
    const bc = b => ev === 'bar' && b === 1 ? 'al' : 'hv';
    if (sc === 's') { h += L(40, 70, 500, 70, bc(1), 6) + T(40, 58, 'barre', { a: 'start', c: 'hv', s: 13 }); [100, 210, 320, 430].forEach((x, i) => h += feeder(x, 70, F[i], ev === 'ent' && i === 0)); }
    if (sc === 'st') { h += L(40, 70, 240, 70, bc(1), 6) + L(300, 70, 500, 70, 'hv', 6) + T(40, 58, 'tronçon 1', { a: 'start', c: 'hv', s: 13 }) + T(500, 58, 'tronçon 2', { a: 'end', c: 'hv', s: 13 }) + L(240, 70, 254, 70) + L(286, 70, 300, 70) + cbx(270, 70, 22, ev !== 'bar', ev === 'bar' ? 'al' : 'ink') + T(270, 104, 'tronçonnement', { c: 'mut', s: 12 }); [90, 180, 360, 450].forEach((x, i) => h += feeder(x, 70, F[i], ev === 'ent' && i === 0)); }
    if (sc === 'd') { h += L(40, 50, 500, 50, bc(1), 6) + L(40, 90, 500, 90, 'hv', 6) + T(40, 40, 'barre 1', { a: 'start', c: 'hv', s: 13 }) + T(40, 108, 'barre 2', { a: 'start', c: 'hv', s: 13 });
      [100, 210, 320, 430].forEach((x, i) => { const onB1 = i < 2; h += L(x - 10, 50, x - 10, 112, onB1 ? 'ink' : 'mut', 2, onB1 ? '' : 'stroke-dasharray="4 4"') + L(x + 10, 90, x + 10, 112, onB1 ? 'mut' : 'ink', 2, onB1 ? 'stroke-dasharray="4 4"' : '') + L(x - 10, 112, x + 10, 112) + feeder(x, 112, F[i], ev === 'ent' && i === 0); });
      h += L(500, 50, 520, 50) + L(520, 50, 520, 58) + cbx(520, 70, 20, ev !== 'bar', ev === 'bar' ? 'al' : 'ink') + L(520, 80, 520, 90) + T(520, 128, 'couplage', { c: 'mut', s: 12 }); }
    if (sc === 'h') { h += L(40, 40, 500, 40, bc(1), 6) + L(40, 260, 500, 260, 'hv', 6) + T(40, 30, 'barre 1', { a: 'start', c: 'hv', s: 13 }) + T(40, 284, 'barre 2', { a: 'start', c: 'hv', s: 13 });
      [[150, 'L1', 'T1'], [370, 'L2', 'T2']].forEach(([x, a, b], d) => { [70, 150, 230].forEach((y, k) => { const op = (ev === 'bar' && k === 0) || (ev === 'ent' && d === 0 && k === 1); h += cbx(x, y, 24, !op, op ? 'al' : 'ink'); }); h += L(x, 40, x, 58) + L(x, 82, x, 138) + L(x, 162, x, 218) + L(x, 242, x, 260); h += L(x, 110, x + 60, 110, fc(a), 2.4) + T(x + 76, 115, a, { c: fc(a), w: 700, a: 'start' }) + L(x, 190, x + 60, 190, fc(b), 2.4) + T(x + 76, 195, b, { c: fc(b), w: 700, a: 'start' }); });
      h += T(260, 150, 'un « diamètre » :', { c: 'mut', s: 12 }) + T(260, 166, '3 disjoncteurs, 2 départs', { c: 'mut', s: 12 }); }
    if (sc === 'r') { const N = [[180, 80, 'L1', -1, 0], [380, 80, 'T1', 1, 0], [380, 220, 'L2', 1, 0], [180, 220, 'T2', -1, 0]];
      const opn = k => (ev === 'bar' && (k === 0 || k === 3)) || (ev === 'ent' && k === 1);
      [[280, 80, 0], [380, 150, 1], [280, 220, 2], [180, 150, 3]].forEach(([x, y, k]) => { h += cbx(x, y, 24, !opn(k), opn(k) ? 'al' : 'ink'); });
      h += L(180, 80, 268, 80, 'hv', 4) + L(292, 80, 380, 80, 'hv', 4) + L(380, 80, 380, 138, 'hv', 4) + L(380, 162, 380, 220, 'hv', 4) + L(380, 220, 292, 220, 'hv', 4) + L(268, 220, 180, 220, 'hv', 4) + L(180, 220, 180, 162, 'hv', 4) + L(180, 138, 180, 80, 'hv', 4);
      N.forEach(([x, y, f, d]) => { h += L(x, y, x + d * 70, y, fc(f), 2.4) + T(x + d * 92, y + 5, f, { c: fc(f), w: 700 }) + (lost.has(f) ? T(x + d * 92, y + 22, 'coupé', { c: 'hv', s: 13, w: 600 }) : ''); });
      h += T(280, 155, 'anneau', { c: 'mut', s: 13 }); }
    $(el, '#hz-g').innerHTML = h;
    const s2 = SC[sc]; read(el, `<b>${s2.n}</b> · ${s2.dj} disjoncteurs pour 4 départs. ${ev === 'bar' ? '<br><b>' + (sc === 'r' ? 'Défaut sur L1' : 'Défaut sur la barre 1') + '</b> : ' + s2.bar : ev === 'ent' ? '<br><b>Entretien d\'un disjoncteur</b> : ' + s2.ent : '<br>Lancez un événement pour voir ce qui se passe.'}`);
  };
  const opts = (sp.list || ['s', 'st', 'd', 'h', 'r']).map(k => [k, SC[k].n]);
  el.innerHTML = S(560, 300, '<g id="hz-g"></g>', 'Comparaison des architectures de jeux de barres') + ctl((opts.length > 1 ? seg('hz-sc', opts, sc, 'Architecture') : '') + seg('hz-ev', [['', 'Normal'], ['bar', sc === 'r' ? 'Défaut sur un départ' : 'Défaut sur la barre 1'], ['ent', 'Entretien d\'un disjoncteur']], '', 'Événement')) + '<p class="hz-read"></p>';
  window.U.onSeg(el, 'hz-sc', v => { sc = v; ev = null; el.querySelectorAll('#hz-ev button').forEach((b, i) => { b.setAttribute('aria-pressed', String(i === 0)); if (i === 1) b.textContent = sc === 'r' ? 'Défaut sur un départ' : 'Défaut sur la barre 1'; }); draw(); }); window.U.onSeg(el, 'hz-ev', v => { ev = v || null; draw(); }); draw();
};
V.transfert = el => {
  const st = { cp: false, s1: true, s2: false, dj: true, over: false, ok: false };
  const draw = msg => {
    const on1 = st.s1, on2 = st.s2, x = 260, c = on1 && on2 ? 'vio' : on2 ? 'mv' : on1 ? 'hv' : 'mut';
    const dv = (k, inner, lx, ly, lab, state) => `<g class="hz-dv" data-k="${k}" style="cursor:pointer"><rect x="${lx - 26}" y="${ly - 24}" width="52" height="48" rx="8" fill="#16323b" stroke="#ffffff40"/>${inner}</g>`;
    let h = L(40, 40, 520, 40, 'hv', 6) + T(46, 30, 'barre 1', { a: 'start', c: 'hv', w: 700, s: 13 }) + L(40, 100, 520, 100, 'mv', 6) + T(46, 124, 'barre 2', { a: 'start', c: 'mv', w: 700, s: 13 });
    h += L(470, 40, 470, 52) + dv('cp', cbx(470, 70, 24, st.cp), 470, 70) + L(470, 82, 470, 100) + T(500, 66, 'couplage', { a: 'start', w: 600, s: 14 }) + T(500, 82, st.cp ? 'fermé' : 'ouvert', { a: 'start', c: st.cp ? 'al' : 'mut', s: 13 });
    h += L(x - 30, 40, x - 30, 88, on1 ? 'hv' : 'mut', 2.4) + P(`M${x - 30},88 a12,12 0 0,1 0,24`, on1 ? 'hv' : 'mut', 2.4) + L(x - 30, 112, x - 30, 150, on1 ? 'hv' : 'mut', 2.4) + dv('s1', sw(x - 30, 150, 186, st.s1, on1 ? 'hv' : 'ink'), x - 30, 168) + L(x + 30, 100, x + 30, 150, on2 ? 'mv' : 'mut', 2.4) + dv('s2', sw(x + 30, 150, 186, st.s2, on2 ? 'mv' : 'ink'), x + 30, 168);
    h += T(x - 64, 172, 'vers', { a: 'end', s: 12, c: 'mut' }) + T(x - 64, 186, 'barre 1', { a: 'end', s: 12, c: 'hv', w: 600 }) + T(x + 64, 172, 'vers', { a: 'start', s: 12, c: 'mut' }) + T(x + 64, 186, 'barre 2', { a: 'start', s: 12, c: 'mv', w: 600 });
    h += L(x - 30, 186, x - 30, 200, c, 2.4) + L(x + 30, 186, x + 30, 200, c, 2.4) + L(x - 30, 200, x + 30, 200, c, 2.4) + L(x, 200, x, 218, c, 2.6) + cbx(x, 232, 26, st.dj) + L(x, 245, x, 290, c, 2.6) + `<path d="M${x - 8},282l8,14l8,-14" fill="none" stroke="${col(c)}" stroke-width="2.6"/>` + T(x + 24, 236, 'disjoncteur de L1', { a: 'start', s: 13, c: 'mut' }) + T(x + 24, 286, 'L1 : ' + (on1 && on2 ? 'sur les deux barres' : on2 ? 'sur la barre 2' : on1 ? 'sur la barre 1' : 'hors tension'), { a: 'start', s: 14, w: 700, c });
    if (msg && msg.arc) h += `<circle cx="${msg.x}" cy="168" r="30" fill="${C.al}" opacity=".35"/>${bolt(msg.x + 8, 146, 1.4)}`;
    $(el, '#hz-g').innerHTML = h;
    read(el, msg ? msg.t : st.ok ? '<b>Réussi : L1 est passée sur la barre 2 sans la moindre coupure.</b> Couplage fermé, fermeture vers la nouvelle barre, puis ouverture vers l\'ancienne.' : 'Mission : faire passer L1 de la barre 1 à la barre 2 <b>sans couper ses clients</b>. Touchez les appareils.');
  };
  el.innerHTML = S(560, 305, '<g id="hz-g"></g>', 'Jeu : transférer un départ d\'une barre à l\'autre') + ctl('<button type="button" class="btn ghost" id="hz-rst">Recommencer</button>') + '<p class="hz-read"></p>';
  const fail = (t, xx) => { st.over = true; draw({ t: '<b style="color:#ff7f6d">⚡ ' + t + '</b> Appuyez sur Recommencer.', arc: true, x: xx }); };
  $(el, '#hz-g').onclick = e => {
    if (st.over) return; const g = e.target.closest('.hz-dv'); if (!g) return; const k = g.dataset.k;
    if (k === 'cp') { if (st.cp && st.s1 && st.s2) { draw({ t: 'Refusé par l\'interverrouillage : pendant le transfert, L1 est sur les deux barres, le couplage doit rester fermé.' }); return; } st.cp = !st.cp; draw(st.cp ? { t: 'Couplage fermé : les deux barres sont reliées, au même potentiel. Étape suivante ?' } : null); return; }
    if (k === 's2' && !st.s2) { if (!st.cp) { draw({ t: 'Refusé par l\'interverrouillage : couplage ouvert, les deux barres peuvent être à des potentiels différents. Fermer ce sectionneur relierait les barres par un appareil qui ne sait pas couper. On ferme d\'abord le couplage.' }); return; } st.s2 = true; draw({ t: 'Sectionneur vers la barre 2 fermé : L1 est un instant sur les deux barres. Aucun arc, puisque les barres sont au même potentiel.' }); return; }
    if (k === 's1' && st.s1) { if (!st.s2) return fail('Arc électrique ! Vous avez ouvert le seul chemin du courant de L1 : un sectionneur ne coupe pas un courant de charge.', 230); st.s1 = false; st.ok = !st.s1 && st.s2 && st.dj; draw(); return; }
    if (k === 's1' && !st.s1) { if (!st.cp) { draw({ t: 'Refusé par l\'interverrouillage : fermez d\'abord le couplage.' }); return; } st.s1 = true; st.ok = false; draw(); return; }
    if (k === 's2' && st.s2) { if (!st.s1) return fail('Arc électrique ! C\'était le seul chemin du courant.', 290); st.s2 = false; draw(); return; }
  };
  $(el, '#hz-rst').onclick = () => { Object.assign(st, { cp: false, s1: true, s2: false, dj: true, over: false, ok: false }); draw(); };
  draw();
};

/* ---------- Niveau 3 ---------- */
V.coupure = el => {
  el.innerHTML = S(560, 330, `<rect x="20" y="24" width="120" height="286" rx="36" fill="${C.lv}" fill-opacity=".07" stroke="${C.ink}" stroke-width="2"/>${T(80, 16, 'chambre de coupure (SF6)', { c: 'mut', s: 13 })}
    <rect x="65" y="40" width="30" height="96" rx="4" fill="${C.cu}"/>${T(148, 84, 'contact fixe', { a: 'start', c: 'mut', s: 13 })}
    <g id="hz-mov"><rect x="65" y="140" width="30" height="130" rx="4" fill="${C.cu}"/><path d="M49,150 h12 v90 h-12z M99,150 h12 v90 h-12z" fill="#e8e2d0" opacity=".85"/></g>${T(148, 196, 'contact mobile', { a: 'start', c: 'mut', s: 13 })}${T(148, 212, 'et buse de', { a: 'start', c: 'mut', s: 13 })}${T(148, 228, 'soufflage', { a: 'start', c: 'mut', s: 13 })}
    <g id="hz-arc"></g><g id="hz-gas"></g>
    ${L(240, 165, 545, 165, 'mut', 1)}<path id="hz-iw" fill="none" stroke="${C.hv}" stroke-width="2.6"/><line id="hz-cur" x1="240" y1="60" x2="240" y2="270" stroke="${C.al}" stroke-width="1.5"/>
    ${T(242, 50, 'courant dans le disjoncteur', { a: 'start', w: 600 })}${T(545, 320, 'temps →', { a: 'end', c: 'mut', s: 13 })}<g id="hz-ev"></g>`, 'Coupure d\'un courant par un disjoncteur SF6') +
    ctl('<button type="button" class="btn" id="hz-go">Déclencher</button>') + '<p class="hz-read">Appuyez sur Déclencher : la scène est ralentie environ 60 fois.</p>';
  const tx = t => 240 + t / 60 * 305, iy = t => 165 - 90 * Math.sin(2 * Math.PI * t / 20) * (t < 30 ? 1 : 0);
  let d = ''; for (let t = 0; t <= 60; t += 0.5) d += (t ? 'L' : 'M') + tx(t).toFixed(1) + ',' + iy(t).toFixed(1);
  $(el, '#hz-iw').setAttribute('d', d);
  $(el, '#hz-ev').innerHTML = [[4, 'ordre'], [18, 'contacts séparés'], [30, 'arc éteint au zéro']].map(([t, l], i) => L(tx(t), 60, tx(t), 270, 'mut', 1, 'stroke-dasharray="3 3"') + T(tx(t) + 3, 286 + (i % 2) * 16, l, { a: i === 2 ? 'start' : 'middle', c: i === 2 ? 'lv' : 'mut', s: 12, w: 600 })).join('');
  let stop = null;
  const frame = t => {
    const sep = Math.max(0, Math.min(1, (t - 14) / 20)), dy = sep * 60; $(el, '#hz-mov').setAttribute('transform', `translate(0,${dy})`);
    const arc = t >= 18 && t < 30; $(el, '#hz-arc').innerHTML = arc ? `<path d="M80,138 ${Array.from({ length: 6 }, (_, k) => `L${80 + (k % 2 ? 9 : -9) * (0.6 + Math.random() * 0.6)},${138 + (dy + 2) * (k + 1) / 6}`).join(' ')}" stroke="${C.al}" stroke-width="4" fill="none"/><circle cx="80" cy="${138 + dy / 2}" r="${10 + Math.random() * 4}" fill="${C.al}" opacity=".35"/>` : '';
    $(el, '#hz-gas').innerHTML = t > 16 && t < 40 ? [55, 105].map(x => A(`M${x},${150 + dy} L${x},${120 + dy / 2}`, 'wa', 2.5)).join('') : '';
    $(el, '#hz-cur').setAttribute('x1', tx(t)); $(el, '#hz-cur').setAttribute('x2', tx(t));
    read(el, t < 4 ? 'Disjoncteur fermé : le courant passe.' : t < 18 ? 'Ordre de déclenchement : le mécanisme tire le contact mobile.' : t < 30 ? '<b>Les contacts sont séparés, mais un arc électrique continue de faire passer le courant.</b> Le SF6 est soufflé sur l\'arc.' : '<b>Au passage du courant par zéro, l\'arc s\'éteint</b> et le SF6, très isolant, empêche qu\'il se rallume. Le courant est coupé.');
  };
  frame(0);
  $(el, '#hz-go').onclick = () => { if (stop) stop(); const K = window.U.clk, t0 = K.now(); if (RM) { frame(45); return; } let on = true; stop = () => { on = false; }; const f = () => { if (!on) return; const t = (K.now() - t0) / 1000 * 16; frame(Math.min(t, 60)); if (t < 60) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  return () => stop && stop();
};
V.manoeuvre = el => {
  const st = { sa: true, dj: true, sl: true, st: false, rdj: true, vat: false, over: false };
  const live = () => { const lb = st.sa && st.dj && st.sl, line = lb || st.rdj, n1 = st.sa || (st.dj && st.sl && line), n2 = (st.dj && n1) || (st.sl && line); return { line, n1, n2 }; };
  const cur = () => st.sa && st.dj && st.sl && st.rdj;
  const draw = msg => {
    const v = live(), lc = v.line ? 'hv' : 'lv', c1 = v.n1 ? 'hv' : 'lv', c2 = v.n2 ? 'hv' : 'lv', x = 180;
    const dev = (k, y, lab, closed, isCb) => `<g class="hz-dv" data-k="${k}" style="cursor:pointer"><rect x="${x - 30}" y="${y - 24}" width="60" height="48" rx="8" fill="#16323b" stroke="#ffffff40"/>${isCb ? cbx(x, y, 30, closed) : sw(x, y - 18, y + 18, closed)}</g>${T(x + 34, y + 5, lab, { a: 'start', w: 600 })}${T(x + 34, y + 22, closed ? 'fermé' : 'ouvert', { a: 'start', c: closed ? 'al' : 'mut', s: 13 })}`;
    let h = L(40, 30, 340, 30, 'hv', 6) + T(46, 20, 'jeu de barres sous tension', { a: 'start', c: 'hv', s: 13, w: 600 }) + L(x, 30, x, 62, 'hv', 2.6) + dev('sa', 80, 'Sectionneur de barre', st.sa) + L(x, 98, x, 128, c1, 2.6) + dev('dj', 145, 'Disjoncteur', st.dj, true) + L(x, 160, x, 192, c2, 2.6) + dev('sl', 210, 'Sectionneur de ligne', st.sl) + L(x, 228, x, 262, lc, 2.6) + L(x, 262, 495, 262, lc, 3) + T(360, 252, 'ligne vers le poste d\'en face', { c: lc, s: 13, w: 600 }) +
      `<g class="hz-dv" data-k="rdj" style="cursor:pointer"><rect x="494" y="238" width="50" height="48" rx="8" fill="#16323b" stroke="#ffffff40"/>${cbx(519, 262, 24, st.rdj)}</g>${T(548, 304, 'disjoncteur d\'en face', { a: 'end', c: 'mut', s: 12 })}${T(548, 320, st.rdj ? 'fermé' : 'ouvert', { a: 'end', c: st.rdj ? 'al' : 'mut', s: 12 })}` +
      L(x, 262, 90, 262, lc, 2.6) + `<g class="hz-dv" data-k="st" style="cursor:pointer"><rect x="62" y="264" width="56" height="40" rx="8" fill="#16323b" stroke="#ffffff40"/>${sw(90, 270, 300, st.st)}</g>` + L(90, 262, 90, 270, lc, 2.6) + gnd(90, 308) + T(128, 290, 'Sectionneur de terre', { a: 'start', w: 600, s: 14 }) + T(128, 306, st.st ? 'fermé' : 'ouvert', { a: 'start', c: st.st ? 'al' : 'mut', s: 13 }) +
      (cur() && !RM ? `<path class="hz-flow" d="M${x},34 V262 H515" fill="none" stroke="${C.al}" stroke-width="2" stroke-dasharray="6 10"/>` : '') + (msg && msg.arc ? `<circle cx="${msg.x || x}" cy="${msg.y}" r="34" fill="${C.al}" opacity=".35"/>${bolt((msg.x || x) + 8, msg.y - 26, 1.6)}` : '');
    $(el, '#hz-g').innerHTML = h;
    const goal = !st.dj && !st.sl && !st.rdj && st.st && !v.line;
    read(el, msg ? msg.t : goal ? '<b>Bravo : la ligne est séparée aux deux bouts, vérifiée et mise à la terre.</b> Les équipes peuvent travailler.' : 'Mission : mettez la ligne hors tension et à la terre pour une intervention. Touchez les appareils pour les manœuvrer.');
  };
  el.innerHTML = S(560, 340, '<g id="hz-g"></g>', 'Jeu de manœuvre : consigner une ligne') + ctl('<button type="button" class="btn" id="hz-vat">Vérifier l\'absence de tension</button><button type="button" class="btn ghost" id="hz-rst">Recommencer</button>') + '<p class="hz-read"></p>';
  const fail = (t, y, x) => { st.over = true; draw({ t: '<b style="color:#ff7f6d">⚡ ' + t + '</b> Appuyez sur Recommencer.', arc: true, y, x }); };
  $(el, '#hz-g').onclick = e => {
    if (st.over) return; const g = e.target.closest('.hz-dv'); if (!g) return; const k = g.dataset.k;
    if ((k === 'sa' || k === 'sl') && cur()) return fail('Arc électrique ! Vous avez ouvert un sectionneur alors que le courant passait. Un sectionneur n\'a pas de pouvoir de coupure : on ouvre toujours le disjoncteur d\'abord.', k === 'sa' ? 80 : 210);
    if ((k === 'sa' || k === 'sl') && st.dj) { draw({ t: 'Refusé par l\'interverrouillage : un sectionneur ne se manœuvre que disjoncteur ouvert.' }); return; }
    if (k === 'st' && !st.st) { if (live().line) return fail('Court-circuit franc à la terre ! La ligne était encore sous tension.', 262, 90); if (!st.vat) { draw({ t: 'Pas si vite : on vérifie toujours l\'absence de tension juste avant de mettre à la terre.' }); return; } }
    st[k] = !st[k]; st.vat = false;
    if (st.st && live().line) return fail('Court-circuit franc ! Vous avez remis sous tension une ligne mise à la terre.', 262, 90);
    draw();
  };
  $(el, '#hz-vat').onclick = () => { if (st.over) return; if (live().line) { st.vat = false; draw({ t: 'Le détecteur indique : <b>tension présente</b>. ' + (st.rdj && !st.sl ? 'Attention, la ligne est alimentée par le poste d\'en face : demandez l\'ouverture de son disjoncteur (touchez-le).' : 'Continuez à séparer la ligne.') }); } else { st.vat = true; draw({ t: 'Le détecteur indique : <b>absence de tension</b>. Vous pouvez fermer le sectionneur de terre.' }); } };
  $(el, '#hz-rst').onclick = () => { Object.assign(st, { sa: true, dj: true, sl: true, st: false, rdj: true, vat: false, over: false }); draw(); };
  draw();
  return loop(t => el.querySelectorAll('.hz-flow').forEach(p => p.setAttribute('stroke-dashoffset', -t * 30)));
};
V.transfo = el => {
  el.innerHTML = S(560, 290, `<path d="M170,50 H390 V240 H170 Z M210,90 H350 V200 H210 Z" fill="#5d6b70" fill-rule="evenodd" stroke="${C.ink}" stroke-width="1.5"/>${T(280, 40, 'noyau de fer feuilleté', { c: 'mut', s: 13 })}
    <g id="hz-c1"></g><g id="hz-c2"></g><g id="hz-fl"></g>
    ${T(90, 270, '', { id: 'hz-u1', c: 'hv', w: 700 })}${T(470, 270, '', { id: 'hz-u2', c: 'mv', w: 700 })}${T(90, 30, 'primaire', { c: 'hv', w: 600 })}${T(470, 30, 'secondaire', { c: 'mv', w: 600 })}`, 'Principe du transformateur') +
    ctl(rng('hz-n1', 'Spires au primaire N1', 100, 1000, 10, 500, '500') + rng('hz-n2', 'Spires au secondaire N2', 50, 1000, 10, 200, '200')) + '<p class="hz-read"></p>';
  let n1 = 500, n2 = 200;
  const upd = () => {
    const k1 = Math.max(3, Math.round(n1 / 60)), k2 = Math.max(2, Math.round(n2 / 60)), sp = 140 / k1, sp2 = 140 / k2;
    $(el, '#hz-c1').innerHTML = Array.from({ length: k1 }, (_, i) => `<ellipse cx="190" cy="${75 + i * sp + sp / 2}" rx="30" ry="${Math.min(6, sp / 2)}" fill="none" stroke="${C.hv}" stroke-width="3"/>`).join('') + L(160, 80, 80, 80, 'hv', 2.4) + L(160, 215, 80, 215, 'hv', 2.4);
    $(el, '#hz-c2').innerHTML = Array.from({ length: k2 }, (_, i) => `<ellipse cx="370" cy="${75 + i * sp2 + sp2 / 2}" rx="30" ry="${Math.min(6, sp2 / 2)}" fill="none" stroke="${C.mv}" stroke-width="3"/>`).join('') + L(400, 80, 480, 80, 'mv', 2.4) + L(400, 215, 480, 215, 'mv', 2.4);
    const u2 = 225 * n2 / n1; $(el, '#hz-u1').textContent = 'U1 = 225 kV'; $(el, '#hz-u2').textContent = `U2 = ${n(u2, 1)} kV`;
    $(el, '#hz-n1-o').textContent = n1; $(el, '#hz-n2-o').textContent = n2;
    read(el, `Rapport N2 / N1 = ${n2} / ${n1} = <b>${n(n2 / n1, 3)}</b>, donc U2 = 225 × ${n(n2 / n1, 3)} = <b>${n(u2, 1)} kV</b>. Le courant fait l'inverse : il est multiplié par ${n(n1 / n2, 2)}. La puissance reste la même (aux pertes près).`);
  };
  $(el, '#hz-n1').oninput = e => { n1 = +e.target.value; upd(); }; $(el, '#hz-n2').oninput = e => { n2 = +e.target.value; upd(); }; upd();
  const path = [[280, 70], [370, 70], [370, 220], [190, 220], [190, 70]];
  return loop(t => { $(el, '#hz-fl').innerHTML = [0, 0.25, 0.5, 0.75].map(k => { let p = ((t * 0.15 + k) % 1) * 4; const i = Math.floor(p), f = p - i, a = [[190, 70], [370, 70], [370, 220], [190, 220], [190, 70]][i], b = [[190, 70], [370, 70], [370, 220], [190, 220], [190, 70]][i + 1]; const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; return `<circle cx="${x}" cy="${y}" r="5" fill="${C.al}"/>`; }).join('') + T(280, 150, 'flux magnétique', { c: 'al', s: 13, w: 600 }); });
};
V.tc = el => {
  el.innerHTML = S(560, 280, `${L(20, 90, 540, 90, 'hv', 10)}${T(30, 76, 'conducteur HT', { a: 'start', c: 'hv', s: 13, w: 600 })}${T(30, 120, '', { id: 'hz-ip', a: 'start', c: 'hv', w: 700, s: 18 })}
    <ellipse cx="260" cy="90" rx="22" ry="50" fill="none" stroke="${C.ink}" stroke-width="10" stroke-opacity=".8"/>${T(260, 30, 'tore du TC', { c: 'mut', s: 13 })}
    ${P('M270,130 C300,180 330,200 360,200', 'mv', 2.4)}${P('M252,138 C250,200 300,230 360,230', 'mv', 2.4)}${R(360, 180, 140, 70, { c: 'mv' })}${T(430, 210, 'relais de protection', { s: 14, w: 600 })}${T(430, 232, '', { id: 'hz-is', c: 'mv', w: 700, s: 18 })}
    <g id="hz-dan"></g>`, 'Transformateur de courant') +
    ctl(rng('hz-ipr', 'Courant dans la ligne', 0, 4000, 50, 1200, '1 200 A') + seg('hz-rat', [['1000', 'TC 1000 / 1 A'], ['2000', 'TC 2000 / 1 A']], '2000', 'Rapport du TC') + '<label class="chk"><input type="checkbox" id="hz-open"> Ouvrir le circuit secondaire en service</label>') + '<p class="hz-read"></p>';
  let ip = 1200, r = 2000;
  const upd = () => {
    const is = ip / r, op = $(el, '#hz-open').checked; $(el, '#hz-ip').textContent = `${n(ip, 0)} A`; $(el, '#hz-is').textContent = op ? 'circuit ouvert !' : `${n(is, 2)} A`; $(el, '#hz-ipr-o').textContent = n(ip, 0) + ' A';
    $(el, '#hz-dan').innerHTML = op ? `<circle cx="355" cy="215" r="26" fill="${C.al}" opacity=".3"/>${bolt(362, 192, 1.4)}${T(300, 270, 'DANGER : plusieurs kilovolts aux bornes du secondaire', { c: 'hv', w: 700, s: 14 })}` : '';
    read(el, op ? '<b>Ne jamais ouvrir le secondaire d\'un TC en service.</b> Sans circuit fermé, le tore se sature et produit des pointes de tension très élevées : danger mortel et TC détruit. On court-circuite d\'abord le secondaire (bornes d\'essai), puis on intervient.' : `Courant secondaire = ${n(ip, 0)} / ${r} = <b>${n(is, 2)} A</b>. Le relais ne voit jamais la HT, seulement une image fidèle et sûre du courant.`);
  };
  $(el, '#hz-ipr').oninput = e => { ip = +e.target.value; upd(); }; window.U.onSeg(el, 'hz-rat', v => { r = +v; upd(); }); $(el, '#hz-open').onchange = upd; upd();
};
V.surt = el => {
  el.innerHTML = S(560, 280, `${L(60, 240, 540, 240, 'mut', 1.5)}${L(60, 240, 60, 30, 'mut', 1.5)}${T(54, 245, '0', { a: 'end', c: 'mut', s: 12 })}
    ${L(60, 240 - 1050 / 1300 * 200, 540, 240 - 1050 / 1300 * 200, 'hv', 2, 'stroke-dasharray="7 5"')}${T(538, 240 - 1050 / 1300 * 200 - 6, 'tenue au choc du matériel : 1 050 kV', { a: 'end', c: 'hv', s: 13, w: 600 })}
    <path id="hz-wv" fill="none" stroke="${C.al}" stroke-width="3"/>${T(540, 262, 'temps (microsecondes) →', { a: 'end', c: 'mut', s: 12 })}${T(66, 26, 'tension (kV)', { a: 'start', c: 'mut', s: 12 })}<g id="hz-x"></g>`, 'Onde de foudre avec et sans parafoudre') +
    ctl(seg('hz-pf', [['0', 'Sans parafoudre'], ['1', 'Avec parafoudre']], '0', 'Protection')) + '<p class="hz-read"></p>';
  const upd = on => {
    let d = ''; for (let k = 0; k <= 240; k++) { const t = k / 240 * 60, u = 1300 * 1.04 * (Math.exp(-t / 68) - Math.exp(-t / 0.4)), uu = on === '1' ? Math.min(u, 560 + (u > 560 ? (u - 560) * 0.02 : 0)) : u; d += (k ? 'L' : 'M') + (60 + k * 2) + ',' + (240 - Math.max(0, uu) / 1300 * 200).toFixed(1); }
    $(el, '#hz-wv').setAttribute('d', d);
    $(el, '#hz-x').innerHTML = on === '1' ? T(300, 240 - 560 / 1300 * 200 - 8, 'écrêtée vers 560 kV', { c: 'lv', w: 700, s: 14 }) : `${bolt(78, 22, 1.2)}${T(100, 44, 'amorçage : l\'isolation claque', { a: 'start', c: 'hv', w: 700, s: 14 })}`;
    read(el, on === '1' ? 'Le parafoudre se met à conduire au-dessus d\'un seuil et envoie l\'excès vers la terre : la tension reste <b>sous la tenue du matériel</b>.' : 'Sans parafoudre, l\'onde de foudre dépasse la tenue de l\'isolation : <b>amorçage</b>, défaut et parfois matériel détruit.');
  };
  window.U.onSeg(el, 'hz-pf', upd); upd('0');
};
V.cable = el => {
  const Ls = [[88, '#3a2a25', 'gaine extérieure', 'protège contre l\'eau et les chocs'], [80, '#9aa3a7', 'écran métallique', 'écoule le courant de défaut, à la terre'], [72, '#1d1d1d', 'semi-conducteur extérieur', 'lisse le champ électrique'], [66, '#eaeef0', 'isolant PR (polyéthylène réticulé)', 'l\'épaisseur grandit avec la tension'], [34, '#1d1d1d', 'semi-conducteur intérieur', ''], [30, C.cu, 'âme en cuivre ou aluminium', 'transporte le courant']];
  el.innerHTML = S(560, 240, Ls.map(([r, c]) => `<circle cx="120" cy="120" r="${r}" fill="${c}"/>`).join('') + Ls.map(([r, , l, s], i) => { const y = 24 + i * 36; return L(120 + r * 0.7, 120 - r * 0.7 + (i > 3 ? r * 0.7 : 0), 250, y - 4, 'mut', 1) + T(256, y, l, { a: 'start', w: 600, s: 14 }) + (s ? T(256, y + 15, s, { a: 'start', c: 'mut', s: 12 }) : ''); }).join(''), 'Coupe d\'un câble haute tension');
};
V.icc = el => {
  el.innerHTML = S(560, 210, `${T(20, 30, 'Courant normal d\'un départ', { a: 'start', c: 'mut', s: 14 })}<rect x="20" y="40" width="6" height="26" fill="${C.lv}"/><rect id="hz-in" x="20" y="40" width="10" height="26" fill="${C.lv}"/>${T(0, 0, '', { id: 'hz-int', c: 'lv', w: 700, a: 'start' })}
    ${T(20, 100, 'Courant de court-circuit', { a: 'start', c: 'mut', s: 14 })}<rect id="hz-ic" x="20" y="110" width="0" height="26" fill="${C.hv}"/>${T(0, 0, '', { id: 'hz-ict', c: 'hv', w: 700, a: 'start' })}${T(20, 180, '', { id: 'hz-r', a: 'start', w: 600, s: 15 })}`, 'Courant de court-circuit comparé au courant normal') +
    ctl(seg('hz-u', [['33', '33 kV'], ['90', '90 kV'], ['225', '225 kV']], '225', 'Tension') + rng('hz-scc', 'Puissance de court-circuit du réseau', 500, 20000, 250, 12000, '12 000 MVA') + rng('hz-dt', 'Durée du défaut avant coupure', 50, 1000, 10, 100, '100 ms')) + '<p class="hz-read"></p>';
  let u = 225, scc = 12000, dt = 100;
  const upd = () => {
    const icc = scc / (Math.sqrt(3) * u), In = 1, w = Math.min(500, icc / 63 * 500), wn = Math.max(6, In / 63 * 500);
    $(el, '#hz-in').setAttribute('width', wn); const tn = $(el, '#hz-int'); tn.setAttribute('x', 34 + wn); tn.setAttribute('y', 59); tn.textContent = '≈ 1 kA';
    $(el, '#hz-ic').setAttribute('width', w); const tc = $(el, '#hz-ict'); tc.setAttribute('x', Math.min(24 + w + 6, 470)); tc.setAttribute('y', 129); tc.textContent = n(icc, 1) + ' kA';
    $(el, '#hz-r').textContent = `Échauffement (∝ I² × t) : ${n((icc / In) ** 2, 0)} fois celui du courant normal, pendant ${dt} ms`;
    $(el, '#hz-scc-o').textContent = n(scc, 0) + ' MVA'; $(el, '#hz-dt-o').textContent = dt + ' ms';
    read(el, `Icc = Scc / (√3 × U) = ${n(scc, 0)} / (1,732 × ${u}) = <b>${n(icc, 1)} kA</b>. Couper en ${dt} ms au lieu de 1 s divise l'énergie du défaut par <b>${n(1000 / dt, 0)}</b>.`);
  };
  window.U.onSeg(el, 'hz-u', v => { u = +v; upd(); }); $(el, '#hz-scc').oninput = e => { scc = +e.target.value; upd(); }; $(el, '#hz-dt').oninput = e => { dt = +e.target.value; upd(); }; upd();
};
V.defauts = el => {
  const D = [['Phase-terre', 70, [[0, 'g']]], ['Entre deux phases', 15, [[0, 1]]], ['Deux phases et terre', 10, [[0, 1], [1, 'g']]], ['Triphasé', 5, [[0, 1], [1, 2]]]];
  el.innerHTML = S(560, 270, D.map(([t, p, f], i) => { const x0 = 14 + i * 137, ys = [50, 70, 90]; let h = ys.map((y, k) => L(x0, y, x0 + 120, y, ['hv', 'al', 'mv'][k], 2.4)).join('') + P(`M${x0},128h120`, 'mut', 1.5) + [0, 1, 2, 3, 4, 5].map(k => L(x0 + 6 + k * 20, 128, x0 + k * 20, 136, 'mut', 1)).join('');
    f.forEach(([a, b], k) => { const xx = x0 + 50 + k * 22, y1 = ys[a], y2 = b === 'g' ? 128 : ys[b]; h += `<path d="M${xx},${y1} l6,${(y2 - y1) * 0.3} l-8,${(y2 - y1) * 0.3} l6,${(y2 - y1) * 0.4}" stroke="${C.al}" stroke-width="3" fill="none"/>`; });
    return h + T(x0 + 60, 156, t, { w: 700, s: 14 }) + `<rect x="${x0 + 10}" y="${240 - p * 0.8}" width="100" height="${p * 0.8}" rx="4" fill="${C.hv}" fill-opacity="${0.35 + p / 140}"/>` + T(x0 + 60, 233 - p * 0.8, `≈ ${p} %`, { c: 'hv', w: 700 }); }).join('') + L(10, 240, 550, 240, 'mut', 1) + T(280, 262, 'part des défauts sur les lignes de transport (ordres de grandeur)', { c: 'mut', s: 13 }), 'Les quatre types de défauts et leur fréquence');
};
V.reenc = el => {
  const St = [['Foudre sur un isolateur', 'Un arc s\'amorce entre la phase et le pylône.'], ['Déclenchement', 'La protection ouvre le disjoncteur en quelques dizaines de ms : l\'arc s\'éteint.'], ['Temps mort', 'On attend quelques centaines de ms pour que l\'air se désionise.'], ['Réenclenchement', 'Le réenclencheur referme automatiquement le disjoncteur.'], ['Ligne rétablie', 'Défaut fugitif (80 à 90 % des cas) : le client n\'a vu qu\'un battement de lumière.']];
  el.innerHTML = S(560, 170, St.map(([t], i) => `<g class="hz-st" data-i="${i}" opacity=".35"><circle cx="${60 + i * 110}" cy="60" r="28" fill="${C.pn}" stroke="${[C.al, C.hv, C.mut, C.mv, C.lv][i]}" stroke-width="3"/>${T(60 + i * 110, 67, String(i + 1), { s: 20, w: 700 })}${T(60 + i * 110, 112, t.split(' ').slice(0, 2).join(' '), { s: 13, w: 600 })}${T(60 + i * 110, 128, t.split(' ').slice(2).join(' '), { s: 13, w: 600 })}</g>` + (i < 4 ? A(`M${90 + i * 110},60 H${138 + i * 110}`, 'mut', 2) : '')).join('') + T(280, 160, 'Si le défaut est permanent, la ligne redéclenche et reste ouverte.', { c: 'mut', s: 13 }), 'Cycle de réenclenchement automatique') +
    ctl('<button type="button" class="btn" id="hz-go">Lancer le cycle</button>') + '<p class="hz-read"></p>';
  let tm = []; const show = i => { el.querySelectorAll('.hz-st').forEach(g => g.setAttribute('opacity', +g.dataset.i <= i ? 1 : 0.35)); read(el, `<b>${St[i][0]}</b> : ${St[i][1]}`); };
  $(el, '#hz-go').onclick = () => { tm.forEach(c => c()); tm = St.map((_, i) => window.U.clk.after(i * (RM ? 0 : 1100), () => show(i))); }; show(0);
  return () => tm.forEach(c => c());
};

/* ---------- Niveau 4 ---------- */
V.chaine = el => {
  const E = [[0, 'Défaut', 'Un arc relie une phase à la terre.'], [5, 'Mesure', 'TC et TT transmettent l\'image du courant et de la tension au relais.'], [20, 'Décision', 'Le relais reconnaît le défaut et envoie l\'ordre de déclenchement.'], [25, 'Ordre', 'La bobine du disjoncteur reçoit l\'ordre.'], [70, 'Coupure', 'Les contacts s\'ouvrent, l\'arc s\'éteint au zéro de courant.']];
  el.innerHTML = S(560, 280, `${L(20, 60, 540, 60, 'hv', 4)}<g id="hz-f"></g>${cbx(110, 60, 30, true)}<g id="hz-cb"></g>${T(110, 34, 'disjoncteur', { c: 'mut', s: 13 })}<circle cx="190" cy="60" r="11" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/>${T(190, 34, 'TC', { c: 'mut', s: 13 })}
    ${R(240, 100, 130, 60, { c: 'mv' })}${T(305, 135, 'relais (IED)', { w: 700 })}${P('M190,71 V130 H240', 'mv', 2)}<path id="hz-trip" d="M240,145 H110 V76" fill="none" stroke="${C.al}" stroke-width="2.5" stroke-dasharray="6 5" opacity=".2"/>${T(170, 170, 'ordre de déclenchement', { c: 'al', s: 13 })}
    ${L(40, 230, 520, 230, 'mut', 2)}${[0, 20, 40, 60, 80, 100].map(t => L(40 + t * 4.8, 224, 40 + t * 4.8, 236, 'mut', 1.5) + T(40 + t * 4.8, 254, t + ' ms', { c: 'mut', s: 12 })).join('')}<rect id="hz-bar" x="40" y="222" width="0" height="16" fill="${C.al}" opacity=".6"/>`, 'Chaîne de protection et temps d\'élimination') +
    ctl('<button type="button" class="btn" id="hz-go">Simuler un défaut</button>') + '<p class="hz-read">Exemple de temps : relais 20 ms, disjoncteur environ 50 ms. Total de l\'ordre de 70 ms.</p>';
  let stop = null;
  const frame = t => {
    $(el, '#hz-bar').setAttribute('width', Math.min(100, t) * 4.8); $(el, '#hz-f').innerHTML = t >= 0 && t < 70 ? bolt(450, 30, 1.3) : '';
    $(el, '#hz-trip').setAttribute('opacity', t >= 20 ? 1 : 0.2); $(el, '#hz-cb').innerHTML = t >= 70 ? cbx(110, 60, 30, false, 'al') : '';
    const e = [...E].reverse().find(x => t >= x[0]); if (e) read(el, `<b>${n(Math.min(t, 100), 0)} ms · ${e[1]}</b> : ${e[2]}`);
  };
  $(el, '#hz-go').onclick = () => { if (stop) stop(); if (RM) { frame(100); return; } const K = window.U.clk, t0 = K.now(); let on = true; stop = () => { on = false; }; const f = () => { if (!on) return; const t = (K.now() - t0) / 1000 * 25; frame(t); if (t < 100) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  return () => stop && stop();
};
V.ansi = el => {
  const F = [['50/51', 'Surintensité', 'Si le courant dépasse un seuil (tout de suite pour 50, après une temporisation pour 51), on déclenche. La plus simple et la plus répandue.'], ['21', 'Distance', 'Mesure Z = U / I : c\'est proportionnel à la distance du défaut. La protection principale des lignes.'], ['87', 'Différentielle', 'Compare ce qui entre et ce qui sort d\'une zone. La différence, c\'est le défaut. Pour barres (87B), transformateurs (87T), lignes (87L).'], ['79', 'Réenclencheur', 'Referme automatiquement le disjoncteur après un défaut fugitif.'], ['25', 'Contrôle de synchronisme', 'Autorise une fermeture seulement si les deux côtés sont en phase.'], ['50BF', 'Défaillance disjoncteur', 'Si le disjoncteur ne s\'ouvre pas, ouvre tous les disjoncteurs voisins.'], ['27 / 59', 'Minimum / maximum de tension', 'Réagit à une tension trop basse ou trop haute.'], ['81', 'Fréquence', 'Réagit à une fréquence anormale, par exemple pour délester.']];
  el.innerHTML = `<div class="hz-tiles hz-ansi">${F.map(([c, t], i) => `<button type="button" data-i="${i}"><b class="hz-code">${c}</b><span>${t}</span></button>`).join('')}</div><p class="hz-read">Chaque fonction de protection porte un numéro ANSI. Touchez-en une.</p>`;
  el.querySelector('.hz-tiles').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; el.querySelectorAll('.hz-tiles button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const f = F[b.dataset.i]; read(el, `<b>${f[0]} · ${f[1]}</b> : ${f[2]}`); };
};
V.distance = el => {
  const X = p => 60 + p / 150 * 470;
  el.innerHTML = S(560, 260, `${R(20, 40, 40, 50, { c: 'mv' })}${T(40, 70, '21', { w: 700, c: 'mv' })}${T(40, 110, 'poste A', { c: 'mut', s: 13 })}${L(60, 65, X(100), 65, 'hv', 4)}${L(X(100), 65, X(150), 65, 'hv', 2, 'stroke-dasharray="6 4"')}<rect x="${X(100) - 6}" y="45" width="12" height="40" fill="${C.ink}"/>${T(X(100), 110, 'poste B', { c: 'mut', s: 13 })}${T(X(125), 54, 'ligne suivante', { c: 'mut', s: 12 })}
    ${[[80, 'Zone 1 : 80 % · instantané', 'lv', 140], [120, 'Zone 2 : 120 % · environ 0,3 s', 'al', 175], [150, 'Zone 3 : secours · environ 1 s', 'mut', 210]].map(([p, l, c, y]) => `<rect x="60" y="${y - 14}" width="${X(p) - 60}" height="20" rx="4" fill="${col(c)}" fill-opacity=".25" stroke="${col(c)}"/>` + T(66, y + 1, l, { a: 'start', c, s: 13, w: 600 })).join('')}
    <g id="hz-flt"></g>`, 'Zones d\'une protection de distance') +
    ctl(rng('hz-x', 'Position du défaut (en % de la ligne A–B)', 5, 145, 5, 50, '50 %')) + '<p class="hz-read"></p>';
  const upd = p => {
    $(el, '#hz-flt').innerHTML = bolt(X(p) + 6, 30, 1.2) + L(X(p), 58, X(p), 220, 'al', 1.5, 'stroke-dasharray="3 3"');
    const z = 20 * p / 100, zone = p <= 80 ? ['zone 1', 'déclenchement instantané'] : p <= 120 ? ['zone 2', 'déclenchement temporisé (environ 0,3 s)'] : ['zone 3', 'secours lent (environ 1 s), si la protection de la ligne suivante n\'a pas agi'];
    $(el, '#hz-x-o').textContent = p + ' %';
    read(el, `Ligne de 50 km (0,4 Ω/km, soit 20 Ω). Défaut à ${p} % : le relais mesure <b>Z = ${n(z, 1)} Ω</b> → <b>${zone[0]}</b> : ${zone[1]}.${p > 80 && p <= 100 ? ' La zone 1 s\'arrête volontairement à 80 % : avec les erreurs de mesure, elle ne doit jamais voir au-delà du poste B.' : ''}`);
  };
  $(el, '#hz-x').oninput = e => upd(+e.target.value); upd(50);
};
V.diff = el => {
  el.innerHTML = S(560, 230, `<rect x="190" y="50" width="180" height="110" rx="10" fill="${C.mv}" fill-opacity=".08" stroke="${C.mv}" stroke-dasharray="7 5" stroke-width="2"/>${T(280, 44, 'zone protégée', { c: 'mv', w: 600, s: 14 })}${L(40, 105, 520, 105, 'hv', 4)}
    <circle cx="160" cy="105" r="11" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/><circle cx="400" cy="105" r="11" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/>${T(160, 136, 'TC entrée', { c: 'mut', s: 13 })}${T(400, 136, 'TC sortie', { c: 'mut', s: 13 })}
    <g id="hz-x"></g>${T(100, 86, '', { id: 'hz-i1', c: 'al', w: 700 })}${T(460, 86, '', { id: 'hz-i2', c: 'al', w: 700 })}${T(280, 205, '', { id: 'hz-id', s: 18, w: 700 })}`, 'Principe de la protection différentielle') +
    ctl(seg('hz-loc', [['ext', 'Défaut à l\'extérieur'], ['int', 'Défaut dans la zone']], 'ext', 'Position du défaut')) + '<p class="hz-read"></p>';
  const upd = l => {
    const ext = l === 'ext', i1 = 8000, i2 = ext ? 8000 : 0; $(el, '#hz-i1').textContent = 'entre ' + n(i1, 0) + ' A'; $(el, '#hz-i2').textContent = 'sort ' + n(i2, 0) + ' A';
    $(el, '#hz-x').innerHTML = ext ? bolt(500, 70, 1.3) : bolt(290, 70, 1.3); const id = i1 - i2; const t = $(el, '#hz-id'); t.textContent = `différence = ${n(id, 0)} A → ${id ? 'déclenchement' : 'pas de déclenchement'}`; t.setAttribute('fill', id ? C.hv : C.lv);
    read(el, ext ? 'Défaut à l\'extérieur : tout ce qui entre ressort. Différence nulle : la différentielle ne bouge pas, c\'est la protection de l\'autre zone qui agira.' : 'Défaut dans la zone : le courant entre mais ne ressort pas. La différence révèle le défaut avec certitude : déclenchement très rapide.');
  };
  window.U.onSeg(el, 'hz-loc', upd); upd('ext');
};
V.zones = el => {
  const F = { l1: [80, 30, 'Défaut sur la ligne L1', 'La protection de la ligne (87L ou 21) ouvre le disjoncteur de L1 aux deux extrémités. Le reste du poste continue.', ['d1']], bb: [300, 105, 'Défaut sur la barre 225 kV', 'La protection de barres 87BB ouvre tous les disjoncteurs raccordés à cette barre.', ['d1', 'd2', 'd3']], tr: [372, 205, 'Défaut dans le transformateur', 'La différentielle 87T (et le Buchholz) ouvre les disjoncteurs des deux côtés du transformateur.', ['d3', 'd4']], b9: [450, 262, 'Défaut sur la barre 90 kV', 'La protection de la barre 90 kV ouvre les disjoncteurs raccordés côté 90 kV.', ['d4', 'd5']], dp: [500, 310, 'Défaut sur le départ 90 kV', 'La protection du départ ouvre son seul disjoncteur : c\'est la sélectivité.', ['d5']] };
  const CB = { d1: [120, 72], d2: [230, 72], d3: [360, 140], d4: [360, 240], d5: [500, 284] };
  let cur = null;
  const draw = () => {
    const tr = cur ? F[cur][4] : [];
    let h = `<rect x="98" y="12" width="44" height="80" rx="6" fill="${C.lv}" fill-opacity=".08" stroke="${C.lv}" stroke-dasharray="5 4"/>${T(148, 24, 'zone ligne', { a: 'start', c: 'lv', s: 12 })}<rect x="60" y="52" width="420" height="104" rx="6" fill="${C.hv}" fill-opacity=".07" stroke="${C.hv}" stroke-dasharray="5 4"/>${T(474, 66, 'zone barres 225 kV', { a: 'end', c: 'hv', s: 12 })}<rect x="338" y="125" width="44" height="128" rx="6" fill="${C.al}" fill-opacity=".08" stroke="${C.al}" stroke-dasharray="5 4"/>${T(388, 190, 'zone transfo', { a: 'start', c: 'al', s: 12 })}`;
    h += L(60, 110, 480, 110, 'hv', 6) + L(330, 262, 540, 262, 'mv', 6) + T(484, 115, '225 kV', { a: 'start', c: 'hv', s: 13, w: 600 }) + T(544, 267, '90', { a: 'start', c: 'mv', s: 13, w: 600 });
    h += L(120, 110, 120, 20, 'hv', 2.4) + T(120, 14, 'L1', { w: 700 }) + L(230, 110, 230, 20, 'hv', 2.4) + T(230, 14, 'L2', { w: 700 }) + L(360, 110, 360, 190, 'hv', 2.4) + `<circle cx="360" cy="196" r="14" fill="none" stroke="${C.hv}" stroke-width="2.4"/><circle cx="360" cy="214" r="14" fill="none" stroke="${C.mv}" stroke-width="2.4"/>` + L(360, 228, 360, 262, 'mv', 2.4) + L(500, 262, 500, 320, 'mv', 2.4) + T(516, 322, 'départ', { a: 'start', c: 'mut', s: 12 });
    Object.entries(CB).forEach(([k, [x, y]]) => { h += cbx(x, y - (k === 'd5' ? 0 : 0), 20, !tr.includes(k), tr.includes(k) ? 'al' : 'ink'); });
    Object.entries(F).forEach(([k, [x, y]]) => { h += `<g class="hz-fz" data-k="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="16" fill="${cur === k ? C.al : C.bg}" fill-opacity="${cur === k ? 0.3 : 0.6}" stroke="${C.al}" stroke-width="2"/>${bolt(x + 4, y - 11, 0.75)}</g>`; });
    $(el, '#hz-g').innerHTML = h; read(el, cur ? `<b>${F[cur][2]}</b> : ${F[cur][3]} Disjoncteurs ouverts en jaune.` : 'Touchez un éclair pour placer un défaut et voir quels disjoncteurs s\'ouvrent.');
  };
  el.innerHTML = S(560, 335, '<g id="hz-g"></g>', 'Zones de protection d\'un poste : placez un défaut') + '<p class="hz-read"></p>';
  $(el, '#hz-g').onclick = e => { const g = e.target.closest('.hz-fz'); if (!g) return; cur = g.dataset.k; draw(); }; draw();
};

/* ---------- Niveau 5 ---------- */
V.cuivre = el => {
  let wires = ''; for (let i = 0; i < 34; i++) { const y = 70 + i * 5; wires += P(`M60,${y} C140,${y + 30 - i} 170,${150 + i * 2} 240,${110 + i * 3}`, ['hv', 'al', 'mv', 'lv', 'ink'][i % 5], 1.2, 'opacity=".75"'); }
  el.innerHTML = S(560, 290, `${T(150, 26, 'Hier : un fil par information', { w: 700 })}${R(20, 60, 40, 180)}${T(40, 256, 'appareils', { c: 'mut', s: 12 })}${wires}${R(240, 90, 60, 150)}${T(270, 256, 'relais', { c: 'mut', s: 12 })}
    ${L(300, 20, 300, 270, 'mut', 1, 'stroke-dasharray="4 4"')}${T(430, 26, 'Aujourd\'hui : un réseau', { w: 700 })}${R(330, 60, 40, 180)}${T(350, 256, 'appareils', { c: 'mut', s: 12 })}${R(450, 90, 70, 150, { c: 'mv' })}${T(485, 256, 'IED', { c: 'mv', s: 12 })}
    ${P('M370,140 C410,140 410,150 450,150', 'lv', 3)}${P('M370,170 C410,170 410,180 450,180', 'lv', 3)}${T(410, 125, '2 fibres', { c: 'lv', w: 700, s: 13 })}${T(150, 284, 'des centaines de fils à câbler et à vérifier', { c: 'hv', s: 13 })}${T(430, 284, 'des milliers d\'informations sur une fibre', { c: 'lv', s: 13 })}`, 'Du câblage fil à fil au réseau numérique');
};
V.archi = el => {
  el.innerHTML = S(560, 330, `${T(20, 22, 'NIVEAU POSTE', { a: 'start', c: 'mut', s: 12, w: 700 })}${R(60, 32, 130, 44, { c: 'vio' })}${T(125, 59, 'SCADA (zenon)', { w: 700, s: 14 })}${R(360, 32, 140, 44, { c: 'vio' })}${T(430, 59, 'passerelle', { w: 600, s: 14 })}${T(430, 92, 'vers le dispatching', { c: 'mut', s: 12 })}
    ${L(40, 120, 520, 120, 'vio', 4)}${T(520, 112, 'bus de poste', { a: 'end', c: 'vio', s: 12, w: 600 })}${L(125, 76, 125, 120, 'vio', 2)}${L(430, 76, 430, 120, 'vio', 2)}
    ${T(20, 152, 'NIVEAU TRAVÉE', { a: 'start', c: 'mut', s: 12, w: 700 })}${[100, 240, 380].map((x, i) => R(x, 162, 100, 46, { c: 'mv' }) + T(x + 50, 190, ['IED ligne', 'IED barres', 'IED transfo'][i], { w: 600, s: 14 }) + L(x + 50, 120, x + 50, 162, 'vio', 2)).join('')}
    ${L(40, 250, 520, 250, 'lv', 4)}${T(520, 242, 'bus de process', { a: 'end', c: 'lv', s: 12, w: 600 })}${[150, 430].map(x => L(x, 208, x, 250, 'lv', 2)).join('')}
    ${T(20, 280, 'NIVEAU PROCESS', { a: 'start', c: 'mut', s: 12, w: 700 })}${R(100, 290, 110, 34, { c: 'lv' })}${T(155, 312, 'boîtier de fusion', { s: 13, w: 600 })}${R(380, 290, 110, 34, { c: 'lv' })}${T(435, 312, 'disjoncteur', { s: 13, w: 600 })}${L(155, 250, 155, 290, 'lv', 2)}${L(435, 250, 435, 290, 'lv', 2)}
    <g id="hz-pk"></g>`, 'Architecture IEC 61850 : trois niveaux') +
    ctl(seg('hz-msg', [['mms', 'MMS'], ['goose', 'GOOSE'], ['sv', 'Sampled Values']], 'goose', 'Type de message')) + '<p class="hz-read"></p>';
  let m = 'goose';
  const TX = { mms: 'MMS : une conversation entre l\'IED et le SCADA. Le SCADA lit les mesures et les états, l\'IED envoie des rapports quand quelque chose change, et le SCADA envoie les commandes.', goose: 'GOOSE : un IED « crie » une information à tous les IED du réseau (par exemple « je déclenche »), et la répète en boucle. Il faut quelques millisecondes. C\'est ce qui remplace les fils entre relais.', sv: 'Sampled Values : le boîtier de fusion mesure courants et tensions au pied des appareils et envoie des milliers d\'échantillons par seconde aux IED. Le fil de cuivre du TC est remplacé par la fibre.' };
  window.U.onSeg(el, 'hz-msg', v => { m = v; read(el, TX[m]); }); read(el, TX[m]);
  return loop(t => {
    const f = (t * 0.6) % 1; let h = '';
    if (m === 'mms') { const y = 162 - f * 86; h = [150, 290, 430].map(x => `<rect x="${x - 7}" y="${y}" width="14" height="10" rx="2" fill="${C.vio}"/>`).join(''); }
    if (m === 'goose') { const x = 150 + f * 280; h = `<rect x="${x - 7}" y="114" width="14" height="12" rx="2" fill="${C.al}"/><rect x="${300 - f * 150 - 7}" y="114" width="14" height="12" rx="2" fill="${C.al}"/>`; }
    if (m === 'sv') { for (let k = 0; k < 5; k++) { const ff = (f + k / 5) % 1; h += `<circle cx="152" cy="${290 - ff * 82}" r="4.5" fill="${C.lv}"/>`; } }
    $(el, '#hz-pk').innerHTML = h;
  });
};
V.adresse = el => {
  const P0 = [['CDB225L1', 'IED', 'Le boîtier physique : l\'IED de la ligne L1. C\'est l\'immeuble.'], ['PROT', 'Logical Device', 'Un sous-ensemble logique de l\'IED : ici la partie protection. C\'est l\'étage.'], ['XCBR1', 'Logical Node', 'Une fonction : XCBR = le disjoncteur (PTOC = surintensité, PDIS = distance, MMXU = mesures). C\'est l\'appartement.'], ['Pos', 'Data Object', 'Une donnée de cette fonction : Pos = position du disjoncteur. C\'est la pièce.'], ['stVal', 'Data Attribute', 'La valeur elle-même : ouvert, fermé ou intermédiaire. C\'est l\'objet posé dans la pièce.']];
  el.innerHTML = `<p class="hz-cap">Chaque information du poste a une adresse normalisée, comme une adresse postale.</p><div class="hz-addr">${P0.map(([a, b], i) => `<button type="button" data-i="${i}"><b>${a}</b><small>${b}</small></button>${i < 4 ? `<span>${i === 0 ? '' : i === 1 ? '/' : '.'}</span>` : ''}`).join('')}</div><p class="hz-read">Touchez chaque morceau de l'adresse.</p>`;
  el.querySelector('.hz-addr').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; el.querySelectorAll('.hz-addr button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const p = P0[b.dataset.i]; read(el, `<b>${p[0]} · ${p[1]}</b> : ${p[2]}`); };
};
V.scada = el => {
  const B = [['L1', true], ['L2', true], ['T1', true], ['Couplage', true]]; const ev = ['08:42:10 · L1 · Disjoncteur fermé', '08:42:11 · Poste · Tous les IED en communication'];
  let sel = null;
  const draw = () => {
    let h = `<rect x="10" y="10" width="540" height="210" rx="8" fill="${C.dk}" stroke="${C.mut}"/>${T(24, 32, 'Poste 225 kV · vue générale', { a: 'start', w: 700, s: 14 })}${L(40, 70, 520, 70, 'hv', 6)}`;
    B.forEach(([nm, cl], i) => { const x = 90 + i * 120; h += L(x, 70, x, 110, 'hv', 2.4) + `<g class="hz-cb" data-i="${i}" style="cursor:pointer"><rect x="${x - 26}" y="106" width="52" height="52" fill="transparent"/>${cbx(x, 132, 30, cl, sel === i ? 'al' : 'ink')}</g>` + L(x, 147, x, 185, cl ? 'hv' : 'mut', 2.4) + T(x, 205, nm, { w: 700, s: 14 }) + T(x + 22, 128, cl ? 'F' : 'O', { a: 'start', c: cl ? 'al' : 'mut', s: 12, w: 700 }); });
    $(el, '#hz-g').innerHTML = h; $(el, '#hz-ev').innerHTML = ev.slice(-4).map(x => `<li>${x}</li>`).join('');
  };
  el.innerHTML = S(560, 230, '<g id="hz-g"></g>', 'Écran SCADA simplifié : touchez un disjoncteur') + `<div class="hz-ctl"><div id="hz-cmd" class="hz-cmd">Touchez un disjoncteur pour le commander.</div></div><ul class="hz-evl" id="hz-ev"></ul>`;
  const cmd = $(el, '#hz-cmd');
  $(el, '#hz-g').onclick = e => { const g = e.target.closest('.hz-cb'); if (!g) return; sel = +g.dataset.i; const b = B[sel]; cmd.innerHTML = `${b[0]} : ${b[1] ? 'ouvrir' : 'fermer'} le disjoncteur ? <button type="button" class="btn" data-a="sel">1. Sélectionner</button>`; draw(); };
  cmd.onclick = e => { const a = e.target.closest('[data-a]'); if (!a || sel == null) return; const b = B[sel];
    if (a.dataset.a === 'sel') { cmd.innerHTML = `Sélection acceptée par l'IED de ${b[0]}. <button type="button" class="btn" data-a="exe">2. Exécuter</button> <button type="button" class="btn ghost" data-a="ann">Annuler</button>`; return; }
    if (a.dataset.a === 'ann') { sel = null; cmd.textContent = 'Commande annulée.'; draw(); return; }
    b[1] = !b[1]; const t = new Date(); ev.push(`${t.toLocaleTimeString('fr-FR')} · ${b[0]} · Disjoncteur ${b[1] ? 'fermé' : 'ouvert'}`); cmd.innerHTML = `Commande exécutée : ${b[0]} ${b[1] ? 'fermé' : 'ouvert'}. C'est la « sélection avant exécution » : deux étapes pour éviter une fausse manœuvre.`; sel = null; draw(); };
  draw();
};
V.prp = el => {
  let cutA = false, cutB = false;
  el.innerHTML = S(560, 230, `${R(20, 85, 90, 60, { c: 'mv' })}${T(65, 120, 'IED', { w: 700 })}${R(450, 85, 90, 60, { c: 'vio' })}${T(495, 120, 'SCADA', { w: 700 })}
    <path id="hz-la" d="M110,100 C200,40 360,40 450,100" fill="none" stroke-width="4"/><path id="hz-lb" d="M110,130 C200,190 360,190 450,130" fill="none" stroke-width="4"/>${T(280, 42, 'réseau A', { w: 700, c: 'lv' })}${T(280, 200, 'réseau B', { w: 700, c: 'mv' })}
    <g id="hz-cx"></g><circle id="hz-pa" r="7" fill="${C.al}"/><circle id="hz-pb" r="7" fill="${C.al}"/>${T(280, 120, '', { id: 'hz-st', w: 700, s: 16 })}`, 'Redondance PRP : deux réseaux en parallèle') +
    ctl('<button type="button" class="btn ghost" id="hz-ca">Couper le réseau A</button><button type="button" class="btn ghost" id="hz-cb">Couper le réseau B</button>') + '<p class="hz-read">L\'IED envoie chaque message en double, un par réseau. Le SCADA garde la première copie arrivée et jette l\'autre.</p>';
  const la = $(el, '#hz-la'), lb = $(el, '#hz-lb'), lA = la.getTotalLength(), lB = lb.getTotalLength();
  const upd = () => { la.setAttribute('stroke', cutA ? C.hv : C.lv); la.setAttribute('stroke-dasharray', cutA ? '6 8' : ''); lb.setAttribute('stroke', cutB ? C.hv : C.mv); lb.setAttribute('stroke-dasharray', cutB ? '6 8' : ''); $(el, '#hz-cx').innerHTML = (cutA ? T(280, 64, '✂ coupé', { c: 'hv', w: 700 }) : '') + (cutB ? T(280, 180, '✂ coupé', { c: 'hv', w: 700 }) : ''); const t = $(el, '#hz-st'); t.textContent = cutA && cutB ? 'messages perdus' : 'messages reçus, aucune perte'; t.setAttribute('fill', cutA && cutB ? C.hv : C.lv); $(el, '#hz-ca').textContent = cutA ? 'Réparer le réseau A' : 'Couper le réseau A'; $(el, '#hz-cb').textContent = cutB ? 'Réparer le réseau B' : 'Couper le réseau B'; };
  $(el, '#hz-ca').onclick = () => { cutA = !cutA; upd(); }; $(el, '#hz-cb').onclick = () => { cutB = !cutB; upd(); }; upd();
  return loop(t => { const f = (t * 0.5) % 1; const pa = la.getPointAtLength(lA * (cutA ? Math.min(f, 0.5) : f)), pb = lb.getPointAtLength(lB * (cutB ? Math.min(f, 0.5) : f)); const A1 = $(el, '#hz-pa'), B1 = $(el, '#hz-pb'); A1.setAttribute('cx', pa.x); A1.setAttribute('cy', pa.y); B1.setAttribute('cx', pb.x); B1.setAttribute('cy', pb.y); A1.setAttribute('opacity', cutA && f > 0.5 ? 0 : 1); B1.setAttribute('opacity', cutB && f > 0.5 ? 0 : 1); });
};

/* ---------- Niveau 6 ---------- */
V.corps = el => {
  const E = [[0.5, 'Seuil de perception : un picotement', 'lv'], [10, 'Contraction des muscles : on ne peut plus lâcher', 'al'], [30, 'Seuil des différentiels 30 mA qui protègent les personnes en BT', 'mv'], [75, 'Quelques dizaines de mA : risque de fibrillation du cœur', 'hv'], [1000, 'Au-delà : brûlures graves, internes et externes', 'hv']];
  const y = v => 300 - (Math.log10(v) + 0.5) / 3.7 * 260;
  el.innerHTML = S(560, 320, L(80, 30, 80, 305, 'mut', 2) + [1, 10, 100, 1000].map(v => L(74, y(v), 86, y(v), 'mut', 1.5) + T(68, y(v) + 5, v >= 1000 ? '1 A' : v + ' mA', { a: 'end', c: 'mut', s: 13 })).join('') + E.map(([v, t, c]) => `<circle cx="80" cy="${y(v)}" r="6" fill="${col(c)}"/>` + L(86, y(v), 110, y(v), c, 1.5) + T(116, y(v) + 5, t, { a: 'start', c, s: 14, w: 600 })).join('') + T(80, 20, 'Effets du courant sur le corps humain (ordres de grandeur, IEC 60479)', { a: 'start', w: 700, s: 14 }), 'Effets du courant électrique sur le corps humain');
};
V.consign = el => {
  const OK = [['Séparer', 'Ouvrir les appareils de séparation (disjoncteur puis sectionneurs) de toutes les sources, y compris l\'autre bout de la ligne.'], ['Condamner', 'Bloquer ces appareils en position ouverte (cadenas, commande neutralisée) et poser une pancarte.'], ['Identifier', 'S\'assurer qu\'on est bien sur le bon ouvrage, sur place.'], ['Vérifier l\'absence de tension (VAT)', 'Avec un détecteur adapté au niveau de tension, testé avant et après.'], ['Mettre à la terre et en court-circuit (MALT-CC)', 'Relier toutes les phases entre elles et à la terre, au plus près de la zone de travail.']];
  let pick = [], miss = 0;
  const sh = OK.map((x, i) => i).sort((a, b) => ((a * 7 + 3) % 5) - ((b * 7 + 3) % 5));
  const draw = msg => { el.innerHTML = `<p class="hz-cap">Remettez les 5 étapes de la consignation dans l'ordre : touchez-les de la première à la dernière.</p><div class="hz-ord">${sh.map(i => `<button type="button" data-i="${i}" ${pick.includes(i) ? 'disabled aria-pressed="true"' : ''}>${pick.includes(i) ? `<em>${pick.indexOf(i) + 1}</em>` : ''}${OK[i][0]}</button>`).join('')}</div><ol class="hz-done">${pick.map(i => `<li><b>${OK[i][0]}</b> : ${OK[i][1]}</li>`).join('')}</ol><p class="hz-read">${msg || ''}</p>${pick.length === 5 ? '<button type="button" class="btn ghost" id="hz-re">Recommencer</button>' : ''}`; const r = $(el, '#hz-re'); if (r) r.onclick = () => { pick = []; miss = 0; draw(); }; };
  el.onclick = e => { const b = e.target.closest('.hz-ord [data-i]'); if (!b) return; const i = +b.dataset.i; if (i === pick.length) { pick.push(i); draw(pick.length === 5 ? `<b>Parfait${miss ? ` (avec ${miss} erreur${miss > 1 ? 's' : ''})` : ' du premier coup'}.</b> Tant que la mise à la terre n\'est pas posée, l\'ouvrage est considéré sous tension.` : 'Exact, étape suivante ?'); } else { miss++; draw(`Pas encore : « ${OK[i][0]} » vient plus tard. Qu'est-ce qu'on fait en étape ${pick.length + 1} ?`); } };
  draw();
};
V.projet = el => {
  const St = [['Études', 'Schémas unifilaires, plan de protection, architecture 61850, fichier SCD, études de court-circuit et de terre.', ''], ['Fabrication et FAT', 'Les équipements et armoires sont testés en usine (Factory Acceptance Test).', ''], ['Génie civil et montage', 'Bâtiment, fondations, réseau de terre, montage du GIS et des transformateurs, câblage.', ''], ['Essais individuels', 'Chaque appareil est mesuré : contacts, isolement, rapports, SF6, huile, terre.', 'appareils'], ['Essais des protections', 'Injection avec une valise : chaque fonction est vérifiée contre le plan de réglages.', 'valise-cmc'], ['Essais 61850 et SAT', 'GOOSE, rapports MMS, commandes SCADA, interverrouillages : le poste est validé sur site.', 'essais-61850'], ['Mise sous tension', 'Première mise sous tension pas à pas, contrôles de phase et de sens des courants en charge.', 'essais-sat'], ['Exploitation et maintenance', 'Conduite, surveillance, maintenance préventive et diagnostics pendant 30 à 40 ans.', 'appareils']];
  el.innerHTML = `<div class="hz-tl">${St.map(([t], i) => `<button type="button" data-i="${i}"><em>${i + 1}</em>${t}</button>`).join('')}</div><p class="hz-read">Touchez une étape.</p>`;
  el.querySelector('.hz-tl').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; el.querySelectorAll('.hz-tl button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const s = St[b.dataset.i]; const m = s[2] && window.APP.mods.find(x => x.id === s[2]); read(el, `<b>${s[0]}</b> : ${s[1]}${m ? ` <a href="#${m.id}">Ouvrir le module « ${m.tab} »</a>` : ''}`); };
};
V.d3 = (el, o) => HZ.D3 ? HZ.D3.mount(el, o) : (el.textContent = 'Vue 3D indisponible.');
}
