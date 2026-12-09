/* Parcours « La HT de zéro à héros » : protections propres du transformateur (schémas animés, maquette 3D)
   et protections électriques du poste (dictionnaire ANSI / IEEE C37.2, transformateur, barres, lignes, départs). */
{
const HZ = window.HZ = window.HZ || {}; const V = HZ.V = HZ.V || {};
const H = HZ.VH; if (!H) throw new Error('heros-v.js manquant');
const { C, RM, n, esc, col, S, T, L, P, R, A, gnd, bolt, ctl, rng, seg, loop, $, read } = H;
const OIL = '#d9a441', GAS = '#e9eef0', RED = C.hv, YEL = C.al, GRN = C.lv;
const btn = (id, t, ghost) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-b="${id}">${t}</button>`;
const lampIn = (x, y, on, c, lab) => `<circle cx="${x}" cy="${y}" r="11" fill="${on ? col(c) : '#24373e'}" stroke="${col(c)}" stroke-width="2"/>${on ? `<circle cx="${x}" cy="${y}" r="18" fill="${col(c)}" fill-opacity=".18"/>` : ''}${T(x, y + 30, lab, { c: on ? c : 'mut', s: 12, w: 700 })}`;
const lamp = (x, y, on, c, lab, id) => `<g${id ? ` id="${id}"` : ''}>${lampIn(x, y, on, c, lab)}</g>`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const onB = (el, f) => el.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b && el.contains(b)) f(b.dataset.b, b); });
/* chronologie rejouable : draw(s) reçoit le temps écoulé depuis le dernier départ */
function timeline(el, draw) {
  let t0 = null, last = 0; const st = { restart() { t0 = null; if (RM) draw(30, 0.05); } };
  st.stop = loop((t, fin) => { if (fin) { draw(30, 0.05); return; } if (t0 === null) t0 = t; const dt = Math.min(0.05, Math.max(0, t - last)); last = t; draw(t - t0, dt); });
  return st;
}

/* ================= Relais Buchholz ================= */
V.buch = el => {
  el.innerHTML = S(560, 300, `
    <rect x="10" y="140" width="164" height="36" fill="${OIL}" fill-opacity=".5"/><g id="hz-rp"><rect x="386" y="128" width="164" height="36" fill="${OIL}" fill-opacity=".5"/></g>
    ${L(10, 140, 174, 140, 'mut', 3)}${L(10, 176, 174, 176, 'mut', 3)}${L(386, 128, 550, 128, 'mut', 3)}${L(386, 164, 550, 164, 'mut', 3)}
    ${T(92, 200, 'depuis la cuve', { c: 'mut', s: 13 })}${T(468, 188, 'vers le conservateur', { c: 'mut', s: 13 })}${A('M410,108 L530,100', 'mut', 1.5)}${T(470, 92, 'légère pente montante', { c: 'mut', s: 12 })}
    <clipPath id="hz-bcl"><rect x="172" y="72" width="216" height="156" rx="12"/></clipPath>
    <g clip-path="url(#hz-bcl)"><rect x="172" y="72" width="216" height="156" fill="${GAS}" fill-opacity=".22"/><rect id="hz-oil" x="172" y="72" width="216" height="156" fill="${OIL}" fill-opacity=".55"/></g>
    <rect x="170" y="70" width="220" height="160" rx="12" fill="none" stroke="${C.ink}" stroke-width="2.5"/>
    <rect x="190" y="86" width="180" height="128" rx="8" fill="none" stroke="${C.mut}" stroke-dasharray="5 4"/>${T(190, 248, 'hublot de contrôle (gaz visible)', { a: 'start', c: 'mut', s: 12 })}
    ${L(300, 70, 300, 50, 'ink', 3)}<rect x="290" y="40" width="20" height="10" rx="2" fill="${C.pn}" stroke="${C.ink}"/>${T(318, 40, 'robinet de prélèvement', { a: 'start', c: 'mut', s: 12 })}
    <text id="hz-gl" x="196" y="90" fill="${C.ink}" font-size="12" font-weight="700"></text>
    <g id="hz-bub"></g>
    ${L(205, 98, 232, 104, 'mut', 2)}<circle cx="205" cy="98" r="3" fill="${C.mut}"/><g id="hz-f1"></g>
    <rect x="252" y="96" width="30" height="12" rx="3" fill="${C.pn}" stroke="${C.mut}"/><g id="hz-k1"></g>${T(288, 106, 'contact alarme', { a: 'start', c: 'mut', s: 11 })}
    <g id="hz-f2"></g><rect x="300" y="208" width="30" height="12" rx="3" fill="${C.pn}" stroke="${C.mut}"/><g id="hz-k2"></g>
    <g id="hz-fl"></g>${T(362, 124, 'palette', { a: 'start', c: 'mut', s: 11 })}${T(336, 218, 'contact déclenchement', { a: 'start', c: 'mut', s: 11 })}
    ${lamp(440, 46, false, 'al', 'ALARME', 'hz-la')}${lamp(520, 46, false, 'hv', 'DÉCLENCHEMENT', 'hz-lt')}`, 'Coupe d\'un relais Buchholz') +
    ctl(seg('hz-bm', [['lent', 'Défaut lent : du gaz'], ['violent', 'Défaut violent : une vague d\'huile'], ['perte', 'Fuite d\'huile']], 'lent', 'Que se passe-t-il dans le transformateur ?') + btn('re', 'Rejouer')) + '<p class="hz-read"></p>';
  let mode = 'lent', bubs = [], acc = 0, al = false, tr = false;
  const lampSet = (id, on, c, lab, x) => { $(el, '#' + id).innerHTML = lampIn(x, 46, on, c, lab, id); };
  const draw = (s, dt) => {
    let G = 0, a = 0, gy = 72;
    if (mode === 'lent') { acc += dt; while (acc > 0.22 && s < 9) { acc -= 0.22; bubs.push({ x: 12, y: 150 + Math.random() * 20, r: 3 + Math.random() * 3 }); } G = clamp((s - 1.2) / 7, 0, 1); gy = 72 + G * 64; }
    if (mode === 'violent') { acc += dt; while (acc > 0.025 && s < 2.4) { acc -= 0.025; bubs.push({ x: 12, y: 144 + Math.random() * 28, r: 3, v: 1 }); } a = -36 * clamp((s - 0.5) / 0.35, 0, 1) * (s < 6 ? 1 : 1); }
    if (mode === 'perte') gy = 72 + clamp((s - 0.6) / 8, 0, 1) * 150;
    bubs = bubs.filter(b => { if (b.v) { b.x += 330 * dt; return b.x < 550; } if (b.x < 205) { b.x += 60 * dt; if (b.x > 180) b.y -= 25 * dt; return true; } b.y -= 38 * dt; b.x += 8 * dt; return b.y > gy + 4; });
    $(el, '#hz-bub').innerHTML = bubs.map(b => b.v ? `<line x1="${b.x - 10}" y1="${b.y}" x2="${b.x}" y2="${b.y}" stroke="${YEL}" stroke-width="2.5" stroke-linecap="round"/>` : `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="none" stroke="${GAS}" stroke-width="1.5"/>`).join('');
    const o = $(el, '#hz-oil'); o.setAttribute('y', gy); o.setAttribute('height', Math.max(0, 228 - gy));
    $(el, '#hz-rp').style.opacity = mode === 'perte' && s > 1 ? Math.max(0, 1 - (s - 1)) : 1;
    $(el, '#hz-gl').textContent = gy > 80 ? (mode === 'perte' ? 'air' : 'gaz') : '';
    const f1 = clamp(gy + 4, 100, 150); $(el, '#hz-f1').innerHTML = L(205, 98, 238, f1, 'ink', 2) + `<circle cx="240" cy="${f1}" r="13" fill="#cfd8db" stroke="${C.ink}"/>` + T(240, f1 + 4, 'F1', { s: 10, c: 'dk', w: 700 });
    const lowDrop = gy > 196, f2 = lowDrop ? 214 : 192; $(el, '#hz-f2').innerHTML = `<circle cx="300" cy="${f2}" r="13" fill="#cfd8db" stroke="${C.ink}"/>` + T(300, f2 + 4, 'F2', { s: 10, c: 'dk', w: 700 });
    $(el, '#hz-fl').innerHTML = `<g transform="rotate(${a} 352 128)"><rect x="348" y="128" width="8" height="58" rx="2" fill="#cfd8db" stroke="${C.ink}"/></g><circle cx="352" cy="128" r="4" fill="${C.ink}"/>`;
    const nal = f1 >= 120, ntr = a <= -25 || lowDrop;
    $(el, '#hz-k1').innerHTML = nal ? L(256, 102, 278, 102, 'al', 3) : L(256, 102, 276, 97, 'mut', 2);
    $(el, '#hz-k2').innerHTML = ntr ? L(304, 214, 326, 214, 'hv', 3) : L(304, 214, 324, 209, 'mut', 2);
    if (nal !== al) { al = nal; lampSet('hz-la', al, 'al', 'ALARME', 440); }
    if (ntr !== tr) { tr = ntr; lampSet('hz-lt', tr, 'hv', 'DÉCLENCHEMENT', 520); }
    const txt = mode === 'lent'
      ? (al ? '<b>Alarme.</b> Le gaz s\'est accumulé en haut du relais et a chassé l\'huile : le flotteur du haut (F1) est descendu et a fermé le contact d\'alarme. On n\'a pas déclenché : le défaut est lent, il faut <b>prélever le gaz et l\'analyser</b>.' : 'Un petit défaut (point chaud, petite décharge) décompose l\'huile : des <b>bulles</b> montent vers le conservateur et sont <b>piégées</b> en haut du relais.')
      : mode === 'violent' ? (tr ? '<b>Déclenchement.</b> L\'arc a vaporisé de l\'huile d\'un coup : la <b>vague d\'huile</b> pousse la palette, qui ferme le contact de déclenchement en quelques dixièmes de seconde. Les disjoncteurs HT et BT s\'ouvrent.' : 'Un arc violent dans la cuve (court-circuit entre spires) : le gaz se forme brutalement et chasse l\'huile vers le conservateur…')
      : (tr ? '<b>Déclenchement.</b> L\'huile a continué de baisser : le flotteur du bas (F2) est tombé à son tour. On isole le transformateur <b>avant</b> que les parties actives ne sortent de l\'huile.' : al ? '<b>Alarme</b> : le niveau baisse, le flotteur du haut (F1) descend. Si la fuite continue, le flotteur du bas suivra…' : 'Fuite d\'huile : le conservateur se vide, puis l\'huile quitte le relais par le haut.');
    read(el, txt);
  };
  const tl = timeline(el, draw);
  const reset = () => { bubs = []; acc = 0; tl.restart(); };
  window.U.onSeg(el, 'hz-bm', v => { mode = v; reset(); });
  onB(el, () => reset());
  return tl.stop;
};

/* ================= Que dit le gaz ? ================= */
V.gazbu = el => {
  const G = [
    ['#f2f2ee', 'Blanchâtre', 'Arc ou échauffement au contact du papier, du coton : l\'isolation des enroulements est touchée.'],
    ['#e8cf62', 'Jaunâtre', 'Le bois ou le carton isolant (presspan) brûle : cales, supports.'],
    ['#9aa3a6', 'Grisâtre', 'Défaut du circuit magnétique : tôles en court-circuit, point chaud dans le noyau.'],
    ['#2a2a2a', 'Noir', 'Arc franc dans l\'huile : l\'huile est décomposée par un arc électrique.'],
    ['none', 'Incolore, ne brûle pas', 'C\'est de l\'air : après un remplissage, une prise d\'air (joint, pompe). Pas un défaut d\'isolation, mais il faut trouver l\'entrée d\'air.']];
  el.innerHTML = S(560, 170, `
    <rect x="40" y="40" width="150" height="90" rx="10" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/><rect x="42" y="42" width="146" height="34" rx="9" fill="${GAS}" fill-opacity=".25" id="hz-gz"/><rect x="42" y="76" width="146" height="52" fill="${OIL}" fill-opacity=".55"/>${T(115, 150, 'relais Buchholz', { c: 'mut', s: 13 })}
    ${L(115, 40, 115, 22, 'ink', 3)}${L(115, 22, 250, 22, 'ink', 2)}<rect x="250" y="12" width="150" height="20" rx="8" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.5"/><rect x="254" y="15" width="0" height="14" rx="6" id="hz-sy" fill="${GAS}" fill-opacity=".6"/>${L(400, 22, 430, 22, 'ink', 4)}${T(325, 52, 'seringue de prélèvement', { c: 'mut', s: 13 })}
    ${A('M440,60 L500,60', 'mut', 1.5)}${T(470, 84, 'laboratoire', { c: 'mut', s: 13 })}${T(470, 102, 'chromatographie', { c: 'mut', s: 12 })}<rect x="440" y="110" width="60" height="36" rx="6" fill="${C.pn}" stroke="${C.mut}"/>${T(470, 133, 'H₂ C₂H₂…', { s: 12, c: 'al' })}`, 'Prélèvement et analyse du gaz d\'un relais Buchholz') +
    `<div class="hz-tiles">${G.map(([c, t], i) => `<button type="button" data-i="${i}"><span style="display:inline-block;width:34px;height:34px;border-radius:50%;background:${c === 'none' ? 'transparent' : c};border:2px ${c === 'none' ? 'dashed' : 'solid'} #86a0a7"></span><span>${t}</span></button>`).join('')}</div><p class="hz-read">Après une alarme gaz, on regarde la <b>couleur</b> du gaz par le hublot, on teste s\'il <b>brûle</b>, puis on le prélève pour le labo. Touchez une couleur.</p>`;
  $(el, '.hz-tiles').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; el.querySelectorAll('.hz-tiles button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const g = G[b.dataset.i];
    $(el, '#hz-gz').setAttribute('fill', g[0] === 'none' ? GAS : g[0]); $(el, '#hz-gz').setAttribute('fill-opacity', g[0] === 'none' ? '.12' : '.85'); $(el, '#hz-sy').setAttribute('width', 90); $(el, '#hz-sy').setAttribute('fill', g[0] === 'none' ? GAS : g[0]);
    read(el, `<b>${g[1]}</b> : ${g[2]} ${b.dataset.i < 4 ? 'Gaz <b>inflammable</b> : il vient d\'un défaut. ' : ''}Le laboratoire confirme en dosant chaque gaz (hydrogène, acétylène, méthane…) et l\'interprète, par exemple avec le triangle de Duval.`); };
};

/* ================= Soupape de surpression ================= */
V.soupape = el => {
  el.innerHTML = S(560, 300, `
    <rect x="20" y="150" width="250" height="130" fill="${OIL}" fill-opacity=".45"/>${L(20, 150, 105, 150, 'ink', 4)}${L(185, 150, 270, 150, 'ink', 4)}${T(145, 268, 'cuve (huile)', { c: 'mut', s: 13 })}
    <rect x="100" y="132" width="90" height="18" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.5"/>
    <g id="hz-dsk"></g>
    <path d="M92,132 V70 H198 V132" fill="none" stroke="${C.ink}" stroke-width="2.5"/>${T(145, 62, 'capot', { c: 'mut', s: 12 })}
    <path d="M198,96 H232 V150" fill="none" stroke="${C.mut}" stroke-width="2"/>${T(236, 112, 'déflecteur', { a: 'start', c: 'mut', s: 12 })}
    <g id="hz-jet"></g><g id="hz-flag"></g>${T(80, 30, 'drapeau', { c: 'mut', s: 12 })}
    <rect x="40" y="96" width="34" height="16" rx="3" fill="${C.pn}" stroke="${C.mut}"/><g id="hz-mk"></g>${T(57, 126, 'contact', { c: 'mut', s: 11 })}
    <rect x="300" y="40" width="240" height="160" rx="8" fill="${C.bg}" stroke="${C.mut}"/>${T(420, 30, 'pression dans la cuve', { c: 'mut', s: 13 })}
    ${L(300, 110, 540, 110, 'hv', 1.5, 'stroke-dasharray="6 4"')}${T(536, 104, 'seuil de tarage', { a: 'end', c: 'hv', s: 12 })}${L(300, 170, 540, 170, 'mut', 1, 'stroke-dasharray="2 4"')}${T(536, 186, 'pression normale', { a: 'end', c: 'mut', s: 11 })}
    <path id="hz-pc" d="" fill="none" stroke="${C.al}" stroke-width="2.5"/>
    ${lamp(470, 250, false, 'hv', 'DÉCLENCHEMENT', 'hz-lt')}`, 'Coupe d\'une soupape de surpression') +
    ctl(btn('arc', 'Arc interne violent') + btn('dil', 'Dilatation normale de l\'huile', true) + btn('rz', 'Réarmer le drapeau', true)) + '<p class="hz-read">La soupape est fermée par un <b>ressort</b> qui plaque un disque sur son siège. Choisissez une situation.</p>';
  let mode = null, flag = false, pts = [], trip = false;
  const pr = (s) => mode === 'arc' ? (s < 0.4 ? 0 : s < 1.2 ? (s - 0.4) / 0.8 * 1.15 : Math.max(0.05, 1.15 - (s - 1.2) * 0.9)) : mode === 'dil' ? 0.18 * Math.sin(s * 1.2) + 0.08 : 0;
  const draw = s => {
    const p = pr(s), open = mode === 'arc' && (p > 1 || (s > 0.9 && p > 0.75)), lift = open ? 16 : 0;
    if (mode === 'arc' && open) flag = true;
    $(el, '#hz-dsk').innerHTML = `<rect x="104" y="${120 - lift}" width="82" height="12" rx="3" fill="#cfd8db" stroke="${C.ink}"/>` + Array.from({ length: 5 }, (_, i) => `<path d="M${118 + i * 14},${120 - lift} l0,0" />`).join('') + P(`M145,${120 - lift} l-10,-8 l20,-8 l-20,-8 l20,-8 l-10,-${Math.max(4, 12 - lift)}`, 'mut', 2.5) + T(160, 92, 'ressort', { a: 'start', c: 'mut', s: 11 });
    $(el, '#hz-jet').innerHTML = open ? Array.from({ length: 7 }, (_, i) => `<circle cx="${205 + ((s * 140 + i * 20) % 30)}" cy="${100 + ((s * 220 + i * 25) % 50)}" r="4" fill="${OIL}"/>`).join('') : '';
    $(el, '#hz-flag').innerHTML = flag ? `<rect x="76" y="40" width="8" height="30" fill="${YEL}"/><rect x="84" y="40" width="22" height="12" fill="${YEL}"/>` : `<rect x="76" y="60" width="8" height="10" fill="${C.mut}"/>`;
    $(el, '#hz-mk').innerHTML = flag ? L(44, 104, 70, 104, 'hv', 3) : L(44, 104, 68, 99, 'mut', 2);
    if (flag !== trip) { trip = flag; $(el, '#hz-lt').innerHTML = lampIn(470, 250, trip, 'hv', 'DÉCLENCHEMENT', 'hz-lt'); }
    if (mode) { const x = 300 + clamp(s / 6, 0, 1) * 240; if (s < 6.05) pts.push([x, 170 - p * 52]); $(el, '#hz-pc').setAttribute('d', pts.length ? 'M' + pts.map(q => q.join(',')).join('L') : ''); }
    if (mode === 'arc') read(el, s < 0.9 ? 'L\'arc vaporise l\'huile : la <b>pression monte en quelques millisecondes</b> (ici ralenti), bien plus vite que le conservateur ne peut absorber.' : s < 2 ? '<b>La pression dépasse le tarage</b> : le disque se soulève, l\'huile s\'échappe, guidée par le déflecteur vers la fosse. Le drapeau sort et le contact <b>déclenche</b> le transformateur.' : 'La pression est retombée : le ressort <b>referme</b> la soupape tout seul, la cuve reste close. Le <b>drapeau reste levé</b> : il montre au rondier quelle soupape a fonctionné. On le réarme à la main après l\'expertise.');
    else if (mode === 'dil') read(el, 'Quand la charge varie, l\'huile se dilate ou se contracte <b>lentement</b> : le conservateur absorbe la variation, la pression reste bien sous le tarage. La soupape ne bouge pas.');
  };
  const tl = timeline(el, draw);
  onB(el, id => { if (id === 'rz') { flag = false; draw(99); read(el, 'Drapeau réarmé, contact ouvert : le transformateur peut être remis sous tension… après avoir trouvé la cause.'); return; } mode = id; pts = []; tl.restart(); });
  return tl.stop;
};

/* ================= Clapet de retenue d'huile ================= */
V.clapet = el => {
  el.innerHTML = S(560, 280, `
    <rect x="20" y="120" width="190" height="140" rx="6" fill="${OIL}" fill-opacity=".45" stroke="${C.ink}" stroke-width="2"/>${T(115, 250, 'cuve', { c: 'mut', s: 13 })}
    <rect x="400" y="20" width="150" height="70" rx="35" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/><clipPath id="hz-ccl"><rect x="401" y="21" width="148" height="68" rx="34"/></clipPath><g clip-path="url(#hz-ccl)"><rect id="hz-co" x="400" y="44" width="150" height="46" fill="${OIL}" fill-opacity=".55"/></g>${T(475, 110, 'conservateur', { c: 'mut', s: 13 })}
    <path d="M190,120 V96 H420 V90" fill="none" stroke="${C.mut}" stroke-width="16" stroke-linejoin="round"/><path d="M190,120 V96 H420 V90" fill="none" stroke="${OIL}" stroke-opacity=".7" stroke-width="11" stroke-linejoin="round"/>
    <rect x="236" y="80" width="56" height="32" rx="6" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.5"/>${T(264, 70, 'Buchholz', { s: 12, c: 'mut' })}
    <rect x="318" y="80" width="48" height="32" rx="6" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.5"/><g id="hz-vf"></g>${T(342, 70, 'clapet', { s: 12, c: 'al', w: 700 })}
    <g id="hz-fp"></g><g id="hz-leak"></g><g id="hz-fire"></g>
    <rect x="250" y="150" width="140" height="64" rx="8" fill="${C.bg}" stroke="${C.mut}"/>${T(320, 170, 'débit vers la cuve', { c: 'mut', s: 12 })}${T(320, 198, '', { id: 'hz-q', s: 18, w: 700 })}
    ${lamp(480, 180, false, 'al', 'CLAPET FERMÉ', 'hz-lc')}`, 'Clapet de retenue d\'huile entre la cuve et le conservateur') +
    ctl(seg('hz-cm', [['nor', 'Fonctionnement normal'], ['rup', 'Cuve déchirée : grosse fuite']], 'nor', 'Situation')) + '<p class="hz-read"></p>';
  let mode = 'nor', shut = false;
  const draw = s => {
    const leak = mode === 'rup' && s > 0.6, q = mode === 'nor' ? 6 * Math.sin(s * 0.8) : leak ? Math.min(300, (s - 0.6) * 260) : 0;
    if (leak && q > 60 && !shut) { shut = true; $(el, '#hz-lc').innerHTML = lampIn(480, 180, true, 'al', 'CLAPET FERMÉ', 'hz-lc'); }
    const qq = shut ? 0 : q; $(el, '#hz-q').textContent = `${n(Math.abs(qq), 0)} L/min ${mode === 'nor' ? (q >= 0 ? '↓' : '↑') : ''}`;
    $(el, '#hz-vf').innerHTML = `<g transform="rotate(${shut ? 0 : -70} 342 96)"><rect x="340" y="82" width="4" height="28" fill="${shut ? YEL : '#cfd8db'}"/></g>`;
    const sp = Math.abs(qq) / 40 + 0.3, dir = qq >= 0 ? -1 : 1;
    $(el, '#hz-fp').innerHTML = Array.from({ length: 6 }, (_, i) => { let u = ((s * sp * 0.25 * (dir < 0 ? 1 : -1) + i / 6) % 1 + 1) % 1; const x = 420 - u * 230; return `<circle cx="${x}" cy="96" r="3.5" fill="${C.ink}" fill-opacity="${shut ? 0 : 0.9}"/>`; }).join('');
    const lvl = shut ? 44 : leak ? 44 + Math.min(40, (s - 0.6) * 30) : 44; $(el, '#hz-co').setAttribute('y', lvl); $(el, '#hz-co').setAttribute('height', 90 - lvl);
    $(el, '#hz-leak').innerHTML = leak ? `<path d="M30,262 q20,${8 + (s * 30) % 6} 60,4" stroke="${OIL}" stroke-width="5" fill="none"/>` + `<circle cx="22" cy="${200 + (s * 60) % 60}" r="4" fill="${OIL}"/>` : '';
    $(el, '#hz-fire').innerHTML = leak ? `<path d="M70,262 q8,-26 16,-6 q6,-18 12,0 q8,-22 14,4z" fill="${RED}" fill-opacity=".8"/>` : '';
    read(el, mode === 'nor' ? 'En service, l\'huile fait de <b>petits allers-retours</b> lents entre cuve et conservateur quand la température varie. Le débit reste faible : le clapet reste <b>ouvert</b>.' : shut ? '<b>Le débit a dépassé le seuil de réglage</b> : le clapet s\'est fermé. Le conservateur garde son huile au lieu d\'aller alimenter une fuite, voire un feu. Un contact signale la fermeture (alarme ou déclenchement selon le câblage choisi).' : 'La cuve est déchirée : l\'huile du conservateur se précipite vers la cuve…');
  };
  const tl = timeline(el, draw);
  window.U.onSeg(el, 'hz-cm', v => { mode = v; if (shut) { shut = false; $(el, '#hz-lc').innerHTML = lampIn(480, 180, false, 'al', 'CLAPET FERMÉ', 'hz-lc'); } tl.restart(); });
  return tl.stop;
};

/* ================= Masse-cuve ================= */
V.masse = el => {
  el.innerHTML = S(560, 320, `
    ${L(20, 280, 540, 280, 'lv', 3)}${T(530, 300, 'réseau de terre du poste', { a: 'end', c: 'lv', s: 12 })}
    <rect x="180" y="258" width="200" height="12" fill="#6b7478"/>
    ${[200, 345].map(x => `<rect x="${x}" y="246" width="18" height="12" fill="${YEL}" fill-opacity=".9"/>`).join('')}${T(194, 256, 'cales isolantes', { a: 'end', c: 'al', s: 12 })}
    <rect x="190" y="90" width="182" height="156" rx="6" fill="${OIL}" fill-opacity=".3" stroke="#9aa4a8" stroke-width="5" id="hz-tk"/>${T(281, 82, 'cuve', { c: 'mut', s: 13 })}
    <rect x="232" y="118" width="40" height="110" rx="6" fill="none" stroke="${C.hv}" stroke-width="3"/>${T(252, 112, 'enroulement', { c: 'hv', s: 11 })}
    <path d="M372,236 H420 V262" fill="none" stroke="${C.cu}" stroke-width="4" id="hz-st"/><ellipse cx="420" cy="262" rx="16" ry="6" fill="none" stroke="${C.al}" stroke-width="4"/>${L(420, 268, 420, 280, 'cu', 4)}${T(442, 258, 'TC tore', { a: 'start', c: 'al', s: 12, w: 700 })}${T(400, 226, 'une seule liaison à la terre', { a: 'start', c: 'cu', s: 11 })}
    ${P('M436,262 H480 V150', 'mut', 1.5)}<rect x="450" y="104" width="84" height="46" rx="6" fill="${C.pn}" stroke="${C.ink}"/>${T(492, 124, 'relais', { s: 12 })}${T(492, 141, 'masse-cuve', { s: 12, w: 700 })}
    ${lamp(492, 46, false, 'hv', 'DÉCLENCHEMENT', 'hz-lt')}
    <g id="hz-par"></g><g id="hz-fx"></g><g id="hz-path"></g>
    ${L(60, 80, 60, 280, 'mut', 1.5, 'stroke-dasharray="4 4"')}<circle cx="60" cy="70" r="12" fill="none" stroke="${C.ink}"/>${T(60, 74, '~', { s: 14 })}${T(60, 50, 'source', { c: 'mut', s: 12 })}${T(66, 200, 'retour par le neutre', { a: 'start', c: 'mut', s: 11 })}${L(60, 82, 190, 120, 'hv', 1.5)}`, 'Protection masse-cuve') +
    ctl(seg('hz-mm', [['int', 'Défaut interne à la masse'], ['ext', 'Défaut ailleurs dans le poste'], ['par', 'Liaison parasite sur la cuve']], 'int', 'Situation')) + '<p class="hz-read"></p>';
  let mode = 'int', trip = false;
  const route = { int: [[60, 82], [190, 120], [272, 160], [372, 236], [420, 236], [420, 280], [60, 280], [60, 82]], ext: [[60, 82], [120, 120], [120, 280], [60, 280], [60, 82]], par: [[60, 82], [190, 120], [272, 160], [190, 236], [150, 236], [150, 280], [60, 280], [60, 82]] };
  const draw = s => {
    const pts = route[mode], segs = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(d); tot += d; }
    const at = u => { let d = u * tot; for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const f = d / segs[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= segs[i]; } return pts[0]; };
    $(el, '#hz-path').innerHTML = Array.from({ length: 12 }, (_, i) => { const [x, y] = at(((s * 0.12) + i / 12) % 1); return `<circle cx="${x}" cy="${y}" r="4" fill="${YEL}"/>`; }).join('');
    $(el, '#hz-fx').innerHTML = mode === 'ext' ? bolt(124, 104, 1) + T(130, 96, 'défaut hors cuve', { a: 'start', c: 'al', s: 11 }) : bolt(282, 146, 1) + T(290, 140, 'arc vers la cuve', { a: 'start', c: 'al', s: 11 });
    $(el, '#hz-par').innerHTML = mode === 'par' ? L(190, 236, 150, 236, 'al', 3) + L(150, 236, 150, 280, 'al', 3) + T(150, 230, 'échelle, câble…', { c: 'al', s: 11 }) : '';
    const ntr = mode === 'int' && s > 0.8; if (ntr !== trip) { trip = ntr; $(el, '#hz-lt').innerHTML = lampIn(492, 46, trip, 'hv', 'DÉCLENCHEMENT', 'hz-lt'); }
    read(el, mode === 'int' ? 'La cuve est <b>isolée du sol</b> par des cales ; sa <b>seule</b> liaison à la terre passe dans un <b>tore</b>. Un amorçage d\'un enroulement sur la cuve renvoie le courant de défaut par cette liaison : le relais le voit et <b>déclenche instantanément</b>.' : mode === 'ext' ? 'Le défaut est ailleurs : son courant ne passe pas par la cuve, le tore ne voit rien, le relais reste calme. C\'est ce qui rend cette protection <b>sélective</b>. Le neutre du transformateur est mis à la terre par un autre chemin, qui ne traverse pas ce tore.' : 'Une échelle, un câble à gaine non isolée ou des déchets contre la cuve créent un <b>autre chemin vers la terre</b> qui contourne le tore : le relais ne voit plus le courant. D\'où les <b>presse-étoupe isolés</b> des câbles auxiliaires et la mesure régulière de l\'isolement de la cuve.');
  };
  const tl = timeline(el, draw);
  window.U.onSeg(el, 'hz-mm', v => { mode = v; tl.restart(); });
  return tl.stop;
};

/* ================= Températures : huile (26) et enroulement par image thermique (49) ================= */
V.thermo = el => {
  const TH = { oA: 90, oT: 100, wV: 75, wA: 110, wT: 120 };
  const dial = (cx, cy, id, lab, code, marks) => { const ang = v => (-225 + clamp(v, 0, 150) / 150 * 270) * Math.PI / 180, pt = (v, r) => [cx + r * Math.cos(ang(v)), cy + r * Math.sin(ang(v))];
    let h = `<circle cx="${cx}" cy="${cy}" r="56" fill="#f1f4f5" stroke="${C.ink}" stroke-width="3"/>`;
    for (let v = 0; v <= 150; v += 10) { const [x1, y1] = pt(v, 50), [x2, y2] = pt(v, v % 50 ? 45 : 41); h += L(x1, y1, x2, y2, '#33424a', v % 50 ? 1 : 2); if (!(v % 50)) { const [tx, ty] = pt(v, 32); h += T(tx, ty + 4, v, { s: 10, c: '#33424a', w: 700 }); } }
    marks.forEach(([v, c]) => { const [x1, y1] = pt(v, 52), [x2, y2] = pt(v, 38); h += L(x1, y1, x2, y2, c, 3.5); });
    return h + `<line id="${id}" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - 44}" stroke="#14232a" stroke-width="3.5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="#14232a"/>` + T(cx, cy + 24, '°C', { s: 11, c: '#33424a' }) + T(cx, cy + 76, lab, { s: 13, w: 700 }) + T(cx, cy + 93, code, { s: 12, c: 'al', w: 700 }); };
  el.innerHTML = S(560, 380, `
    <rect x="20" y="40" width="150" height="190" rx="8" fill="url(#hz-og)" stroke="#9aa4a8" stroke-width="3"/>
    <defs><linearGradient id="hz-og" x1="0" y1="0" x2="0" y2="1"><stop id="hz-o1" offset="0" stop-color="${OIL}"/><stop id="hz-o2" offset="1" stop-color="#8a6a2a"/></linearGradient></defs>
    <rect x="58" y="70" width="34" height="130" rx="6" id="hz-wd" fill="${C.cu}" stroke="#7a4a20" stroke-width="2"/>${T(75, 64, 'enroulement', { s: 11, c: 'cu' })}
    ${T(95, 222, 'cuve', { c: 'ink', s: 12 })}<g id="hz-fan"></g>${T(160, 260, '', { id: 'hz-ft', a: 'start', s: 11, c: 'mut' })}
    <rect x="120" y="34" width="12" height="26" rx="4" fill="${C.pn}" stroke="${C.ink}"/>${T(140, 30, 'doigt de gant', { a: 'start', s: 11, c: 'mut' })}
    ${dial(245, 110, 'hz-n1', 'Huile', 'code 26', [[TH.oA, YEL], [TH.oT, RED]])}${dial(400, 110, 'hz-n2', 'Enroulement', 'code 49 (image thermique)', [[TH.wV, C.mv], [TH.wA, YEL], [TH.wT, RED]])}
    <g id="hz-lps"></g>
    <rect x="20" y="290" width="520" height="80" rx="8" fill="${C.bg}" stroke="${C.mut}"/>${T(30, 308, 'Le principe de l\'image thermique', { a: 'start', s: 12, w: 700, c: 'al' })}
    <rect x="40" y="318" width="70" height="40" rx="6" fill="${OIL}" fill-opacity=".45" stroke="${C.ink}"/>${T(75, 343, 'bulbe', { s: 11 })}<path id="hz-rs" d="M36,322 h6 l4,-6 l4,12 l4,-12 l4,12 l4,-12 l4,12 l4,-12 l4,12 l4,-6 h6" fill="none" stroke="${RED}" stroke-width="2.5"/>
    ${L(110, 338, 170, 338, 'mut', 1.5)}<ellipse cx="190" cy="338" rx="12" ry="18" fill="none" stroke="${YEL}" stroke-width="3"/>${T(190, 368, 'TC', { s: 11, c: 'al' })}
    ${T(215, 326, 'Le bulbe baigne dans l\'huile chaude du haut de la cuve.', { a: 'start', s: 12 })}${T(215, 344, 'Une résistance, alimentée par un TC, l\'échauffe en plus', { a: 'start', s: 12 })}${T(215, 362, 'comme le courant échauffe le cuivre : écart cuivre-huile.', { a: 'start', s: 12 })}`, 'Thermomètres d\'huile et d\'enroulement') +
    ctl(rng('hz-k', 'Charge du transformateur', 0, 150, 5, 80, '80 %') + rng('hz-ta', 'Température de l\'air', -10, 45, 1, 25, '25 °C') + seg('hz-cf', [['auto', 'Ventilateurs en automatique'], ['hs', 'Ventilateurs en panne']], 'auto', 'Refroidissement')) + '<p class="hz-read"></p>';
  let K = 0.8, ta = 25, cf = 'auto', fans = false, ang = 0;
  const calc = (k) => { const R = 6, x = 0.8, y = 1.3, dto = 52, hg = 26; const to = ta + dto * Math.pow((1 + R * k * k) / (1 + R), x); return [to, to + hg * Math.pow(k, y)]; };
  const upd = () => {
    let [to, th] = calc(K / 0.7); fans = false; if (cf === 'auto' && th >= TH.wV) { [to, th] = calc(K); fans = true; }
    const a = v => -225 + clamp(v, 0, 150) / 150 * 270;
    $(el, '#hz-n1').setAttribute('transform', `rotate(${a(to) + 90} 245 110)`); $(el, '#hz-n2').setAttribute('transform', `rotate(${a(th) + 90} 400 110)`);
    const oa = to >= TH.oA, ot = to >= TH.oT, wa = th >= TH.wA, wt = th >= TH.wT, trip = ot || wt;
    $(el, '#hz-lps').innerHTML = lamp(340, 246, fans, 'mv', 'VENTILATION') + lamp(425, 246, oa || wa, 'al', 'ALARME') + lamp(505, 246, trip, 'hv', 'DÉCLENCHEMENT');
    $(el, '#hz-o1').setAttribute('stop-color', `hsl(${clamp(45 - (to - 40) * 0.6, 0, 45)},70%,${clamp(55 - (to - 40) * 0.1, 40, 55)}%)`);
    $(el, '#hz-wd').setAttribute('fill', `hsl(${clamp(28 - (th - 60) * 0.35, 0, 28)},75%,${clamp(52 + (th - 60) * 0.08, 50, 62)}%)`);
    $(el, '#hz-rs').setAttribute('stroke-opacity', clamp(0.15 + K * 0.6, 0.15, 1)); $(el, '#hz-rs').setAttribute('stroke-width', 1.5 + K * 2);
    $(el, '#hz-ft').textContent = cf === 'hs' ? 'ventilateurs en panne' : fans ? 'ventilateurs en marche (ONAF)' : 'ventilateurs à l\'arrêt (ONAN)';
    const age = Math.pow(2, (th - 98) / 6);
    $(el, '#hz-k-o').textContent = Math.round(K * 100) + ' %'; $(el, '#hz-ta-o').textContent = ta + ' °C';
    read(el, `Huile en haut de cuve : <b>${n(to, 0)} °C</b> · point chaud de l'enroulement : <b>${n(th, 0)} °C</b>${th > 140 ? ' (valeurs théoriques en régime établi : le transformateur aurait déclenché bien avant)' : ''}. ${trip ? '<b>Déclenchement</b> : on coupe avant d\'abîmer l\'isolation.' : oa || wa ? '<b>Alarme</b> : l\'exploitant doit réduire la charge ou vérifier le refroidissement.' : fans ? 'Les ventilateurs ont démarré (seuil bleu de l\'enroulement).' : 'Tout est normal.'} Vieillissement du papier : <b>×${age < 0.1 ? '<0,1' : n(age, age < 10 ? 1 : 0)}</b> par rapport au régime de référence (98 °C au point chaud).`);
  };
  $(el, '#hz-k').oninput = e => { K = +e.target.value / 100; upd(); }; $(el, '#hz-ta').oninput = e => { ta = +e.target.value; upd(); }; window.U.onSeg(el, 'hz-cf', v => { cf = v; upd(); }); upd();
  return loop(() => { ang = (ang + (fans ? 12 : 0)) % 360; $(el, '#hz-fan').innerHTML = [60, 120].map(x => `<g transform="translate(${x} 262) rotate(${ang})">${[0, 90, 180, 270].map(r => `<ellipse cx="0" cy="-7" rx="3.5" ry="7" fill="${fans ? C.mv : C.mut}" transform="rotate(${r})"/>`).join('')}</g>`).join(''); });
};

/* ================= Niveau d'huile (71) ================= */
V.niveau = el => {
  el.innerHTML = S(560, 280, `
    <rect x="40" y="40" width="300" height="120" rx="60" fill="${C.bg}" stroke="${C.ink}" stroke-width="2.5"/><clipPath id="hz-ncl"><rect x="42" y="42" width="296" height="116" rx="58"/></clipPath><g clip-path="url(#hz-ncl)"><rect id="hz-nl" x="40" y="100" width="300" height="60" fill="${OIL}" fill-opacity=".55"/></g>${T(190, 30, 'conservateur', { c: 'mut', s: 13 })}
    ${L(190, 160, 190, 250, 'mut', 8)}${T(200, 240, 'vers la cuve', { a: 'start', c: 'mut', s: 12 })}
    <g id="hz-arm"></g><circle cx="300" cy="100" r="4" fill="${C.ink}"/>
    <circle cx="430" cy="100" r="58" fill="#f1f4f5" stroke="${C.ink}" stroke-width="3"/>${L(340, 100, 372, 100, 'mut', 2, 'stroke-dasharray="3 3"')}${T(356, 92, 'aimant', { s: 10, c: 'mut' })}
    ${[['MIN', -60, RED], ['20 °C', 0, '#33424a'], ['MAX', 60, '#33424a']].map(([l, a, c]) => { const r = a * Math.PI / 180; return L(430 + 44 * Math.sin(r), 100 - 44 * Math.cos(r), 430 + 54 * Math.sin(r), 100 - 54 * Math.cos(r), c, 3) + T(430 + 32 * Math.sin(r), 104 - 32 * Math.cos(r), l, { s: 10, c, w: 700 }); }).join('')}
    <line id="hz-nn" x1="430" y1="100" x2="430" y2="58" stroke="#14232a" stroke-width="3.5" stroke-linecap="round"/><circle cx="430" cy="100" r="5" fill="#14232a"/>${T(430, 180, 'indicateur magnétique', { s: 12, c: 'mut' })}
    <g id="hz-nlp"></g>`, 'Indicateur de niveau d\'huile du conservateur') +
    ctl(rng('hz-tm', 'Température moyenne de l\'huile', -10, 100, 5, 40, '40 °C') + seg('hz-nm', [['ok', 'Pas de fuite'], ['fu', 'Fuite d\'huile']], 'ok', 'Situation')) + '<p class="hz-read"></p>';
  let tm = 40, mode = 'ok';
  const draw = s => {
    const lost = mode === 'fu' ? clamp((s - 0.5) / 9, 0, 1) * 1.1 : 0, lv = clamp(0.25 + (tm - 20) * 0.0055 - lost, 0, 1);
    const y = 158 - lv * 116; $(el, '#hz-nl').setAttribute('y', y); $(el, '#hz-nl').setAttribute('height', 160 - y);
    const fy = clamp(y + 2, 50, 150), ax = 300 - Math.sqrt(Math.max(0, 70 * 70 - (fy - 100) ** 2));
    $(el, '#hz-arm').innerHTML = L(300, 100, ax, fy, 'ink', 2.5) + `<circle cx="${ax}" cy="${fy}" r="12" fill="#cfd8db" stroke="${C.ink}"/>`;
    const na = -60 + lv * 120 - 0.0; $(el, '#hz-nn').setAttribute('transform', `rotate(${clamp((lv - 0.25) / 0.5 * 60, -75, 75) - 0 + 0} 430 100)`);
    const lo = lv < 0.12, ll = lv < 0.04; $(el, '#hz-nlp').innerHTML = lamp(420, 226, lo, 'al', 'NIVEAU BAS') + lamp(505, 226, ll, 'hv', 'TRÈS BAS');
    $(el, '#hz-tm-o').textContent = tm + ' °C'; void na;
    read(el, mode === 'fu' ? (ll ? '<b>Niveau très bas</b> : selon l\'exploitant, déclenchement, ou c\'est le flotteur bas du Buchholz qui le fera. On isole avant de découvrir les parties actives.' : lo ? '<b>Alarme niveau bas</b> : il faut chercher la fuite (joints, vannes, radiateurs) et compléter l\'huile.' : 'Une fuite : le niveau baisse dans le conservateur…') : `L'huile se dilate quand elle chauffe : à ${tm} °C, le niveau est ${tm > 70 ? 'haut' : tm < 10 ? 'bas' : 'au milieu'}. Le cadran a une graduation « 20 °C » : le niveau normal dépend de la température. Un aimant transmet la position du flotteur au cadran à travers la paroi, sans trou à étancher.`);
  };
  const tl = timeline(el, draw);
  $(el, '#hz-tm').oninput = e => { tm = +e.target.value; if (RM) draw(30); };
  window.U.onSeg(el, 'hz-nm', v => { mode = v; tl.restart(); });
  return tl.stop;
};

/* ================= Assécheur (dessiccateur) ================= */
V.assech = el => {
  el.innerHTML = S(560, 330, `
    <rect x="30" y="30" width="240" height="90" rx="45" fill="${C.bg}" stroke="${C.ink}" stroke-width="2.5"/><clipPath id="hz-acl"><rect x="32" y="32" width="236" height="86" rx="43"/></clipPath><g clip-path="url(#hz-acl)"><rect id="hz-aoil" x="30" y="70" width="240" height="50" fill="${OIL}" fill-opacity=".55"/></g>${T(150, 22, 'conservateur', { c: 'mut', s: 13 })}${T(150, 56, 'air sec', { c: 'mut', s: 12 })}
    <path d="M250,48 H340 V150" fill="none" stroke="${C.mut}" stroke-width="10" stroke-linejoin="round"/>
    <rect x="310" y="150" width="60" height="120" rx="10" fill="#ffffff10" stroke="${C.ink}" stroke-width="2"/><g id="hz-gel"></g>${T(390, 200, 'gel de silice', { a: 'start', c: 'mut', s: 12 })}
    <rect x="318" y="276" width="44" height="30" rx="6" fill="${OIL}" fill-opacity=".45" stroke="${C.ink}"/>${T(390, 296, 'coupelle d\'huile (garde)', { a: 'start', c: 'mut', s: 12 })}
    <g id="hz-air"></g><g id="hz-ht"></g><g id="hz-alp"></g>`, 'Assécheur d\'air du conservateur') +
    ctl(seg('hz-ad', [['in', 'La charge baisse : l\'air entre'], ['out', 'La charge monte : l\'air sort']], 'in', 'Respiration') + seg('hz-ty', [['cl', 'Assécheur classique'], ['ac', 'Assécheur sans entretien']], 'cl', 'Modèle') + rng('hz-sat', 'Humidité déjà absorbée par le gel', 0, 100, 5, 20, '20 %') + btn('hs', 'Panne du chauffage', true)) + '<p class="hz-read"></p>';
  let dir = 'in', ty = 'cl', sat = 0.2, hs = false, heat = 0;
  const gel = () => { let h = ''; for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const y = 262 - r * 13, wet = (r + 0.5) / 9 < sat; h += `<circle cx="${322 + c * 12 + (r % 2) * 5}" cy="${y}" r="5" fill="${wet ? '#c7d9b8' : '#f08a24'}" fill-opacity="${wet ? 0.7 : 1}"/>`; } $(el, '#hz-gel').innerHTML = h; };
  const draw = (s, dt) => {
    if (ty === 'ac' && !hs && sat > 0.45) { heat = 1; } if (heat) { sat = Math.max(0.05, sat - dt * 0.12); if (sat <= 0.06) heat = 0; } if (ty === 'ac' && hs) sat = Math.min(1, sat + dt * 0.02);
    gel(); $(el, '#hz-sat-o').textContent = Math.round(sat * 100) + ' %'; $(el, '#hz-sat').value = Math.round(sat * 100);
    $(el, '#hz-aoil').setAttribute('y', dir === 'out' ? 62 - Math.sin(s * 0.6) * 2 : 78 + Math.sin(s * 0.6) * 2);
    const path = [[340, 300], [340, 276], [340, 150], [340, 48], [250, 48]], up = dir === 'in';
    $(el, '#hz-air').innerHTML = Array.from({ length: 8 }, (_, i) => { let u = ((s * 0.18 + i / 8) % 1); if (!up) u = 1 - u; const k = u * 4, j = Math.min(3, Math.floor(k)), f = k - j, a = path[j], b = path[j + 1]; const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; const wet = up && y > 150 + (1 - sat) * 0; return `<circle cx="${x}" cy="${y}" r="${j === 0 ? 4 : 3}" fill="${wet && y > 160 ? C.wa : C.ink}" fill-opacity=".9"/>`; }).join('');
    $(el, '#hz-ht').innerHTML = ty === 'ac' ? `<rect x="300" y="160" width="6" height="100" rx="3" fill="${heat ? RED : '#5b656a'}"/>${T(296, 150, 'chauffage', { a: 'end', s: 11, c: heat ? 'hv' : 'mut' })}<rect x="440" y="140" width="90" height="40" rx="6" fill="${C.pn}" stroke="${C.mut}"/>${T(485, 164, 'électronique', { s: 11 })}` : '';
    const def = ty === 'ac' && hs && sat > 0.6; $(el, '#hz-alp').innerHTML = ty === 'ac' ? lamp(485, 225, def, 'al', 'DÉFAUT ASSÉCHEUR') : '';
    read(el, ty === 'cl' ? (sat >= 0.66 ? '<b>Les deux tiers du gel ont changé de couleur</b> : il faut le remplacer à la prochaine ronde. Sinon, l\'air humide atteindrait l\'huile : la rigidité diélectrique de l\'huile et la vie du papier en souffriraient.' : up ? 'La charge baisse, l\'huile se contracte : le conservateur <b>aspire de l\'air</b>. L\'air traverse d\'abord l\'huile de la coupelle (qui arrête les poussières), puis le <b>gel de silice</b>, qui retient l\'humidité. Le gel orange change de couleur en se saturant, du bas vers le haut.' : 'La charge monte, l\'huile se dilate : le conservateur <b>rejette de l\'air</b> par le même chemin.') : (def ? '<b>Défaut assécheur</b> : le gel n\'est plus régénéré, l\'électronique le signale. C\'est une <b>alarme</b> (pas de déclenchement) : intervention à programmer.' : heat ? 'Le gel est assez chargé : l\'électronique <b>chauffe</b> le gel pour chasser l\'humidité. Il redevient sec, sans intervention.' : 'Assécheur sans entretien : il surveille le gel et le <b>régénère en le chauffant</b>. Il signale lui-même ses défauts.'));
  };
  const tl = timeline(el, draw);
  window.U.onSeg(el, 'hz-ad', v => { dir = v; }); window.U.onSeg(el, 'hz-ty', v => { ty = v; hs = false; heat = 0; });
  $(el, '#hz-sat').oninput = e => { sat = +e.target.value / 100; };
  onB(el, () => { if (ty !== 'ac') { ty = 'ac'; el.querySelectorAll('[data-g="hz-ty"] button, #hz-ty button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === 'ac'))); } hs = true; heat = 0; });
  return tl.stop;
};

/* ================= Protection du régleur en charge ================= */
V.regleur = el => {
  el.innerHTML = S(560, 320, `
    <rect x="20" y="110" width="300" height="190" rx="6" fill="${OIL}" fill-opacity=".3" stroke="#9aa4a8" stroke-width="4"/>${T(80, 290, 'cuve principale', { c: 'mut', s: 12 })}
    <rect x="200" y="96" width="80" height="20" rx="4" fill="${C.pn}" stroke="${C.ink}"/>${T(240, 110, 'tête du régleur', { s: 10 })}
    <rect x="212" y="116" width="56" height="150" rx="8" fill="${OIL}" fill-opacity=".55" stroke="${C.ink}" stroke-width="2"/>${T(240, 284, 'compartiment', { s: 11, c: 'al' })}${T(240, 298, 'du commutateur', { s: 11, c: 'al' })}
    <g id="hz-sw"></g>
    ${L(240, 96, 240, 60, 'mut', 9)}${L(240, 60, 430, 60, 'mut', 9)}${L(430, 60, 430, 52, 'mut', 9)}
    <rect x="380" y="16" width="160" height="40" rx="20" fill="${C.bg}" stroke="${C.ink}" stroke-width="2"/><rect x="382" y="34" width="156" height="20" rx="8" fill="${OIL}" fill-opacity=".55"/>${T(460, 12, 'conservateur du régleur', { c: 'mut', s: 11 })}
    <rect x="306" y="46" width="52" height="28" rx="5" fill="${C.pn}" stroke="${C.ink}" stroke-width="1.5"/><g id="hz-rf"></g>${T(332, 92, 'relais de', { s: 11, c: 'al', w: 700 })}${T(332, 106, 'protection', { s: 11, c: 'al', w: 700 })}
    <rect x="186" y="80" width="12" height="16" fill="${C.pn}" stroke="${C.ink}"/><g id="hz-rd"></g>${T(150, 76, 'disque de rupture', { s: 11, c: 'mut' })}
    <g id="hz-gas"></g>
    <rect x="360" y="180" width="70" height="90" rx="6" fill="${C.pn}" stroke="${C.ink}"/>${T(395, 200, 'moteur', { s: 11 })}${T(395, 214, 'du régleur', { s: 11 })}${L(320, 220, 360, 220, 'mut', 3)}
    <g id="hz-rl"></g>`, 'Protection du régleur en charge') +
    ctl(btn('ch', 'Changement de prise normal') + btn('df', 'Défaut dans le compartiment', true) + btn('ex', 'Surpression brutale', true)) + '<p class="hz-read">Le <b>commutateur</b> du régleur coupe un petit arc à chaque changement de prise. Il est donc enfermé dans son <b>propre compartiment d\'huile</b>, séparé de la cuve, avec son propre conservateur. Choisissez une situation.</p>';
  let mode = null, flap = 0, disc = false, bubs = [], acc = 0;
  const draw = (s, dt) => {
    if (mode === 'ch') { acc += dt; while (acc > 0.35 && s < 3) { acc -= 0.35; bubs.push({ x: 240 + (Math.random() - 0.5) * 30, y: 220, v: 30 }); } }
    if (mode === 'df') { acc += dt; while (acc > 0.03 && s < 2) { acc -= 0.03; bubs.push({ x: 240, y: 200, v: 260, f: 1 }); } if (s > 0.5) flap = Math.min(1, flap + dt * 3); }
    if (mode === 'ex' && s > 0.3) disc = true;
    bubs = bubs.filter(b => { if (b.y > 60) b.y -= b.v * dt; else b.x += b.v * dt; return b.x < 430; });
    $(el, '#hz-gas').innerHTML = bubs.map(b => b.f ? `<circle cx="${b.x}" cy="${b.y}" r="3" fill="${YEL}"/>` : `<circle cx="${b.x}" cy="${b.y}" r="3" fill="none" stroke="${GAS}" stroke-width="1.5"/>`).join('');
    const arc = mode === 'ch' && s < 2.5 && Math.sin(s * 9) > 0.6; $(el, '#hz-sw').innerHTML = `<rect x="228" y="150" width="24" height="70" rx="4" fill="#9aa4a8"/>` + (arc || mode === 'df' && s < 1.2 ? bolt(250, 190, 0.8) : '');
    $(el, '#hz-rf').innerHTML = `<g transform="rotate(${-flap * 55} 320 50)"><rect x="318" y="50" width="5" height="22" fill="${flap > 0.5 ? RED : '#cfd8db'}"/></g>`;
    $(el, '#hz-rd').innerHTML = disc ? Array.from({ length: 6 }, (_, i) => `<circle cx="${192 + Math.sin(s * 7 + i) * 8}" cy="${74 - ((s * 80 + i * 12) % 50)}" r="3.5" fill="${OIL}"/>`).join('') + L(186, 80, 198, 80, 'hv', 3) : '';
    const trip = flap > 0.5 || disc; $(el, '#hz-rl').innerHTML = lamp(500, 130, trip, 'hv', 'DÉCLENCHEMENT');
    if (mode === 'ch') read(el, 'Changement de prise : le petit arc du commutateur produit un peu de gaz. C\'est <b>normal</b> : le gaz rejoint le conservateur du régleur, le relais ne bouge pas. C\'est pour ça qu\'on ne met <b>pas d\'alarme gaz</b> sur un régleur à coupure dans l\'huile (c\'est différent pour un régleur à ampoules à vide).');
    if (mode === 'df') read(el, flap > 0.5 ? '<b>Déclenchement</b> : la vague d\'huile a basculé le clapet du relais de protection. Il reste basculé : on le réarme <b>à la main</b>, après avoir examiné le régleur.' : 'Défaut dans le compartiment : le gaz se forme d\'un coup et chasse l\'huile vers le conservateur du régleur…');
    if (mode === 'ex') read(el, 'Une montée de pression très raide : le <b>disque de rupture</b> (ou la soupape) du régleur s\'ouvre. Il réagit plus vite que le relais à débit d\'huile quand la pression grimpe brutalement. Déclenchement.');
  };
  const tl = timeline(el, draw);
  onB(el, id => { mode = id; flap = 0; disc = false; bubs = []; acc = 0; tl.restart(); });
  return tl.stop;
};

/* ================= Synthèse : alarme ou déclenchement ? ================= */
V.tpsynth = el => {
  const E = [
    ['Bulles d\'air dans le Buchholz, deux jours après un remplissage d\'huile', 'A', 'Buchholz, flotteur du haut', 'Gaz incolore qui ne brûle pas : c\'est de l\'air. On purge le relais par le robinet et on surveille.'],
    ['Petit point chaud sur une connexion interne, qui dure', 'A', 'Buchholz, flotteur du haut', 'Gaz inflammable lent : alarme. On prélève le gaz et on analyse l\'huile pour décider.'],
    ['Court-circuit entre spires d\'un enroulement', 'D', 'Buchholz (vague d\'huile), souvent la soupape, et la différentielle 87T', 'L\'arc est violent : déclenchement immédiat des disjoncteurs HT et BT.'],
    ['Fuite lente à un joint de radiateur', 'A', 'Niveau d\'huile (71)', 'Alarme niveau bas d\'abord. Si rien n\'est fait : niveau très bas ou flotteur bas du Buchholz, déclenchement.'],
    ['Surcharge de 125 % pendant des heures, un jour de canicule', 'A', 'Thermomètres huile (26) et enroulement (49)', 'Alarme d\'abord pour laisser l\'exploitant délester. Si la température continue de monter, déclenchement.'],
    ['Gel de silice presque entièrement décoloré', 'R', 'Rien (assécheur classique)', 'Aucun contact sur un assécheur classique : c\'est la ronde qui le voit. Un assécheur sans entretien, lui, enverrait une alarme.'],
    ['Défaut dans le compartiment du commutateur du régleur', 'D', 'Relais de protection du régleur', 'Vague d\'huile vers le conservateur du régleur : déclenchement, réarmement manuel.'],
    ['Amorçage d\'un enroulement sur la cuve', 'D', 'Masse-cuve, avec la 87T et la terre restreinte', 'Le courant de défaut revient par la liaison de terre de la cuve : déclenchement instantané.'],
    ['Cuve déchirée, l\'huile s\'échappe d\'un coup', 'D', 'Clapet de retenue, flotteur bas du Buchholz', 'Le clapet garde l\'huile du conservateur ; le transformateur est isolé.']];
  const LAB = { A: 'Alarme seule', D: 'Déclenchement', R: 'Rien d\'automatique' };
  el.innerHTML = S(560, 120, `${[['capteur', 8, 84], ['coffret du transfo', 110, 104], ['IED / relais aux.', 232, 104], ['86 verrouillage', 354, 94], ['disjoncteurs HT+BT', 466, 88]].map(([t, x, w], i, a) => `<rect id="hz-c${i}" x="${x}" y="40" width="${w}" height="40" rx="8" fill="${C.pn}" stroke="${C.mut}" stroke-width="2"/>` + T(x + w / 2, 64, t, { s: 11, w: 600 }) + (i < 4 ? A(`M${x + w + 2},60 L${a[i + 1][1] - 4},60`, 'mut', 1.5) : '')).join('')}${T(280, 110, 'alarme : s\'arrête à l\'IED, qui la remonte au SCADA', { s: 12, c: 'mut', id: 'hz-cl' })}`, 'Chaîne d\'une protection propre') +
    `<p class="hz-cap"><b>Score : <span id="hz-sc">0</span> / ${E.length}</b> · Pour chaque événement, que fait la protection ?</p><div id="hz-ev"></div><p class="hz-read"></p>`;
  let i = 0, sc = 0;
  const box = $(el, '#hz-ev');
  const chain = k => [0, 1, 2, 3, 4].forEach(j => { const on = k === 'D' || (k === 'A' && j < 3); $(el, '#hz-c' + j).setAttribute('stroke', on ? (k === 'D' ? RED : YEL) : C.mut); $(el, '#hz-c' + j).setAttribute('fill', on ? (k === 'D' ? '#4a1f1c' : '#463c14') : C.pn); });
  const show = () => {
    if (i >= E.length) { box.innerHTML = `<p class="hz-cap">Terminé : <b>${sc} / ${E.length}</b>. ${sc >= 7 ? 'Bravo, vous savez lire un tableau d\'alarmes de transformateur.' : 'Relisez les cartes précédentes et recommencez.'}</p>` + btn('rs', 'Recommencer'); return; }
    const e = E[i]; chain(null); box.innerHTML = `<p class="hz-cap"><b>${i + 1}.</b> ${e[0]}</p><div class="hz-ctl">${['A', 'D', 'R'].map(k => `<button type="button" class="btn ghost" data-k="${k}">${LAB[k]}</button>`).join('')}</div>`; read(el, '');
  };
  box.addEventListener('click', ev => {
    const r = ev.target.closest('[data-b="rs"]'); if (r) { i = 0; sc = 0; $(el, '#hz-sc').textContent = 0; show(); return; }
    const b = ev.target.closest('[data-k]'); if (b) { const e = E[i], ok = b.dataset.k === e[1]; if (ok) sc++; $(el, '#hz-sc').textContent = sc; chain(e[1]);
      box.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (x.dataset.k === e[1]) x.classList.remove('ghost'); });
      read(el, `${ok ? '✔ Exact.' : '✘ Pas tout à fait : <b>' + LAB[e[1]] + '</b>.'} <b>Qui réagit :</b> ${e[2]}. ${e[3]}`);
      box.insertAdjacentHTML('beforeend', `<div class="hz-ctl">${btn('nx', i + 1 < E.length ? 'Événement suivant' : 'Voir le score')}</div>`); return; }
    if (ev.target.closest('[data-b="nx"]')) { i++; show(); }
  });
  show();
};

/* ================= Maquette 3D : le transformateur et ses protections propres ================= */
const D3 = HZ.D3, MOD = D3 && D3.list, LIB = D3 && D3.lib;
if (MOD && LIB && LIB.tfo) MOD.tprot = {
  t: 'Transformateur : où sont les protections propres',
  info: {
    buch: ['Relais Buchholz (63)', 'Sur le tuyau entre la cuve et le conservateur. Il piège le gaz d\'un défaut lent (alarme) et détecte la vague d\'huile d\'un défaut violent (déclenchement).'],
    clap: ['Clapet de retenue d\'huile', 'Entre le Buchholz et le conservateur. Il se ferme si l\'huile descend trop vite vers la cuve (cuve déchirée) : le conservateur garde son huile.'],
    cons: ['Conservateur', 'Réservoir d\'expansion : l\'huile y monte quand elle chauffe et redescend quand elle refroidit.'],
    niv: ['Indicateur de niveau (71)', 'Un flotteur dans le conservateur, un cadran dehors, reliés par un aimant. Contact de niveau bas (alarme), parfois de niveau très bas (déclenchement).'],
    ass: ['Assécheur (dessiccateur)', 'L\'air qui entre dans le conservateur traverse une garde d\'huile puis du gel de silice, qui retient l\'humidité.'],
    soup: ['Soupape de surpression (63)', 'Sur le couvercle. Elle s\'ouvre si la pression monte brutalement, puis se referme ; son drapeau reste levé et son contact déclenche.'],
    therm: ['Thermomètres (26 et 49)', 'Température d\'huile (26) et d\'enroulement par image thermique (49) : leurs bulbes plongent dans des doigts de gant du couvercle. Ventilation, alarme, puis déclenchement.'],
    reg: ['Régleur en charge', 'Son commutateur travaille dans un compartiment d\'huile séparé, avec son propre conservateur.'],
    rs: ['Relais de protection du régleur', 'Sur le tuyau du conservateur du régleur. Son clapet bascule si l\'huile part trop vite (défaut dans le régleur) : déclenchement, réarmement à la main.'],
    mcuve: ['Masse-cuve : cales et tore', 'La cuve repose sur des cales isolantes ; sa seule liaison à la terre traverse un tore. Un défaut interne à la masse y fait passer le courant : déclenchement.'],
    cof: ['Coffret de raccordement', 'Les contacts de toutes les protections propres y arrivent, puis partent par câble vers les IED du bâtiment de commande.'],
    cmd: ['Commande du régleur', 'Moteur, fins de course et protection du moteur ; elle signale un changement de prise inachevé.'],
    hum: ['Technicien', '1,80 m, pour l\'échelle.']
  },
  build(THREE, K, part, api) {
    const COL = LIB.COL, junk = new THREE.Group(), Y = 0.2;
    LIB.tfo(K, id => (id === 'buch' || id === 'cons') ? junk : part(id));
    ['cuve', 'noyau', 'bt', 'ht', 'trht', 'trbt', 'rad', 'vent', 'reg', 'cmd'].forEach(id => { part(id).position.y = Y; });
    const sg = (g, a, b, r, c, o) => g.add(K.seg(a, b, r, c, o)), y = v => v + Y, ST = COL.steel;
    /* socle, cales isolantes, tore masse-cuve */
    const so = part('socle', true); [-1.1, 1.1].forEach(z => so.add(K.box(7.9, 0.12, 0.7, COL.conc, 0, 0.06, z, { roughness: 0.9, metalness: 0 })));
    const mc = part('mcuve'); [-2.9, 2.9].forEach(x => [-1.1, 1.1].forEach(z => mc.add(K.box(0.55, 0.08, 0.55, COL.al, x, 0.16, z, { roughness: 0.7, metalness: 0 }))));
    sg(mc, [-3.72, y(0.3), -1.3], [-4.15, y(0.3), -1.3], 0.05, COL.cu, { metalness: 0.6 }); sg(mc, [-4.15, y(0.3), -1.3], [-4.15, 0.02, -1.3], 0.05, COL.cu, { metalness: 0.6 }); sg(mc, [-4.15, 0.02, -1.3], [-4.15, 0.02, -3.2], 0.05, COL.cu, { metalness: 0.6 });
    const tore = K.ring(0.16, 0.06, COL.al, -4.15, 0.24, -1.3, 'y'); mc.add(tore);
    /* conservateur, tuyau, Buchholz, clapet */
    const cz = 1.15, co = part('cons'); co.add(K.cyl(0.6, 0.6, 4.2, COL.tank, -0.2, y(5.3), cz, 'x', { metalness: 0.4 })); [-1.5, 1.2].forEach(x => co.add(K.box(0.12, 0.85, 0.12, ST, x, y(4.5), cz)));
    const bu = part('buch'); sg(bu, [2.9, y(3.92), cz], [2.9, y(4.45), cz], 0.08, ST); sg(bu, [2.9, y(4.45), cz], [1.6, y(4.55), cz], 0.08, ST); sg(bu, [1.6, y(4.55), cz], [1.6, y(4.8), cz], 0.08, ST);
    const bmat = K.mat(0xb8a04a, { metalness: 0.4 }), bh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.34), bmat); bh.position.set(2.45, y(4.49), cz); bu.add(bh, K.box(0.26, 0.2, 0.02, 0x16252b, 2.45, y(4.49), cz + 0.18, { metalness: 0.1, roughness: 0.2 }), K.cyl(0.03, 0.03, 0.16, ST, 2.45, y(4.75), cz));
    const cl = part('clap'); cl.add(K.cyl(0.13, 0.13, 0.24, 0x5b656a, 2.0, y(4.51), cz, 'x'), K.box(0.04, 0.2, 0.04, COL.al, 2.0, y(4.68), cz));
    const nv = part('niv'); nv.add(K.cyl(0.2, 0.2, 0.06, 0xf1f4f5, -1.2, y(5.3), cz + 0.62, 'z'), K.ring(0.2, 0.025, ST, -1.2, y(5.3), cz + 0.65, 'z'), K.box(0.02, 0.14, 0.01, 0x14232a, -1.2, y(5.33), cz + 0.66));
    /* assécheur */
    const as = part('ass'); sg(as, [-2.3, y(5.7), cz], [-3.75, y(5.7), cz], 0.04, ST); sg(as, [-3.75, y(5.7), cz], [-3.75, y(2.1), cz], 0.04, ST);
    as.add(K.cyl(0.17, 0.17, 0.72, 0xf08a24, -3.75, y(1.72), cz, 'y', { transparent: true, opacity: 0.85, roughness: 0.3 }), K.cyl(0.19, 0.19, 0.06, ST, -3.75, y(2.1), cz), K.cyl(0.15, 0.15, 0.2, 0x5b656a, -3.75, y(1.25), cz));
    /* soupape de surpression */
    const sp = part('soup'); sp.add(K.cyl(0.24, 0.24, 0.1, ST, -3.0, y(4.17), -1.05), K.cyl(0.26, 0.2, 0.22, 0x5b656a, -3.0, y(4.33), -1.05)); sg(sp, [-3.0, y(4.3), -1.05], [-3.62, y(4.3), -1.05], 0.08, 0x5b656a); sg(sp, [-3.62, y(4.3), -1.05], [-3.62, y(0.9), -1.05], 0.08, 0x5b656a);
    const flag = K.box(0.06, 0.22, 0.06, COL.al, -2.86, y(4.4), -1.05); flag.visible = false; sp.add(flag);
    /* thermomètres */
    const th = part('therm'); th.add(K.box(0.14, 0.9, 1.0, COL.cab, -3.62, y(2.6), 0.2)); [[-0.05, 0], [0.45, 0]].forEach(([z]) => th.add(K.cyl(0.19, 0.19, 0.05, 0xf1f4f5, -3.7, y(2.75), z, 'x'), K.ring(0.19, 0.022, ST, -3.73, y(2.75), z, 'x')));
    sg(th, [-3.62, y(3.05), 0.2], [-3.62, y(4.18), 0.2], 0.02, 0x33424a); sg(th, [-3.62, y(4.18), 0.2], [-2.95, y(4.18), 0.25], 0.02, 0x33424a); th.add(K.cyl(0.06, 0.06, 0.16, ST, -2.95, y(4.16), 0.25));
    /* régleur : relais de protection et petit conservateur */
    const rs = part('rs'); sg(rs, [3.85, y(4.15), -0.4], [3.85, y(4.95), -0.4], 0.06, ST); sg(rs, [3.85, y(4.95), -0.4], [3.55, y(5.12), -0.4], 0.06, ST); rs.add(K.cyl(0.32, 0.32, 1.1, COL.tank, 3.2, y(5.3), -0.4, 'x', { metalness: 0.4 }), K.box(0.1, 1.05, 0.1, ST, 3.0, y(4.6), -0.4));
    const rmat = K.mat(0x8a949a, { metalness: 0.4 }), rb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.24), rmat); rb.position.set(3.85, y(4.62), -0.4); rs.add(rb, K.box(0.02, 0.12, 0.14, 0x16252b, 3.99, y(4.62), -0.4));
    /* coffret de raccordement + conduits */
    const cf = part('cof'); cf.add(K.box(0.6, 1.3, 0.8, COL.cab, -4.7, 0.85, 0.3), K.box(0.02, 1.0, 0.6, 0x2b3236, -4.39, 0.85, 0.3)); sg(cf, [-4.4, 1.3, 0.3], [-3.68, y(2.3), 0.2], 0.03, 0x23313a); sg(cf, [-4.4, 1.1, 0.5], [-3.75, y(1.4), cz], 0.025, 0x23313a);
    part('hum').add(K.human(-5.6, 2.2, 0.9));
    /* effets animés (visibles à travers la cuve) */
    const fx = part('fx', true), mk = (k, c, r) => Array.from({ length: k }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, depthTest: false })); m.renderOrder = 10; m.visible = false; fx.add(m); return m; });
    const BUB = mk(26, 0xf4f8fa, 0.07), JET = mk(26, 0xffd23f, 0.06), AIR = mk(14, 0x74bcff, 0.05), CUR = mk(14, 0xff6b57, 0.07);
    const flash = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.7, depthTest: false })); flash.renderOrder = 11; flash.visible = false; flash.position.set(0, y(2.4), 0.55); fx.add(flash);
    const path = pts => { const P3 = pts.map(p => new THREE.Vector3(...p)), D = [0]; for (let i = 1; i < P3.length; i++) D.push(D[i - 1] + P3[i].distanceTo(P3[i - 1])); const tot = D[D.length - 1]; return u => { const d = ((u % 1) + 1) % 1 * tot; let i = 1; while (i < D.length - 1 && D[i] < d) i++; const f = (d - D[i - 1]) / (D[i] - D[i - 1] || 1); return P3[i - 1].clone().lerp(P3[i], f); }; };
    const pGas = path([[0.4, y(2.6), 0.6], [1.6, y(3.6), 0.9], [2.9, y(3.92), cz], [2.9, y(4.45), cz], [2.45, y(4.5), cz]]);
    const pSurge = path([[0.2, y(2.4), 0.5], [2.9, y(3.92), cz], [2.9, y(4.45), cz], [1.6, y(4.55), cz], [1.6, y(4.9), cz]]);
    const pJet = path([[-3.0, y(4.45), -1.05], [-3.0, y(5.4), -1.05]]);
    const pAir = path([[-3.75, y(1.25), cz], [-3.75, y(2.1), cz], [-3.75, y(5.7), cz], [-2.3, y(5.7), cz]]);
    const pCur = path([[0.5, y(2.4), -0.6], [-3.4, y(0.6), -1.3], [-3.72, y(0.3), -1.3], [-4.15, y(0.3), -1.3], [-4.15, 0.02, -1.3], [-4.15, 0.02, -3.2]]);
    const pReg = path([[3.85, y(3.0), -0.4], [3.85, y(4.95), -0.4], [3.55, y(5.12), -0.4]]);
    let mode = null, s = 0, breath = 1;
    const glow = (m, c) => { m.emissive = new THREE.Color(c || 0x000000); m.emissiveIntensity = c ? 0.9 : 0; };
    const all = () => [...BUB, ...JET, ...AIR, ...CUR].forEach(m => { m.visible = false; });
    const reset = () => { mode = null; all(); flash.visible = false; flag.visible = false; glow(bmat); glow(rmat); glow(tore.material); };
    const go = (m, cam) => { reset(); mode = m; s = 0; if (cam && api.cam) api.cam(...cam); };
    const lay = (arr, f, sp, on = true) => arr.forEach((m, i) => { m.visible = on; if (on) m.position.copy(f((s * sp + i / arr.length) % 1)); });
    return {
      center: [-0.8, 2.9, 0.3], dist: 15.5, th: -0.8, ph: 1.12, lab: true,
      only: ['buch', 'clap', 'cons', 'niv', 'ass', 'soup', 'therm', 'reg', 'rs', 'mcuve', 'cof'],
      anchors: { buch: [2.6, y(4.15), cz + 0.3], clap: [2.0, y(5.05), cz + 0.2], cons: [0.4, y(6.0), cz], niv: [-1.2, y(5.0), cz + 0.85], ass: [-3.75, y(2.35), cz + 0.25], soup: [-3.0, y(4.75), -1.05], therm: [-3.8, y(3.25), 0.1], reg: [4.25, y(2.4), -0.4], rs: [3.85, y(5.05), -0.4], mcuve: [-4.15, 0.05, -1.9], cof: [-4.75, 0.35, 0.7] },
      inner: { shell: ['cuve', 'rad'], hide: [], t: 'Voir l\'intérieur' },
      actions: [
        { id: 'gaz', t: 'Défaut lent : du gaz', run: () => { go('gaz', [[2.2, y(4.0), 0.8], 9, 0.95, 1.1]); return 'Un point chaud décompose l\'huile : des <b>bulles</b> montent sous le couvercle, prennent le tuyau et sont <b>piégées dans le Buchholz</b>. Le flotteur du haut descend : <b>alarme</b>.'; } },
        { id: 'arc', t: 'Défaut violent : un arc', run: () => { go('arc', [[0, y(3.4), 0], 14, 0.6, 1.1]); return 'Un arc entre spires vaporise l\'huile : la <b>vague d\'huile</b> bascule la palette du Buchholz et la <b>soupape</b> s\'ouvre sur le couvercle. <b>Déclenchement</b> des disjoncteurs HT et BT.'; } },
        { id: 'masse', t: 'Défaut à la masse', run: () => { go('masse', [[-3.9, 0.6, -1.0], 8, -1.25, 1.25]); return 'Un enroulement amorce sur la cuve : le courant de défaut sort par la <b>seule liaison de terre</b>, à travers le <b>tore</b>. Le relais masse-cuve <b>déclenche</b> instantanément.'; } },
        { id: 'resp', t: 'Respiration du conservateur', run: () => { go('resp', [[-3.2, y(3.6), 1.0], 10, -1.0, 1.15]); breath = -breath; return breath > 0 ? 'La charge baisse, l\'huile se contracte : de l\'air <b>entre</b> par l\'assécheur, qui le sèche.' : 'La charge monte, l\'huile se dilate : de l\'air <b>sort</b> par l\'assécheur.'; } },
        { id: 'reg', t: 'Défaut dans le régleur', run: () => { go('reg', [[3.6, y(4.4), -0.4], 8, 1.35, 1.15]); return 'Défaut dans le compartiment du commutateur : l\'huile part d\'un coup vers le conservateur du régleur et bascule le clapet du <b>relais de protection du régleur</b>. <b>Déclenchement</b>, réarmement à la main.'; } },
        { id: 'rz', t: 'Remettre à zéro', run: () => { reset(); return 'Tout est revenu au repos.'; } }
      ],
      tick: dt => {
        if (!mode) return false; s += dt;
        if (mode === 'gaz') { lay(BUB, pGas, 0.12); if (s > 3.5) glow(bmat, 0xffd23f); }
        if (mode === 'arc') { flash.visible = s < 1.2; flash.scale.setScalar(0.6 + Math.min(1, s) * 1.4); flash.material.opacity = Math.max(0, 0.75 - s * 0.6); lay(JET, pSurge, 0.9, s < 4); if (s > 0.6) { glow(bmat, 0xff3b2f); flag.visible = true; } lay(BUB, pJet, 0.8, s > 0.5 && s < 2.2); }
        if (mode === 'masse') { lay(CUR, pCur, 0.35); if (s > 1.0) glow(tore.material, 0xff3b2f); }
        if (mode === 'resp') lay(AIR, pAir, 0.12 * breath);
        if (mode === 'reg') { lay(JET, pReg, 0.9, s < 3); if (s > 0.6) glow(rmat, 0xff3b2f); }
        return true;
      }
    };
  }
};

/* ================= Dictionnaire des codes ANSI (IEEE C37.2) ================= */
const FAM = { I: 'Courant', U: 'Tension et fréquence', Z: 'Distance et stabilité', D: 'Différentielles et terre', M: 'Transformateur (propres)', A: 'Automatismes et commande' };
const ANSI = [
  ['50', 'Surintensité instantanée', 'I', 'Déclenche sans attendre dès que le courant dépasse un seuil élevé. Pour les courts-circuits proches et violents.', 'départs, arrivées, transformateur (côté HT)'],
  ['51', 'Surintensité temporisée', 'I', 'Déclenche après un temps qui dépend du courant (temps inverse) ou fixe. C\'est l\'outil de base de la sélectivité chronométrique.', 'départs, arrivées, secours du transformateur'],
  ['50N/51N', 'Surintensité de terre (résiduelle)', 'I', 'Même principe sur le courant résiduel : la somme des trois courants de phase, nulle sauf défaut à la terre.', 'départs, lignes, transformateur'],
  ['50G/51G', 'Surintensité de terre (tore ou TC de neutre)', 'I', 'Le courant de terre mesuré directement par un tore ou un TC sur la mise à la terre. Exemple : neutre du transformateur, masse-cuve.', 'neutre du transformateur, masse-cuve'],
  ['67', 'Surintensité directionnelle (phases)', 'I', 'Surintensité qui ne déclenche que si le courant va dans un sens donné (vers la ligne, par exemple). Utile en réseau bouclé ou avec plusieurs sources.', 'arrivées en parallèle, réseaux bouclés'],
  ['67N', 'Directionnelle de terre', 'I', 'Détecte les défauts à la terre et leur direction. En HTB, elle complète la 21 pour les défauts très résistants (arbre, végétation).', 'lignes HTB, départs à neutre compensé'],
  ['46', 'Composante inverse (déséquilibre)', 'I', 'Réagit à un déséquilibre des courants : conducteur coupé, phase manquante.', 'départs, machines'],
  ['37', 'Minimum de courant ou de puissance', 'I', 'Réagit quand le courant ou la puissance tombe trop bas.', 'moteurs, pompes, automatismes'],
  ['32', 'Directionnelle de puissance', 'I', 'Réagit à une puissance qui circule dans le mauvais sens (retour de puissance).', 'alternateurs, interconnexions, autoproducteurs'],
  ['27', 'Minimum de tension', 'U', 'Réagit à une tension trop basse : perte de la source, délestage, automatismes de bascule.', 'barres, services auxiliaires, automatismes'],
  ['59', 'Maximum de tension', 'U', 'Réagit à une tension trop haute, pour protéger l\'isolation.', 'barres, lignes longues, condensateurs'],
  ['59N', 'Tension résiduelle', 'U', 'Mesure le déplacement du point neutre : signe d\'un défaut à la terre sur un réseau à neutre isolé ou compensé.', 'barres HTA'],
  ['47', 'Ordre des phases (tension inverse)', 'U', 'Vérifie l\'ordre L1-L2-L3 des tensions et leur équilibre.', 'couplages, moteurs'],
  ['24', 'Surexcitation (V/Hz)', 'U', 'Surveille le rapport tension sur fréquence : trop élevé, le noyau du transformateur sature et chauffe.', 'transformateurs, alternateurs'],
  ['81', 'Fréquence (81U, 81O, 81R)', 'U', 'Fréquence trop basse (U), trop haute (O) ou qui varie trop vite (R). Sert surtout au délestage automatique.', 'départs délestables, alternateurs'],
  ['60', 'Équilibre de tension (surveillance des TT)', 'U', 'Compare les tensions : la fusion d\'un fusible ou l\'ouverture d\'un disjoncteur de TT est détectée, et les fonctions qui ont besoin de la tension (21, 27, 67) sont bloquées.', 'toutes les travées avec TT'],
  ['21', 'Distance (impédance)', 'Z', 'Mesure Z = U / I, proportionnelle à la distance du défaut. Zones : la zone 1 instantanée, les suivantes temporisées.', 'lignes HTB (principale), secours du transformateur'],
  ['68', 'Blocage sur pompage', 'Z', 'Pendant une oscillation de puissance, l\'impédance vue peut traverser les zones sans qu\'il y ait défaut : la 68 bloque la 21.', 'lignes HTB'],
  ['78', 'Rupture de synchronisme', 'Z', 'Détecte une perte de synchronisme entre deux parties du réseau et déclenche à l\'endroit choisi.', 'interconnexions, alternateurs'],
  ['87T', 'Différentielle de transformateur', 'D', 'Compare les courants HT et BT ramenés à la même base. Retenue harmonique 2 (enclenchement) et 5 (surexcitation).', 'transformateurs'],
  ['87B', 'Différentielle de barres', 'D', 'Somme de tous les courants d\'un jeu de barres, avec l\'image des sectionneurs. Zone de contrôle (check zone) en plus.', 'jeux de barres'],
  ['87L', 'Différentielle de ligne', 'D', 'Compare les courants aux deux bouts de la ligne, échangés par fibre optique. Très rapide, insensible aux pompages.', 'lignes HTB, câbles'],
  ['64REF / 87N', 'Terre restreinte', 'D', 'Compare le courant de neutre et le courant résiduel des phases d\'un enroulement étoile : voit les défauts à la terre près du neutre, que la 87T voit mal.', 'enroulements étoile des transformateurs'],
  ['64', 'Détection de terre', 'D', 'Relais de défaut à la terre : masse-cuve, terre stator, etc.', 'masse-cuve, alternateurs'],
  ['63', 'Pression : Buchholz, soupape', 'M', 'Détecteur de pression ou de gaz. Selon les plans, le Buchholz est noté 63 (parfois 80) et la soupape 63.', 'transformateurs, réactances'],
  ['26', 'Température d\'appareil (huile)', 'M', 'Thermostat ou thermomètre à contacts : température de l\'huile.', 'transformateurs'],
  ['49', 'Image thermique (enroulement)', 'M', 'Température de l\'élément qui porte le courant : enroulement d\'un transformateur, câble. Par image thermique ou par calcul dans un relais.', 'transformateurs, câbles, moteurs'],
  ['71', 'Niveau de liquide', 'M', 'Niveau d\'huile du conservateur : bas (alarme), très bas (déclenchement selon les cas).', 'transformateurs'],
  ['80', 'Débit de liquide ou de gaz', 'M', 'Détecteur de débit : relais de protection du régleur (débit d\'huile), clapet de retenue.', 'régleur en charge'],
  ['25', 'Contrôle de synchronisme', 'A', 'N\'autorise une fermeture que si les écarts de tension, de fréquence et d\'angle entre les deux côtés sont petits.', 'disjoncteurs de ligne, couplages'],
  ['79', 'Réenclencheur', 'A', 'Referme automatiquement le disjoncteur après un défaut fugitif (foudre, contact passager).', 'lignes aériennes, départs aériens'],
  ['50BF', 'Défaillance disjoncteur', 'A', 'Si le courant ne disparaît pas après l\'ordre d\'ouverture, ouvre tous les disjoncteurs voisins.', 'toutes les travées HTB'],
  ['85', 'Téléaction (liaison pilote)', 'A', 'Échange de signaux entre les deux bouts d\'une ligne pour accélérer ou bloquer la 21 ou la 67N.', 'lignes HTB'],
  ['86', 'Relais de verrouillage', 'A', 'Garde l\'ordre de déclenchement et interdit la refermeture jusqu\'au réarmement manuel. Typique du transformateur et des barres.', 'transformateurs, barres'],
  ['94', 'Relais de déclenchement', 'A', 'Relais de sortie qui envoie l\'ordre aux bobines du disjoncteur.', 'toutes les travées'],
  ['74', 'Relais d\'alarme', 'A', 'Signalisation d\'un état anormal. La surveillance du circuit de déclenchement (TCM) en fait partie.', 'toutes les travées'],
  ['90', 'Régulation', 'A', 'Dispositif de régulation : par exemple le régulateur de tension qui commande le régleur en charge.', 'transformateurs avec régleur'],
  ['52', 'Disjoncteur', 'A', 'Pas une protection : l\'appareil qui coupe. 52a / 52b désignent ses contacts de position.', 'toutes les travées'],
  ['89', 'Sectionneur', 'A', 'L\'appareil qui sépare visiblement, sans couper de courant.', 'toutes les travées'],
  ['11', 'Équipement multifonction', 'A', 'Un IED qui réalise plusieurs fonctions à la fois : c\'est le cas de presque tous les relais numériques.', 'partout'],
  ['16', 'Équipement de communication', 'A', 'Commutateur ou routeur du réseau de données : il fait partie de la chaîne de protection d\'un poste numérique.', 'poste numérique']];
V.ansidico = el => {
  el.innerHTML = `<div class="hz-ctl">${seg('hz-fam', [['*', 'Tous']].concat(Object.entries(FAM)), '*', 'Famille')}<label class="ctl" style="flex:1 1 200px"><span>Chercher un code ou un mot</span><input type="search" id="hz-q" placeholder="ex. 87, terre, Buchholz" style="width:100%;padding:8px;border-radius:8px;border:1px solid #ffffff3d;background:#0a171c;color:inherit"></label></div><div class="hz-tiles hz-ansi" id="hz-at" style="margin-top:10px"></div><p class="hz-read">Touchez un code.</p>`;
  let fam = '*', q = '';
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const draw = () => { const L2 = ANSI.map((a, i) => [a, i]).filter(([a]) => (fam === '*' || a[2] === fam) && (!q || norm(a.join(' ')).includes(norm(q))));
    $(el, '#hz-at').innerHTML = L2.length ? L2.map(([a, i]) => `<button type="button" data-i="${i}"><b class="hz-code">${a[0]}</b><span>${a[1]}</span></button>`).join('') : '<p>Aucun code ne correspond.</p>'; };
  window.U.onSeg(el, 'hz-fam', v => { fam = v; draw(); }); $(el, '#hz-q').oninput = e => { q = e.target.value.trim(); draw(); };
  $(el, '#hz-at').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; el.querySelectorAll('#hz-at button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); const a = ANSI[b.dataset.i]; read(el, `<b>${a[0]} · ${a[1]}</b> (${FAM[a[2]]}). ${a[3]} <br><b>Où :</b> ${a[4]}.`); };
  draw();
};

/* ================= Le code se lit : numéro + suffixe ================= */
V.ansilire = el => {
  const NUM = [['21', 'distance'], ['50', 'surintensité instantanée'], ['51', 'surintensité temporisée'], ['67', 'directionnelle'], ['87', 'différentielle'], ['81', 'fréquence'], ['59', 'maximum de tension'], ['27', 'minimum de tension']];
  const SUF = [['', 'sans suffixe : phases'], ['N', 'N : neutre, terre calculée (résiduel)'], ['G', 'G : terre mesurée (tore, neutre)'], ['T', 'T : transformateur'], ['B', 'B : barres'], ['L', 'L : ligne'], ['BF', 'BF : défaillance disjoncteur'], ['U', 'U : minimum (under)'], ['O', 'O : maximum (over)'], ['R', 'R : taux de variation (rate)']];
  const OK = { 21: ['', 'N', 'G'], 50: ['', 'N', 'G', 'BF'], 51: ['', 'N', 'G'], 67: ['', 'N'], 87: ['T', 'B', 'L', 'N'], 81: ['U', 'O', 'R'], 59: ['', 'N'], 27: [''] };
  el.innerHTML = `<div class="hz-ctl">${seg('hz-nu', NUM.map(([k]) => [k, k]), '87', 'Numéro')}${seg('hz-su', SUF.map(([k, l]) => [k || '-', k || '(aucun)']), 'T', 'Suffixe')}</div><p class="hz-cap" style="font-size:44px;text-align:center;margin:12px 0"><b class="hz-code" id="hz-cd" style="font-size:44px">87T</b></p><p class="hz-read"></p>`;
  let nu = '87', su = 'T';
  const upd = () => { const s2 = su === '-' ? '' : su, ok = OK[nu].includes(s2), N1 = NUM.find(x => x[0] === nu)[1], S1 = SUF.find(x => x[0] === s2)[1];
    $(el, '#hz-cd').textContent = nu + s2; $(el, '#hz-cd').style.color = ok ? '' : '#86a0a7';
    read(el, ok ? `<b>${nu}${s2}</b> = ${N1}, ${S1.split(' : ')[1] || 'sur les phases'}. ${{ '87T': 'La différentielle qui protège le transformateur.', '87B': 'La protection de barres.', '87L': 'La différentielle de ligne, par fibre.', '87N': 'La terre restreinte d\'un enroulement.', '50BF': 'La défaillance disjoncteur.', '67N': 'La directionnelle de terre.', '51N': 'La surintensité de terre temporisée.', '81U': 'Le délestage par fréquence basse.', '81R': 'Le délestage sur pente de fréquence (df/dt).' }[nu + s2] || ''}` : `<b>${nu}${s2}</b> : cette combinaison ne se rencontre pas, ou rarement. Essayez un autre suffixe.`); };
  window.U.onSeg(el, 'hz-nu', v => { nu = v; upd(); }); window.U.onSeg(el, 'hz-su', v => { su = v; upd(); }); upd();
};

/* ================= Protéger un transformateur : qui agit ? ================= */
V.ptr = el => {
  const F = [['87T', 'Différentielle'], ['64REF', 'Terre restreinte'], ['50/51 HT', 'Surintensité HT'], ['50/51 BT', 'Surintensité BT'], ['51N', 'Terre du neutre'], ['49', 'Image thermique'], ['24', 'Surexcitation'], ['63 26 71 80', 'Protections propres']];
  const SC = {
    sp: ['Court-circuit entre quelques spires', [150, 158], { '87T': 's', '63 26 71 80': 'o' }, 'Dans la spire en court-circuit, le courant est énorme, mais <b>vu des bornes</b> il change à peine : la 87T peut ne pas le voir. Le <b>Buchholz</b>, lui, voit le gaz et la vague d\'huile : c\'est souvent lui qui déclenche le premier.'],
    tf: ['Défaut à la terre près du neutre', [176, 196], { '64REF': 'o', '87T': 's', '51N': 's' }, 'Près du neutre, la tension est faible : le courant de défaut est petit. La 87T le voit mal ; la <b>terre restreinte 64REF</b>, qui compare neutre et phases de cet enroulement, le voit nettement et déclenche. La 51N du neutre est en secours, temporisée.'],
    pc: ['Court-circuit franc aux bornes HT', [150, 112], { '87T': 'o', '50/51 HT': 'o', '64REF': 's' }, 'Gros défaut dans la zone : la <b>87T</b> déclenche en quelques dizaines de millisecondes. Le <b>50 HT</b> (instantané) aussi, puisque le courant dépasse son seuil haut.'],
    ex: ['Court-circuit sur la barre 90 kV', [210, 336], { '50/51 BT': 's', '50/51 HT': 's', '51N': 's' }, 'Défaut <b>hors zone</b> : le courant traverse le transformateur, entrée = sortie, la 87T reste stable. C\'est la protection de barres 90 kV qui l\'élimine. Les 50/51 du transformateur démarrent et attendent : elles sont le <b>secours</b> si la protection de barres échoue.'],
    sc: ['Surcharge de 120 % pendant des heures', null, { '49': 's', '63 26 71 80': 's' }, 'Pas de défaut, mais une chaleur qui use l\'isolation : <b>49 et 26</b> donnent l\'alarme, puis déclenchent si ça dure. Les 50/51 sont réglées au-dessus de la surcharge admissible et ne bougent pas.'],
    vf: ['Tension haute et fréquence basse', null, { '24': 'o' }, 'Le rapport U/f trop élevé sature le noyau : il chauffe. La <b>24</b> déclenche après une temporisation. La 87T voit un courant magnétisant riche en harmonique 5 et se retient.'],
    ap: ['Mise sous tension (courant d\'appel)', null, { '87T': 's', '50/51 HT': 's' }, 'À l\'enclenchement, le noyau appelle un courant qui peut valoir plusieurs fois le nominal, d\'un seul côté. La 87T verrait une grosse différence… mais elle reconnaît l\'<b>harmonique 2</b> et se retient. Le 50 HT est réglé au-dessus, ou retenu lui aussi.']
  };
  el.innerHTML = S(560, 370, `
    ${L(60, 30, 260, 30, 'hv', 5)}${T(64, 22, 'barre 225 kV', { a: 'start', c: 'hv', s: 12, w: 700 })}${L(160, 30, 160, 140, 'hv', 2.5)}<rect x="149" y="64" width="22" height="22" rx="3" fill="${C.hv}"/>${T(130, 80, '52 HT', { a: 'end', s: 11, c: 'mut' })}
    <ellipse cx="160" cy="112" rx="13" ry="6" fill="none" stroke="${YEL}" stroke-width="3"/>${T(130, 116, 'TC HT', { a: 'end', s: 11, c: 'al' })}
    <circle cx="160" cy="166" r="28" fill="none" stroke="${C.hv}" stroke-width="3"/><circle cx="160" cy="206" r="28" fill="none" stroke="${C.mv}" stroke-width="3"/>${T(110, 170, '225 kV YN', { a: 'end', s: 11, c: 'hv' })}${T(110, 210, '90 kV', { a: 'end', s: 11, c: 'mv' })}
    ${L(188, 166, 230, 166, 'mut', 2)}${L(230, 166, 230, 232, 'mut', 2)}<ellipse cx="230" cy="204" rx="11" ry="5" fill="none" stroke="${YEL}" stroke-width="3"/>${T(244, 208, 'TC neutre', { a: 'start', s: 11, c: 'al' })}${gnd(230, 234)}
    ${L(160, 234, 160, 336, 'mv', 2.5)}<ellipse cx="160" cy="262" rx="13" ry="6" fill="none" stroke="${YEL}" stroke-width="3"/>${T(130, 266, 'TC BT', { a: 'end', s: 11, c: 'al' })}<rect x="149" y="286" width="22" height="22" rx="3" fill="${C.mv}"/>${T(130, 302, '52 BT', { a: 'end', s: 11, c: 'mut' })}
    ${L(60, 336, 260, 336, 'mv', 5)}${T(64, 356, 'barre 90 kV', { a: 'start', c: 'mv', s: 12, w: 700 })}
    <g id="hz-fx"></g>
    ${F.map(([c, t], i) => `<g id="hz-f${i}"><rect x="300" y="${22 + i * 40}" width="240" height="32" rx="7" fill="${C.pn}" stroke="${C.mut}" stroke-width="2"/>${T(312, 43 + i * 40, c, { a: 'start', s: 14, w: 700, c: 'al' })}${T(530, 43 + i * 40, t, { a: 'end', s: 12 })}</g>`).join('')}
    ${T(420, 356, 'rouge : déclenche · jaune : voit, attend ou se retient', { s: 11, c: 'mut' })}`, 'Protections électriques d\'un transformateur') +
    ctl(seg('hz-ps', Object.entries(SC).map(([k, v]) => [k, v[0]]), 'sp', 'Que se passe-t-il ?')) + '<p class="hz-read"></p>';
  const upd = k => { const [, pos, st, txt] = SC[k];
    F.forEach(([c], i) => { const r = $(el, `#hz-f${i} rect`), v = st[c]; r.setAttribute('stroke', v === 'o' ? RED : v === 's' ? YEL : C.mut); r.setAttribute('fill', v === 'o' ? '#4a1f1c' : v === 's' ? '#463c14' : C.pn); });
    $(el, '#hz-fx').innerHTML = pos ? bolt(pos[0] + 6, pos[1] - 16, 1) : k === 'sc' ? T(246, 136, '🌡', { s: 26 }) : k === 'vf' ? T(250, 140, 'U ↑  f ↓', { s: 15, c: 'al', w: 700 }) : T(250, 140, 'enclenchement', { s: 13, c: 'al', w: 700 });
    read(el, txt); };
  window.U.onSeg(el, 'hz-ps', upd); upd('sp');
};

/* ================= Barres et couplage : 87B, zone morte, 50BF ================= */
V.pbb = el => {
  const BAYS = [['L1', 80, 1], ['T1', 170, 1], ['L2', 400, 2], ['T2', 490, 2]];
  el.innerHTML = S(560, 300, `
    <g id="hz-z"></g>
    ${L(30, 50, 540, 50, 'hv', 5)}${T(34, 42, 'barre 1', { a: 'start', s: 12, w: 700, c: 'hv' })}${L(30, 110, 540, 110, 'mv', 5)}${T(34, 132, 'barre 2', { a: 'start', s: 12, w: 700, c: 'mv' })}
    ${BAYS.map(([nm, x, b]) => `<circle cx="${x}" cy="50" r="6" fill="${b === 1 ? C.ink : C.bg}" stroke="${C.ink}" stroke-width="2"/><circle cx="${x + 14}" cy="110" r="6" fill="${b === 2 ? C.ink : C.bg}" stroke="${C.ink}" stroke-width="2"/>${L(x, 56, x, 150, b === 1 ? 'ink' : 'mut', 2, b === 1 ? '' : 'stroke-dasharray="3 4"')}${L(x + 14, 116, x + 14, 150, b === 2 ? 'ink' : 'mut', 2, b === 2 ? '' : 'stroke-dasharray="3 4"')}${L(x, 150, x + 14, 150, 'ink', 2)}${L(x + 7, 150, x + 7, 250, 'ink', 2.5)}<g id="hz-cb-${nm}"></g><ellipse cx="${x + 7}" cy="206" rx="11" ry="5" fill="none" stroke="${YEL}" stroke-width="2.5"/>${T(x + 7, 272, nm, { s: 13, w: 700 })}`).join('')}
    ${L(285, 50, 285, 110, 'ink', 2.5)}<g id="hz-cb-CP"></g><ellipse cx="285" cy="96" rx="10" ry="4.5" fill="none" stroke="${YEL}" stroke-width="2.5"/>${T(300, 70, 'couplage', { a: 'start', s: 12, c: 'mut' })}${T(300, 100, 'TC', { a: 'start', s: 11, c: 'al' })}
    <g id="hz-fx"></g><g id="hz-lg"></g>`, 'Protection de barres d\'un poste double barre') +
    ctl(seg('hz-bs', [['b1', 'Défaut sur la barre 1'], ['ex', 'Défaut sur la ligne L2'], ['zm', 'Défaut en zone morte du couplage'], ['bf', 'Disjoncteur de L1 bloqué']], 'b1', 'Situation') + btn('re', 'Rejouer')) + '<p class="hz-read"></p>';
  let mode = 'b1';
  const cbY = { L1: 180, T1: 180, L2: 180, T2: 180, CP: 72 }, cbX = { L1: 87, T1: 177, L2: 407, T2: 497, CP: 285 };
  const cb = (k, st) => { const x = cbX[k], y = cbY[k]; $(el, `#hz-cb-${k}`).innerHTML = `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="3" fill="${st === 'o' ? C.bg : st === 'x' ? '#7a1f1a' : C.ink}" stroke="${st === 'o' ? GRN : st === 'x' ? RED : C.ink}" stroke-width="2.5"/>` + (st === 'x' ? T(x, y + 5, '✕', { s: 14, c: 'hv', w: 700 }) : ''); };
  const zone = (b1, b2) => `${b1 ? `<rect x="24" y="34" width="522" height="30" rx="8" fill="${RED}" fill-opacity=".14" stroke="${RED}" stroke-dasharray="6 4"/>` : ''}${b2 ? `<rect x="24" y="94" width="522" height="30" rx="8" fill="${C.mv}" fill-opacity=".14" stroke="${C.mv}" stroke-dasharray="6 4"/>` : ''}`;
  const draw = s => {
    const st = { L1: 'c', T1: 'c', L2: 'c', T2: 'c', CP: 'c' }; let fx = '', z = '', txt = '';
    if (mode === 'b1') { fx = bolt(236, 34, 1); if (s > 0.8) { z = zone(1, 0); ['L1', 'T1', 'CP'].forEach(k => st[k] = 'o'); txt = '<b>87B, zone barre 1</b> : la somme des courants des travées raccordées à la barre 1 (d\'après l\'<b>image des sectionneurs</b>) n\'est plus nulle, et la <b>zone de contrôle</b> (tout le poste) confirme. Elle ouvre L1, T1 et le couplage. La barre 2 continue avec L2 et T2.'; } else txt = 'Un défaut sur la barre 1…'; }
    if (mode === 'ex') { fx = bolt(414, 232, 1); if (s > 0.8) { st.L2 = 'o'; txt = 'Défaut <b>au-delà du TC</b> de L2 : pour la protection de barres, tout ce qui entre ressort, somme nulle, elle reste <b>stable</b>. C\'est la protection de la <b>ligne L2</b> qui ouvre son disjoncteur.'; } else txt = 'Un défaut sur la ligne L2, juste à la sortie du poste…'; }
    if (mode === 'zm') { fx = bolt(292, 76, 0.9); if (s > 0.8) { z = zone(1, 0); ['L1', 'T1', 'CP'].forEach(k => st[k] = 'o'); txt = '1. Le défaut est entre le disjoncteur et le TC du couplage. Pour la 87B il est côté barre 1 : la <b>zone barre 1</b> déclenche, couplage compris.'; } if (s > 3) { z = zone(1, 1); ['L2', 'T2'].forEach(k => st[k] = 'o'); txt = '2. Mais le défaut est toujours alimenté par la barre 2, à travers le TC ! Disjoncteur de couplage ouvert, la logique de <b>zone morte</b> retire ce TC de la mesure : le défaut apparaît dans la <b>zone barre 2</b>, qui déclenche à son tour. Tout le poste est coupé, mais le défaut est éliminé.'; } if (s <= 0.8) txt = 'Un défaut dans le petit espace entre le disjoncteur de couplage et son TC : la « <b>zone morte</b> »…'; }
    if (mode === 'bf') { fx = bolt(94, 236, 1); st.L1 = s > 0.8 ? 'x' : 'c'; if (s > 0.8) txt = '1. La protection de L1 donne l\'ordre d\'ouverture… mais le disjoncteur de L1 <b>reste fermé</b> (mécanisme bloqué).'; else txt = 'Un défaut sur la ligne L1…'; if (s > 3) { z = zone(1, 0); ['T1', 'CP'].forEach(k => st[k] = 'o'); txt = '2. Après une temporisation courte (de l\'ordre de 150 à 250 ms), la <b>50BF</b> constate que le courant circule toujours : elle ouvre <b>tous les disjoncteurs de la barre 1</b> (T1, couplage), en passant par la protection de barres. Elle peut aussi envoyer un ordre au poste d\'en face.'; } }
    Object.entries(st).forEach(([k, v]) => cb(k, v)); $(el, '#hz-fx').innerHTML = fx; $(el, '#hz-z').innerHTML = z; read(el, txt);
  };
  const tl = timeline(el, draw);
  window.U.onSeg(el, 'hz-bs', v => { mode = v; tl.restart(); }); onB(el, () => tl.restart());
  return tl.stop;
};

/* ================= Protéger une ligne : 21, 85, 87L, 67N, 79 ================= */
V.pli = el => {
  const XA = 90, XB = 470, X = p => XA + (XB - XA) * p / 100;
  el.innerHTML = S(560, 250, `
    <rect x="20" y="70" width="56" height="60" rx="8" fill="${C.pn}" stroke="${C.ink}"/>${T(48, 96, 'poste', { s: 11 })}${T(48, 112, 'A', { s: 15, w: 700 })}<rect x="484" y="70" width="56" height="60" rx="8" fill="${C.pn}" stroke="${C.ink}"/>${T(512, 96, 'poste', { s: 11 })}${T(512, 112, 'B', { s: 15, w: 700 })}
    ${L(76, 100, 484, 100, 'hv', 4)}<rect x="80" y="90" width="18" height="20" rx="3" fill="${C.ink}" id="hz-ca"/><rect x="462" y="90" width="18" height="20" rx="3" fill="${C.ink}" id="hz-cb"/>
    <g id="hz-za"></g><g id="hz-zb"></g><g id="hz-tx"></g><g id="hz-f"></g>
    ${T(280, 240, '', { id: 'hz-res', s: 14, w: 700 })}`, 'Protections d\'une ligne HTB') +
    ctl(rng('hz-p', 'Position du défaut depuis A', 2, 98, 2, 90, '90 %') + seg('hz-ty', [['f', 'Défaut franc'], ['r', 'Défaut très résistant (arbre)']], 'f', 'Type de défaut') + seg('hz-sch', [['21', 'Distance 21 seule'], ['pott', '21 + téléaction 85'], ['87l', 'Différentielle 87L (fibre)']], '21', 'Protection principale') + seg('hz-dur', [['fug', 'Défaut fugitif'], ['per', 'Défaut permanent']], 'fug', 'Le défaut')) + '<p class="hz-read"></p>';
  let p = 90, ty = 'f', sch = '21', dur = 'fug';
  const upd = () => {
    $(el, '#hz-p-o').textContent = p + ' %';
    const zA = `<rect x="${XA}" y="128" width="${X(80) - XA}" height="14" rx="3" fill="${GRN}" fill-opacity=".3" stroke="${GRN}"/>${T(XA + 4, 139, 'A : zone 1', { a: 'start', s: 11, c: 'lv' })}<rect x="${XA}" y="146" width="${X(120 > 100 ? 100 : 120) - XA + 30}" height="14" rx="3" fill="${YEL}" fill-opacity=".18" stroke="${YEL}"/>${T(XA + 4, 157, 'A : zone 2 (au-delà de B)', { a: 'start', s: 11, c: 'al' })}`;
    const zB = `<rect x="${X(20)}" y="58" width="${XB - X(20)}" height="14" rx="3" fill="${GRN}" fill-opacity=".3" stroke="${GRN}"/>${T(XB - 4, 69, 'B : zone 1', { a: 'end', s: 11, c: 'lv' })}<rect x="${XA - 30}" y="40" width="${XB - XA + 30}" height="14" rx="3" fill="${YEL}" fill-opacity=".18" stroke="${YEL}"/>${T(XB - 4, 51, 'B : zone 2', { a: 'end', s: 11, c: 'al' })}`;
    const show21 = sch !== '87l'; $(el, '#hz-za').innerHTML = show21 ? zA : ''; $(el, '#hz-zb').innerHTML = show21 ? zB : '';
    $(el, '#hz-f').innerHTML = bolt(X(p) + 6, 80, 1) + (ty === 'r' ? T(X(p), 196, 'arbre : grande résistance', { s: 11, c: 'al' }) : '');
    let tA, tB, why;
    if (sch === '87l') { tA = tB = 30; why = 'La <b>87L</b> compare les courants aux deux bouts par fibre : défaut <b>dans la ligne</b>, où qu\'il soit, ' + (ty === 'r' ? 'même résistant (elle est très sensible), ' : '') + 'les deux bouts déclenchent ensemble.'; }
    else if (ty === 'r') { tA = tB = sch === 'pott' ? 120 : 1000; why = 'Défaut très résistant : l\'impédance mesurée est hors des zones de la 21, <b>elle ne voit rien</b>. C\'est la <b>67N</b> (directionnelle de terre) qui le détecte : ' + (sch === 'pott' ? 'avec la téléaction, les deux bouts confirment que le défaut est devant eux et déclenchent vite.' : 'seule, elle doit être temporisée pour rester sélective (de l\'ordre de la seconde).'); }
    else { const a1 = p <= 80, b1 = 100 - p <= 80; tA = a1 ? 30 : 300; tB = b1 ? 30 : 300;
      if (sch === 'pott') { if (!a1 && b1) tA = 45; if (!b1 && a1) tB = 45; why = `Téléaction à autorisation (85) : le bout qui voit le défaut en zone 1 envoie un signal ; l'autre, qui le voit en zone 2, déclenche aussitôt. <b>Les deux bouts sont rapides partout.</b>`; }
      else why = !a1 ? `Le défaut est à ${p} % de A : au-delà de la zone 1 de A (80 %). A attend la <b>zone 2 (≈ 0,3 s)</b>, B déclenche tout de suite. La téléaction supprimerait cette attente.` : !b1 ? `Le défaut est près de A : B le voit en zone 2 et attend ≈ 0,3 s.` : 'Défaut au milieu : les deux bouts le voient en zone 1, déclenchement rapide.'; }
    const f = t => t >= 1000 ? '≈ 1 s' : t >= 300 ? '≈ 0,3 s' : '≈ ' + t + ' ms';
    $(el, '#hz-tx').innerHTML = sch === 'pott' ? `<path d="M${XA + 10},${190} Q280,${206} ${XB - 10},190" fill="none" stroke="${C.vio}" stroke-dasharray="5 4" stroke-width="2"/>${T(280, 216, 'téléaction 85', { s: 11, c: 'vio' })}` : sch === '87l' ? `<path d="M${XA + 10},190 Q280,206 ${XB - 10},190" fill="none" stroke="${C.mv}" stroke-dasharray="2 3" stroke-width="2.5"/>${T(280, 216, 'fibre optique 87L', { s: 11, c: 'mv' })}` : '';
    $(el, '#hz-res').textContent = `A déclenche en ${f(tA)} · B déclenche en ${f(tB)}`;
    const rec = dur === 'fug' ? ' Puis le <b>79</b> referme après un temps mort (de l\'ordre de la seconde) : le défaut a disparu, la ligne repart. Pour une refermeture triphasée, le <b>25</b> vérifie d\'abord le synchronisme.' : ' Le <b>79</b> referme… sur le défaut, qui est toujours là : nouveau déclenchement, cette fois <b>définitif</b>.';
    read(el, why + rec);
  };
  $(el, '#hz-p').oninput = e => { p = +e.target.value; upd(); };
  window.U.onSeg(el, 'hz-ty', v => { ty = v; upd(); }); window.U.onSeg(el, 'hz-sch', v => { sch = v; upd(); }); window.U.onSeg(el, 'hz-dur', v => { dur = v; upd(); }); upd();
};

/* ================= Départs HTA : sélectivité des 50/51 ================= */
V.pde = el => {
  const W = 560, H = 330, x0 = 60, x1 = 540, y0 = 290, y1 = 20, lx = i => x0 + (Math.log10(i) - 2) / (Math.log10(20000) - 2) * (x1 - x0), ly = t => y0 - (Math.log10(t) + 2) / 3 * (y0 - y1);
  let g = ''; [100, 1000, 10000].forEach(i => { g += L(lx(i), y0, lx(i), y1, '#ffffff22', 1) + T(lx(i), y0 + 16, i >= 1000 ? i / 1000 + ' kA' : i + ' A', { s: 11, c: 'mut' }); }); [0.01, 0.1, 1, 10].forEach(t => { g += L(x0, ly(t), x1, ly(t), '#ffffff22', 1) + T(x0 - 6, ly(t) + 4, String(t).replace('.', ',') + ' s', { a: 'end', s: 11, c: 'mut' }); });
  el.innerHTML = S(W, H + 10, `${g}${L(x0, y0, x1, y0, 'mut', 1.5)}${L(x0, y0, x0, y1, 'mut', 1.5)}${T(300, H + 8, 'courant de défaut vu par les deux protections', { s: 12, c: 'mut' })}
    <path id="hz-ca" fill="none" stroke="${RED}" stroke-width="3"/><path id="hz-cd" fill="none" stroke="${C.mv}" stroke-width="3"/>${T(72, 250, 'arrivée 33 kV', { a: 'start', s: 12, c: 'hv', w: 700 })}${T(72, 268, 'départ 33 kV', { a: 'start', s: 12, c: 'mv', w: 700 })}
    <g id="hz-if"></g>`, 'Courbes de sélectivité arrivée et départ') +
    ctl(rng('hz-i', 'Courant de défaut', 400, 12000, 100, 3000, '3 000 A') + rng('hz-td', 'Multiplicateur de temps du départ (TMS)', 0.05, 0.5, 0.01, 0.1, '0,10') + rng('hz-ta', 'Multiplicateur de temps de l\'arrivée (TMS)', 0.05, 1, 0.01, 0.3, '0,30')) + '<p class="hz-read"></p>';
  const IsD = 300, IsA = 800, I50 = 4000; let If = 3000, td = 0.1, ta = 0.3;
  const si = (I, Is, k) => I <= Is * 1.05 ? Infinity : k * 0.14 / (Math.pow(I / Is, 0.02) - 1);
  const curve = (Is, k, inst) => { let d = ''; for (let e = Math.log10(Is * 1.06); e <= Math.log10(20000); e += 0.02) { const I = 10 ** e; let t = si(I, Is, k); if (inst && I >= inst) t = Math.min(t, 0.05); t = clamp(t, 0.01, 10); d += (d ? 'L' : 'M') + lx(I).toFixed(1) + ',' + ly(t).toFixed(1); } return d; };
  const upd = () => {
    $(el, '#hz-ca').setAttribute('d', curve(IsA, ta)); $(el, '#hz-cd').setAttribute('d', curve(IsD, td, I50));
    let tD = si(If, IsD, td); if (If >= I50) tD = 0.05; const tA = si(If, IsA, ta), m = tA - tD;
    $(el, '#hz-if').innerHTML = L(lx(If), y0, lx(If), y1, 'al', 1.5, 'stroke-dasharray="4 4"') + (isFinite(tD) ? `<circle cx="${lx(If)}" cy="${ly(clamp(tD, 0.01, 10))}" r="6" fill="${C.mv}"/>` : '') + (isFinite(tA) ? `<circle cx="${lx(If)}" cy="${ly(clamp(tA, 0.01, 10))}" r="6" fill="${RED}"/>` : '');
    $(el, '#hz-i-o').textContent = n(If, 0) + ' A'; $(el, '#hz-td-o').textContent = n(td, 2); $(el, '#hz-ta-o').textContent = n(ta, 2);
    const ft = t => isFinite(t) ? n(t, 2) + ' s' : 'ne déclenche pas';
    read(el, `Départ : <b>${ft(tD)}</b>${If >= I50 ? ' (seuil instantané 50 dépassé)' : ''} · arrivée : <b>${ft(tA)}</b>. ${isFinite(tA) ? (m >= 0.3 ? `Écart de ${n(m, 2)} s : <b>sélectif</b>. Le départ élimine son défaut, l'arrivée reste fermée et les autres départs gardent la tension.` : `Écart de ${n(Math.max(0, m), 2)} s : <b>pas sélectif</b>. On vise en général au moins 0,3 s (temps d'ouverture du disjoncteur + marges). Augmentez le TMS de l'arrivée ou baissez celui du départ.`) : 'L\'arrivée ne voit pas ce courant (sous son seuil) : seul le départ agit.'} Courbes CEI « inverse » : t = TMS × 0,14 / ((I/Is)<sup>0,02</sup> − 1), Is = ${IsD} A au départ, ${IsA} A à l'arrivée.`);
  };
  $(el, '#hz-i').oninput = e => { If = +e.target.value; upd(); }; $(el, '#hz-td').oninput = e => { td = +e.target.value; upd(); }; $(el, '#hz-ta').oninput = e => { ta = +e.target.value; upd(); }; upd();
};

/* ================= Plan de protection d'un poste : cliquez un élément ================= */
V.plan2 = el => {
  const E = {
    l225: ['Ligne 225 kV', '87L et/ou 21 (deux protections principales indépendantes)', '67N terre résistante, 85 téléaction, 68 blocage pompage, 60 surveillance TT', '79 réenclencheur, 25 synchronisme, 50BF'],
    b225: ['Jeu de barres 225 kV', '87B avec image des sectionneurs et zone de contrôle', 'zones 2 et 3 des lignes voisines, 50BF', 'logique de zone morte du couplage'],
    cp: ['Couplage 225 kV', '50/51 de couplage', '50BF', 'gestion de la zone morte, 25 pour coupler deux barres'],
    t1: ['Transformateur 225/90 kV', '87T, 64REF, protections propres (63, 26, 49, 71, 80), masse-cuve', '50/51 HT et BT, 51N neutre, 21 de secours possible', '86 verrouillage, 24 surexcitation, 90 régulation du régleur'],
    b90: ['Jeu de barres 90 kV', '87B', 'secours par les 50/51 BT des transformateurs et les zones 2 des lignes', '50BF'],
    l90: ['Ligne 90 kV', '21 et/ou 87L', '67N, 50/51 de secours', '79, 25, 50BF'],
    t33: ['Transformateur 90/33 kV', '87T, protections propres, masse-cuve', '50/51 HT, 50/51 BT, 51N ou 51G du neutre (souvent mis à la terre par une impédance)', '86, 90 régulation'],
    d33: ['Départs 33 kV', '50/51 et 50N/51N (ou 67N selon le neutre)', 'l\'arrivée 33 kV, plus lente (sélectivité chronométrique)', '79 sur les départs aériens, 81 délestage, 46 conducteur coupé']
  };
  const box = (k, x, y, w, h, t, c) => `<g data-e="${k}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${C.pn}" stroke="${col(c)}" stroke-width="2"/>${T(x + w / 2, y + h / 2 + 5, t, { s: 12, w: 700 })}</g>`;
  el.innerHTML = S(560, 330, `
    ${L(40, 30, 40, 70, 'hv', 2.5)}${L(140, 30, 140, 70, 'hv', 2.5)}
    ${box('l225', 10, 4, 60, 26, 'L1 225', 'hv')}${box('l225', 110, 4, 60, 26, 'L2 225', 'hv')}
    ${L(20, 80, 520, 80, 'hv', 5)}${L(20, 100, 520, 100, 'hv', 5)}<g data-e="b225" style="cursor:pointer"><rect x="300" y="72" width="220" height="36" fill="transparent" stroke="none"/></g>${box('b225', 380, 118, 140, 24, 'barres 225 kV', 'hv')}
    ${L(250, 80, 250, 100, 'ink', 3)}${box('cp', 222, 44, 56, 24, 'couplage', 'mut')}
    ${L(90, 100, 90, 150, 'hv', 2.5)}${L(200, 100, 200, 150, 'hv', 2.5)}${box('t1', 60, 150, 60, 38, 'T1', 'hv')}${box('t1', 170, 150, 60, 38, 'T2', 'hv')}${T(145, 206, '225/90 kV', { s: 11, c: 'mut' })}
    ${L(90, 188, 90, 230, 'mv', 2.5)}${L(200, 188, 200, 230, 'mv', 2.5)}${L(40, 230, 400, 230, 'mv', 5)}${box('b90', 270, 238, 130, 24, 'barres 90 kV', 'mv')}
    ${L(330, 230, 330, 200, 'mv', 2.5)}${L(380, 230, 380, 200, 'mv', 2.5)}${box('l90', 300, 172, 50, 26, 'L 90', 'mv')}${box('l90', 356, 172, 50, 26, 'L 90', 'mv')}
    ${L(60, 230, 60, 262, 'mv', 2.5)}${box('t33', 30, 262, 60, 34, '90/33', 'mv')}${L(60, 296, 60, 312, 'lv', 2.5)}${L(20, 312, 260, 312, 'lv', 5)}
    ${[120, 170, 220].map(x => L(x, 312, x, 290, 'lv', 2.5)).join('')}${box('d33', 105, 264, 130, 24, 'départs 33 kV', 'lv')}
    ${T(470, 300, 'Touchez un élément', { s: 13, c: 'al', w: 700 })}`, 'Plan de protection d\'un poste 225/90/33 kV') + '<div id="hz-pt"></div>';
  el.addEventListener('click', e => { const g = e.target.closest('[data-e]'); if (!g) return; el.querySelectorAll('[data-e] rect').forEach(r => r.setAttribute('stroke-width', '2')); el.querySelectorAll(`[data-e="${g.dataset.e}"] rect`).forEach(r => r.setAttribute('stroke-width', '4'));
    const [t, p1, p2, p3] = E[g.dataset.e]; $(el, '#hz-pt').innerHTML = `<div class="scroll"><table class="hz-tab"><thead><tr><th colspan="2">${t}</th></tr></thead><tbody><tr><td><b>Principales</b></td><td>${p1}</td></tr><tr><td><b>Secours</b></td><td>${p2}</td></tr><tr><td><b>Automatismes et compléments</b></td><td>${p3}</td></tr></tbody></table></div>`; });
};
}
