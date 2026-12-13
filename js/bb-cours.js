/* 87BB, compléments de cours : lire le graphe, pentes et réglages, check zone, zone morte, alarme ID>1, essais CMC 356 */
{
const U = window.U, n = U.n, esc = U.esc;
const BB = window.BB = window.BB || {};
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R0 = { id1: 0.25, k1: 0.10, id2: 2.0, k2: 0.65, idcz: 2.0, kcz: 0.30 };
const kA = (x, d = 2) => n(x, d) + ' kA', pc = x => n(100 * x, 0) + ' %';
const above = (p, ID, k) => p.y > ID && p.y > k * p.x;
const yes = b => b ? '<b class="bb-y">oui</b>' : '<b class="bb-n">non</b>';
const nice = v => { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
let cpN = 0;
const dg = v => Math.abs(v - Math.round(v)) < 1e-9 ? 0 : Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? 1 : 2;

const CSS = `
.bb-h{font-size:20px;margin:0 0 8px;line-height:1.25}
.bb-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px 20px}.bb-3 p{margin:4px 0 0}
.bbc{touch-action:pan-y;cursor:crosshair}
.bb-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;color:var(--mut);margin-top:8px}.bb-leg span{display:inline-flex;align-items:center;gap:6px}
.bb-leg i{display:inline-block;width:24px;height:0;border-top:3px solid var(--c)}.bb-leg i.d{border-top-style:dashed}.bb-leg i.p{width:12px;height:12px;border-radius:50%;background:var(--c);border:0}.bb-leg i.s{width:12px;height:12px;background:var(--c);border:0}.bb-leg i.a{width:18px;height:12px;border:0;background:var(--c);opacity:.3}
.bb-cas{display:flex;flex-wrap:wrap;gap:6px}.bb-cas .btn{min-height:38px;padding:6px 12px;font-size:15px}.bb-cas .btn[aria-pressed=true]{background:var(--btn);color:var(--btnk);border-color:var(--btn)}
.bb-read ol{margin:0;padding-left:22px}.bb-read li{margin:8px 0;line-height:1.5}.bb-y{color:var(--ok)}.bb-n{color:var(--bad)}
.bb-ans{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px;margin:10px 0}.bb-ans .btn{min-height:44px;font-size:15px;text-align:left}
.bb-ans .btn.good{background:var(--ok);color:#fff;border-color:var(--ok)}.bb-ans .btn.bad{background:var(--bad);color:#fff;border-color:var(--bad)}
.bb-rule{border-left:4px solid var(--line);padding:2px 0 2px 12px;margin:12px 0}.bb-rule.ok{border-color:var(--ok)}.bb-rule.warn{border-color:var(--warn)}.bb-rule.bad{border-color:var(--bad)}.bb-rule p{margin:4px 0 0}.bb-rule .calc{margin:6px 0}
.bb-rule b.t{display:block}.bb-rule.ok b.t{color:var(--ok)}.bb-rule.warn b.t{color:var(--warn)}.bb-rule.bad b.t{color:var(--bad)}
.bb-g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0 12px}
.bb-leds{display:grid;gap:8px;margin:10px 0}.bb-led{display:flex;gap:10px;align-items:center;font-size:15px}.bb-led i{width:16px;height:16px;border-radius:50%;background:var(--line);flex:none}.bb-led.on i{background:var(--c);box-shadow:0 0 0 3px color-mix(in srgb,var(--c) 30%,transparent)}.bb-led.on{font-weight:600}
.bb-tim{height:12px;background:var(--soft);border-radius:6px;overflow:hidden;border:1px solid var(--line)}.bb-tim>i{display:block;height:100%;background:var(--warn);width:0}
.bb-chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.bb-chips button{border:1px solid #ffffff4d;background:transparent;color:var(--bink);border-radius:999px;padding:6px 12px;min-height:36px;cursor:pointer;font-size:14px}.bb-chips button[aria-pressed=true]{background:var(--bink);color:#0e2027;border-color:var(--bink)}
.bb-step{margin:10px 2px 0;color:var(--bink);font-size:16px;line-height:1.55}.bb-step b{color:#ffd23f}.bb-step h3{margin:0 0 4px;font-size:18px;color:var(--bink)}
.bb-zt{width:100%;margin-top:10px;font-size:14px}.bb-zt td{color:var(--bink);border-color:#ffffff22;padding:6px}.bb-zt td:first-child{font-weight:600;white-space:nowrap}
.bb-nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.board .bb-nav .btn{background:var(--bink);color:#0e2027}.board .bb-nav .btn.ghost{background:transparent;color:var(--bink);border:1px solid #ffffff4d}.board .bb-nav .btn:disabled{opacity:.4;cursor:default}
.bb-mres{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:0 10px;align-items:end}
.bb-ok{color:var(--ok);font-weight:600}.bb-ko{color:var(--bad);font-weight:600}.bb-wa{color:var(--warn);font-weight:600}
.bb-ck{margin:6px 0 0;padding-left:22px}.bb-ck li{margin:6px 0}
.bb-sw{display:none;color:var(--bmut);font-size:13px;margin:4px 0 0}@media(max-width:620px){.bb-sw{display:block}}
details.bb-d{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:10px 0}details.bb-d summary{cursor:pointer;font-weight:600;min-height:32px;display:flex;align-items:center}
`;
function css() { if (!document.getElementById('bb-css')) { const s = document.createElement('style'); s.id = 'bb-css'; s.textContent = CSS; document.head.appendChild(s); } }
const legend = a => `<div class="bb-leg">${a.map(([c, l, t]) => `<span><i class="${t || ''}" style="--c:${c}"></i>${l}</span>`).join('')}</div>`;

/* ================= Graphe Id / Ibias ================= */
function chart(svg, cfg) {
  svg._c = cfg;
  if (!svg._ro) { svg._id = 'bbcp' + (++cpN); svg._ro = new ResizeObserver(() => paint(svg)); svg._ro.observe(svg); bindDrag(svg); }
  paint(svg);
}
function geom(svg) { const W = svg.clientWidth, H = svg.clientHeight, m = { l: 50, r: 12, t: 12, b: 42 }; return { W, H, m, pw: W - m.l - m.r, ph: H - m.t - m.b }; }
function paint(svg) {
  const c = svg._c; if (!c) return; const g = geom(svg); if (g.W < 80 || g.H < 80) return;
  const { W, H, m, pw, ph } = g, xM = c.xMax, yM = c.yMax;
  const X = x => m.l + x / xM * pw, Y = y => m.t + ph - y / yM * ph;
  const P = a => a.map(([x, y]) => X(x).toFixed(1) + ',' + Y(y).toFixed(1)).join(' ');
  const ln = (ID, k) => k > 0 && ID / k < xM ? [[0, ID], [ID / k, ID], [xM, k * xM]] : [[0, ID], [xM, ID]];
  const at = (ID, k, x) => Math.max(ID, k * x);
  let h = `<defs><clipPath id="${svg._id}"><rect x="${m.l}" y="${m.t}" width="${pw}" height="${ph}"/></clipPath></defs>`;
  U.ticks(xM, W < 520 ? 4 : 6).forEach(v => { h += `<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="${m.t}" y2="${m.t + ph}"/><text x="${X(v)}" y="${m.t + ph + 17}" text-anchor="middle">${n(v, dg(v))}</text>`; });
  U.ticks(yM, 5).forEach(v => { h += `<line class="gr" x1="${m.l}" x2="${m.l + pw}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${n(v, dg(v))}</text>`; });
  h += `<g clip-path="url(#${svg._id})">`;
  const Z = c.zone && ln(c.zone.id, c.zone.k), A = c.al && ln(c.al.id, c.al.k), C = c.cz && ln(c.cz.id, c.cz.k), BIG = yM * 1e3;
  (c.fans || []).forEach(b => { h += `<path d="M${X(0)},${Y(0)} L${X(xM)},${Y(b.a * xM)} L${X(xM)},${Y(b.b * xM)} Z" fill="${b.c}" opacity="${b.o || .18}"/>`; });
  if (c.reg && Z) {
    h += `<polygon points="${P([...Z, [xM, BIG], [0, BIG]])}" fill="var(--bad)" opacity=".10"/>`;
    if (A) h += `<polygon points="${P([...A, ...Z.slice().reverse()])}" fill="var(--warn)" opacity=".13"/>`;
    h += `<polygon points="${P([[0, 0], ...(A || Z), [xM, 0]])}" fill="var(--ok)" opacity=".08"/>`;
  }
  h += `<polygon points="${P([[0, 0], [xM, xM], [xM, BIG], [0, BIG]])}" fill="var(--soft)" opacity=".92"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(xM)}" y2="${Y(xM)}" stroke="var(--mut)" stroke-width="1.2" stroke-dasharray="1 4"/>`;
  (c.hl || []).forEach(o => { h += `<line x1="${X(0)}" x2="${X(xM)}" y1="${Y(o.y)}" y2="${Y(o.y)}" stroke="${o.c}" stroke-width="1.6" stroke-dasharray="6 4"/>`; });
  const L = (p, col, w, d) => `<polyline points="${P(p)}" fill="none" stroke="${col}" stroke-width="${w}" ${d ? `stroke-dasharray="${d}"` : ''} stroke-linejoin="round"/>`;
  if (A) h += L(A, 'var(--warn)', 2.2, '3 4');
  if (C) h += L(C, 'var(--ink)', 2, '8 5');
  if (Z) h += L(Z, 'var(--hvt)', 3);
  (c.segs || []).forEach(s => { h += `<line x1="${X(s[0])}" y1="${Y(s[1])}" x2="${X(s[2])}" y2="${Y(s[3])}" stroke="${s[4]}" stroke-width="2" stroke-dasharray="2 3"/>`; });
  (c.pts || []).forEach(p => { if (p.ray && p.x > 0) { const k = p.y / p.x; h += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(xM)}" y2="${Y(k * xM)}" stroke="${p.c}" stroke-width="1.4" stroke-dasharray="5 4" opacity=".8"/>`; } });
  h += '</g>';
  // repères écrits dans les régions
  const tx = (x, y, t, col, a = 'middle') => `<text x="${X(x)}" y="${Y(y) + 4}" text-anchor="${a}" style="fill:${col};font-weight:700;font-size:13px;paint-order:stroke;stroke:var(--bg);stroke-width:4px">${t}</text>`;
  if (c.reg && Z && W > 360) {
    for (const f of [0.45, 0.3, 0.6]) { const x = xM * f, lo = at(c.zone.id, c.zone.k, x), hi = Math.min(x, yM); if (hi - lo > yM * 0.14) { h += tx(x, (lo + hi) / 2, 'DÉMARRAGE ZONE', 'var(--bad)'); break; } }
    if (A) { const x = xM * 0.8, lo = at(c.al.id, c.al.k, x), hi = Math.min(at(c.zone.id, c.zone.k, x), x, yM); if (hi - lo > yM * 0.09) h += tx(x, (lo + hi) / 2, 'ALARME (si ça dure)', 'var(--warn)'); const s = Math.min(lo, yM); if (s > yM * 0.09) h += tx(x, s / 2, 'STABLE', 'var(--ok)'); else h += tx(xM * 0.97, Math.min(yM * 0.035, s * 0.4), 'stable', 'var(--ok)', 'end'); }
  }
  if (Math.min(xM, yM * 0.82) / xM * pw > 175) h += `<text x="${X(0) + 8}" y="${Y(yM * 0.9) + 4}" style="font-size:12px;fill:var(--mut)">Zone impossible : Id &gt; Ibias</text>`;
  (c.hl || []).forEach(o => { if (o.l && o.y < yM) h += `<text x="${X(xM) - 4}" y="${Y(o.y) - 5}" text-anchor="end" style="fill:${o.c};font-size:12px;font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px">${o.l}</text>`; });
  (c.pts || []).forEach(p => {
    const x = X(Math.min(p.x, xM)), y = Y(Math.min(p.y, yM)), col = p.c;
    h += p.s === 'sq' ? `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${col}" stroke="var(--bg)" stroke-width="2"/>` : p.s === 'di' ? `<path d="M${x},${y - 8}L${x + 8},${y}L${x},${y + 8}L${x - 8},${y}Z" fill="${col}" stroke="var(--bg)" stroke-width="2"/>` : p.s === 'o' ? `<circle cx="${x}" cy="${y}" r="6" fill="var(--bg)" stroke="${col}" stroke-width="2.5"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="${col}" stroke="var(--bg)" stroke-width="2"/>`;
    if (p.l) { const r = x < W - 150; h += `<text x="${r ? x + 11 : x - 11}" y="${y + (p.dy || 4)}" text-anchor="${r ? 'start' : 'end'}" style="fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px">${p.l}</text>`; }
  });
  h += `<line class="ax" x1="${m.l}" x2="${m.l + pw}" y1="${m.t + ph}" y2="${m.t + ph}"/><line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${m.t + ph}"/>`;
  h += `<text x="${m.l + pw}" y="${H - 6}" text-anchor="end">${c.xl || 'Ibias = Σ|I| (kA)'}</text><text x="${m.l + 4}" y="${m.t + 12}" style="font-weight:600">${c.yl || 'Id = |ΣI| (kA)'}</text>`;
  svg.innerHTML = h;
}
function bindDrag(svg) {
  let on = false;
  const mv = e => { const c = svg._c; if (!c || !c.drag) return; const g = geom(svg), r = svg.getBoundingClientRect(); let x = (e.clientX - r.left - g.m.l) / g.pw * c.xMax, y = (g.m.t + g.ph - (e.clientY - r.top)) / g.ph * c.yMax; x = Math.max(0, Math.min(c.xMax, x)); y = Math.max(0, Math.min(y, x, c.yMax)); c.drag(x, y); };
  svg.addEventListener('pointerdown', e => { if (!svg._c || !svg._c.drag) return; on = true; try { svg.setPointerCapture(e.pointerId); } catch (er) { /* */ } mv(e); });
  svg.addEventListener('pointermove', e => { if (on) mv(e); });
  const up = () => { on = false; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
}
const LEG_STD = [['var(--hvt)', 'Zones : ID>2 et pente k2'], ['var(--ink)', 'Check zone : IDCZ>2 et kCZ', 'd'], ['var(--warn)', 'Alarme : ID>1 et pente k1', 'd']];

/* ================= 1. Lire le graphe ================= */
const CAS = {
  charge: ['Service normal', { x: 2.4, y: 0.04 }, { x: 4.8, y: 0.06 }, 6, "En charge, tout ce qui entre ressort : Id ne vaut que l'erreur des TC, quelques dizaines d'ampères. Les deux points restent collés à l'axe horizontal, sous toutes les courbes."],
  ext: ['Défaut externe, TC parfaits', { x: 33, y: 0.3 }, { x: 33, y: 0.3 }, 40, "Défaut sur une ligne, juste à la sortie du poste : 16,5 kA entrent par les autres départs et ressortent par la ligne en défaut. Ibias est énorme (33 kA), Id reste presque nul : le point file vers la droite au ras de l'axe. Stable."],
  sat: ['Défaut externe, TC saturé à 50 %', { x: 24.75, y: 8.25 }, { x: 24.75, y: 8.25 }, 40, "Le TC de la ligne en défaut ne restitue que la moitié du courant. Id = 8,25 kA, bien au-dessus de ID>2 ! Mais le rapport Id/Ibias n'est que de 33 %, sous la pente k2 = 65 % : la zone tient. La check zone (pente 30 %) démarrerait seule : c'est la zone qui apporte la stabilité. Le point passe aussi au-dessus de la courbe d'alarme, mais seulement pendant les 100 ms du défaut : la temporisation de quelques secondes n'arrive jamais au bout."],
  int: ['Défaut interne franc', { x: 20.5, y: 20.5 }, { x: 20.5, y: 20.5 }, 40, "Tous les courants entrent, rien ne ressort : Id = Ibias, le point est sur la diagonale. Au-dessus de ID>2 et de la pente : la zone démarre, la check zone aussi. Déclenchement de la barre."],
  out: ['Défaut interne avec soutirage', { x: 13, y: 7 }, { x: 13, y: 7 }, 15, "10 kA arrivent dans la barre mais 3 kA en ressortent (un départ bouclé renvoie du courant vers un autre poste). Id = 7 kA, Ibias = 13 kA : rapport 54 %, sous k2 = 65 %. La zone refuse ce vrai défaut. C'est la limite haute de k2 : avec un soutirage r, le rapport vaut (1 − r)/(1 + r)."],
  weak: ['Défaut interne faiblement alimenté', { x: 3, y: 3 }, { x: 11, y: 3 }, 15, "Défaut sur JDB1, couplage ouvert, une seule petite source : 3 kA. La zone JDB1 voit Id = Ibias = 3 kA : elle démarre. Mais la check zone englobe aussi JDB2, qui transite 4 kA de charge (4 kA entrent, 4 kA sortent) : son Ibias vaut 3 + 8 = 11 kA, rapport 27 % < kCZ = 30 %. La check zone refuse : pas de déclenchement. Il faudrait kCZ < 27 % (onglet Pentes et réglages)."],
  ouvert: ['TC ouvert en charge', { x: 1.8, y: 0.6 }, { x: 4.2, y: 0.6 }, 6, "Le secondaire du TC d'un départ qui exporte 0,6 kA est ouvert : ce courant disparaît du bilan. Id = 0,6 kA en permanence. Le point est au-dessus de ID>1 et de k1, mais loin sous ID>2 : pas de déclenchement, alarme « défaut de circuit » au bout de la temporisation."]
};
const SCL = { 6: [6, 4], 15: [15, 10], 40: [40, 25] };
function decide(z, c, R) {
  const zS = above(z, R.id2, R.k2), cS = above(c, R.idcz, R.kcz), al = above(z, R.id1, R.k1) || above(c, R.id1, R.k1);
  return zS ? (cS ? 'trip' : 'bcz') : al ? 'alarm' : 'ok';
}
const VD = { trip: ['bad', 'Déclenchement de la barre', 'La zone et la check zone démarrent ensemble.'], bcz: ['warn', 'La zone démarre, mais la check zone refuse : pas de déclenchement', 'Rien ne s\'ouvre. Si c\'est un vrai défaut, ce sont les secours qui l\'élimineront.'], alarm: ['warn', 'Pas de déclenchement ; alarme « défaut de circuit » si cela dure', 'Au-dessus de la courbe ID>1 / k1 pendant plus que la temporisation (quelques secondes) : alarme, et blocage de la zone si la protection est paramétrée ainsi.'], ok: ['ok', 'Stable', 'Sous toutes les courbes : rien ne se passe.'] };
function reading(z, c, R) {
  const zr = z.x > 0 ? z.y / z.x : 0, cr = c.x > 0 ? c.y / c.x : 0, zS = above(z, R.id2, R.k2), cS = above(c, R.idcz, R.kcz), d = decide(z, c, R), v = VD[d];
  const zA = above(z, R.id1, R.k1), cA = above(c, R.id1, R.k1);
  return `<div class="verdict ${v[0]}">${v[1]}<small>${v[2]}</small></div><div class="card bb-read" style="margin-top:12px"><ol>
    <li><b>Zone</b> : Id = ${kA(z.y)}, Ibias = ${kA(z.x)}, pente du point Id/Ibias = <b>${pc(zr)}</b>.<br>Id &gt; ID>2 (${kA(R.id2, 1)}) ? ${yes(z.y > R.id2)} · Id/Ibias &gt; k2 (${pc(R.k2)}) ? ${yes(zr > R.k2)} → <b>la zone ${zS ? 'démarre' : 'ne démarre pas'}</b>${zS ? '' : z.y > R.id2 ? ' : assez de courant différentiel, mais trop peu par rapport au courant qui traverse (pente).' : ' : le courant différentiel reste sous le seuil ID>2.'}</li>
    <li><b>Check zone</b> : Id = ${kA(c.y)}, Ibias = ${kA(c.x)}, pente du point = <b>${pc(cr)}</b>.<br>Id &gt; IDCZ>2 (${kA(R.idcz, 1)}) ? ${yes(c.y > R.idcz)} · Id/Ibias &gt; kCZ (${pc(R.kcz)}) ? ${yes(cr > R.kcz)} → <b>la check zone ${cS ? 'démarre' : 'ne démarre pas'}</b></li>
    <li><b>Décision</b> : zone ${zS ? 'oui' : 'non'} ET check zone ${cS ? 'oui' : 'non'} → <b>${d === 'trip' ? 'déclenchement' : 'pas de déclenchement'}</b>.</li>
    <li><b>Courbe d'alarme</b> (ID>1 = ${kA(R.id1)}, k1 = ${pc(R.k1)}) : point de zone au-dessus ? ${yes(zA)} · point de check zone au-dessus ? ${yes(cA)}${zA || cA ? '. Si la situation dure plus que la temporisation d\'alarme : « défaut de circuit ».' : '.'}</li></ol></div>`;
}
BB.lire = host => {
  css(); const R = R0, st = { cas: 'charge', z: { ...CAS.charge[1] }, c: { ...CAS.charge[2] }, sc: 6, ex: null, ok: 0, tot: 0 };
  host.innerHTML = `<div class="card"><h2 class="bb-h">Lire le graphe Id / Ibias en trois questions</h2><div class="bb-3">
      <div><b>1. Où est le point ?</b><p>Chaque zone a son point, recalculé en permanence. En abscisse, <b>Ibias = Σ|I|</b> : le « trafic », la somme des courants qui traversent la zone, sans tenir compte du sens. En ordonnée, <b>Id = |ΣI|</b> : ce qui manque au bilan de Kirchhoff.</p></div>
      <div><b>2. Au-dessus de quelle courbe ?</b><p>On lit de bas en haut. Sous la courbe d'alarme (ID>1, k1) : tout va bien. Entre l'alarme et la courbe des zones : alarme « défaut de circuit » si cela dure. Au-dessus du seuil ID>2 <b>et</b> de la pente k2 : la zone <b>démarre</b>.</p></div>
      <div><b>3. La check zone est-elle d'accord ?</b><p>Elle a son propre point et sa propre courbe (IDCZ>2, kCZ). Une barre déclenche seulement si <b>sa zone ET la check zone</b> démarrent en même temps.</p></div></div>
    <p class="key">Astuce : la droite tiretée qui joint l'origine au point a pour pente Id / Ibias. Si elle est plus raide que la pente k2 et que le point est au-dessus du seuil ID>2, le point est dans la région de démarrage.</p>
    <p style="margin-bottom:0">Repères : un point <b>sur l'axe horizontal</b> = bilan parfait (charge, défaut traversant, TC sans erreur). Un point <b>sur la diagonale Id = Ibias</b> = tout entre, rien ne sort : défaut interne franc. <b>Au-dessus de la diagonale</b> : impossible, |ΣI| ne dépasse jamais Σ|I|.</p></div>
    <div class="simgrid" style="margin-top:16px"><div class="stack16"><div class="card"><div class="fig" style="min-height:370px"><svg id="lr-ch" class="bbc" role="img" aria-label="Graphe Id en fonction de Ibias avec les points de la zone et de la check zone"></svg></div>${legend([...LEG_STD, ['var(--hvt)', 'Point de la zone', 'p'], ['var(--ink)', 'Point de la check zone', 'p']])}</div><div id="lr-rd" aria-live="polite"></div></div>
      <div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Placer un cas réel</div><div class="bb-cas" id="lr-cas">${Object.entries(CAS).map(([k, v]) => `<button type="button" class="btn ghost" data-c="${k}" aria-pressed="${k === st.cas}">${v[0]}</button>`).join('')}</div><p id="lr-tx" style="margin:10px 0 0"></p>
        <div class="lbl">Échelle du graphe</div>${U.seg('lr-sc', [['6', '0 à 6 kA'], ['15', '0 à 15 kA'], ['40', '0 à 40 kA']], '6', 'Échelle')}
        <div class="lbl">Ou déplacez les points (touchez aussi le graphe : il place le point de la zone)</div>
        <div class="bb-g2">${U.range('lr-zx', 'Zone : Ibias', 0, 40, 0.05, st.z.x, kA(st.z.x))}${U.range('lr-zy', 'Zone : Id', 0, 40, 0.05, st.z.y, kA(st.z.y))}${U.range('lr-cx', 'Check zone : Ibias', 0, 40, 0.05, st.c.x, kA(st.c.x))}${U.range('lr-cy', 'Check zone : Id', 0, 40, 0.05, st.c.y, kA(st.c.y))}</div>
        <p class="note">Réglages d'école : ID>1 = 0,25 kA et k1 = 10 % ; ID>2 = 2 kA et k2 = 65 % ; IDCZ>2 = 2 kA et kCZ = 30 %.</p></div>
      <div class="card"><div class="lbl" style="margin-top:0">Exercice : que fait la protection ?</div><p id="lr-q">Un point au hasard est placé sur le graphe. La situation dure plusieurs secondes : répondez sans regarder la lecture.</p><div class="bb-ans" id="lr-a">${[['ok', 'Stable'], ['alarm', 'Alarme ID>1 seulement'], ['bcz', 'Zone démarrée, check zone refuse'], ['trip', 'Déclenchement']].map(([k, l]) => `<button type="button" class="btn ghost" data-a="${k}" disabled>${l}</button>`).join('')}</div><div id="lr-fb" aria-live="polite"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><button type="button" class="btn" id="lr-new">Nouveau point</button><span class="note" id="lr-sco" style="margin:0"></span></div></div></div></div>`;
  const q = s => host.querySelector(s), svg = q('#lr-ch');
  const scale = v => { st.sc = v; host.querySelectorAll('#lr-sc button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v))); };
  const fit = () => { const m = Math.max(st.z.x, st.c.x), my = Math.max(st.z.y, st.c.y); if (m > SCL[st.sc][0] || my > SCL[st.sc][1]) scale(m <= 6 && my <= 4 ? 6 : m <= 15 && my <= 10 ? 15 : 40); };
  const sl = () => [['zx', st.z, 'x'], ['zy', st.z, 'y'], ['cx', st.c, 'x'], ['cy', st.c, 'y']].forEach(([id, o, k]) => { q('#lr-' + id).value = o[k]; q('#lr-' + id + '-o').textContent = kA(o[k]); });
  const draw = () => {
    const [xM, yM] = SCL[st.sc];
    chart(svg, { xMax: xM, yMax: yM, reg: true, zone: { id: R.id2, k: R.k2 }, cz: { id: R.idcz, k: R.kcz }, al: { id: R.id1, k: R.k1 },
      pts: [{ ...st.c, c: 'var(--ink)', s: 'di', l: 'Check zone', ray: true, dy: 16 }, { ...st.z, c: 'var(--hvt)', l: 'Zone', ray: true, dy: -6 }],
      drag: (x, y) => { st.z = { x, y }; st.cas = null; host.querySelectorAll('#lr-cas button').forEach(b => b.setAttribute('aria-pressed', 'false')); sl(); draw(); } });
    q('#lr-rd').innerHTML = st.ex && !st.ex.done ? '<div class="verdict warn">Exercice en cours<small>Choisissez votre réponse : la lecture détaillée s\'affichera ensuite.</small></div>' : reading(st.z, st.c, R);
  };
  const setCas = k => { const v = CAS[k]; st.cas = k; st.z = { ...v[1] }; st.c = { ...v[2] }; st.ex = null; scale(v[3]); q('#lr-tx').textContent = v[4]; host.querySelectorAll('#lr-cas button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === k))); host.querySelectorAll('#lr-a button').forEach(b => { b.disabled = true; b.className = 'btn ghost'; }); q('#lr-fb').innerHTML = ''; sl(); draw(); };
  q('#lr-cas').onclick = e => { const b = e.target.closest('[data-c]'); if (b) setCas(b.dataset.c); };
  U.onSeg(host, 'lr-sc', v => { st.sc = +v; draw(); });
  [['zx', 'z', 'x'], ['zy', 'z', 'y'], ['cx', 'c', 'x'], ['cy', 'c', 'y']].forEach(([id, o, k]) => q('#lr-' + id).oninput = e => { st[o][k] = +e.target.value; if (st[o].y > st[o].x) { st[o].y = st[o].x; } st.cas = null; host.querySelectorAll('#lr-cas button').forEach(b => b.setAttribute('aria-pressed', 'false')); fit(); sl(); draw(); });
  const rnd = (a, b) => a + Math.random() * (b - a), r2 = v => Math.round(v * 20) / 20;
  const gen = () => {
    const t = ['ok', 'alarm', 'bcz', 'trip'][Math.floor(Math.random() * 4)]; let z, c;
    if (t === 'ok') { const x = rnd(1, 12); z = { x, y: rnd(0, 0.8) * Math.max(R.id1, R.k1 * x) }; c = { x: x * rnd(1.3, 2), y: z.y * 1.05 }; }
    else if (t === 'alarm') { const x = rnd(1, 8), lo = Math.max(R.id1, R.k1 * x) * 1.25, hi = Math.min(Math.max(R.id2, R.k2 * x) * 0.85, x * 0.95); z = { x, y: rnd(lo, Math.max(lo, hi)) }; c = { x: Math.min(15, x + rnd(0, 4)), y: z.y }; }
    else if (t === 'trip') { const x = rnd(3.2, 12), lo = Math.max(R.id2, R.k2 * x) * 1.08; z = { x, y: rnd(lo, x) }; c = { x: Math.min(15, rnd(x, Math.min(15, z.y / (R.kcz * 1.25)))), y: z.y }; }
    else { const y = rnd(2.3, 3.8); z = { x: rnd(y, y / 0.75), y }; c = { x: Math.min(15, rnd(y / R.kcz * 1.15, 15)), y }; }
    z = { x: r2(z.x), y: r2(z.y) }; c = { x: r2(Math.max(c.x, z.x)), y: r2(Math.min(c.y, c.x)) };
    if (decide(z, c, R) !== t) return gen();
    st.z = z; st.c = c; st.ex = { t, done: false }; st.cas = null; scale(15);
    host.querySelectorAll('#lr-cas button').forEach(b => b.setAttribute('aria-pressed', 'false')); q('#lr-tx').textContent = '';
    q('#lr-q').innerHTML = `Zone : Ibias = <b>${kA(z.x)}</b>, Id = <b>${kA(z.y)}</b>. Check zone : Ibias = <b>${kA(c.x)}</b>, Id = <b>${kA(c.y)}</b>. La situation dure. Que fait la protection ?`;
    host.querySelectorAll('#lr-a button').forEach(b => { b.disabled = false; b.className = 'btn ghost'; }); q('#lr-fb').innerHTML = ''; sl(); draw();
  };
  q('#lr-new').onclick = gen;
  q('#lr-a').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || !st.ex || st.ex.done) return; st.ex.done = true; st.tot++; const ok = b.dataset.a === st.ex.t; if (ok) st.ok++;
    host.querySelectorAll('#lr-a button').forEach(x => { x.disabled = true; if (x.dataset.a === st.ex.t) x.className = 'btn good'; else if (x === b) x.className = 'btn bad'; });
    q('#lr-fb').innerHTML = `<p style="margin:6px 0 0"><b class="${ok ? 'bb-ok' : 'bb-ko'}">${ok ? 'Exact.' : 'Pas tout à fait.'}</b> La lecture détaillée est affichée sous le graphe.</p>`; q('#lr-sco').textContent = `Score : ${st.ok} / ${st.tot}`; draw(); };
  setCas('charge');
  return () => {};
};

/* ================= 2. Pentes et réglages ================= */
const PE0 = { icc: 8, il: 1.2, itr: 4, s: 50, r: 15, ilm: 0.3, id2: 2, k2: 65, idcz: 2, kcz: 30, id1: 0.25, k1: 10 };
BB.pentes = host => {
  css(); let p = { ...PE0, ...U.store.get('bb.pe', {}) };
  const row = (a, b, c, d) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td><td>${d}</td></tr>`;
  host.innerHTML = `<div class="card"><h2 class="bb-h">Pourquoi une pente plutôt qu'un seuil fixe ?</h2>
      <p>Un TC n'est jamais parfait. En charge, il se trompe de quelques pourcents ; lors d'un défaut externe violent, il peut <b>saturer</b> et ne restituer qu'une partie du courant. Le faux courant différentiel <b>grandit donc avec le courant qui traverse la zone</b>.</p>
      <p>Un seuil fixe ne suit pas : réglé assez haut pour rester stable avec 40 kA de défaut traversant, il serait aveugle aux petits défauts de barres. La pente donne un seuil <b>proportionnel au trafic</b> : Id doit dépasser k % de Ibias. Sensible quand peu de courant traverse, tolérant quand beaucoup de courant traverse.</p>
      <div class="calc">Démarrage d'une zone : Id &gt; ID>2 <b>et</b> Id &gt; k2 × Ibias<br>Démarrage de la check zone : Id &gt; IDCZ>2 <b>et</b> Id &gt; kCZ × Ibias<br>Alarme « défaut de circuit » : Id &gt; ID>1 <b>et</b> Id &gt; k1 × Ibias, pendant plus que la temporisation</div>
      <p class="key">Dimensionner une pente, c'est la faire passer entre deux faisceaux : celui des défauts externes (erreurs de TC), qu'elle doit laisser en dessous, et celui des défauts internes, qu'elle doit laisser au-dessus.</p></div>
    <div class="card" style="margin-top:16px"><h2 class="bb-h">Sept réglages, trois métiers</h2><div class="scroll"><table class="stack"><thead><tr><th>Réglage</th><th>À quoi il sert</th><th>Ce qui le borne</th><th>Valeur usuelle</th></tr></thead><tbody>
      ${row('ID>2', 'Seuil minimal de démarrage des zones', 'Au-dessus de 1,2 × la charge maximale d\'un départ (stabilité si son TC s\'ouvre) ; sous 0,8 × le plus petit Icc biphasé (sensibilité)', 'Entre les deux bornes, si possible ≈ 6 × ID>1')}
      ${row('k2', 'Pente des zones : tolérance aux erreurs de TC pendant les défauts externes', 'Au-dessus de s/(2 − s), s = saturation maximale d\'un TC ; sous (1 − r)/(1 + r), r = part du courant qui ressort sur défaut interne', '65 % (recommandation constructeur)')}
      ${row('IDCZ>2', 'Seuil de la check zone', 'Mêmes bornes que ID>2', 'Égal à ID>2')}
      ${row('kCZ', 'Pente de la check zone', 'Sous Icc min / (Icc min + 2 × courant qui transite par les autres barres)', '30 %, moins si le calcul l\'impose')}
      ${row('ID>1', 'Seuil de l\'alarme « défaut de circuit »', 'Au-dessus du Id permanent normal ; sous la charge du plus petit départ à surveiller', 'Bas : quelques centaines d\'ampères')}
      ${row('k1', 'Pente de l\'alarme', 'Erreur normale des TC (classe 10P : 10 %)', '10 %')}
      ${row('t ID>1', 'Temporisation de l\'alarme', 'Plus longue que le défaut externe le plus long, secours compris', 'Quelques secondes (ex. 5 s)')}
      </tbody></table></div></div>
    <div class="simgrid" style="margin-top:16px"><div class="stack16"><div class="card"><div class="fig" style="min-height:380px"><svg id="pe-ch" class="bbc" role="img" aria-label="Faisceaux des défauts externes et internes et caractéristiques réglées"></svg></div>${legend([['var(--mvt)', 'Défauts externes (TC saturés jusqu\'à s)', 'a'], ['var(--bad)', 'Défauts internes (soutirage jusqu\'à r)', 'a'], ...LEG_STD])}</div>
        <div class="card"><div class="lbl" style="margin-top:0">Vérification règle par règle</div><div id="pe-ru"></div></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">Données du poste (cas le plus défavorable)</div>
        ${U.range('pe-icc', 'Icc minimal biphasé sur une barre', 1, 40, 0.5, p.icc, kA(p.icc, 1))}
        ${U.range('pe-il', 'Charge maximale d\'un départ', 0.1, 4, 0.05, p.il, kA(p.il))}
        ${U.range('pe-itr', 'Charge qui transite par l\'autre barre', 0, 15, 0.5, p.itr, kA(p.itr, 1))}
        ${U.range('pe-s', 'Saturation maximale d\'un TC (défaut externe)', 0, 95, 5, p.s, p.s + ' %')}
        ${U.range('pe-r', 'Soutirage maximal (défaut interne)', 0, 50, 1, p.r, p.r + ' %')}
        ${U.range('pe-ilm', 'Charge du plus petit départ à surveiller', 0.05, 2, 0.05, p.ilm, kA(p.ilm))}
        <div class="lbl">Réglages à vérifier</div>
        ${U.range('pe-id2', 'ID>2', 0.2, 10, 0.1, p.id2, kA(p.id2, 1))}${U.range('pe-k2', 'k2', 20, 90, 1, p.k2, p.k2 + ' %')}
        ${U.range('pe-idcz', 'IDCZ>2', 0.2, 10, 0.1, p.idcz, kA(p.idcz, 1))}${U.range('pe-kcz', 'kCZ', 0, 90, 1, p.kcz, p.kcz + ' %')}
        ${U.range('pe-id1', 'ID>1', 0.05, 2, 0.05, p.id1, kA(p.id1))}${U.range('pe-k1', 'k1', 0, 50, 1, p.k1, p.k1 + ' %')}
        <button type="button" class="btn ghost" id="pe-rst">Revenir à l'exemple</button></div></div>
    <div class="card" style="margin-top:16px"><h2 class="bb-h">D'où viennent les formules</h2>
      <details class="bb-d" open><summary>k2 minimale : la saturation d'un TC sur défaut externe</summary><p>Défaut externe de courant I sur un départ. Les autres départs apportent I, le départ en défaut l'évacue, mais son TC saturé ne restitue que (1 − s)·I.</p><div class="calc">Id = I − (1 − s)·I = s·I<br>Ibias = I + (1 − s)·I = (2 − s)·I<br>Id / Ibias = s / (2 − s) → stable si k2 &gt; s / (2 − s)</div><p>s = 50 % donne 33 % ; s = 80 % donne 67 %. Avec k2 = 65 %, la zone reste stable jusqu'à s = 2·k2/(1 + k2) = 79 %.</p></details>
      <details class="bb-d"><summary>k2 maximale : le soutirage sur défaut interne</summary><p>Défaut sur la barre : Iin entre, mais une part r·Iin ressort (départ bouclé, lignes parallèles qui renvoient du courant).</p><div class="calc">Id = (1 − r)·Iin ; Ibias = (1 + r)·Iin<br>Id / Ibias = (1 − r) / (1 + r) → déclenche si k2 &lt; (1 − r) / (1 + r)</div><p>Avec k2 = 65 %, la zone accepte jusqu'à r = (1 − k2)/(1 + k2) = 21 % de courant sortant.</p></details>
      <details class="bb-d"><summary>kCZ : pourquoi la pente de la check zone est plus basse</summary><p>La check zone englobe tout le poste. Sur un défaut faiblement alimenté (Icc min) sur une barre, les autres barres continuent à transiter leur charge It : ce courant entre et ressort, il ne crée pas de Id mais il compte <b>deux fois</b> dans Ibias.</p><div class="calc">Id CZ = Icc min ; Ibias CZ = Icc min + 2·It<br>Déclenche si kCZ &lt; Icc min / (Icc min + 2·It)</div><p>Icc min = It donne 33 % ; Icc min = It/2 donne 20 %. Le manuel constructeur recommande 30 % par défaut et montre qu'un poste chargé peut imposer 20 %. Une pente basse rend la check zone moins stable seule : c'est pour cela qu'on ne déclenche jamais sur la check zone sans la zone.</p></details>
      <details class="bb-d"><summary>ID>2 : entre la charge et le plus petit défaut</summary><p><b>Borne basse.</b> Si le circuit secondaire du TC du départ le plus chargé s'ouvre, Id = Icharge dans la zone <b>et</b> dans la check zone, avec un rapport de 100 % : seule la valeur de ID>2 empêche un déclenchement immédiat (l'alarme ID>1 n'agit qu'au bout de sa temporisation). D'où ID>2 &gt; 1,2 × Icharge max.</p><p><b>Borne haute.</b> Le plus petit court-circuit biphasé, dans la configuration de réseau la plus faible, doit dépasser ID>2 avec 20 % de marge : ID>2 &lt; 0,8 × Icc min.</p></details>
      <details class="bb-d"><summary>ID>1, k1 et la temporisation d'alarme</summary><p><b>k1 = 10 %</b> : c'est l'erreur composée admise pour les TC de classe 10P. Sous cette pente, les erreurs normales des TC, même à fort transit, ne déclenchent pas d'alarme.</p><p><b>ID>1</b> doit dépasser le Id permanent normal, mais rester sous la charge du plus petit départ à surveiller : sinon l'ouverture de son TC passerait inaperçue. Le constructeur propose ID>2 ≈ 6 × ID>1.</p><p><b>La temporisation</b> doit dépasser le défaut externe le plus long, secours compris : pendant un défaut traversant, un TC qui sature fait passer le point au-dessus de la courbe d'alarme, sans que ce soit une anomalie du circuit.</p></details>
      <p class="note">Formules et recommandations : notices des protections numériques de barres de type P740 (réglages ID>1, k1, ID>2, k2, IDCZ>2, kCZ). Pour un vrai poste, c'est l'étude de réglages qui fait foi.</p></div>`;
  const q = s => host.querySelector(s);
  const KS = [['icc', v => kA(v, 1)], ['il', v => kA(v)], ['itr', v => kA(v, 1)], ['s', v => v + ' %'], ['r', v => v + ' %'], ['ilm', v => kA(v)], ['id2', v => kA(v, 1)], ['k2', v => v + ' %'], ['idcz', v => kA(v, 1)], ['kcz', v => v + ' %'], ['id1', v => kA(v)], ['k1', v => v + ' %']];
  const rule = (cl, t, calc, msg) => `<div class="bb-rule ${cl}"><b class="t">${cl === 'ok' ? '✓' : cl === 'warn' ? '!' : '✗'} ${t}</b><div class="calc">${calc}</div><p>${msg}</p></div>`;
  const upd = () => {
    U.store.set('bb.pe', p);
    const s = p.s / 100, r = p.r / 100, k2 = p.k2 / 100, kcz = p.kcz / 100, k1 = p.k1 / 100;
    const lo2 = 1.2 * p.il, hi2 = 0.8 * p.icc, rs = s / (2 - s), ro = (1 - r) / (1 + r), lcz = p.icc / (p.icc + 2 * p.itr);
    const win = (v, nm) => v < lo2 ? ['bad', `${nm} trop bas : un TC ouvert sur le départ le plus chargé ferait déclencher.`] : v > hi2 ? ['bad', `${nm} trop haut : le plus petit défaut ne serait pas vu avec 20 % de marge.`] : ['ok', `${nm} est dans la fenêtre.`];
    let h = '';
    if (lo2 > hi2) h += rule('bad', 'Fenêtre de ID>2 vide', `1,2 × ${kA(p.il)} = ${kA(lo2)} &gt; 0,8 × ${kA(p.icc, 1)} = ${kA(hi2)}`, 'Le plus petit défaut est trop proche de la charge : il faut revoir les hypothèses (Icc min, charge) ou accepter une marge plus faible, à justifier dans l\'étude.');
    const w2 = win(p.id2, 'ID>2'); h += rule(w2[0], 'ID>2 : entre la charge et le plus petit défaut', `1,2 × Icharge max = ${kA(lo2)} ≤ ID>2 = ${kA(p.id2, 1)} ≤ 0,8 × Icc min = ${kA(hi2)}`, w2[1]);
    const c3 = k2 <= rs ? 'bad' : k2 < rs + 0.1 ? 'warn' : 'ok';
    h += rule(c3, 'k2 au-dessus du faisceau des défauts externes', `s / (2 − s) = ${n(s, 2)} / ${n(2 - s, 2)} = ${pc(rs)} ${k2 > rs ? '&lt;' : '≥'} k2 = ${pc(k2)}`, c3 === 'bad' ? 'Un défaut externe avec ce niveau de saturation ferait déclencher la zone à tort.' : c3 === 'warn' ? `Stable, mais avec une marge faible (${n(100 * (k2 - rs), 0)} points).` : `Marge de ${n(100 * (k2 - rs), 0)} points sur le défaut externe le plus sévère.`);
    const c4 = k2 >= ro ? 'bad' : k2 > ro - 0.05 ? 'warn' : 'ok';
    h += rule(c4, 'k2 sous le faisceau des défauts internes', `(1 − r) / (1 + r) = ${n(1 - r, 2)} / ${n(1 + r, 2)} = ${pc(ro)} ${k2 < ro ? '&gt;' : '≤'} k2 = ${pc(k2)}`, c4 === 'bad' ? 'Un défaut de barres avec ce soutirage ne serait pas éliminé par la zone.' : c4 === 'warn' ? 'Le défaut interne est vu, mais de justesse.' : 'Les défauts internes, même avec soutirage, restent au-dessus de la pente.');
    const c5 = kcz > lcz ? 'bad' : kcz > lcz * 0.9 ? 'warn' : 'ok', w5 = win(p.idcz, 'IDCZ>2');
    h += rule(c5 === 'bad' || w5[0] === 'bad' ? 'bad' : c5, 'Check zone : voir le plus petit défaut malgré le transit', `Icc min / (Icc min + 2·It) = ${n(p.icc, 1)} / (${n(p.icc, 1)} + 2 × ${n(p.itr, 1)}) = ${pc(lcz)} ${kcz < lcz ? '&gt;' : '≤'} kCZ = ${pc(kcz)}`, (c5 === 'bad' ? 'La check zone refuserait ce défaut : la barre ne serait pas déclenchée.' : c5 === 'warn' ? 'Juste suffisant : peu de marge.' : 'La check zone confirmera le plus petit défaut.') + ' ' + w5[1]);
    const c6 = k1 < 0.1 || p.id1 >= p.ilm ? 'warn' : 'ok';
    h += rule(c6, 'Alarme ID>1 / k1', `k1 = ${pc(k1)} (erreur normale d'un TC 10P : 10 %) · ID>1 = ${kA(p.id1)} ${p.id1 < p.ilm ? '&lt;' : '≥'} plus petit départ ${kA(p.ilm)} · ID>2 / 6 = ${kA(p.id2 / 6)}`, (k1 < 0.1 ? 'k1 sous 10 % : risque d\'alarmes intempestives par fort transit. ' : '') + (p.id1 >= p.ilm ? 'ID>1 trop haut : l\'ouverture du TC du plus petit départ ne serait pas signalée.' : 'L\'ouverture du TC du plus petit départ sera signalée.'));
    const c7 = k1 < kcz && kcz <= k2 && p.id1 < Math.min(p.id2, p.idcz) ? 'ok' : 'warn';
    h += rule(c7, 'Cohérence d\'ensemble', `k1 = ${pc(k1)} &lt; kCZ = ${pc(kcz)} ≤ k2 = ${pc(k2)} · ID>1 &lt; ID>2`, c7 === 'ok' ? 'L\'alarme est la plus sensible, la check zone plus large que les zones : l\'ordre habituel est respecté.' : 'Ordre inhabituel : vérifiez l\'intention de l\'étude de réglages.');
    q('#pe-ru').innerHTML = h;
    const xM = nice(Math.max(p.icc + 2 * p.itr, p.il * 3, 10) * 1.15), yM = nice(Math.max(p.icc, p.id2, p.idcz, p.il) * 1.3);
    chart(q('#pe-ch'), { xMax: xM, yMax: yM, zone: { id: p.id2, k: k2 }, cz: { id: p.idcz, k: kcz }, al: { id: p.id1, k: k1 },
      fans: [{ a: 0, b: rs, c: 'var(--mvt)' }, { a: ro, b: 1, c: 'var(--bad)' }],
      hl: [{ y: lo2, c: 'var(--mvt)', l: '1,2 × Icharge max' }, { y: hi2, c: 'var(--bad)', l: '0,8 × Icc min' }],
      pts: [{ x: p.icc, y: p.icc, c: 'var(--bad)', l: 'Plus petit défaut (zone)', dy: -8 }, { x: p.icc + 2 * p.itr, y: p.icc, c: 'var(--ink)', s: 'di', l: 'Plus petit défaut (check zone)', dy: 16 }, { x: p.il, y: p.il, c: 'var(--mvt)', s: 'sq', l: 'TC ouvert, départ le plus chargé', dy: -8 }] });
  };
  KS.forEach(([k, f]) => q('#pe-' + k).oninput = e => { p[k] = +e.target.value; q('#pe-' + k + '-o').textContent = f(p[k]); upd(); });
  q('#pe-rst').onclick = () => { p = { ...PE0 }; KS.forEach(([k, f]) => { q('#pe-' + k).value = p[k]; q('#pe-' + k + '-o').textContent = f(p[k]); }); upd(); };
  upd();
  return () => {};
};

/* ================= 3. Check zone ================= */
BB.cz = (host, open) => {
  css(); const E = BB.eng;
  const CASES = [
    ['Défaut externe sur L1, contact de sectionneur faux sur L3', { sc: 'ext', cpl: false, sat: 0, err: true, bar: { L1: 2, L2: 2, L3: 2, TR1: 1, L4: 2, TR2: 2 } }, 'none', 'L3 est réellement sur JDB2, mais son contact auxiliaire dit JDB1. Ses 3 kA, qui partent vers le défaut, sont comptés dans la zone JDB1 où rien ne les équilibre : la zone JDB1, pourtant saine, démarre. La check zone, qui ne regarde pas les sectionneurs, voit un bilan nul et la retient.'],
    ['Service normal, contact de sectionneur faux sur L3', { sc: 'charge', err: true }, 'none', 'En charge, la même erreur ne donne qu\'un petit Id dans les deux zones (alarme ID>1) et rien dans la check zone. C\'est la signature d\'une erreur d\'image.'],
    ['Défaut externe sur L1, TC de L1 saturé à 50 %', { sc: 'ext', sat: 50 }, 'none', 'Ici c\'est l\'inverse : la check zone, avec sa pente basse, démarrerait. La zone, avec sa pente haute, reste stable. Il faut les deux clés pour déclencher.'],
    ['Défaut sur JDB1', { sc: 'b1' }, 'b1', 'Vrai défaut : la zone JDB1 et la check zone démarrent ensemble, seule JDB1 est déclenchée.'],
    ['Défaut sur JDB1, contact de sectionneur faux sur L3', { sc: 'b1', err: true }, 'b1', 'Pendant un vrai défaut de barres, la check zone donne son accord : elle ne corrige pas une erreur de sélectivité. Elle protège contre le déclenchement d\'un poste sain, pas contre une image fausse pendant un vrai défaut.']
  ];
  const ST = d => d === 'trip' ? '<span class="bb-ko">démarre</span>' : d === 'alarm' ? '<span class="bb-wa">alarme</span>' : '<span class="bb-ok">stable</span>';
  const res = (r, exp) => { const t = r.tripped; if (!t.length) return exp === 'none' ? '<span class="bb-ok">rien ne déclenche</span>' : '<span class="bb-ko">défaut non éliminé</span>'; const bad = exp === 'none' || r.wrong.length; return `<span class="${bad ? 'bb-ko' : 'bb-ok'}">${E.lbl(t)}${exp === 'none' ? ' : à tort' : r.wrong.length ? ` (dont ${E.lbl(r.wrong)} à tort)` : ''}</span>`; };
  host.innerHTML = `<div class="card"><h2 class="bb-h">Le maillon faible des zones : l'image des sectionneurs</h2>
      <p>Dans un double jeu de barres, chaque départ appartient à la zone de la barre sur laquelle il est aiguillé. La protection reconstruit cette « image » du poste en lisant les <b>contacts auxiliaires des sectionneurs</b>, en permanence.</p>
      <ul><li>Chaque sectionneur remonte deux contacts, ouvert (89b) et fermé (89a). Par sécurité, un sectionneur est considéré <b>fermé dès qu'il n'est plus franchement ouvert</b> ; une incohérence entre les deux contacts déclenche une alarme de discordance.</li>
      <li>Pendant un transfert de barre, le départ est un instant raccordé aux deux barres : la protection fusionne alors les deux zones en une seule.</li>
      <li>Un contact grippé, un fil desserré, une boucle de câblage oubliée suffisent pour qu'un départ soit compté dans la mauvaise zone. Ses ampères deviennent alors un faux courant différentiel.</li></ul>
      <p class="key">Une erreur d'image peut, à elle seule, faire déclencher une barre saine. Il faut donc un deuxième avis qui ne dépende pas des sectionneurs.</p></div>
    <div class="simgrid" style="margin-top:16px"><div class="card"><h2 class="bb-h">La check zone : un deuxième avis indépendant</h2>
      <p>La check zone est une zone unique qui englobe <b>tout le poste</b>. Ses frontières sont les TC des départs, et seulement eux : ni le couplage, ni les sectionneurs. Qu'un départ soit sur JDB1 ou JDB2, il est toujours dedans. Son bilan ne dépend donc jamais de l'image.</p>
      <div class="calc">Id CZ = |Σ I de tous les départs| ; Ibias CZ = Σ |I de tous les départs|</div>
      <p>La règle de déclenchement devient : <b>zone ET check zone</b>. Les zones apportent la <b>sélectivité</b> (quelle barre ouvrir) et la <b>stabilité</b> (pente haute) ; la check zone apporte l'<b>indépendance</b> vis-à-vis des sectionneurs.</p>
      <p>Pourquoi indispensable : la protection de barres ouvre d'un coup la moitié du poste, ou tout le poste. Une seule information fausse (un contact de sectionneur) ne doit jamais suffire. Avec la check zone, il en faut deux de nature différente.</p>
      <p>Ce qu'elle ne fait pas : elle n'a aucune sélectivité (seule, elle ouvrirait tout le poste), et sa pente basse la rend moins stable sur défaut externe. Elle ne remplace pas la zone, elle la confirme.</p></div>
      <div class="card"><div class="lbl" style="margin-top:0">Logique de déclenchement</div><div class="scroll"><svg viewBox="0 0 420 230" width="420" height="230" role="img" aria-label="Logique ET entre chaque zone et la check zone" style="max-width:100%;height:auto">
        ${[['Zone JDB1 démarre', 30, 'var(--hvt)'], ['Check zone démarre', 105, 'var(--ink)'], ['Zone JDB2 démarre', 180, 'var(--mvt)']].map(([t, y, c]) => `<rect x="6" y="${y - 18}" width="150" height="36" rx="8" fill="none" stroke="${c}" stroke-width="2"/><text x="81" y="${y + 5}" text-anchor="middle" font-size="14" fill="var(--ink)">${t}</text>`).join('')}
        ${[[55, 'JDB1 et couplage'], [155, 'JDB2 et couplage']].map(([y, t]) => `<path d="M230,${y - 22} h22 a22,22 0 0 1 0,44 h-22 Z" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="248" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">ET</text><line x1="274" y1="${y}" x2="300" y2="${y}" stroke="var(--bad)" stroke-width="2"/><text x="304" y="${y - 4}" font-size="13" fill="var(--bad)" font-weight="600">déclenche</text><text x="304" y="${y + 13}" font-size="13" fill="var(--bad)">${t}</text>`).join('')}
        <path d="M156,30 H200 V43 H230" fill="none" stroke="var(--hvt)" stroke-width="2"/><path d="M156,105 H190 V67 H230 M190,105 V143 H230" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M156,180 H200 V167 H230" fill="none" stroke="var(--mvt)" stroke-width="2"/></svg></div>
        <p class="note">Selon le paramétrage, une alarme « défaut de circuit » prolongée peut aussi bloquer la zone concernée (onglet Alarme ID>1).</p></div></div>
    <div class="card" style="margin-top:16px"><h2 class="bb-h">Avec et sans check zone : cinq situations</h2><p>Les résultats sont calculés par le simulateur, avec les réglages de l'exemple (ID>2 = 2 kA, k2 = 65 %, IDCZ>2 = 2 kA, kCZ = 30 %).</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Situation</th><th>Zone JDB1</th><th>Zone JDB2</th><th>Check zone</th><th>Zones seules</th><th>Zone ET check zone</th><th></th></tr></thead><tbody>
      ${CASES.map(([t, pre, exp, why], i) => { const a = E.eval(pre), b = E.eval({ ...pre, czOff: true }); return `<tr><td><b>${t}</b><br><span class="note" style="margin:0">${why}</span></td><td>${ST(b.dec[1])}</td><td>${ST(b.dec[2])}</td><td>${ST(a.dec.cz)}</td><td>${res(b, exp)}</td><td>${res(a, exp)}</td><td><button type="button" class="btn ghost" data-o="${i}">Ouvrir</button></td></tr>`; }).join('')}
      </tbody></table></div><p class="note">« Ouvrir » charge la situation dans le simulateur, où vous pouvez aussi mettre la check zone hors service.</p></div>`;
  host.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (b) open(CASES[+b.dataset.o][1]); });
  return () => {};
};

/* ================= 4. Zone morte ================= */
const BY = 70, Y_CB = 122, Y_CT = 160, Y_SRC = 222;
const FD = { A: { x: 90, b: 1, t: 'Source A' }, L: { x: 190, b: 1, t: 'Ligne L' }, C: { x: 470, b: 2, t: 'Source C' }, D: { x: 560, b: 2, t: 'Source D' } };
const MORTE = {
  cpl1: { t: 'Couplage, un seul TC', ct: { K: [345] }, f: [322, BY], fing: {}, b1: 352, b2: 338,
    steps: [
      { t: '0 ms', h: 'Le défaut apparaît', fl: 'ALCD', z: { 1: 'start', 2: 'calm', cz: 'start' }, zi: ['voit tout le courant entrer : Id = Ibias', 'ses sources ressortent par le TC de couplage : bilan nul', 'voit tout le courant entrer'],
        p: 'Court-circuit entre le disjoncteur de couplage et son unique TC, placé côté JDB2. Pour la protection, ce point est dans la <b>zone JDB1</b>, car c\'est le TC qui fait frontière. JDB1 alimente directement le défaut ; JDB2 l\'alimente à travers le TC, donc ce courant « entre » dans la zone JDB1. La zone JDB2, elle, voit ses courants ressortir par le TC : elle reste stable.' },
      { t: '≈ 15 ms', h: 'La zone JDB1 déclenche', z: { 1: 'trip' }, p: 'Zone JDB1 <b>ET</b> check zone : ordre d\'ouverture des disjoncteurs aiguillés sur JDB1 (A, L) et du couplage.' },
      { t: '≈ 60 ms', h: 'JDB1 est ouverte… mais le défaut reste', cb: { A: 0, L: 0, K: 0 }, fl: 'CD', z: { 1: 'off' }, zi: ['hors tension', 'voit toujours ses courants ressortir par le TC de couplage : bilan nul', 'voit le défaut'],
        p: 'Les disjoncteurs de JDB1 et du couplage sont ouverts. Mais le défaut est <b>du côté JDB2</b> du disjoncteur ouvert : JDB2 l\'alimente toujours à travers le TC. Pour la zone JDB2, ce courant sort de la zone par le TC : bilan nul, elle ne bouge pas. Sans logique particulière, le défaut durerait jusqu\'aux secours, plusieurs centaines de millisecondes.' },
      { t: '≈ 65 ms', h: 'Le TC de couplage est exclu des calculs', ex: { K: 1 }, b2: 290, z: { 2: 'start' }, zi: [null, 'ses sources entrent, plus rien ne sort : Id = Ibias', null],
        p: 'La protection lit la position du disjoncteur de couplage (contacts 52a/52b). Dès qu\'il est vu ouvert, après une courte temporisation qui couvre l\'extinction de l\'arc, elle <b>force à zéro le courant de son TC</b>. La zone JDB2 s\'étend alors jusqu\'au disjoncteur : ses sources entrent, plus rien ne sort. Elle démarre, la check zone aussi.' },
      { t: '≈ 80 ms', h: 'La zone JDB2 déclenche', z: { 2: 'trip' }, p: 'Ordre d\'ouverture des disjoncteurs de JDB2.' },
      { t: '≈ 130 ms', h: 'Défaut éliminé', cb: { C: 0, D: 0 }, fl: '', z: { 2: 'off', cz: 'calm' }, clr: 1, zi: [null, 'hors tension', 'plus de courant'],
        p: 'Défaut éliminé en 130 ms environ, au lieu de plusieurs centaines. Les deux barres sont perdues : c\'était inévitable, le défaut touchait le couplage. Sans exclusion du TC, c\'est la <b>50BF du couplage</b> qui finit le travail : elle voit le courant persister dans son TC alors que le disjoncteur est ouvert et déclenche JDB2 au bout de sa temporisation, plus tard.' }] },
  cpl2: { t: 'Couplage, deux TC', ct: { K: [345, 272] }, f: [322, BY], fing: {}, b1: 352, b2: 265,
    steps: [
      { t: '0 ms', h: 'Le défaut apparaît dans la zone de chevauchement', fl: 'ALCD', z: { 1: 'start', 2: 'start', cz: 'start' }, zi: ['voit le défaut', 'voit le défaut', 'voit le défaut'],
        p: 'Un TC de chaque côté du disjoncteur. Chaque zone est limitée par le TC situé <b>du côté de l\'autre barre</b> : les deux zones se chevauchent sur le disjoncteur de couplage. Un défaut entre les deux TC est vu à la fois par la zone JDB1 et par la zone JDB2.' },
      { t: '≈ 15 ms', h: 'Les deux zones déclenchent ensemble', z: { 1: 'trip', 2: 'trip' }, p: 'Zone JDB1 ET check zone, zone JDB2 ET check zone : ordres d\'ouverture simultanés.' },
      { t: '≈ 60 ms', h: 'Défaut éliminé en un seul temps', cb: { A: 0, L: 0, K: 0, C: 0, D: 0 }, fl: '', z: { 1: 'off', 2: 'off', cz: 'calm' }, clr: 1, zi: ['hors tension', 'hors tension', 'plus de courant'],
        p: 'Pas de zone morte, pas d\'attente : le défaut est éliminé dès la première ouverture. Le prix : un TC de plus, et un défaut dans le couplage fait toujours perdre les deux barres. C\'est la disposition retenue quand on place des TC des deux côtés du disjoncteur.' }] },
  depl: { t: 'Départ, TC côté ligne', ct: { L: Y_CT, K: [345] }, f: [190, 141], fing: { L: Y_CT + 9 }, b1: 352, b2: 338, rem: 1,
    steps: [
      { t: '0 ms', h: 'Le défaut apparaît', fl: 'ACDB', z: { 1: 'start', 2: 'calm', cz: 'start' }, zi: ['voit le défaut : Id = Ibias', 'ses sources ressortent par le couplage : stable', 'voit le défaut'],
        p: 'Défaut entre le disjoncteur de la ligne L et son TC, placé <b>côté ligne</b>. Ce point est dans la zone JDB1, qui s\'étend jusqu\'au TC. JDB1 l\'alimente, JDB2 aussi par le couplage, et le <b>poste B</b>, à l\'autre bout de la ligne, aussi : ce courant-là traverse le TC de L en entrant dans la zone.' },
      { t: '≈ 15 ms', h: 'La zone JDB1 déclenche', z: { 1: 'trip' }, p: 'Ordre d\'ouverture des disjoncteurs de JDB1, dont celui de la ligne L, et du couplage.' },
      { t: '≈ 60 ms', h: 'JDB1 est ouverte… le poste B alimente toujours', cb: { A: 0, L: 0, K: 0 }, fl: 'B', z: { 1: 'start' }, zi: ['voit toujours le courant du poste B entrer par le TC de L, mais tous ses disjoncteurs sont déjà ouverts', 'séparée par le couplage ouvert : stable', 'voit le courant du poste B'],
        p: 'Le défaut est maintenant <b>du côté ligne</b> du disjoncteur ouvert : seul le poste B l\'alimente encore. La zone JDB1 voit ce courant, mais elle a déjà tout ouvert. La protection de distance du poste B voit ce défaut en bout de ligne, souvent au-delà de sa zone 1 : sans aide, elle déclencherait en zone 2, après 300 à 400 ms.' },
      { t: '≈ 65 ms', h: 'Télédéclenchement vers le poste B', td: 1, p: 'Remède : la protection de barres (ou la 50BF de la ligne, qui voit le courant persister disjoncteur ouvert) envoie un <b>ordre de télédéclenchement</b> au poste B par la téléaction de la ligne.' },
      { t: '≈ 110 ms', h: 'Défaut éliminé', cb: { B: 0 }, fl: '', td: 0, z: { 1: 'off', cz: 'calm' }, clr: 1, zi: ['hors tension', 'stable', 'plus de courant'], p: 'Transmission (10 à 20 ms) puis ouverture du disjoncteur du poste B (40 à 60 ms) : défaut éliminé.' }] },
  depb: { t: 'Départ, TC côté barres', ct: { L: 96, K: [345] }, f: [190, 109], fing: { L: 105 }, b1: 352, b2: 338, rem: 1,
    steps: [
      { t: '0 ms', h: 'Le défaut apparaît hors de la zone', fl: 'ACDB', z: { 1: 'calm', 2: 'calm', cz: 'calm' }, zi: ['le courant vers le défaut sort par le TC de L : bilan nul', 'stable', 'bilan nul : le défaut est au-delà du TC de L'],
        p: 'Défaut entre le TC de la ligne L, placé <b>côté barres</b>, et son disjoncteur. Ce point est <b>hors</b> de la zone JDB1 : le courant que les barres envoient vers le défaut sort de la zone par le TC de L. La 87BB ne bouge pas. C\'est la protection de la ligne qui voit un défaut juste devant elle.' },
      { t: '≈ 25 ms', h: 'La protection de ligne déclenche', lp: 1, p: 'Distance zone 1 ou différentielle de ligne : ouverture du disjoncteur de L et, par téléaction, de celui du poste B.' },
      { t: '≈ 70 ms', h: 'Ligne ouverte aux deux bouts… le défaut reste', cb: { L: 0, B: 0 }, lp: 0, fl: 'ACD', zi: ['le courant vers le défaut sort toujours par le TC de L : bilan nul', 'stable', 'bilan nul'],
        p: 'Le défaut est <b>du côté barres</b> du disjoncteur ouvert : JDB1, et JDB2 par le couplage, l\'alimentent toujours à travers le TC de L. Pour la 87BB, ce courant sort de la zone : rien ne se passe. C\'est la zone morte.' },
      { t: '≈ 75 ms', h: 'Le TC de la ligne est exclu des calculs', ex: { L: 1 }, fing: { L: Y_CB + 10 }, z: { 1: 'start', cz: 'start' }, zi: ['ses sources entrent, plus rien ne sort : Id = Ibias', 'stable (elle ressort par le couplage)', 'voit le défaut'],
        p: 'La protection voit le disjoncteur de L ouvert et <b>force à zéro le courant de son TC</b>. La zone JDB1 s\'étend jusqu\'au disjoncteur : ses sources entrent, plus rien ne sort. Elle démarre, la check zone aussi.' },
      { t: '≈ 90 ms', h: 'La zone JDB1 déclenche', z: { 1: 'trip' }, p: 'Ordre d\'ouverture des disjoncteurs de JDB1 et du couplage.' },
      { t: '≈ 140 ms', h: 'Défaut éliminé', cb: { A: 0, K: 0 }, fl: '', z: { 1: 'off', cz: 'calm' }, clr: 1, zi: ['hors tension', 'séparée par le couplage ouvert, reste en service', 'plus de courant'],
        p: 'JDB1 et le couplage s\'ouvrent : défaut éliminé vers 140 ms, et JDB2 reste en service. Sans cette logique, c\'est la <b>50BF de la ligne</b> (courant toujours présent alors que le disjoncteur est ouvert) qui aurait déclenché JDB1, plus tard.' }] }
};
function morteState(cs, i) {
  const s = { cb: { A: 1, L: 1, C: 1, D: 1, K: 1, B: 1 }, ex: {}, z: { 1: 'calm', 2: 'calm', cz: 'calm' }, fl: '', b2: cs.b2, fing: { ...cs.fing }, zi: ['', '', ''], td: 0, lp: 0, clr: 0 };
  for (let k = 0; k <= i; k++) { const p = cs.steps[k]; ['cb', 'ex', 'z', 'fing'].forEach(f => { if (p[f]) Object.assign(s[f], p[f]); }); ['fl', 'b2', 'td', 'lp', 'clr'].forEach(f => { if (p[f] !== undefined) s[f] = p[f]; }); if (p.zi) p.zi.forEach((v, j) => { if (v) s.zi[j] = v; }); }
  return s;
}
function morteSvg(cs, s) {
  const BG = '#0e2027', ZC = { 1: 'var(--hv)', 2: 'var(--mv)' };
  const live = { 1: s.cb.A || s.cb.L || (s.cb.K && (s.cb.C || s.cb.D)), 2: s.cb.C || s.cb.D || (s.cb.K && (s.cb.A || s.cb.L)) };
  const ln = (x1, y1, x2, y2, c, w = 2.4, d) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ''}/>`;
  const cb = (x, y, cl, c, lab, hor) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="${cl ? c : BG}" stroke="${c}" stroke-width="2.2"/>${lab ? `<text x="${hor ? x : x + 14}" y="${hor ? y - 14 : y + 5}" text-anchor="${hor ? 'middle' : 'start'}" font-size="12" fill="var(--bmut)">${lab}</text>` : ''}`;
  const ct = (x, y, exd, hor) => `<circle cx="${x}" cy="${y}" r="8" fill="${BG}" stroke="${exd ? 'var(--dead)' : 'var(--bink)'}" stroke-width="2.2"/>${exd ? `<path d="M${x - 6},${y - 6}L${x + 6},${y + 6}M${x + 6},${y - 6}L${x - 6},${y + 6}" stroke="var(--alarm)" stroke-width="2.2"/><text x="${hor ? x : x + 14}" y="${hor ? y + 24 : y + 4}" text-anchor="${hor ? 'middle' : 'start'}" font-size="12" fill="var(--alarm)">TC exclu</text>` : `<text x="${hor ? x : x + 14}" y="${hor ? y + 24 : y + 4}" text-anchor="${hor ? 'middle' : 'start'}" font-size="12" fill="var(--bmut)">TC</text>`}`;
  const zp = (x0, x1, fing) => { let d = `M${x0},46 L${x1},46 L${x1},94`; fing.sort((a, b) => b[0] - a[0]).forEach(([fx, dy]) => { if (fx < x0 || fx > x1) return; d += ` L${fx + 16},94 L${fx + 16},${dy} L${fx - 16},${dy} L${fx - 16},94`; }); return d + ` L${x0},94 Z`; };
  const zs = (k, d, x, anchor) => { const st = s.z[k], c = ZC[k]; const op = st === 'start' ? .26 : st === 'trip' ? .34 : st === 'off' ? 0 : .09; return `<path d="${d}" fill="${c}" fill-opacity="${op}" stroke="${st === 'off' ? 'var(--dead)' : c}" stroke-width="${st === 'start' || st === 'trip' ? 2.4 : 1.4}" stroke-dasharray="${st === 'start' || st === 'trip' ? '' : '5 4'}"/><text x="${x}" y="38" text-anchor="${anchor}" font-size="14" font-weight="700" fill="${st === 'off' ? 'var(--dead)' : c}">Zone JDB${k}${st === 'start' ? ' : démarre' : st === 'trip' ? ' : DÉCLENCHE' : st === 'off' ? ' : hors tension' : ''}</text>`; };
  const fi = id => { const f = FD[id], exd = s.ex[id]; return [f.x, exd ? Y_CB + 10 : (s.fing[id] || Y_CT + 9)]; };
  let h = `<svg viewBox="0 0 640 300" width="640" height="300" style="width:100%;max-width:920px;min-width:560px;height:auto;display:block;margin:0 auto" role="img" aria-label="Schéma du poste et des zones de protection">`;
  h += zs(1, zp(22, cs.b1, ['A', 'L'].map(fi)), 24, 'start') + zs(2, zp(s.b2, 618, ['C', 'D'].map(fi)), 616, 'end');
  h += ln(30, BY, 250, BY, live[1] ? ZC[1] : 'var(--dead)', 6) + ln(390, BY, 610, BY, live[2] ? ZC[2] : 'var(--dead)', 6);
  h += `<text x="30" y="${BY + 26}" font-size="14" font-weight="600" fill="var(--bink)">JDB1</text><text x="610" y="${BY + 26}" text-anchor="end" font-size="14" font-weight="600" fill="var(--bink)">JDB2</text>`;
  // couplage
  h += ln(250, BY, 290, BY, s.cb.K ? 'var(--bink)' : (live[1] ? ZC[1] : 'var(--dead)')) + ln(310, BY, 390, BY, s.cb.K ? 'var(--bink)' : (live[2] ? ZC[2] : 'var(--dead)')) + cb(300, BY, s.cb.K, 'var(--bink)', 'DJ couplage', 1);
  cs.ct.K && cs.ct.K.forEach(x => { h += ct(x, BY, s.ex.K && x === 345, 1); });
  // départs
  Object.entries(FD).forEach(([id, f]) => {
    const x = f.x, c = ZC[f.b], on = live[f.b] ? c : 'var(--dead)', yct = cs.ct[id] || Y_CT;
    h += ln(x, BY, x, Y_CB - 8, on) + cb(x, Y_CB, s.cb[id], on, id === 'L' ? 'DJ' : '');
    h += ln(x, Y_CB + 8, x, id === 'L' ? 254 : Y_SRC - 12, id === 'L' ? (s.cb.B ? 'var(--bink)' : s.cb.L ? on : 'var(--dead)') : on);
    if (id !== 'L' || !cs.ct.L) h += ct(x, Y_CT, s.ex[id]);
    if (id === 'L' && cs.ct.L) h += ct(x, yct, s.ex.L);
    if (id === 'L') h += cb(x, 262, s.cb.B, 'var(--bink)', '') + `<text x="${x + 16}" y="266" font-size="13" fill="var(--bmut)">disjoncteur du poste B</text><text x="${x + 16}" y="284" font-size="13" fill="var(--bmut)">(l'autre bout de la ligne)</text>`;
    else h += `<circle cx="${x}" cy="${Y_SRC}" r="12" fill="none" stroke="${on}" stroke-width="2"/><text x="${x}" y="${Y_SRC + 5}" text-anchor="middle" font-size="15" fill="${on}">~</text><text x="${x}" y="${Y_SRC + 34}" text-anchor="middle" font-size="13" fill="var(--bmut)">${f.t}</text>`;
  });
  h += `<text x="${FD.L.x - 14}" y="${Y_CT + 42}" text-anchor="end" font-size="13" fill="var(--bmut)">Ligne L</text>`;
  if (s.td) h += `<path d="M205,150 L205,236" stroke="var(--alarm)" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#bbm-a)"/><text x="214" y="200" font-size="13" font-weight="600" fill="var(--alarm)">télédéclenchement</text>`;
  if (s.lp) h += `<text x="214" y="${Y_CB + 26}" font-size="13" font-weight="600" fill="var(--alarm)">protection de ligne : déclenche</text>`;
  // courants vers le défaut
  const [fx, fy] = cs.f, P = {
    A: `M${FD.A.x},${Y_SRC - 12} L${FD.A.x},${BY} L${fx},${BY}${fy !== BY ? ` L${fx},${fy}` : ''}`,
    L: `M${FD.L.x},254 L${FD.L.x},${BY} L${fx},${BY}`,
    C: `M${FD.C.x},${Y_SRC - 12} L${FD.C.x},${BY} L${fx},${BY}${fy !== BY ? ` L${fx},${fy}` : ''}`,
    D: `M${FD.D.x},${Y_SRC - 12} L${FD.D.x},${BY} L${fx},${BY}${fy !== BY ? ` L${fx},${fy}` : ''}`,
    B: `M${FD.L.x},254 L${FD.L.x},${fy}` };
  h += `<defs><marker id="bbm-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10Z" fill="var(--alarm)"/></marker></defs>`;
  [...s.fl].forEach(k => { if (P[k]) h += `<path class="bb-flow" d="${P[k]}" fill="none" stroke="var(--alarm)" stroke-width="3" stroke-dasharray="7 11" opacity=".95"/>`; });
  h += s.clr ? `<path d="M${fx - 7},${fy - 12}L${fx + 3},${fy - 2}L${fx - 3},${fy + 1}L${fx + 7},${fy + 12}" fill="none" stroke="var(--dead)" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M${fx - 7},${fy - 12}L${fx + 3},${fy - 2}L${fx - 3},${fy + 1}L${fx + 7},${fy + 12}" fill="none" stroke="${BG}" stroke-width="8" stroke-linejoin="round"/><path d="M${fx - 7},${fy - 12}L${fx + 3},${fy - 2}L${fx - 3},${fy + 1}L${fx + 7},${fy + 12}" fill="none" stroke="var(--alarm)" stroke-width="3.4" stroke-linejoin="round"/>`;
  return h + '</svg>';
}
BB.morte = host => {
  css(); let cur = U.store.get('bb.mo', 'cpl1'), i = 0, tm = null, stopA = null; if (!MORTE[cur]) cur = 'cpl1';
  host.innerHTML = `<div class="card"><h2 class="bb-h">La zone morte : un défaut que personne ne voit</h2>
      <p>Une zone de protection s'arrête à ses <b>TC</b>, pas à ses disjoncteurs. Quand le TC et le disjoncteur ne sont pas au même endroit, il existe un petit tronçon entre les deux où un défaut est <b>vu par une zone mais éliminé par le disjoncteur d'une autre</b>. Une fois le « mauvais » disjoncteur ouvert, le défaut reste alimenté et plus aucune zone ne le voit comme interne : c'est la <b>zone morte</b>.</p>
      <p>Quatre cas typiques, à rejouer pas à pas. Les temps sont des ordres de grandeur pour un poste HTB (protection ≈ 15 ms, disjoncteur 40 à 60 ms).</p></div>
    <div class="board" style="margin-top:16px"><div class="bb-chips" id="mo-c" role="group" aria-label="Cas">${Object.entries(MORTE).map(([k, v]) => `<button type="button" data-c="${k}" aria-pressed="${k === cur}">${v.t}</button>`).join('')}</div>
      <div class="scroll" id="mo-svg" style="margin-top:8px"></div><p class="bb-sw">Glissez le schéma vers la gauche pour voir JDB2.</p><div class="bb-chips" id="mo-s" role="group" aria-label="Étapes"></div><div class="bb-step" id="mo-t" aria-live="polite"></div>
      <div class="scroll"><table class="bb-zt"><tbody id="mo-z"></tbody></table></div>
      <div class="bb-nav"><button type="button" class="btn ghost" id="mo-p">◀ Étape précédente</button><button type="button" class="btn" id="mo-n">Étape suivante ▶</button></div><div id="mo-bar"></div></div>
    <div class="card" style="margin-top:16px"><h2 class="bb-h">Ce qu'il faut retenir</h2><ul>
      <li><b>Un seul TC de couplage</b> : un défaut entre le disjoncteur et le TC est éliminé en deux temps. La zone du côté du TC ouvre d'abord, puis l'autre zone déclenche quand le TC est exclu (disjoncteur vu ouvert). À défaut, c'est la 50BF du couplage qui conclut.</li>
      <li><b>Deux TC encadrant le disjoncteur</b> : les zones se chevauchent, pas de zone morte, mais les deux barres déclenchent ensemble.</li>
      <li><b>TC de départ côté ligne</b> : après ouverture de la barre, l'autre bout de la ligne alimente encore le défaut. Il faut un <b>télédéclenchement</b> (ou attendre la zone 2 du poste d'en face).</li>
      <li><b>TC de départ côté barres</b> : la protection de ligne ouvre son disjoncteur, mais les barres alimentent encore le défaut. Il faut <b>exclure le TC</b> dès que le disjoncteur est ouvert (ou attendre la 50BF).</li>
      <li>Toutes ces logiques reposent sur la <b>position du disjoncteur</b> (52a/52b) lue par la protection : un contact de position faux crée lui aussi des déclenchements à tort ou des refus. On les vérifie en SAT, travée par travée.</li></ul></div>`;
  const q = s => host.querySelector(s);
  const anim = () => { if (stopA) stopA(); stopA = null; if (RM) return; let on = true, id; const t0 = U.clk.now(); const f = () => { if (!on || !host.isConnected) return; const t = (U.clk.now() - t0) / 1000; host.querySelectorAll('.bb-flow').forEach(p => p.setAttribute('stroke-dashoffset', String(-t * 36))); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); stopA = () => { on = false; cancelAnimationFrame(id); }; };
  const show = () => {
    const cs = MORTE[cur], s = morteState(cs, i), st = cs.steps[i];
    q('#mo-svg').innerHTML = morteSvg(cs, s);
    q('#mo-s').innerHTML = cs.steps.map((p, k) => `<button type="button" data-s="${k}" aria-pressed="${k === i}">${p.t}</button>`).join('');
    q('#mo-t').innerHTML = `<h3>${st.t} · ${st.h}</h3>${st.p}`;
    const lab = { calm: 'stable', start: 'démarre', trip: 'déclenche', off: 'hors tension' };
    q('#mo-z').innerHTML = [['Zone JDB1', 1], ['Zone JDB2', 2], ['Check zone', 'cz']].map(([l, k], j) => `<tr><td>${l}</td><td style="color:${s.z[k] === 'start' || s.z[k] === 'trip' ? '#ffd23f' : 'var(--bmut)'};font-weight:600;white-space:nowrap">${lab[s.z[k]]}</td><td>${s.zi[j] || ''}</td></tr>`).join('');
    q('#mo-p').disabled = i === 0; q('#mo-n').disabled = i === cs.steps.length - 1;
    anim();
  };
  const stopT = () => { if (tm) tm(); tm = null; };
  const go = (k, auto) => { stopT(); if (!host.isConnected) return; i = Math.max(0, Math.min(MORTE[cur].steps.length - 1, k)); show(); if (auto && i < MORTE[cur].steps.length - 1) tm = U.clk.after(RM ? 0 : 3600, () => go(i + 1, true)); };
  q('#mo-c').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cur = b.dataset.c; U.store.set('bb.mo', cur); host.querySelectorAll('#mo-c button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); U.clk.pause(false); go(0, true); };
  q('#mo-s').onclick = e => { const b = e.target.closest('[data-s]'); if (b) go(+b.dataset.s, false); };
  q('#mo-p').onclick = () => go(i - 1, false); q('#mo-n').onclick = () => go(i + 1, false);
  q('#mo-bar').append(U.clk.bar(() => go(0, true))); U.clk.pause(false);
  go(0, true);
  return () => { stopT(); if (stopA) stopA(); };
};

/* ================= 5. Alarme ID>1 ================= */
const AN = { none: 'Aucune anomalie', ct: 'TC de L1 ouvert', ratio: 'Rapport de TC faux sur TR1', img: 'Contact de sectionneur faux sur L3' };
const NORM = { TR1: 1.4, L1: -0.5, L2: -0.5, L3: -0.4, TR2: 1.0, L4: -1.0 }, FLT = { TR1: 4, L1: -8, L2: 2.5, L3: 1.5, TR2: 1.0, L4: -1.0 };
function alZones(an, I) {
  const m = { ...I }; if (an === 'ct') m.L1 = 0; if (an === 'ratio') m.TR1 = I.TR1 / 2;
  const z1 = ['TR1', 'L1', 'L2', 'L3'].filter(k => !(an === 'img' && k === 'L3')), z2 = ['TR2', 'L4', ...(an === 'img' ? ['L3'] : [])], all = Object.keys(m);
  const pt = ks => ({ x: ks.reduce((a, k) => a + Math.abs(m[k]), 0), y: Math.abs(ks.reduce((a, k) => a + m[k], 0)) });
  return { z1: pt(z1), z2: pt(z2), cz: pt(all), m };
}
BB.alarme = host => {
  css(); const R = R0; const st = { an: 'none', blk: false, T: 5, acc: 0, al: false, fl: null, last: U.clk.now() };
  host.innerHTML = `<div class="card"><h2 class="bb-h">La courbe d'alarme ID>1 : un détecteur d'anomalies de mesure</h2><div class="bb-3">
      <div><b>Ce qu'elle surveille</b><p>En service normal, Id est quasi nul dans chaque zone. Un Id <b>permanent</b>, même petit, n'est pas un court-circuit : un court-circuit est énorme, ou éliminé en moins d'une seconde. C'est presque toujours un <b>défaut du circuit de mesure</b>.</p></div>
      <div><b>Les coupables habituels</b><p>Secondaire de TC ouvert (bornier d'essai resté ouvert, fil desserré), shunt oublié, rapport de TC mal paramétré, polarité inversée, contact de sectionneur faux (image), unité de travée hors service.</p></div>
      <div><b>Pourquoi c'est grave</b><p>Le faux Id est proportionnel au courant. Invisible en charge, il devient un <b>déclenchement à tort</b> au prochain défaut externe. L'alarme laisse le temps d'intervenir avant.</p></div></div>
      <div class="calc">Alarme « défaut de circuit » si Id &gt; ID>1 <b>et</b> Id &gt; k1 × Ibias pendant plus que t ID>1 (zone ou check zone)</div>
      <p>La forme de la courbe a un sens : un seuil bas (ID>1) pour voir un petit départ dont le TC s'ouvre, et une pente <b>k1 de 10 %</b> pour ignorer les erreurs normales des TC lors des forts transits. La temporisation (quelques secondes) laisse passer les défauts externes : pendant leurs 100 ms, le point passe souvent au-dessus de la courbe, sans que ce soit une anomalie.</p></div>
    <div class="simgrid" style="margin-top:16px"><div class="stack16"><div class="card"><div class="fig" style="min-height:340px"><svg id="al-ch" class="bbc" role="img" aria-label="Points des zones et de la check zone par rapport aux courbes"></svg></div>${legend([...LEG_STD, ['var(--hvt)', 'Zone JDB1', 'p'], ['var(--mvt)', 'Zone JDB2', 's'], ['var(--ink)', 'Check zone', 'p']])}</div><div id="al-v" aria-live="polite"></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">1. Créez une anomalie</div><div class="bb-cas" id="al-an">${Object.entries(AN).map(([k, l]) => `<button type="button" class="btn ghost" data-k="${k}" aria-pressed="${k === 'none'}">${l}</button>`).join('')}</div>
        <div class="lbl">2. Réglez l'action de l'alarme</div>${U.seg('al-blk', [['0', 'Alarme seule'], ['1', 'Alarme + blocage de la zone']], '0', 'Action')}
        ${U.range('al-t', 'Temporisation t ID>1', 1, 10, 0.5, st.T, n(st.T) + ' s')}
        <div class="lbl">Temporisation en cours</div><div class="bb-tim"><i id="al-bar"></i></div><p class="note" id="al-tt">0,0 s</p>
        <div class="bb-leds"><div class="bb-led" id="al-l1" style="--c:var(--warn)"><i></i>Défaut circuit TC (ID>1)</div><div class="bb-led" id="al-l2" style="--c:var(--warn)"><i></i>Zone JDB1 bloquée</div><div class="bb-led" id="al-l3" style="--c:var(--bad)"><i></i>Déclenchement JDB1</div></div>
        <div class="lbl">3. Provoquez un défaut externe</div><button type="button" class="btn" id="al-f">Défaut sur la ligne L1 (éliminé en 100 ms par sa protection)</button>
        <button type="button" class="btn ghost" id="al-r" style="margin-top:8px">Acquitter et réarmer</button><div id="al-bar2"></div></div></div>
    <div class="card" style="margin-top:16px"><h2 class="bb-h">Méthode quand l'alarme apparaît</h2><ol class="bb-ck">
      <li><b>Lire les Id</b> de chaque zone et de la check zone sur l'unité centrale.</li>
      <li><b>Comparer</b> : un Id dans une zone <b>et</b> dans la check zone désigne un problème de TC (ouvert, rapport, polarité) sur un départ de cette zone. Un Id dans <b>deux zones</b>, de même valeur, et rien dans la check zone, désigne un problème d'<b>image</b> (sectionneur).</li>
      <li><b>Lire les courants de chaque travée</b> sur les unités de travée et les comparer à une autre mesure (SCADA, compteur, protection de ligne) : celle qui est nulle ou incohérente est la coupable.</li>
      <li>Pour une image : comparer les positions des sectionneurs vues par la protection et l'état réel sur le terrain.</li>
      <li><b>Sécurité</b> : ne jamais ouvrir un circuit secondaire de TC en charge. Court-circuiter d'abord au bornier d'essai.</li></ol>
      <h3 style="margin:14px 0 6px">Alarme seule ou alarme avec blocage ?</h3>
      <p><b>Alarme seule</b> : la barre reste protégée par la 87BB, mais un défaut externe peut provoquer un déclenchement à tort tant que l'anomalie n'est pas corrigée. <b>Alarme et blocage</b> : plus de déclenchement à tort, mais la barre n'est plus protégée que par les secours (50BF, zones 2 des postes voisins) tant que le blocage dure. C'est un choix d'exploitant, écrit dans le plan de protection. Dans les deux cas, l'alarme appelle une intervention rapide.</p></div>`;
  const q = s => host.querySelector(s), svg = q('#al-ch');
  const draw = () => {
    const Z = alZones(st.an, st.fl ? FLT : NORM), fault = !!st.fl, xM = fault ? 20 : 6, yM = fault ? 12 : 1.5;
    const pts = [{ ...Z.cz, c: 'var(--ink)', l: 'Check zone', dy: 16, s: 'di' }, { ...Z.z1, c: 'var(--hvt)', l: 'Zone JDB1', ray: true, dy: -6 }];
    if (st.an === 'img') pts.push({ ...Z.z2, c: 'var(--mvt)', s: 'sq', l: 'Zone JDB2', dy: 4 });
    chart(svg, { xMax: xM, yMax: yM, reg: true, zone: { id: R.id2, k: R.k2 }, cz: { id: R.idcz, k: R.kcz }, al: { id: R.id1, k: R.k1 }, pts });
    const aCond = above(Z.z1, R.id1, R.k1) || above(Z.z2, R.id1, R.k1) || above(Z.cz, R.id1, R.k1);
    let cls, t, sub;
    if (fault) { const tr = st.fl.trip; cls = tr ? 'bad' : 'ok'; t = tr ? 'JDB1 déclenche à tort sur un défaut externe' : st.fl.blk ? 'Zone bloquée : pas de déclenchement à tort' : 'Stable pendant le défaut externe';
      sub = (st.an === 'ct' ? `Le TC de L1 ne voit plus les ${n(8, 0)} kA qui partent vers le défaut : pour la zone JDB1 comme pour la check zone, tout le courant « entre » sans ressortir (rapport 100 %). ` : st.an === 'ratio' ? 'TR1 est vu deux fois plus faible : Id = 2 kA, mais rapport 14 %, sous la pente k2. Pas de déclenchement cette fois, mais la marge de stabilité a fondu : un défaut plus violent ou un TC qui sature, et la zone démarre. ' : st.an === 'img' ? 'Les 1,5 kA de L3 sont comptés dans la mauvaise zone : 1,5 kA de Id dans chacune. Rien ne déclenche ici, mais avec une source plus forte sur L3, la zone JDB2 (saine) démarrerait : seule la check zone la retiendrait. ' : 'Sans anomalie, le défaut traverse le poste : Id reste nul. ') + (st.fl.blk ? 'L\'alarme avait mûri et bloqué la zone : le blocage a évité le déclenchement à tort.' : tr && st.al ? 'L\'alarme était là, mais en « alarme seule » elle n\'empêche rien.' : tr ? 'Le défaut est arrivé avant la fin de la temporisation : l\'alarme n\'a pas eu le temps d\'agir. Plus la temporisation est courte, plus vite l\'anomalie est signalée, mais elle doit rester plus longue que les défauts externes.' : ''); }
    else if (st.an === 'none') { cls = 'ok'; t = 'Service normal : tous les points sont collés à l\'axe'; sub = 'Choisissez une anomalie pour voir le point de zone monter dans la région d\'alarme.'; }
    else { cls = 'warn'; t = st.al ? `Alarme « défaut de circuit »${st.blk ? ' et zone JDB1 bloquée' : ''}` : 'Point dans la région d\'alarme : la temporisation tourne'; sub = st.an === 'ct' ? `Les 0,5 kA de L1 disparaissent du bilan : Id = 0,5 kA dans la zone JDB1 et dans la check zone. Signature d'un problème de TC sur un départ de JDB1.` : st.an === 'ratio' ? 'TR1 est vu à moitié : Id = 0,7 kA dans la zone et dans la check zone. Même signature qu\'un TC ouvert : c\'est la lecture des courants de travée qui désigne TR1.' : 'L3 est compté sur JDB2 : Id = 0,4 kA dans la zone JDB1 et 0,4 kA dans la zone JDB2, rien dans la check zone. Signature d\'une erreur d\'image.'; if (!aCond) { cls = 'ok'; t = 'Sous la courbe d\'alarme'; } }
    q('#al-v').innerHTML = `<div class="verdict ${cls}">${t}<small>${sub}</small></div>`;
    q('#al-l1').classList.toggle('on', st.al); q('#al-l2').classList.toggle('on', st.al && st.blk); q('#al-l3').classList.toggle('on', !!(st.fl && st.fl.trip));
    return aCond;
  };
  let raf = 0, dead = false;
  const tick = () => { if (dead || !host.isConnected) return; const now = U.clk.now(), dt = (now - st.last) / 1000; st.last = now;
    if (!st.fl) { const Z = alZones(st.an, NORM), a = above(Z.z1, R.id1, R.k1) || above(Z.z2, R.id1, R.k1) || above(Z.cz, R.id1, R.k1); if (a && !st.al) { st.acc += dt; if (st.acc >= st.T) { st.acc = st.T; st.al = true; draw(); } } else if (!a) st.acc = 0; }
    q('#al-bar').style.width = (100 * Math.min(1, st.acc / st.T)) + '%'; q('#al-tt').textContent = `${n(st.acc)} s sur ${n(st.T)} s${st.al ? ' : alarme émise' : ''}`;
    raf = requestAnimationFrame(tick); };
  q('#al-an').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; st.an = b.dataset.k; st.acc = 0; st.al = false; st.fl = null; host.querySelectorAll('#al-an button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); draw(); };
  U.onSeg(host, 'al-blk', v => { st.blk = v === '1'; draw(); });
  q('#al-t').oninput = e => { st.T = +e.target.value; q('#al-t-o').textContent = n(st.T) + ' s'; if (st.acc >= st.T && !st.al && st.an !== 'none') st.al = true; draw(); };
  let back = null;
  q('#al-f').onclick = () => { if (back) back(); const Z = alZones(st.an, FLT), blk = st.al && st.blk; const zS = above(Z.z1, R.id2, R.k2) || above(Z.z2, R.id2, R.k2), cS = above(Z.cz, R.idcz, R.kcz);
    st.fl = { trip: zS && cS && !blk, blk: blk && zS && cS }; draw(); back = U.clk.after(RM ? 4000 : 4500, () => { st.fl = null; back = null; st.last = U.clk.now(); draw(); }); };
  q('#al-r').onclick = () => { if (back) back(); back = null; st.fl = null; st.al = false; st.acc = 0; draw(); };
  q('#al-bar2').append(U.clk.bar(null)); U.clk.pause(false);
  draw(); raf = requestAnimationFrame(tick);
  return () => { dead = true; cancelAnimationFrame(raf); if (back) back(); };
};

/* ================= 6. Essais à la CMC 356 ================= */
const ES0 = { id1: 250, k1: 10, id2: 2000, k2: 65, idcz: 2000, kcz: 30, tal: 5, pa: 2000, sa: 1, pb: 2000, sb: 1, tol: 10 };
BB.essais = host => {
  css(); let p = { ...ES0, ...U.store.get('bb.es', {}) }; const M = U.store.get('bb.esm', {});
  const fld = (id, lab, v, unit, step = 1) => `<label class="ctl" for="es-${id}"><span>${lab}${unit ? ` (${unit})` : ''}</span><input type="number" id="es-${id}" value="${v}" step="${step}" min="0" inputmode="decimal"></label>`;
  host.innerHTML = `<div class="card"><h2 class="bb-h">Tester une protection de barres déjà réglée</h2>
      <p>Une seule injection dans une travée donne toujours Id = Ibias : le point se déplace sur la diagonale, on ne mesure que les <b>seuils</b>. Pour placer un point sous la diagonale, il faut un courant qui entre et un courant qui sort : <b>deux travées, deux courants en opposition (180°)</b>.</p>
      <div class="calc">Travée A : I<sub>A</sub> à 0° ; travée B : I<sub>B</sub> à 180°<br>Id = I<sub>A</sub> − I<sub>B</sub> ; Ibias = I<sub>A</sub> + I<sub>B</sub><br>À Ibias = B constant, le point monte verticalement : I<sub>A</sub> = B(1 + k)/2 et I<sub>B</sub> = B(1 − k)/2 au moment où Id/Ibias = k</div>
      <p class="key">On garde Ibias constant pour traverser la caractéristique à une abscisse connue : la pente se lit directement, k = Id mesuré / B.</p>
      <ul><li><b>Pente k2 des zones</b> : les deux travées sur la <b>même barre</b>. La check zone voit les mêmes courants, mais sa pente kCZ est plus basse : elle a déjà démarré, c'est la zone qui décide. On mesure k2.</li>
      <li><b>Pente kCZ de la check zone</b> : les deux travées sur des <b>barres différentes</b>. Chaque zone ne voit qu'un courant (rapport 100 %, elle démarre dès que son courant dépasse ID>2) ; seule la check zone voit les deux. C'est elle qui décide : on mesure kCZ.</li>
      <li><b>Alarme ID>1 / k1</b> : même montage que k2, mais à un Ibias assez bas pour que Id reste sous ID>2 ; on observe le contact d'alarme au bout de sa temporisation.</li></ul></div>
    <div class="simgrid" style="margin-top:16px"><div class="stack16"><div class="card"><div class="fig" style="min-height:360px"><svg id="es-ch" class="bbc" role="img" aria-label="Points d'essai sur les caractéristiques"></svg></div>${legend([...LEG_STD, ['var(--hvt)', 'Point d\'essai k2', 'p'], ['var(--ink)', 'Point d\'essai kCZ', 'p'], ['var(--warn)', 'Point d\'essai k1', 'p']])}<p class="note">Les traits pointillés verticaux sont les rampes : on part du point équilibré (Id = 0) et on monte à Ibias constant.</p></div>
        <div class="card"><div class="lbl" style="margin-top:0">Plan d'essai calculé</div><div id="es-out"></div></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">Réglages lus dans la protection (valeurs primaires)</div><div class="bb-g2">
        ${fld('id1', 'ID>1', p.id1, 'A')}${fld('k1', 'k1', p.k1, '%')}${fld('id2', 'ID>2', p.id2, 'A')}${fld('k2', 'k2', p.k2, '%')}${fld('idcz', 'IDCZ>2', p.idcz, 'A')}${fld('kcz', 'kCZ', p.kcz, '%')}${fld('tal', 't ID>1', p.tal, 's', 0.1)}</div>
        <div class="lbl">Rapports des TC des deux travées d'essai</div><div class="bb-g2">${fld('pa', 'Travée A : primaire', p.pa, 'A')}${fld('sa', 'Travée A : secondaire', p.sa, 'A')}${fld('pb', 'Travée B : primaire', p.pb, 'A')}${fld('sb', 'Travée B : secondaire', p.sb, 'A')}</div>
        ${fld('tol', 'Tolérance d\'acceptation', p.tol, '%')}<p class="note">Remplacez la tolérance par celle du manuel constructeur ou du cahier de recette.</p>
        <button type="button" class="btn ghost" id="es-rst">Revenir à l'exemple</button></div></div>
    <div class="card" style="margin-top:16px"><h2 class="bb-h">Avant d'injecter</h2><ol class="bb-ck">
      <li><b>Consignation et autorisation de travail</b> : une 87BB ouvre une barre entière. Ouvrir les <b>borniers d'essai de déclenchement</b> de toutes les travées concernées (couplage compris), et les circuits d'intertrip et de 50BF vers les autres protections.</li>
      <li><b>Circuits de courant</b> : court-circuiter les secondaires des TC au bornier d'essai avant de l'ouvrir, puis injecter côté protection. Jamais de secondaire de TC ouvert en charge.</li>
      <li><b>Unités de travée</b> en mode test si la protection le prévoit ; affecter le signal de déclenchement de barre à un contact de test, ou surveiller le contact de déclenchement de la travée.</li>
      <li><b>Image du poste</b> : simuler les contacts 89a/89b des sectionneurs d'aiguillage sur les entrées des unités de travée (sorties binaires de la CMC ou bornier de simulation) pour mettre les travées A et B sur la barre voulue. Vérifier l'image sur l'unité centrale avant chaque essai.</li>
      <li><b>Câblage CMC 356</b> : IL1 vers la phase A de l'unité de travée A, IL2 vers la phase A de l'unité de travée B, retour commun N. Angles : IL1 à 0°, IL2 à 180°. Entrées binaires : BI1 = déclenchement JDB1, BI2 = déclenchement JDB2, BI3 = alarme « défaut de circuit ». Refaire ensuite pour les phases B et C, et pour l'autre barre.</li></ol>
      <h3 style="margin:14px 0 6px">Le piège de l'alarme ID>1 pendant les rampes</h3>
      <p>En montant vers le déclenchement, Id franchit la courbe d'alarme bien avant la courbe des zones. Si la rampe dure plus que t ID>1, l'alarme « défaut de circuit » tombe et, si la protection est paramétrée en blocage, la zone se bloque : <b>le déclenchement n'arrive jamais</b> et l'essai semble faux.</p>
      <p>Sans toucher aux réglages : utiliser une <b>rampe par impulsions</b> (module Pulse Ramping de Test Universe : chaque palier dure quelques centaines de millisecondes, avec retour à l'état équilibré entre deux paliers), ou une rampe rapide dont la durée totale reste sous t ID>1. La notice constructeur propose aussi, en mise en service, d'allonger provisoirement la temporisation d'alarme : à remettre impérativement à sa valeur ensuite, et à tracer dans le PV.</p>
      <h3 style="margin:14px 0 6px">Avec Test Universe</h3>
      <ul><li><b>QuickCMC</b> : pour les seuils, la stabilité et l'image (vérification manuelle des points).</li><li><b>Ramping / Pulse Ramping</b> : deux signaux rampés en sens opposés (I<sub>A</sub> monte, I<sub>B</sub> descend du même pas), arrêt sur l'entrée binaire de déclenchement. Le pas conseillé ci-dessous donne une résolution de 1 % de Ibias.</li><li><b>State Sequencer</b> : pour la temporisation d'alarme (état équilibré, puis saut à 2 × ID>1 en une travée, mesure du temps jusqu'à BI3).</li><li>Les modules dédiés au différentiel peuvent balayer la caractéristique automatiquement, à condition d'y définir Ibias comme la somme des modules des courants. Vérifiez ce que permet votre licence.</li></ul></div>`;
  const q = s => host.querySelector(s);
  const KEYS = ['id1', 'k1', 'id2', 'k2', 'idcz', 'kcz', 'tal', 'pa', 'sa', 'pb', 'sb', 'tol'];
  const sec = (I, side) => I * (side === 'a' ? p.sa / p.pa : p.sb / p.pb);
  const A1 = v => n(v, v < 10 ? 3 : 2);
  const warnC = v => v > 32 ? ' <span class="bb-ko">au-delà des 32 A d\'une sortie</span>' : v > 25 ? ' <span class="bb-wa">fort courant : injection brève</span>' : '';
  const mres = (key, exp, kind, extra) => { const v = M[key] || {}; return `<div class="bb-mres">${kind === 'slope' ? `<label class="ctl"><span>I<sub>A</sub> mesuré (A sec.)</span><input type="number" step="0.001" data-m="${key}.a" value="${v.a ?? ''}" inputmode="decimal"></label><label class="ctl"><span>I<sub>B</sub> mesuré (A sec.)</span><input type="number" step="0.001" data-m="${key}.b" value="${v.b ?? ''}" inputmode="decimal"></label>` : `<label class="ctl"><span>${kind === 'time' ? 'Temps mesuré (s)' : 'I mesuré (A sec.)'}</span><input type="number" step="0.001" data-m="${key}.a" value="${v.a ?? ''}" inputmode="decimal"></label>`}<div class="ctl" id="mr-${key.replace('.', '-')}" style="align-self:center">${extra || ''}</div></div>`; };
  const evalM = (key, exp, kind) => { const v = M[key] || {}, el = q('#mr-' + key); if (!el) return; if (v.a == null || v.a === '' || (kind === 'slope' && (v.b == null || v.b === ''))) { el.innerHTML = '<span class="note" style="margin:0">Saisissez la mesure.</span>'; return; }
    let meas, lab;
    if (kind === 'slope') { const ia = +v.a * p.pa / p.sa, ib = +v.b * p.pb / p.sb, id = ia - ib, ib2 = ia + ib; meas = ib2 > 0 ? id / ib2 : 0; lab = `Id = ${n(id, 0)} A, Ibias = ${n(ib2, 0)} A → k mesurée = <b>${pc(meas)}</b>`; }
    else if (kind === 'time') { meas = +v.a; lab = `t = <b>${n(meas, 2)} s</b>`; }
    else { meas = +v.a * p.pa / p.sa; lab = `I primaire = <b>${n(meas, 0)} A</b>`; }
    const e = exp ? (meas - exp) / exp * 100 : 0, ok = Math.abs(e) <= p.tol;
    el.innerHTML = `<span>${lab}<br>écart ${e >= 0 ? '+' : ''}${n(e, 1)} % : <span class="${ok ? 'bb-ok' : 'bb-ko'}">${ok ? 'conforme' : 'hors tolérance'}</span></span>`; };
  let EXP = {};
  const upd = () => {
    U.store.set('bb.es', p); const opn = [...q('#es-out').querySelectorAll('details')].map(d => d.open);
    const k1 = p.k1 / 100, k2 = p.k2 / 100, kcz = p.kcz / 100, thr = Math.max(p.id2, p.idcz);
    const Bk2 = [1.5, 3].map(f => f * Math.max(p.id2 / k2, p.idcz / k2)), BczMin = Math.max(p.idcz / kcz, 2 * p.id2 / (1 + kcz)), Bcz = [1.3, 2].map(f => f * BczMin);
    const Bk1lo = p.id1 / k1, Bk1hi = Math.min(p.id2, p.idcz) / k1, Bk1 = Bk1lo * 2 < Bk1hi * 0.8 ? Bk1lo * 2 : (Bk1lo + Bk1hi) / 2;
    const pt = (B, k) => ({ a: B * (1 + k) / 2, b: B * (1 - k) / 2 });
    const rowS = (lab, B, k, key) => { const t = pt(B, k), sa = sec(t.a, 'a'), sb = sec(t.b, 'b'), s0a = sec(B / 2, 'a'), s0b = sec(B / 2, 'b'), st = 0.005 * B;
      return `<tr><td><b>${lab}</b><br>Ibias = ${n(B, 0)} A</td><td class="n">${A1(s0a)} / ${A1(s0b)}</td><td class="n">${A1(sa)}${warnC(sa)} / ${A1(sb)}</td><td class="n">${n(k * B, 0)} A</td><td class="n">${A1(sec(st, 'a'))} A</td></tr><tr><td colspan="5">${mres(key, k, 'slope')}</td></tr>`; };
    const tbl = (rows) => `<div class="scroll"><table><thead><tr><th>Point</th><th class="n">Départ équilibré I<sub>A</sub> / I<sub>B</sub> (A sec.)</th><th class="n">Au déclenchement I<sub>A</sub> / I<sub>B</sub> (A sec.)</th><th class="n">Id attendu</th><th class="n">Pas de rampe</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    let h = `<details class="bb-d" open><summary>1. Seuils ID>2 et IDCZ>2 : une seule travée</summary><p>Injection dans la travée A seule (I<sub>B</sub> = 0). Id = Ibias = I<sub>A</sub>. Déclenchement attendu à <b>${n(thr, 0)} A primaire = ${A1(sec(thr, 'a'))} A secondaire</b>, le plus grand des deux seuils (la zone et la check zone voient le même courant).</p>${p.id2 !== p.idcz ? `<p class="note">Les deux seuils diffèrent : pour mesurer aussi le plus petit (${n(Math.min(p.id2, p.idcz), 0)} A), observez séparément les signaux de démarrage de la zone et de la check zone (événements, enregistrement de perturbographie ou sorties de test).</p>` : ''}${mres('thr', thr, 'thr')}</details>`;
    h += `<details class="bb-d" open><summary>2. Pente k2 des zones : deux travées sur la même barre</summary><p>Ibias doit dépasser ID>2/k2 = ${n(p.id2 / k2, 0)} A pour être sur la partie en pente. Deux points :</p>${tbl(rowS('Point k2-1', Bk2[0], k2, 'k2a') + rowS('Point k2-2', Bk2[1], k2, 'k2b'))}<p class="note">Rampe : I<sub>A</sub> monte et I<sub>B</sub> descend du même pas, jusqu'au déclenchement. Id attendu = k2 × Ibias.</p></details>`;
    h += `<details class="bb-d" open><summary>3. Pente kCZ de la check zone : travée A sur JDB1, travée B sur JDB2</summary><p>Conditions : kCZ × Ibias &gt; IDCZ>2 et I<sub>A</sub> &gt; ID>2 au moment du déclenchement, soit Ibias &gt; ${n(BczMin, 0)} A. La barre de la travée A déclenche (et celle de B si I<sub>B</sub> dépasse aussi ID>2).</p>${tbl(rowS('Point kCZ-1', Bcz[0], kcz, 'cza') + rowS('Point kCZ-2', Bcz[1], kcz, 'czb'))}<p class="note"><b>Attention</b> : ici, dès l'état équilibré, chaque zone voit un courant seul (Id = Ibias, au-dessus de ID>2) : les deux zones ont déjà démarré, seule la check zone empêche le déclenchement, et l'alarme ID>1 de chaque zone court. Ne restez pas sur l'état équilibré : rampe par impulsions avec retour à zéro entre deux paliers, chaque palier nettement plus court que t ID>1.</p></details>`;
    h += `<details class="bb-d"><summary>4. Seuil d'alarme ID>1 : une seule travée</summary><p>Injection dans la travée A seule, par paliers tenus plus longtemps que t ID>1 (${n(p.tal, 1)} s), en restant sous ID>2. Alarme attendue à <b>${n(p.id1, 0)} A primaire = ${A1(sec(p.id1, 'a'))} A secondaire</b>.</p>${mres('id1', p.id1, 'thr')}</details>`;
    const okk1 = Bk1lo < Bk1hi, t1 = pt(Bk1, k1);
    h += `<details class="bb-d"><summary>5. Pente d'alarme k1 : deux travées sur la même barre</summary>${okk1 ? `<p>Ibias entre ID>1/k1 = ${n(Bk1lo, 0)} A et ID>2/k1 = ${n(Bk1hi, 0)} A (pour que Id reste sous ID>2). Point proposé : Ibias = ${n(Bk1, 0)} A. Alarme attendue pour Id = ${n(k1 * Bk1, 0)} A, soit I<sub>A</sub> = ${A1(sec(t1.a, 'a'))} A et I<sub>B</sub> = ${A1(sec(t1.b, 'b'))} A secondaires, au bout de t ID>1. Chaque palier doit durer plus que t ID>1.</p>${mres('k1', k1, 'slope')}` : '<p class="bb-ko">Avec ces réglages, aucun Ibias ne permet de dépasser k1 sans atteindre ID>2 : vérifiez les valeurs saisies.</p>'}</details>`;
    h += `<details class="bb-d"><summary>6. Temporisation d'alarme t ID>1</summary><p>State Sequencer : état 1 équilibré (ou nul), état 2 = travée A seule à 2 × ID>1 = ${n(2 * p.id1, 0)} A primaire (${A1(sec(2 * p.id1, 'a'))} A secondaire), toujours sous ID>2. Mesurer le temps jusqu'à l'alarme : attendu <b>${n(p.tal, 1)} s</b>.</p>${mres('tal', p.tal, 'time')}</details>`;
    h += `<details class="bb-d"><summary>7. Stabilité et sens des TC</summary><p>Deux travées sur la même barre, courants égaux et opposés, ${n(Math.min(2 * p.pa, 3 * p.id2), 0)} A primaire de chaque côté : <b>aucun déclenchement, aucune alarme</b>, et Id affiché ≈ 0 sur l'unité centrale. Puis les mêmes courants <b>en phase</b> : Id = 2 × I. Si c'est l'inverse, une polarité de TC (ou un paramètre de sens) est fausse.</p></details>`;
    q('#es-out').innerHTML = h; const dl = q('#es-out').querySelectorAll('details'); if (opn.length === dl.length) dl.forEach((d, i) => { d.open = opn[i]; });
    EXP = { thr: [thr, 'thr'], k2a: [k2, 'slope'], k2b: [k2, 'slope'], cza: [kcz, 'slope'], czb: [kcz, 'slope'], id1: [p.id1, 'thr'], k1: [k1, 'slope'], tal: [p.tal, 'time'] };
    Object.entries(EXP).forEach(([k, [e, kd]]) => evalM(k, e, kd));
    const xM = nice(Math.max(...Bk2, ...Bcz) * 1.12 / 1000), yM = nice(Math.max(k2 * Bk2[1], kcz * Bcz[1], thr) * 1.3 / 1000);
    const P = [...Bk2.map(B => ({ x: B / 1000, y: k2 * B / 1000, c: 'var(--hvt)' })), ...Bcz.map(B => ({ x: B / 1000, y: kcz * B / 1000, c: 'var(--ink)', s: 'di' })), ...(okk1 ? [{ x: Bk1 / 1000, y: k1 * Bk1 / 1000, c: 'var(--warn)', s: 'sq' }] : []), { x: thr / 1000, y: thr / 1000, c: 'var(--bad)', s: 'o', l: 'Seuil (une travée)' }];
    P[0].l = 'k2'; P[2].l = 'kCZ'; P[2].dy = 16;
    chart(q('#es-ch'), { xMax: xM, yMax: yM, zone: { id: p.id2 / 1000, k: k2 }, cz: { id: p.idcz / 1000, k: kcz }, al: { id: p.id1 / 1000, k: k1 }, pts: P,
      segs: [...Bk2.map(B => [B / 1000, 0, B / 1000, Math.min(1.15 * k2, 1) * B / 1000, 'var(--hvt)']), ...Bcz.map(B => [B / 1000, 0, B / 1000, Math.min(1.15 * kcz, 1) * B / 1000, 'var(--ink)'])] });
  };
  KEYS.forEach(k => q('#es-' + k).oninput = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (isFinite(v) && v > 0) { p[k] = v; upd(); } });
  q('#es-out').addEventListener('input', e => { const t = e.target.closest('[data-m]'); if (!t) return; const [k, f] = t.dataset.m.split('.'); M[k] = M[k] || {}; M[k][f] = t.value === '' ? '' : parseFloat(String(t.value).replace(',', '.')); U.store.set('bb.esm', M); if (EXP[k]) evalM(k, EXP[k][0], EXP[k][1]); });
  q('#es-rst').onclick = () => { p = { ...ES0 }; KEYS.forEach(k => { q('#es-' + k).value = p[k]; }); upd(); };
  upd();
  return () => {};
};
}
