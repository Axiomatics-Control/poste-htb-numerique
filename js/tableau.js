/* Module : étude de cas d'un tableau GIS 36 kV double barre (12 cellules).
   Inspiré d'un dossier « conforme à exécution » réel, anonymisé et redessiné : aucun nom de client, de projet ni de constructeur. */
{
const U = window.U, esc = U.esc, n = U.n;
const C = { hv: '#ff6b57', mv: '#5ab0ff', lv: '#35d08f', al: '#ffd23f', vio: '#c792ff', ink: '#dbe6e9', mut: '#86a0a7', dead: '#506870', bg: '#0e2027', pn: '#16323b', cu: '#d4894a', am: '#ffa53a' };
const L = (x1, y1, x2, y2, c = C.ink, w = 2, o = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" fill="${o.c || C.ink}" font-size="${o.s || 13}" font-weight="${o.w || 500}"${o.id ? ` id="${o.id}"` : ''}>${s}</text>`;
const BOX = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 6}" fill="${o.f || C.pn}" stroke="${o.c || C.mut}" stroke-width="${o.w || 1.5}" ${o.x || ''}/>`;
const SVG = (w, h, inner, lab) => `<div class="scroll"><svg viewBox="0 0 ${w} ${h}" width="100%" style="min-width:${Math.min(w, 520)}px;display:block;font-family:'Barlow Semi Condensed',Barlow,sans-serif" role="img" aria-label="${esc(lab)}">${inner}</svg></div>`;
const lamp = (x, y, on, c, lab) => `<circle cx="${x}" cy="${y}" r="9" fill="${on ? c : '#24373e'}" stroke="${c}" stroke-width="2"/>${on ? `<circle cx="${x}" cy="${y}" r="15" fill="${c}" fill-opacity=".18"/>` : ''}${T(x, y + 24, lab, { s: 10.5, c: on ? c : C.mut, w: 700 })}`;
const gnd = (x, y, c = C.mut) => `<path d="M${x - 9},${y}h18M${x - 5.5},${y + 4.5}h11M${x - 2},${y + 9}h4" stroke="${c}" stroke-width="2" fill="none"/>`;
const bolt = (x, y, s = 1, c = C.al) => `<path d="M${x},${y} l${-7 * s},${14 * s} h${6 * s} l${-5 * s},${14 * s} l${13 * s},${-18 * s} h${-6 * s} l${5 * s},${-10 * s}z" fill="${c}"/>`;
const segH = (id, o, v, l) => U.seg(id, o, v, l);
const store = { get: (k, d) => U.store.get('tab.' + k, d), set: (k, v) => U.store.set('tab.' + k, v) };

/* ================= Données du tableau (valeurs types, anonymisées) ================= */
const FN = { 50: 'Surintensité instantanée', 51: 'Surintensité temporisée', '50N': 'Terre instantanée', '51N': 'Terre temporisée', 67: 'Directionnelle de phase', '67N': 'Directionnelle de terre', 46: 'Déséquilibre (composante inverse)', 49: 'Image thermique', 37: 'Minimum de courant', 79: 'Réenclencheur', 27: 'Minimum de tension', 59: 'Maximum de tension', '59N': 'Tension résiduelle', 25: 'Contrôle de synchronisme', '81U': 'Fréquence basse', '81O': 'Fréquence haute', '81R': 'Pente de fréquence (df/dt)', TCS: 'Surveillance des 2 circuits de déclenchement (notée 95 sur le plan, 74 dans la norme IEEE C37.2)', 86: 'Verrouillage après déclenchement', LBB: 'Protection de barres par verrouillage inverse (50LBB) : reçoit les blocages', BLK: 'Envoie un blocage aux arrivées et au couplage dès qu\'elle voit un défaut' };
const FDEP = ['50', '51', '50N', '51N', '67', '67N', '46', '49', '37', '79', '81U', '81O', '81R', 'TCS', '86', 'BLK'];
const FARR = ['50', '51', '50N', '51N', '67', '67N', '46', '49', '37', '79', '27', '59', '59N', '25', '81U', '81O', '81R', 'TCS', '86', 'LBB'];
const TY = {
  A: { t: 'Arrivée', c: C.hv, In: 2500, ct: { r: [1600, 800], va: 10, k: ['5P20', '0,5', '5P20', '5P20'], o: 'dans la cuve de gaz, en résine coulée' }, vt: true, tore: false, cab: '3 câbles unipolaires de 630 mm² par phase', fn: FARR,
    role: 'Reçoit l\'énergie d\'un transformateur 225/30 kV et la distribue sur l\'une des deux barres. C\'est la cellule la plus chargée : 2 500 A.' },
  D: { t: 'Départ', c: C.mv, In: 1250, ct: { r: [800, 400], va: 10, k: ['5P20', '0,5', '5P20'], o: 'hors cuve, autour des câbles' }, vt: false, tore: true, cab: '2 câbles unipolaires de 240 mm² par phase', fn: FDEP,
    role: 'Alimente une ligne ou un câble 30 kV vers les clients. Son tore homopolaire détecte des défauts à la terre de quelques ampères seulement.' },
  TA: { t: 'Transformateur auxiliaire', c: C.lv, In: 1250, ct: { r: [400, 200], va: 7.5, k: ['5P20', '0,5', '5P20'], o: 'hors cuve, autour des câbles' }, vt: false, tore: true, cab: '2 câbles tripolaires de 150 mm²', fn: FDEP,
    role: 'Alimente le transformateur des services auxiliaires du poste : éclairage, chargeurs de batteries, moteurs, climatisation.' },
  CP: { t: 'Couplage', c: C.al, In: 2500, ct: { r: [1600, 800], va: 10, k: ['5P20', '5P20', '0,5'], o: 'dans la cuve de gaz, en résine coulée' }, vt: false, tore: false, cab: '—', fn: FARR.filter(f => f !== '79'),
    role: 'Relie les deux barres. Fermé, il permet de passer une cellule d\'une barre à l\'autre sans coupure. Ses deux sectionneurs trois positions servent aussi à la mise à la terre des barres.' },
  TT: { t: 'TT de barres', c: C.vio, In: 0, ct: null, vt: true, tore: false, cab: '—', fn: ['27', '59', '59N', '81U', '81O', '81R'],
    role: 'Mesure la tension de chaque barre : trois TT par barre, et un IED par barre (tension, fréquence). Pas de disjoncteur : la cellule ne coupe rien.' }
};
const PAN = [['TT', 'TT'], ['CP', 'CPL'], ['TA', 'TA1'], ['D', 'D1'], ['A', 'A1'], ['D', 'D2'], ['D', 'D3'], ['A', 'A2'], ['D', 'D4'], ['D', 'D5'], ['D', 'D6'], ['TA', 'TA2']];
const TAGS = {
  A: [['-QZD', 'Sectionneur trois positions : barre 1, ouvert, terre. Motorisé.'], ['-QBD', 'Sectionneur deux positions vers la barre 2. Motorisé.'], ['-QAB', 'Disjoncteur à vide, commande à ressort motorisée, 2 bobines de déclenchement.'], ['-BCT', 'Transformateurs de courant, 4 noyaux.'], ['-BAT', 'Transformateurs de tension de l\'arrivée (côté câble).'], ['-PFV', 'Indicateur capacitif de présence de tension, par phase.'], ['-BCF', 'IED de protection et de commande de la cellule.'], ['-SFS1', 'Commutateur de commande du disjoncteur : déclencher, neutre, enclencher.'], ['-SFS3', 'Commutateur local / distance.'], ['-PGA, -PGV', 'Ampèremètre et voltmètre numériques.']],
  D: [['-QZD', 'Sectionneur trois positions : barre 1, ouvert, terre.'], ['-QBD', 'Sectionneur deux positions vers la barre 2.'], ['-QAB', 'Disjoncteur à vide, 2 bobines de déclenchement.'], ['-BCT', 'Transformateurs de courant, 3 noyaux, montés sur les câbles.'], ['-BCN', 'Tore homopolaire 50/1 A autour des câbles : courant de terre.'], ['-PFV', 'Indicateur capacitif de présence de tension.'], ['-BCF', 'IED de protection et de commande.'], ['-SFS1, -SFS3', 'Commande du disjoncteur, local / distance.'], ['-PGA', 'Ampèremètre numérique.']],
  CP: [['-QZD1', 'Sectionneur trois positions côté barre 1.'], ['-QZD2', 'Sectionneur trois positions côté barre 2.'], ['-QAB', 'Disjoncteur à vide 2 500 A.'], ['-BCT', 'Transformateurs de courant, 3 noyaux.'], ['-BCF', 'IED de protection et de commande.']],
  TT: [['-QZD1', 'Sectionneur trois positions des TT de la barre 1.'], ['-QZD2', 'Sectionneur trois positions des TT de la barre 2.'], ['-BAT1 à 3', 'TT de la barre 1, deux enroulements : mesure 0,5 et protection 3P.'], ['-BAT4 à 6', 'TT de la barre 2.'], ['-BCF', 'Deux IED, un par barre.']]
};
TAGS.TA = TAGS.D;

/* ================= Vue 1 : les cellules ================= */
function vCells(el, st) {
  const X = i => 58 + i * 44, B1 = 34, B2 = 58;
  const draw = () => {
    let h = L(10, B1, 550, B1, C.hv, 5) + L(10, B2, 550, B2, C.hv, 5) + T(4, B1 - 8, 'barre 1', { a: 'start', s: 10.5, c: C.hv, w: 700 }) + T(4, B2 + 16, 'barre 2', { a: 'start', s: 10.5, c: C.hv, w: 700 });
    PAN.forEach(([ty, nm], i) => {
      const x = X(i), on = st.p === i, c = TY[ty].c;
      h += `<g data-p="${i}" style="cursor:pointer"><rect x="${x - 21}" y="${B1 - 14}" width="42" height="196" rx="6" fill="${on ? '#ffffff12' : 'transparent'}" stroke="${on ? C.al : 'transparent'}" stroke-width="2"/>`;
      if (ty === 'TT') { h += L(x - 8, B1, x - 8, 104) + L(x + 8, B2, x + 8, 128) + `<circle cx="${x - 8}" cy="${B1}" r="3" fill="${C.ink}"/><circle cx="${x + 8}" cy="${B2}" r="3" fill="${C.ink}"/>` + [[x - 8, 112], [x + 8, 136]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="7" fill="none" stroke="${C.vio}" stroke-width="2"/><circle cx="${a}" cy="${b + 7}" r="7" fill="none" stroke="${C.vio}" stroke-width="2"/>`).join(''); }
      else if (ty === 'CP') { h += L(x - 8, B1, x - 8, 112) + L(x - 8, 112, x + 8, 112) + L(x + 8, 112, x + 8, B2) + `<circle cx="${x - 8}" cy="${B1}" r="3" fill="${C.ink}"/><circle cx="${x + 8}" cy="${B2}" r="3" fill="${C.ink}"/><rect x="${x - 16}" y="78" width="16" height="16" rx="2" fill="${C.al}"/><ellipse cx="${x - 8}" cy="102" rx="7" ry="3.5" fill="none" stroke="${C.al}" stroke-width="2"/>`; }
      else { h += L(x - 6, B1, x - 6, 74) + L(x + 6, B2, x + 6, 74) + L(x - 6, 74, x + 6, 74) + L(x, 74, x, 160, c, 2.5) + `<circle cx="${x - 6}" cy="${B1}" r="3" fill="${C.ink}"/><circle cx="${x + 6}" cy="${B2}" r="3" fill="${C.ink}"/><rect x="${x - 8}" y="86" width="16" height="16" rx="2" fill="${c}"/><ellipse cx="${x}" cy="114" rx="7" ry="3.5" fill="none" stroke="${C.al}" stroke-width="2"/><ellipse cx="${x}" cy="121" rx="7" ry="3.5" fill="none" stroke="${C.al}" stroke-width="2"/>` + (ty === 'A' ? `<path d="M${x - 6},152 l6,-10 l6,10z" fill="${c}"/>` : `<path d="M${x - 6},152 l6,10 l6,-10z" fill="${c}"/>`) + (TY[ty].tore ? `<ellipse cx="${x}" cy="138" rx="10" ry="4" fill="none" stroke="${C.vio}" stroke-width="2"/>` : ''); }
      h += T(x, 178, i + 1, { s: 11, c: C.mut }) + T(x, 194, nm, { s: 12, w: 700, c: on ? C.al : C.ink }) + '</g>';
    });
    el.querySelector('#tb-sld').innerHTML = SVG(560, 206, h, 'Unifilaire du tableau 36 kV double barre, 12 cellules');
    fiche();
  };
  const fiche = () => {
    const [ty, nm] = PAN[st.p], D = TY[ty];
    let h = `<h2 style="font-size:24px;margin:0 0 4px">Cellule ${st.p + 1} · ${nm} · ${D.t}</h2><p>${D.role}</p>`;
    if (ty === 'A' || ty === 'D' || ty === 'TA') h += `<p class="key">Mettre le câble à la terre : sectionneur trois positions en position <b>terre</b>, puis <b>fermeture du disjoncteur</b>. C'est le disjoncteur, capable de fermer sur un court-circuit, qui établit la mise à la terre. La logique n'autorise cette fermeture que si le câble est hors tension.</p>`;
    h += `<div class="lbl">Les appareils et leur repère</div><div class="scroll"><table><tbody>${TAGS[ty].map(([a, b]) => `<tr><td style="white-space:nowrap"><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table></div>`;
    if (D.ct) {
      const r = D.ct.r[st.tap ? 1 : 0], Is = D.In / r;
      h += `<div class="lbl">Transformateurs de courant : ${D.ct.r[0]}-${D.ct.r[1]}/1 A, ${n(D.ct.va, D.ct.va % 1 ? 1 : 0)} VA, ${D.ct.o}</div>
        <div class="seg" id="tb-tap" role="group" aria-label="Prise du TC">${D.ct.r.map((v, k) => `<button type="button" data-v="${k}" aria-pressed="${k === (st.tap ? 1 : 0)}">Prise ${v}/1 A</button>`).join('')}</div>
        <div class="scroll"><table><thead><tr><th>Noyau</th><th>Classe</th><th>Usage</th></tr></thead><tbody>${D.ct.k.map((k, i) => `<tr><td>${i + 1}</td><td><b>${k}</b></td><td>${k === '0,5' ? 'mesure et comptage : précis autour du courant nominal, il sature vite et protège ainsi les appareils de mesure' : i === 0 ? 'protection : vers l\'IED de la cellule' : 'protection : autre relais ou ampèremètre, selon le plan'}</td></tr>`).join('')}</tbody></table></div>
        <div class="calc">Courant assigné de la cellule ${n(D.In, 0)} A → au secondaire : ${n(D.In, 0)} / ${r} = <b>${n(Is, 2)} A</b>${Is > 1.2 ? ' : au-delà du courant assigné du TC ; cette prise ne convient que si la charge réelle reste bien plus faible que celle de la cellule' : ''}<br>5P20 : erreur composée ≤ 5 % jusqu'à 20 × ${r} = <b>${n(20 * r, 0)} A</b> primaire<br>Charge maximale du circuit secondaire : ${n(D.ct.va, 1)} VA / (1 A)² = <b>${n(D.ct.va, 1)} Ω</b>, câblage et relais compris</div>
        <p class="note">Double rapport : on choisit ${D.ct.r[0]}/1 ou ${D.ct.r[1]}/1 par la prise secondaire. L'IED doit être paramétré avec le même rapport : c'est une erreur classique à vérifier aux essais.</p>`;
    }
    if (D.tore) h += `<div class="calc">Tore homopolaire 50/1 A, seuil primaire de l'ordre de 5 A → <b>0,1 A</b> au secondaire. Il entoure les trois phases : il ne voit que leur somme, c'est-à-dire le courant de terre.</div>`;
    if (D.vt) h += `<div class="calc">TT 30 kV/√3 / 100/√3 / 100/√3 : enroulement de mesure classe 0,5 (20 VA), enroulement de protection classe 3P (20 VA).<br>Tension simple au secondaire : 100/√3 = <b>57,7 V</b> ; tension composée : <b>100 V</b>.</div>`;
    h += `<div class="lbl">Fonctions de son IED</div><div style="display:flex;flex-wrap:wrap;gap:6px">${D.fn.map(f => `<button type="button" class="btn ghost" style="min-height:36px;padding:4px 10px" data-f="${f}"><b>${f === 'TCS' ? 'TCS' : f === 'LBB' ? '50LBB' : f === 'BLK' ? 'blocage' : f}</b></button>`).join('')}</div><p id="tb-fx" class="note">Touchez un code.</p>`;
    const box = el.querySelector('#tb-fiche'); box.innerHTML = h;
    const tp = box.querySelector('#tb-tap'); if (tp) U.onSeg(box, 'tb-tap', v => { st.tap = +v; fiche(); });
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { box.querySelector('#tb-fx').innerHTML = `<b>${b.textContent}</b> : ${FN[b.dataset.f]}.`; });
  };
  el.innerHTML = `<div class="simgrid"><div class="stack16"><div class="board"><div id="tb-sld"></div><div class="legend"><span>Touchez une cellule</span><span><i style="background:${C.hv}"></i>arrivée</span><span><i style="background:${C.mv}"></i>départ</span><span><i style="background:${C.lv}"></i>transfo auxiliaire</span><span><i style="background:${C.al}"></i>couplage</span><span><i style="background:${C.vio}"></i>TT</span></div></div>
    <div class="card"><div class="lbl" style="margin-top:0">Commun à tout le tableau</div><table><tbody>
      <tr><td>Tension</td><td>36 kV assignée, 30 kV de service, 50 Hz</td></tr><tr><td>Barres</td><td>double jeu de barres, 2 500 A</td></tr><tr><td>Court-circuit</td><td>31,5 kA pendant 3 s ; crête 80 kA</td></tr><tr><td>Arc interne</td><td>classé AFLR, 31,5 kA, 1 s</td></tr>
      <tr><td>Isolation</td><td>70 kV à 50 Hz, 170 kV au choc de foudre</td></tr><tr><td>Auxiliaires</td><td>bobines et circuits 125 V CC ; moteur de réarmement 240 V CA</td></tr><tr><td>Phases</td><td>repérées R, Y, B (rouge, jaune, bleu) : ce sont L1, L2, L3</td></tr></tbody></table></div></div>
    <div class="card" id="tb-fiche"></div></div>`;
  el.querySelector('#tb-sld').addEventListener('click', e => { const g = e.target.closest('[data-p]'); if (!g) return; st.p = +g.dataset.p; st.tap = 0; draw(); });
  draw();
}

/* ================= Vue 2 : la logique d'interverrouillage de la cellule arrivée ================= */
const IS0 = { i1: 0, i2: 0, es: 0, cb: 0, spring: 1, gCB: 1, gB1: 1, gB2: 1, tcs1: 1, tcs2: 1, lock: 0, cover: 1, lr: 'L', dc: 1, b1: 1, b2: 1, cab: 1, cpl: 0, sync: 1, vt: 1, be1: 0, be2: 0 };
const OPT = [['spring', 'Ressort du disjoncteur armé'], ['gCB', 'Pression gaz du compartiment disjoncteur'], ['gB1', 'Pression gaz du compartiment barre 1'], ['gB2', 'Pression gaz du compartiment barre 2'], ['tcs1', 'Circuit de déclenchement 1 sain'], ['tcs2', 'Circuit de déclenchement 2 sain'], ['cover', 'Trappe de manœuvre manuelle fermée'], ['dc', 'Alimentation 125 V CC présente'], ['vt', 'Disjoncteur du TT d\'arrivée fermé'], ['cab', 'Transformateur amont sous tension (câble alimenté)'], ['b1', 'Barre 1 alimentée par l\'autre arrivée'], ['b2', 'Barre 2 alimentée par l\'autre arrivée'], ['cpl', 'Couplage fermé (ses deux sectionneurs et son disjoncteur)'], ['sync', 'Synchronisme correct entre câble et barre'], ['be1', 'Barre 1 mise à la terre par le couplage'], ['be2', 'Barre 2 mise à la terre par le couplage']];
const CHAL = {
  srv: { t: 'Mettre l\'arrivée en service sur la barre 1', s: { b1: 0, b2: 0 }, g: [['Sectionneur barre 1 fermé', S => S.i1], ['Disjoncteur fermé', S => S.cb]] },
  tr: { t: 'Passer l\'arrivée de la barre 1 à la barre 2 sans coupure', s: { i1: 1, cb: 1 }, g: [['Arrivée sur la barre 2', S => S.i2 && !S.i1], ['Disjoncteur resté fermé tout du long', (S, F) => S.cb && !F.cbOpened]] },
  mt: { t: 'Mettre le câble d\'arrivée à la terre pour des travaux', s: { i1: 1, cb: 1 }, g: [['Disjoncteur ouvert, puis sectionneurs ouverts', S => !S.i1 && !S.i2], ['Câble hors tension (transformateur amont ouvert)', S => !S.cab], ['Sectionneur trois positions sur terre', S => S.es], ['Disjoncteur refermé : câble à la terre', S => S.es && S.cb]] },
  pan: { t: 'Panne : le disjoncteur refuse de fermer. Trouvez la cause', s: { i1: 1, b1: 0, b2: 0 }, g: [] },
  lib: { t: 'Manœuvres libres', s: {}, g: [] }
};
const PANNES = [['spring', 'Le ressort n\'est pas armé (moteur de réarmement hors service)', S => { S.spring = 0; }], ['gB2', 'Pression de gaz basse dans le compartiment barre 2', S => { S.gB2 = 0; }], ['lock', 'Le relais de verrouillage 86 n\'a pas été réarmé', S => { S.lock = 1; }], ['tcs', 'Les deux circuits de déclenchement sont en défaut', S => { S.tcs1 = 0; S.tcs2 = 0; }], ['cover', 'La trappe de manœuvre manuelle est restée ouverte', S => { S.cover = 0; }], ['lr', 'Le commutateur est sur « distance » alors qu\'on commande en local', S => { S.lr = 'R'; }]];
function vIL(el, st) {
  let S, F, P, sel = 'cb', log = [], guess = null;
  const reset = () => { S = { ...IS0, ...CHAL[st.ch].s }; F = { cbOpened: false }; log = []; guess = null; P = null; if (st.ch === 'pan') { P = PANNES[Math.floor(Math.random() * PANNES.length)]; P[2](S); } add('Défi : ' + CHAL[st.ch].t); };
  const add = (t, c = '') => { log.unshift([t, c]); log = log.slice(0, 14); };
  const lineLive = () => !!(S.cab || (S.cb && ((S.i1 && S.b1) || (S.i2 && S.b2))));
  const busLive = k => !!(k === 1 ? S.b1 || (S.cb && S.i1 && S.cab) || (S.cpl && S.b2) : S.b2 || (S.cb && S.i2 && S.cab) || (S.cpl && S.b1));
  const A = (l, v) => [l, !!v];
  const local = () => S.lr === 'L', remote = () => S.lr === 'R';
  const cond = {
    A: () => ['ET', A('ressort armé', S.spring), A('disjoncteur ouvert', !S.cb), A('86 non retombé', !S.lock), ['OU', A('circuit décl. 1 sain', S.tcs1), A('circuit décl. 2 sain', S.tcs2)], A('trappe fermée', S.cover), A('gaz disjoncteur OK', S.gCB), A('gaz barre 1 OK', S.gB1), A('gaz barre 2 OK', S.gB2), A('125 V CC présent', S.dc)],
    B: () => ['OU', ['ET', A('terre ouverte', !S.es), A('sect. barre 1 fermé', S.i1), A('sect. barre 2 ouvert', !S.i2), A('TT câble OK', S.vt), A('câble sous tension', lineLive()), A('barre 1 sous tension', busLive(1)), A('synchronisme OK (25)', S.sync)], ['ET', A('terre ouverte', !S.es), A('sect. barre 2 fermé', S.i2), A('sect. barre 1 ouvert', !S.i1), A('TT câble OK', S.vt), A('câble sous tension', lineLive()), A('barre 2 sous tension', busLive(2)), A('synchronisme OK (25)', S.sync)]],
    E: () => ['OU', ['ET', A('terre ouverte', !S.es), A('sect. barre 1 fermé', S.i1), A('sect. barre 2 ouvert', !S.i2), A('TT câble OK', S.vt), A('câble sous tension', lineLive()), A('barre 1 hors tension', !busLive(1))], ['ET', A('terre ouverte', !S.es), A('sect. barre 2 fermé', S.i2), A('sect. barre 1 ouvert', !S.i1), A('TT câble OK', S.vt), A('câble sous tension', lineLive()), A('barre 2 hors tension', !busLive(2))]],
    C: () => ['ET', A('sect. barre 1 ouvert', !S.i1), A('sect. barre 2 ouvert', !S.i2), A('terre ouverte', !S.es)],
    D: () => ['ET', A('terre fermée', S.es), A('sect. barre 1 ouvert', !S.i1), A('sect. barre 2 ouvert', !S.i2), A('câble hors tension (27)', !lineLive()), A('TT câble OK', S.vt)]
  };
  const isG = e => e[0] === 'ET' || e[0] === 'OU';
  const ev = e => isG(e) ? (e[0] === 'ET' ? e.slice(1).every(ev) : e.slice(1).some(ev)) : e[1];
  const named = (nm, e) => Object.assign(e, { nm });
  const IL = (dev, close) => {
    const mode = A('commutateur sur local (ordre donné en face avant)', local());
    if (dev === 'cb') {
      if (!close) return ['ET', A('toujours autorisé : on peut toujours déclencher', 1)];
      const okLoc = ['OU', named('fermeture en service (barre vivante)', cond.B()), named('fermeture sur barre morte', cond.E()), named('fermeture d\'essai (sectionneurs ouverts)', cond.C()), named('mise à la terre du câble', cond.D())];
      const okRem = ['OU', named('fermeture en service (barre vivante)', cond.B()), named('fermeture sur barre morte', cond.E()), named('fermeture d\'essai', cond.C())];
      return ['ET', named('disjoncteur prêt (aimant de blocage)', cond.A()), A('antipompage au repos', 1), ['OU', named('ordre local', ['ET', A('commutateur sur local (ordre donné en face avant)', local()), okLoc]), named('ordre à distance', ['ET', A('ordre reçu du SCADA', 0), A('commutateur sur distance', remote()), okRem])]];
    }
    if (dev === 'i1' || dev === 'i2') {
      const me = dev, ot = dev === 'i1' ? 'i2' : 'i1', k = dev === 'i1' ? 1 : 2, oth = k === 1 ? 2 : 1;
      return ['ET', ['OU', named('conditions normales', ['ET', A('disjoncteur ouvert', !S.cb), A(`barre ${k} non mise à la terre`, !S['be' + k]), A('trappe fermée', S.cover), A(`sect. barre ${oth} ouvert`, !S[ot]), A('terre ouverte', !S.es)]), named('transfert de barre en charge', ['ET', A(`sect. barre ${oth} fermé`, S[ot]), A('disjoncteur fermé', S.cb), A('couplage fermé', S.cpl)])], mode];
    }
    if (dev === 'es') return ['ET', A('disjoncteur ouvert', !S.cb), A('sect. barre 1 ouvert', !S.i1), A('sect. barre 2 ouvert', !S.i2), A('trappe fermée', S.cover), A('commutateur sur local', local()), ...(close ? [A('câble hors tension', !lineLive())] : [])];
  };
  const ic = ok => `<b style="color:${ok ? 'var(--ok)' : 'var(--bad)'};display:inline-block;width:1.2em">${ok ? '✔' : '✘'}</b>`;
  const show = (e, d = 0) => {
    if (!isG(e)) return `<li style="list-style:none;margin:2px 0">${ic(e[1])}${esc(e[0])}</li>`;
    const ok = ev(e), kids = e.slice(1), head = e.nm || (e[0] === 'ET' ? 'toutes ces conditions' : 'au moins une de ces possibilités');
    const leavesOk = e[0] === 'ET' ? kids.filter(x => !isG(x) && x[1]) : [], shown = e[0] === 'ET' ? kids.filter(x => isG(x) || !x[1]) : kids;
    let body = shown.map(x => show(x, d + 1)).join('');
    if (leavesOk.length) body += `<li style="list-style:none;margin:2px 0"><details><summary style="cursor:pointer;color:var(--mut)">${ic(1)}${leavesOk.length} condition${leavesOk.length > 1 ? 's' : ''} remplie${leavesOk.length > 1 ? 's' : ''}</summary><ul style="padding-left:20px;margin:2px 0">${leavesOk.map(x => show(x, d + 2)).join('')}</ul></details></li>`;
    const ul = `<ul style="padding-left:${d ? 20 : 0}px;margin:2px 0">${body}</ul>`;
    if (!d) return ul;
    return `<li style="list-style:none;margin:4px 0"><details ${ok && e[0] === 'ET' && d > 1 ? '' : 'open'}><summary style="cursor:pointer">${ic(ok)}<b>${esc(head)}</b>${e[0] === 'OU' && !e.nm ? '' : e[0] === 'OU' ? ' <span class="note">(au moins une)</span>' : ''}</summary>${ul}</details></li>`;
  };
  const firstBad = e => { if (!isG(e)) return e[1] ? null : e[0]; if (e[0] === 'ET') { for (const x of e.slice(1)) { const b = firstBad(x); if (b) return b; } return null; } return ev(e) ? null : (e.slice(1).map(firstBad).find(Boolean)); };
  const NM = { cb: 'Disjoncteur -QAB', i1: 'Sectionneur barre 1 -QZD', i2: 'Sectionneur barre 2 -QBD', es: 'Terre du sectionneur trois positions -QZD' };
  const mimic = () => {
    const ll = lineLive(), l1 = busLive(1), l2 = busLive(2), earthC = S.es && S.cb, x = 230;
    const cb1 = l1 ? C.hv : S.be1 ? C.lv : C.dead, cb2 = l2 ? C.hv : S.be2 ? C.lv : C.dead;
    const node = (S.i1 && l1) || (S.i2 && l2) || (S.cb && ll) ? C.hv : S.es ? C.lv : C.dead, cab = earthC ? C.lv : ll ? C.hv : C.dead;
    let h = L(20, 40, 540, 40, cb1, 6) + L(20, 74, 540, 74, cb2, 6) + T(24, 32, 'barre 1', { a: 'start', c: C.hv, w: 700, s: 12 }) + T(24, 92, 'barre 2', { a: 'start', c: C.hv, w: 700, s: 12 });
    h += `<g class="dev" data-d="i1" style="cursor:pointer"><path d="M${x - 24},40 V68 A6,6 0 0 1 ${x - 24},80 V104" fill="none" stroke="${S.i1 ? cb1 : C.dead}" stroke-width="3"/>${S.i1 ? '' : `<rect x="${x - 30}" y="60" width="12" height="14" fill="${C.bg}"/>`}<circle cx="${x - 24}" cy="40" r="4" fill="${C.ink}"/>${T(x - 34, 70, 'QZD', { a: 'end', s: 12, c: sel === 'i1' || sel === 'es' ? C.al : C.mut, w: 700 })}</g>`;
    h += `<g class="dev" data-d="i2" style="cursor:pointer">${L(x + 24, 74, x + 24, 104, S.i2 ? cb2 : C.dead, 3)}${S.i2 ? '' : `<rect x="${x + 18}" y="80" width="12" height="12" fill="${C.bg}"/>`}<circle cx="${x + 24}" cy="74" r="4" fill="${C.ink}"/>${T(x + 34, 96, 'QBD', { a: 'start', s: 12, c: sel === 'i2' ? C.al : C.mut, w: 700 })}</g>`;
    h += L(x - 24, 104, x + 24, 104, node, 3) + L(x, 104, x, 130, node, 3);
    h += `<g class="dev" data-d="es" style="cursor:pointer">${L(x - 24, 104, x - 60, 104, S.es ? C.lv : C.dead, 2.5)}${L(x - 60, 104, x - 60, 118, S.es ? C.lv : C.mut, 2.5)}${gnd(x - 60, 120, S.es ? C.lv : C.mut)}${T(x - 66, 146, S.es ? 'terre fermée' : 'terre', { a: 'end', s: 11, c: S.es ? C.lv : C.mut })}</g>`;
    h += `<g class="dev" data-d="cb" style="cursor:pointer"><rect x="${x - 13}" y="130" width="26" height="26" rx="3" fill="${S.cb ? node === C.dead ? cab : node : C.bg}" stroke="${sel === 'cb' ? C.al : C.ink}" stroke-width="2.5"/>${T(x + 22, 148, 'QAB', { a: 'start', s: 12, c: sel === 'cb' ? C.al : C.mut, w: 700 })}</g>`;
    h += L(x, 156, x, 250, cab, 3) + `<ellipse cx="${x}" cy="176" rx="11" ry="5" fill="none" stroke="${C.al}" stroke-width="2.5"/>${T(x - 16, 180, 'TC', { a: 'end', s: 11, c: C.al })}`;
    h += L(x, 200, x - 50, 200, cab, 2) + `<circle cx="${x - 58}" cy="200" r="8" fill="none" stroke="${C.vio}" stroke-width="2"/><circle cx="${x - 68}" cy="200" r="8" fill="none" stroke="${C.vio}" stroke-width="2"/>${T(x - 82, 204, 'TT câble', { a: 'end', s: 11, c: C.vio })}`;
    h += `<path d="M${x - 8},250 l8,12 l8,-12z" fill="${cab}"/>${T(x, 280, 'câble vers le transformateur 225/30 kV', { s: 12, c: C.mut })}${T(x, 296, earthC ? 'câble à la terre' : ll ? 'câble sous tension' : 'câble hors tension', { s: 12, w: 700, c: earthC ? C.lv : ll ? C.hv : C.mut })}`;
    h += `<rect x="410" y="46" width="70" height="22" rx="5" fill="${S.cpl ? C.al : C.pn}" stroke="${C.al}"/>${T(445, 62, S.cpl ? 'couplage fermé' : 'couplage ouvert', { s: 10.5, c: S.cpl ? '#0e2027' : C.al, w: 700 })}`;
    const lp = [[S.cb, C.hv, 'FERMÉ'], [!S.cb, C.lv, 'OUVERT'], [S.spring, C.mv, 'RESSORT'], [S.lock, C.am, 'DÉCLENCHÉ'], [S.tcs1, C.ink, 'TCS 1'], [S.tcs2, C.ink, 'TCS 2'], [S.gCB, C.ink, 'GAZ DJ'], [S.gB1, C.ink, 'GAZ B1'], [S.gB2, C.ink, 'GAZ B2']];
    h += lp.map(([on, c, l], i) => lamp(340 + (i % 5) * 46, 150 + Math.floor(i / 5) * 58, on, c, l)).join('') + T(432, 128, 'face avant de la cellule', { s: 11, c: C.mut }) + T(432, 268, S.lr === 'L' ? 'commutateur : LOCAL' : 'commutateur : DISTANCE', { s: 12, w: 700, c: C.al });
    return SVG(560, 306, h, 'Synoptique de la cellule arrivée');
  };
  const cmd = () => {
    const close = !S[sel], e = IL(sel, close), ok = ev(e), verb = close ? (sel === 'es' ? 'fermer la terre' : 'fermer') : (sel === 'es' ? 'ouvrir la terre' : sel === 'cb' ? 'déclencher' : 'ouvrir');
    if (!ok) { add(`${NM[sel]} : « ${verb} » refusé. Condition manquante : ${firstBad(e)}.`, 'bad'); if (st.ch === 'pan' && sel === 'cb' && close) add('Regardez les voyants et le schéma logique, puis choisissez la cause ci-dessous.', ''); draw(); return; }
    S[sel] = close ? 1 : 0; if (sel === 'cb' && !close) F.cbOpened = true;
    add(`${NM[sel]} : ${verb} → exécuté.`, 'ok');
    if (sel === 'cb' && close && S.es) add('Le disjoncteur a fermé sur la terre : le câble est mis à la terre.', 'ok');
    const G = CHAL[st.ch].g; if (G.length && G.every(([, f]) => f(S, F))) add('Défi réussi : ' + CHAL[st.ch].t, 'ok');
    draw();
  };
  const draw = () => {
    const close = !S[sel], e = IL(sel, close), ok = ev(e), G = CHAL[st.ch].g, pan = st.ch === 'pan';
    el.querySelector('#il-mim').innerHTML = mimic();
    el.querySelector('#il-goal').innerHTML = G.length ? `<ul style="list-style:none;padding:0;margin:6px 0">${G.map(([l, f]) => { const d = f(S, F); return `<li style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="width:18px;height:18px;border-radius:50%;flex:none;border:2px solid ${d ? 'var(--ok)' : 'var(--line)'};background:${d ? 'var(--ok)' : 'transparent'}"></span>${l}</li>`; }).join('')}</ul>` : pan ? `<p>Essayez de fermer le disjoncteur. Il refuse : lisez les voyants de la face avant${guess ? '' : ', puis désignez la cause'}.</p><div style="display:grid;gap:6px">${PANNES.map(([k, l]) => `<button type="button" class="btn ghost" data-g="${k}" ${guess ? 'disabled' : ''} style="text-align:left">${l}</button>`).join('')}</div>${guess ? `<p class="key">${guess === P[0] ? 'Exact : ' : 'Non. La cause était : '}${P[1]}.</p><button type="button" class="btn" id="il-np">Nouvelle panne</button>` : ''}` : '<p>Essayez de faire une erreur : la logique doit vous en empêcher, et vous dire pourquoi.</p>';
    el.querySelector('#il-cmd').innerHTML = `<div class="lbl" style="margin-top:0">Appareil sélectionné</div><div class="seg" role="group" aria-label="Choisir un appareil">${Object.keys(NM).map(k => `<button type="button" data-s="${k}" aria-pressed="${k === sel}">${{ cb: 'Disjoncteur', i1: 'Sect. barre 1', i2: 'Sect. barre 2', es: 'Terre' }[k]}</button>`).join('')}</div>
      <h3 style="font-size:19px;margin:10px 0 4px">${NM[sel]} · ${S[sel] ? 'fermé' : 'ouvert'}</h3>
      <div class="lbl">Logique pour ${close ? 'fermer' : sel === 'cb' ? 'déclencher' : 'ouvrir'}</div>
      <div style="line-height:1.5;font-size:15px">${pan && !guess && sel === 'cb' && close ? '<span class="note">Schéma masqué pendant la recherche de panne : déduisez la cause des voyants.</span>' : show(e)}</div>
      <p style="margin:8px 0 12px;font-weight:600;color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? 'Manœuvre autorisée' : 'Manœuvre interdite'}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="il-go">${close ? (sel === 'es' ? 'Fermer la terre' : 'Fermer') : (sel === 'cb' ? 'Déclencher' : 'Ouvrir')}</button><button type="button" class="btn ghost" id="il-lr">Passer en ${S.lr === 'L' ? 'distance' : 'local'}</button>${S.lock ? '<button type="button" class="btn ghost" id="il-86">Réarmer le 86</button>' : ''}</div>`;
    el.querySelector('#il-log').innerHTML = log.map(([t, c]) => `<div style="padding:3px 0;border-bottom:1px solid var(--line);${c ? `color:var(--${c})` : ''}">${esc(t)}</div>`).join('');
    el.querySelector('#il-opt').innerHTML = pan && !guess ? '<p class="note">Conditions masquées pendant la recherche de panne.</p>' : OPT.map(([k, l]) => `<label class="chk" style="min-height:34px"><input type="checkbox" data-o="${k}" ${S[k] ? 'checked' : ''}> ${l}</label>`).join('');
  };
  el.innerHTML = `<div class="simgrid"><div class="stack16"><div class="board" id="il-mim"></div><div class="card"><div class="lbl" style="margin-top:0">Journal</div><div id="il-log" style="font:15px/1.45 'Barlow Semi Condensed',Barlow,sans-serif;max-height:240px;overflow:auto" aria-live="polite"></div></div></div>
    <div class="stack16"><div class="card"><label class="ctl" for="il-ch"><span>Défi</span><select id="il-ch">${Object.entries(CHAL).map(([k, v]) => `<option value="${k}" ${k === st.ch ? 'selected' : ''}>${v.t}</option>`).join('')}</select></label><div id="il-goal"></div><button type="button" class="btn ghost" id="il-rs">Recommencer</button></div><div class="card" id="il-cmd"></div>
    <div class="card"><div class="lbl" style="margin-top:0">Conditions extérieures (cochez pour les rendre vraies)</div><div id="il-opt"></div></div></div></div>`;
  el.querySelector('#il-ch').onchange = e => { st.ch = e.target.value; reset(); draw(); };
  el.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('#il-rs') || t.closest('#il-np')) { reset(); draw(); return; }
    const d = t.closest('.dev'); if (d) { sel = d.dataset.d; draw(); return; }
    const s2 = t.closest('[data-s]'); if (s2) { sel = s2.dataset.s; draw(); return; }
    if (t.closest('#il-go')) { cmd(); return; }
    if (t.closest('#il-lr')) { S.lr = S.lr === 'L' ? 'R' : 'L'; add('Commutateur local / distance sur ' + (S.lr === 'L' ? 'local' : 'distance') + '.'); draw(); return; }
    if (t.closest('#il-86')) { S.lock = 0; add('Relais 86 réarmé.', 'ok'); draw(); return; }
    const g = t.closest('[data-g]'); if (g && !guess) { guess = g.dataset.g; add(guess === P[0] ? 'Diagnostic correct.' : 'Diagnostic faux.', guess === P[0] ? 'ok' : 'bad'); draw(); }
  });
  el.addEventListener('change', e => { const o = e.target.closest('[data-o]'); if (!o) return; S[o.dataset.o] = o.checked ? 1 : 0; if (o.dataset.o === 'cab' && !o.checked) add('Le poste amont a ouvert le transformateur : le câble n\'est plus alimenté.'); draw(); });
  reset(); draw();
}

/* ================= Vue 3 : protection de barres par verrouillage inverse (50LBB) ================= */
function vLBB(el, st) {
  const Y = { 1: 80, 2: 118 }, XS = { ic1: 110, d: 230, bc: 330, ic2: 440 }, NMR = { ic1: 'arrivée A1', ic2: 'arrivée A2', d: 'départ D1', bc: 'couplage' };
  const FP = { F1: [230, 234], F2: [110, 232], F3: [180, 80], F4: [390, 118] }, FL = { F1: 'sur le départ D1', F2: 'sur le câble de l\'arrivée A1', F3: 'sur la barre 1', F4: 'sur la barre 2' };
  let t0 = null, raf = 0, dead = false;
  const cf = st.lbb;
  const solve = () => {
    const f = cf.f, fb = f === 'F1' ? cf.d : f === 'F2' ? cf.ic1 : f === 'F3' ? 1 : 2, G = cf.bc ? [1, 2] : [fb];
    const src = ['ic1', 'ic2'].filter(k => !(f === 'F2' && k === 'ic1') && G.includes(cf[k]));
    const pk = { ic1: src.includes('ic1') || (f === 'F2' && src.length > 0), ic2: src.includes('ic2'), bc: !!(cf.bc && src.some(k => cf[k] !== fb)), d: f === 'F1' && src.length > 0 };
    const blk = []; const B = (a, b) => { if (!blk.some(x => x[0] === a && x[1] === b)) blk.push([a, b]); };
    if (pk.d) { ['ic1', 'ic2'].forEach(k => { if (cf[k] === cf.d) B('d', k); }); if (cf.bc) ['bc', 'ic1', 'ic2'].forEach(k => B('d', k)); }
    if (f === 'F2' && pk.ic1) { if (cf.ic2 === cf.ic1) B('ic1', 'ic2'); if (cf.bc) ['bc', 'ic2'].forEach(k => B('ic1', k)); }
    const bl = new Set(cf.cut ? [] : blk.map(x => x[1]));
    const tr = {}; if (pk.d) tr.d = 'sa protection 50/51, en ≈ 0,05 s'; if (pk.bc && !bl.has('bc')) tr.bc = 'son étage 50LBB, en ≈ 0,1 s';
    ['ic1', 'ic2'].forEach(k => { if (src.includes(k) && !bl.has(k)) tr[k] = 'son étage 50LBB, en ≈ 0,1 s'; });
    if (f === 'F2') tr.ic1 = 'la protection du transformateur amont (déclenchement transmis), en ≈ 0,1 s';
    const live = b => ['ic1', 'ic2'].some(k => !tr[k] && (cf[k] === b || (cf.bc && !tr.bc && cf[k] !== b)));
    return { fb, src, pk, blk, bl, tr, lost: [1, 2].filter(b => !live(b)) };
  };
  const path = k => { const R = solve(), f = cf.f, x0 = XS[k], b = cf[k], P = [[x0, 286], [x0, Y[b]]], fb = R.fb; if (b !== fb) P.push([XS.bc, Y[b]], [XS.bc, Y[fb]]); const [fx, fy] = FP[f]; if (f === 'F1' || f === 'F2') P.push([f === 'F1' ? XS.d : XS.ic1, Y[fb]], [fx, fy]); else P.push([fx, fy]); return P; };
  const along = (P, u) => { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let x = u * d[d.length - 1], i = 1; while (i < d.length - 1 && d[i] < x) i++; const f2 = (x - d[i - 1]) / ((d[i] - d[i - 1]) || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f2, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f2]; };
  const relay = (k, x, y, R, s) => { const tripped = s > 1.4 && R.tr[k], blocked = s > 0.5 && R.bl.has(k), pick = s > 0.4 && R.pk[k]; const c = tripped ? C.hv : blocked ? C.vio : pick ? C.al : C.mut; return BOX(x, y, 58, 26, { c, f: tripped ? '#4a1f1c' : blocked ? '#2e2450' : pick ? '#463c14' : C.pn, w: 2 }) + T(x + 29, y + 17, tripped ? 'déclenche' : blocked ? 'bloqué' : pick ? 'voit' : 'IED', { s: 11, w: 700, c }); };
  const draw = s => {
    const R = solve(), f = cf.f, cbOpen = k => s > 1.6 && R.tr[k];
    let h = L(30, Y[1], 530, Y[1], R.lost.includes(1) && s > 1.6 ? C.dead : C.hv, 6) + L(30, Y[2], 530, Y[2], R.lost.includes(2) && s > 1.6 ? C.dead : C.hv, 6) + T(34, Y[1] - 8, 'barre 1', { a: 'start', s: 12, w: 700, c: C.hv }) + T(34, Y[2] + 18, 'barre 2', { a: 'start', s: 12, w: 700, c: C.hv });
    ['ic1', 'd', 'ic2'].forEach(k => { const x = XS[k], b = cf[k];
      h += L(x, Y[b], x, 150, C.ink, 2.5) + `<circle cx="${x}" cy="${Y[b]}" r="4" fill="${C.ink}"/>` + L(x + 8, Y[b === 1 ? 2 : 1], x + 8, 140, C.dead, 1.5, 'stroke-dasharray="3 4"') + L(x, 140, x + 8, 140, C.dead, 1.5, 'stroke-dasharray="3 4"');
      h += `<rect x="${x - 11}" y="150" width="22" height="22" rx="3" fill="${cbOpen(k) ? C.bg : C.ink}" stroke="${cbOpen(k) ? C.lv : C.ink}" stroke-width="2.5"/>` + L(x, 172, x, k === 'd' ? 250 : 262, C.ink, 2.5) + `<ellipse cx="${x}" cy="190" rx="10" ry="4.5" fill="none" stroke="${C.al}" stroke-width="2.5"/>` + relay(k, x + 16, 196, R, s);
      if (k === 'd') h += `<path d="M${x - 7},250 l7,12 l7,-12z" fill="${C.ink}"/>` + T(x, 282, 'départ D1', { s: 12, w: 700 });
      else h += `<circle cx="${x}" cy="270" r="9" fill="none" stroke="${C.ink}" stroke-width="2"/><circle cx="${x}" cy="282" r="9" fill="none" stroke="${C.ink}" stroke-width="2"/>` + T(x, 306, k === 'ic1' ? 'arrivée A1' : 'arrivée A2', { s: 12, w: 700 }); });
    h += L(XS.bc, Y[1], XS.bc, Y[2], C.ink, 2.5) + `<rect x="${XS.bc - 10}" y="89" width="20" height="20" rx="3" fill="${cf.bc && !cbOpen('bc') ? C.al : C.bg}" stroke="${cbOpen('bc') ? C.lv : C.al}" stroke-width="2.5"/>` + relay('bc', XS.bc + 18, 30, R, s) + T(XS.bc - 16, 104, 'couplage', { a: 'end', s: 11, c: C.al });
    Object.entries(FP).forEach(([k, [x, y]]) => { h += `<g data-fl="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="13" fill="${k === f ? '#463c14' : C.pn}" stroke="${k === f ? C.al : C.mut}" stroke-width="2"/>${k === f ? bolt(x + 5, y - 13, 0.85) : T(x, y + 4, k.slice(1), { s: 12, w: 700, c: C.mut })}</g>`; });
    if (s > 0.5 && !cf.cut) R.blk.forEach(([a, b], i) => { const ax = a === 'bc' ? XS.bc + 47 : XS[a] + 45, ay = a === 'bc' ? 30 : 222, bx = b === 'bc' ? XS.bc + 47 : XS[b] + 45, by = b === 'bc' ? 30 : 222, my = a === 'bc' || b === 'bc' ? 16 + i * 3 : 236 + i * 5; h += `<path d="M${ax},${ay} C${ax},${my} ${bx},${my} ${bx},${by}" fill="none" stroke="${C.vio}" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#tb-ar)"/>`; });
    if (cf.cut && R.blk.length && s > 0.5) h += T(280, 16, 'liaison de blocage coupée : les signaux n\'arrivent pas', { s: 12, w: 700, c: C.vio });
    const fed = k => !R.tr[k] && !(cf[k] !== R.fb && R.tr.bc) && !(f === 'F1' && R.tr.d) && !(f === 'F2' && R.tr.ic1), flowing = s < 1.7 || R.src.some(fed);
    if (flowing) { R.src.forEach(k => { const P = path(k); for (let j = 0; j < 6; j++) { const [x, y] = along(P, ((s * 0.35) + j / 6) % 1); h += `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.al}"/>`; } }); if (f === 'F2' && s < 1.7) for (let j = 0; j < 3; j++) { const [x, y] = along([[XS.ic1, 286], [XS.ic1, 234]], ((s * 0.8) + j / 3) % 1); h += `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.am}"/>`; } }
    el.querySelector('#lb-svg').innerHTML = SVG(560, 316, `<defs><marker id="tb-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10Z" fill="${C.vio}"/></marker></defs>` + h, 'Protection de barres par verrouillage inverse');
    let txt = `Défaut ${FL[f]}. `;
    if (s <= 0.4) txt += 'Le courant de court-circuit part des transformateurs et traverse le tableau…';
    else if (s <= 1.4) txt += (R.src.length ? `Les IED qui voient le courant démarrent : ${Object.keys(R.pk).filter(k => R.pk[k]).map(k => NMR[k]).join(', ') || 'aucun'}. ` : 'Aucune arrivée n\'alimente ce point par le tableau. ') + (R.blk.length ? (cf.cut ? 'Les blocages sont émis… mais la liaison est coupée !' : `Blocages envoyés (en violet) : ${[...new Set(R.blk.map(x => NMR[x[0]] + ' → ' + NMR[x[1]]))].join(', ')}.`) : 'Personne n\'envoie de blocage.');
    else { const trs = Object.entries(R.tr); txt += trs.length ? trs.map(([k, w]) => `<b>${NMR[k]}</b> ${k === 'd' || k === 'bc' ? 'ouvert' : 'ouverte'} par ${w}`).join(' ; ') + '. ' : '';
      txt += R.lost.length ? `<b>Barre${R.lost.length > 1 ? 's' : ''} ${R.lost.join(' et ')} hors tension.</b> ` : '<b>Les deux barres restent sous tension.</b> ';
      txt += f === 'F2' && !R.src.length ? 'Aucune autre source n\'alimente la barre de A1 : le tableau ne voit rien. C\'est la protection du transformateur amont qui élimine le défaut et fait ouvrir A1.' : f === 'F1' ? (cf.cut ? 'Sans blocage, les arrivées ne savent pas que le défaut est sur un départ : leur étage rapide déclenche toute la barre. C\'est pourquoi les liaisons de blocage sont essayées une par une à la mise en service.' : 'Sélectif : seul le départ en défaut est coupé. Les arrivées et le couplage, bloqués, ont laissé faire.') : f === 'F2' ? (cf.cut ? 'Sans blocage, l\'autre arrivée et le couplage déclenchent aussi : on perd plus que nécessaire.' : 'L\'arrivée A1 voit un courant qui « remonte » vers son câble : elle bloque les autres, qui ne déclenchent pas. Pour que le schéma marche, ce blocage doit être directionnel : une arrivée ne doit bloquer que pour un défaut côté câble, sinon personne ne déclencherait vite sur un défaut de barre (à vérifier dans le paramétrage).') : (cf.bc ? 'Défaut de barre, couplage fermé : aucun départ ne voit le défaut, personne ne bloque. Le couplage et les arrivées déclenchent en ≈ 0,1 s : c\'est ce que prévoit le plan, tout le tableau est coupé, mais très vite. Une variante plus sélective temporise un peu plus les arrivées que le couplage, pour ne perdre que la barre en défaut.' : 'Couplage ouvert : seule l\'arrivée raccordée à la barre en défaut déclenche ; l\'autre barre continue.'); }
    el.querySelector('#lb-rd').innerHTML = txt;
  };
  let lastS = -1;
  const loop = () => { if (dead || !el.isConnected) return; const now = U.clk.now(); if (t0 === null) t0 = now; const s = Math.max(0, (now - t0) / 1000); if (s < 3.2 || lastS < 3.2) { draw(s); lastS = s; } raf = requestAnimationFrame(loop); };
  const restart = () => { U.clk.pause(false); t0 = matchMedia('(prefers-reduced-motion: reduce)').matches ? U.clk.now() - 5000 : null; lastS = -1; };
  el.innerHTML = `<div class="simgrid"><div class="board"><div id="lb-svg"></div><p class="hz-read" id="lb-rd" style="margin:10px 2px 0;font-size:16px;line-height:1.5;color:var(--bink)"></p><div class="legend"><span><i style="background:${C.al}"></i>voit le défaut</span><span><i style="background:${C.vio}"></i>bloqué</span><span><i style="background:${C.hv}"></i>déclenche</span><span>Touchez un éclair (1 à 4) pour placer le défaut</span></div></div>
    <div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Configuration</div>${segH('lb-ic1', [['1', 'A1 sur barre 1'], ['2', 'A1 sur barre 2']], cf.ic1, 'Arrivée A1')}${segH('lb-ic2', [['1', 'A2 sur barre 1'], ['2', 'A2 sur barre 2']], cf.ic2, 'Arrivée A2')}${segH('lb-d', [['1', 'D1 sur barre 1'], ['2', 'D1 sur barre 2']], cf.d, 'Départ')}${segH('lb-bc', [['1', 'Couplage fermé'], ['0', 'Couplage ouvert']], cf.bc, 'Couplage')}<label class="chk"><input type="checkbox" id="lb-cut" ${cf.cut ? 'checked' : ''}> Couper la liaison de blocage</label><button type="button" class="btn" id="lb-re">Rejouer</button></div>
    <div class="card"><div class="lbl" style="margin-top:0">Le principe</div><p>Une protection de barres « logique », sans TC dédiés : chaque départ qui voit un défaut envoie un <b>blocage</b> aux arrivées et au couplage. Une arrivée qui voit un défaut <b>sans</b> recevoir de blocage en déduit que le défaut est sur la barre, et déclenche vite (étage 50LBB, ≈ 0,1 s) au lieu d'attendre sa temporisation de secours.</p><p class="note">Le blocage dépend de la barre sur laquelle est chaque cellule et de l'état du couplage : c'est la même « image des sectionneurs » que pour une 87B.</p></div></div></div>`;
  ['ic1', 'ic2', 'd', 'bc'].forEach(k => U.onSeg(el, 'lb-' + k, v => { cf[k] = +v; restart(); }));
  el.querySelector('#lb-cut').onchange = e => { cf.cut = e.target.checked; restart(); };
  el.querySelector('#lb-re').onclick = restart;
  el.querySelector('#lb-svg').addEventListener('pointerdown', e => { const g = e.target.closest('[data-fl]'); if (!g) return; cf.f = g.dataset.fl; restart(); });
  el.querySelector('#lb-rd').after(U.clk.bar(restart));
  restart(); raf = requestAnimationFrame(loop);
  return () => { dead = true; cancelAnimationFrame(raf); };
}

/* ================= Vue 4 : circuits de déclenchement et de fermeture ================= */
function vTrip(el) {
  const S = { cb: 1, lock: 0, br1: 0, br2: 0, ap: 1, ph: null, t0: 0, cnt: 0, msg: 'Le disjoncteur est fermé, les deux circuits de déclenchement sont surveillés en permanence.' };
  let raf = 0, dead = false, now = 0;
  const contact = (x, y, closed, lab, c = C.ink, nc = false) => L(x, y - 14, x, y - 6, c, 2) + (closed ? L(x, y - 6, x, y + 6, c, 2.5) : L(x, y + 6, x - 9, y - 6, c, 2.5)) + L(x, y + 6, x, y + 14, c, 2) + (nc ? L(x - 6, y - 6, x + 1, y - 6, c, 2) : '') + T(x + 8, y + 4, lab, { a: 'start', s: 11, c: C.mut });
  const coil = (x, y, on, lab) => `<rect x="${x - 12}" y="${y - 16}" width="24" height="32" rx="3" fill="${on ? C.al : C.bg}" stroke="${on ? C.al : C.ink}" stroke-width="2"/>` + T(x + 18, y + 4, lab, { a: 'start', s: 11, c: on ? C.al : C.mut, w: 700 });
  const dots = (P, k, sp, c, r) => { let h = ''; const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); for (let j = 0; j < k; j++) { let x = ((now * sp / 1000) + j / k) % 1 * d[d.length - 1], i = 1; while (i < d.length - 1 && d[i] < x) i++; const f = (x - d[i - 1]) / ((d[i] - d[i - 1]) || 1); h += `<circle cx="${P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f}" cy="${P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f}" r="${r}" fill="${c}"/>`; } return h; };
  const draw = () => {
    const s = S.ph ? (now - S.t0) / 1000 : 0, trip = S.ph === 'trip' && s < 0.9 && S.cb, close = (S.ph === 'close' && s < 0.6) || (S.ph === 'pump' && S.cb === 0 && s % 1.2 < 0.4 && !(S.ap && S.cnt >= 1));
    const ok1 = !S.br1, ok2 = !S.br2, tr1 = trip && ok1, tr2 = trip && ok2;
    let h = L(20, 30, 540, 30, C.hv, 3) + T(24, 22, '+ 125 V CC', { a: 'start', s: 12, w: 700, c: C.hv }) + L(20, 300, 540, 300, C.mv, 3) + T(24, 316, '− 125 V CC', { a: 'start', s: 12, w: 700, c: C.mv });
    const branch = (x, nm, ext, ok, on, lab) => {
      let b = L(x - 40, 30, x - 40, 56) + L(x, 30, x, 56) + L(x + 40, 30, x + 40, 56) + contact(x - 40, 70, on, '') + contact(x, 70, false, '') + contact(x + 40, 70, false, '') + T(x - 40, 102, 'IED/86', { s: 10, c: C.mut }) + T(x, 102, 'manuel', { s: 10, c: C.mut }) + T(x + 40, 102, ext, { s: 10, c: C.mut });
      b += L(x - 40, 84, x - 40, 112) + L(x, 84, x, 112) + L(x + 40, 84, x + 40, 112) + L(x - 40, 112, x + 40, 112) + L(x, 112, x, 136) + contact(x, 150, S.cb, '52a') + L(x, 164, x, 200);
      b += L(x, 124, x + 50, 124, C.mut, 1.5) + `<rect x="${x + 42}" y="134" width="16" height="30" rx="2" fill="none" stroke="${C.mut}" stroke-width="1.5"/>` + T(x + 64, 152, 'R', { a: 'start', s: 11, c: C.mut }) + L(x + 50, 124, x + 50, 134, C.mut, 1.5) + L(x + 50, 164, x + 50, 172, C.mut, 1.5) + contact(x + 50, 186, !S.cb, '52b', C.mut) + L(x + 50, 200, x, 200, C.mut, 1.5);
      b += (ok ? L(x, 200, x, 214) : L(x, 200, x, 205) + L(x, 210, x, 214) + T(x - 8, 210, '✂', { a: 'end', s: 16, c: C.hv })) + coil(x, 232, on, lab) + L(x, 248, x, 300);
      b += T(x, 276, nm, { s: 12, w: 700, c: ok ? C.ink : C.hv });
      return b;
    };
    h += branch(120, 'déclenchement 1', 'distance', ok1, tr1, 'bobine 1') + branch(300, 'déclenchement 2', '225 kV', ok2, tr2, 'bobine 2');
    h += L(470, 30, 470, 56) + contact(470, 70, close, 'ordre de fermeture') + contact(470, 112, !S.lock, '86 au repos', C.ink, true) + contact(470, 154, S.ap ? !(S.ph === 'pump' && S.cnt >= 1) : true, 'antipompage', C.ink, true) + contact(470, 196, !S.cb, '52b') + coil(470, 236, close && !S.lock, 'fermeture') + L(470, 210, 470, 220) + L(470, 252, 470, 300) + L(470, 84, 470, 98) + L(470, 126, 470, 140) + L(470, 168, 470, 182);
    if (tr1) h += dots([[80, 30], [80, 112], [120, 112], [120, 300]], 6, 0.9, C.al, 4);
    if (tr2) h += dots([[260, 30], [260, 112], [300, 112], [300, 300]], 6, 0.9, C.al, 4);
    if (close && !S.lock) h += dots([[470, 30], [470, 300]], 6, 0.9, C.lv, 4);
    [[120, ok1], [300, ok2]].forEach(([x, ok]) => { if (ok && !trip) h += dots(S.cb ? [[x, 112], [x, 300]] : [[x, 112], [x, 124], [x + 50, 124], [x + 50, 200], [x, 200], [x, 300]], 4, 0.25, C.ink, 2); });
    h += BOX(186, 216, 70, 44, { c: S.cb ? C.hv : C.lv, w: 2.5, f: C.bg }) + T(221, 236, 'disjoncteur', { s: 11, c: C.mut }) + T(221, 252, S.cb ? 'FERMÉ' : 'OUVERT', { s: 13, w: 700, c: S.cb ? C.hv : C.lv });
    h += lamp(390, 170, ok1, C.ink, 'TCS 1') + lamp(390, 222, ok2, C.ink, 'TCS 2') + lamp(392, 66, S.lock, C.am, '86');
    if (S.ph === 'pump' && !S.ap) h += T(520, 270, `cycles : ${S.cnt}`, { a: 'end', s: 13, w: 700, c: C.hv });
    el.querySelector('#tr-svg').innerHTML = SVG(560, 324, h, 'Circuits de déclenchement et de fermeture du disjoncteur');
    el.querySelector('#tr-rd').innerHTML = S.msg;
  };
  const step = () => {
    const s = S.ph ? (now - S.t0) / 1000 : 0;
    if (S.ph === 'trip' && s > 0.9 && S.cb) { if (!S.br1 || !S.br2) { S.cb = 0; S.lock = 1; S.msg = `<b>Déclenché.</b> ${S.br1 || S.br2 ? `Le circuit ${S.br1 ? 1 : 2} était coupé : c'est la bobine ${S.br1 ? 2 : 1} seule qui a ouvert le disjoncteur. C'est tout l'intérêt des <b>deux circuits indépendants</b>.` : 'Les deux bobines ont reçu l\'ordre.'} Le contact <b>52a</b> s'est ouvert avec le disjoncteur : il coupe le courant dans la bobine, qui n'est pas faite pour rester alimentée. Le <b>86</b> est retombé : il bloque la refermeture jusqu'au réarmement.`; } else { S.msg = '<b>Le disjoncteur ne s\'ouvre pas</b> : les deux circuits sont coupés. La défaillance disjoncteur (50BF) devra ouvrir les disjoncteurs voisins.'; } S.ph = null; }
    if (S.ph === 'close' && s > 0.6) { S.cb = 1; S.ph = null; S.msg = '<b>Fermé.</b> Le contact 52b s\'est ouvert : la bobine de fermeture n\'est plus alimentée. La surveillance passe maintenant par le 52a.'; }
    if (S.ph === 'pump') { const cyc = Math.floor(s / 1.2), ph2 = s % 1.2; const maxc = S.ap ? 1 : 5;
      if (cyc < maxc) { const want = ph2 < 0.6 ? 1 : 0; if (want !== S.cb) { S.cb = want; if (want) S.cnt = cyc + 1; } } else { S.cb = 0; S.ph = null; S.msg = S.ap ? '<b>Antipompage actif</b> : le disjoncteur a fermé sur le défaut, déclenché, et <b>reste ouvert</b> bien que l\'ordre de fermeture soit toujours maintenu. Il faut relâcher l\'ordre puis le redonner.' : `<b>Sans antipompage</b> : ordre de fermeture maintenu + défaut = le disjoncteur ferme, déclenche, referme… ${S.cnt} fois ici. Chaque fermeture sur le défaut l'use et secoue le réseau.`; } }
  };
  const frame = () => { if (dead || !el.isConnected) return; now = U.clk.now(); step(); draw(); raf = requestAnimationFrame(frame); };
  el.innerHTML = `<div class="simgrid"><div class="board"><div id="tr-svg"></div><p id="tr-rd" style="margin:10px 2px 0;font-size:16px;line-height:1.5;color:var(--bink)"></p></div>
    <div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Commandes</div><div style="display:grid;gap:8px">
      <button type="button" class="btn" data-t="trip">Ordre de déclenchement de la protection</button><button type="button" class="btn ghost" data-t="close">Ordre de fermeture</button><button type="button" class="btn ghost" data-t="rst">Réarmer le 86</button>
      <label class="chk"><input type="checkbox" data-k="br1"> Couper un fil du circuit de déclenchement 1</label><label class="chk"><input type="checkbox" data-k="br2"> Couper un fil du circuit de déclenchement 2</label>
      <label class="chk"><input type="checkbox" data-k="ap" checked> Antipompage en service</label><button type="button" class="btn ghost" data-t="pump">Fermer sur un défaut, ordre maintenu</button></div></div>
    <div class="card"><div class="lbl" style="margin-top:0">À retenir</div><ul><li><b>Deux bobines, deux circuits</b>, chacun avec sa protection de câblage : un fil coupé n'empêche pas le déclenchement.</li><li><b>Surveillance (TCS)</b> : l'IED fait passer en permanence un tout petit courant dans chaque circuit, par le 52a disjoncteur fermé, par une <b>résistance et le 52b</b> disjoncteur ouvert. Un fil coupé, une bobine grillée : alarme.</li><li>Les déclenchements extérieurs (protection du transformateur côté 225 kV, ordre à distance) arrivent en parallèle des contacts de l'IED.</li><li>Le <b>86</b> garde l'ordre : on ne referme pas sans comprendre.</li></ul></div></div></div>`;
  el.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
    if (t === 'trip') { if (!S.cb) { S.msg = 'Le disjoncteur est déjà ouvert.'; return; } S.ph = 'trip'; S.t0 = now; S.msg = 'La protection ferme ses contacts de sortie : le courant passe dans les bobines de déclenchement…'; }
    if (t === 'close') { if (S.cb) { S.msg = 'Le disjoncteur est déjà fermé.'; return; } if (S.lock) { S.msg = '<b>Fermeture refusée</b> : le contact du <b>86</b> est ouvert dans le circuit de fermeture. Réarmez-le d\'abord (après avoir compris le déclenchement).'; return; } S.ph = 'close'; S.t0 = now; S.msg = 'Ordre de fermeture : le courant passe par le 86 au repos, l\'antipompage et le 52b jusqu\'à la bobine de fermeture…'; }
    if (t === 'rst') { S.lock = 0; S.msg = 'Relais 86 réarmé : la fermeture redevient possible.'; }
    if (t === 'pump') { if (S.lock) { S.msg = 'Réarmez d\'abord le 86.'; return; } S.cb = 0; S.cnt = 0; S.ph = 'pump'; S.t0 = now; S.msg = 'On ferme sur un câble resté en défaut, en maintenant l\'ordre de fermeture (bouton coincé, automatisme qui insiste)…'; } });
  el.addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; S[k] = e.target.checked ? 1 : 0; if (k === 'br1' || k === 'br2') S.msg = e.target.checked ? `Circuit ${k.slice(2)} coupé : plus de courant de surveillance, le voyant <b>TCS ${k.slice(2)}</b> s'éteint et l'IED émet une alarme. Le disjoncteur reste déclenchable par l'autre circuit.` : `Circuit ${k.slice(2)} réparé.`; });
  el.querySelector('#tr-rd').after(U.clk.bar(null)); U.clk.pause(false);
  raf = requestAnimationFrame(frame);
  return () => { dead = true; cancelAnimationFrame(raf); };
}

/* ================= Vue 5 : lire un schéma développé ================= */
const CLS = [['Q', 'commuter l\'énergie', 'QA disjoncteur · QB sectionneur · QZ appareil combiné (sectionneur trois positions)'], ['B', 'transformer une grandeur en signal', 'BC courant (TC) · BA tension (TT) · BG position (contacts auxiliaires)'], ['P', 'présenter une information', 'PF état (voyants) · PG valeur (ampèremètre, voltmètre)'], ['S', 'commande manuelle', 'SF commutateurs et boutons'], ['K', 'traiter des signaux', 'KF relais, relais auxiliaires, IED'], ['M', 'produire un effort', 'MA moteur · MB électroaimant (bobines de fermeture et de déclenchement)'], ['R', 'limiter', 'RA résistance'], ['T', 'convertir', 'TB redresseur'], ['X', 'raccorder', 'XD borniers']];
const TAGQ = [['-QAB', 'le disjoncteur'], ['-QZD', 'le sectionneur trois positions (barre, ouvert, terre)'], ['-QBD', 'le sectionneur vers la barre 2'], ['-BCT', 'les transformateurs de courant'], ['-BAT', 'les transformateurs de tension'], ['-BCN', 'le tore homopolaire'], ['-BGB1', 'les contacts auxiliaires de position du disjoncteur'], ['-PFR1', 'le voyant rouge « disjoncteur fermé »'], ['-PGA1', 'l\'ampèremètre'], ['-SFS3', 'le commutateur local / distance'], ['-KFN', 'le relais d\'antipompage'], ['-KFA1', 'un relais multiplicateur (contacts supplémentaires)'], ['-MAS', 'le moteur de réarmement du ressort'], ['-MBO1', 'la bobine de déclenchement 1'], ['-MBC', 'la bobine de fermeture'], ['-RAR2', 'la résistance de surveillance du circuit de déclenchement 2'], ['-TB2', 'le redresseur qui alimente une bobine'], ['-XDA', 'les bornes sectionnables des circuits de TC'], ['-XDC', 'les bornes non sectionnables vers la conduite à distance']];
function vRead(el, st) {
  const sub = st.rd || 'cart';
  el.innerHTML = `<div class="sub" id="rd-sub"></div><div id="rd-v"></div>`;
  U.sub(el.querySelector('#rd-sub'), [['cart', 'Cartouche et renvois'], ['rep', 'Les repères'], ['tc', 'Bornes de TC'], ['bi', 'Contacts et entrées']], sub, v => { st.rd = v; go(v); });
  const V = () => el.querySelector('#rd-v');
  const go = v => { const o = el.querySelector('#rd-v'), nw = document.createElement('div'); nw.id = 'rd-v'; o.replaceWith(nw); ({ cart, rep, tc, bi })[v](); };
  /* --- cartouche et renvois --- */
  function cart() {
    const TB = { f: ['Folio', '« Page 12 / 40 » : ce folio dans le dossier de la cellule. Un « .S05 » dans un renvoi désigne aussi un folio, par son code.'], e: ['= H05', 'Le signe = désigne la fonction : ici le type de cellule « arrivée ». Toutes les cellules arrivée partagent ce dossier type.'], l: ['+ LV', 'Le signe + désigne l\'emplacement : ici le compartiment basse tension de la cellule.'], r: ['Révisions', 'A, B, C : chaque révision a sa date et son auteur. Le tampon « conforme à exécution » dit que le schéma décrit l\'installation telle qu\'elle a été réalisée, après les modifications de chantier.'], t: ['Titre', 'Ce que montre le folio : ici « circuit de déclenchement 2 ».'] };
    let k = 0, sc = 0, tries = 0;
    const tasks = [['R_4', 'S04', 0, 0], ['TC1', 'S04', 6, 3], ['L1', 'S04', 2, 1], ['T-VE', 'S04', 4, 5], ['BO7', 'S04', 7, 2]];
    const draw = (hit) => {
      const W = 560, H = 330, gx = c => 40 + c * 60, gy = r => 30 + r * 42, [nm, , cc, rr] = tasks[k % tasks.length];
      let h = BOX(20, 10, 520, 310, { f: '#f4f1e8', c: '#33424a', r: 2 });
      for (let c = 0; c < 8; c++) h += T(gx(c) + 30, 24, c + 1, { s: 11, c: '#33424a', w: 700 }) + (c ? L(gx(c), 14, gx(c), 28, '#33424a', 1) : '');
      for (let r = 0; r < 6; r++) h += T(30, gy(r) + 26, 'ABCDEF'[r], { s: 11, c: '#33424a', w: 700 }) + `<g data-c="${r * 8}">${Array.from({ length: 8 }, (_, c) => `<rect data-cell="${c},${r}" x="${gx(c)}" y="${gy(r)}" width="60" height="42" fill="${hit && hit[0] === c && hit[1] === r ? (hit[2] ? '#35d08f55' : '#ff6b5755') : 'transparent'}" stroke="#33424a22" style="cursor:pointer"/>`).join('')}</g>`;
      h += `<g data-tb="1">${BOX(300, 262, 236, 54, { f: '#fffdf6', c: '#33424a', r: 1 })}${[['f', 300, 262, 60, 'Page 12/40'], ['e', 360, 262, 50, '= H05'], ['l', 410, 262, 40, '+ LV'], ['r', 450, 262, 86, 'Rév. A B C'], ['t', 300, 289, 236, 'CIRCUIT DE DÉCLENCHEMENT 2']].map(([id, x, y, w, t2]) => `<g data-k="${id}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="27" fill="transparent" stroke="#33424a" stroke-width="1"/>${T(x + w / 2, y + 18, t2, { s: 11, c: '#14232a', w: 700 })}</g>`).join('')}</g>`;
      h += T(150, 300, 'FOLIO S04', { s: 15, c: '#14232a', w: 700 });
      el.querySelector('#rd-sheet').innerHTML = SVG(W, H, h, 'Folio de schéma développé avec sa grille de repérage');
      el.querySelector('#rd-task').innerHTML = `Sur un autre folio, le fil <b>${nm}</b> s'arrête sur une flèche marquée <b>.S04/${cc + 1}${'ABCDEF'[rr]}</b>. Touchez la case du folio S04 où il continue. <span class="note">Score : ${sc} / ${tries}</span>`;
    };
    V().innerHTML = `<div class="simgrid"><div class="board"><div id="rd-sheet"></div></div><div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Le renvoi de folio</div><p>Un schéma développé tient sur des dizaines de folios. Quand un fil sort d'un folio, il porte un <b>renvoi</b> : <b>.S04/1A</b> = folio <b>S04</b>, colonne <b>1</b>, ligne <b>A</b>. La grille 1 à 8 et A à F est imprimée sur le bord de chaque folio.</p><p id="rd-task"></p></div><div class="card"><div class="lbl" style="margin-top:0">Le cartouche</div><p id="rd-tb">Touchez une case du cartouche, en bas à droite du folio.</p></div></div></div>`;
    el.querySelector('#rd-sheet').addEventListener('click', e => {
      const kk = e.target.closest('[data-k]'); if (kk) { const [t2, d] = TB[kk.dataset.k]; el.querySelector('#rd-tb').innerHTML = `<b>${t2}</b> : ${d}`; return; }
      const c = e.target.closest('[data-cell]'); if (!c) return; const [cx, cy] = c.dataset.cell.split(',').map(Number), [, , cc, rr] = tasks[k % tasks.length], ok = cx === cc && cy === rr; tries++; if (ok) sc++;
      draw([cx, cy, ok]); if (ok) setTimeout(() => { k++; if (el.isConnected) draw(); }, 900);
    });
    draw();
  }
  /* --- repères --- */
  function rep() {
    let q = 0, sc = 0, done = 0;
    const order = TAGQ.map((_, i) => i).sort(() => Math.random() - 0.5);
    const ask = () => {
      const [tag, ans] = TAGQ[order[q % order.length]], opts = [ans, ...TAGQ.filter(x => x[1] !== ans).sort(() => Math.random() - 0.5).slice(0, 3).map(x => x[1])].sort(() => Math.random() - 0.5);
      el.querySelector('#rp-q').innerHTML = `<p style="font-size:28px;margin:4px 0"><b>${tag}</b></p><div style="display:grid;gap:6px">${opts.map(o => `<button type="button" class="btn ghost" style="text-align:left" data-o="${esc(o)}">${o}</button>`).join('')}</div><p class="note">Score : ${sc} / ${done}</p>`;
      el.querySelectorAll('#rp-q [data-o]').forEach(b => b.onclick = () => { done++; const ok = b.dataset.o === ans; if (ok) sc++; b.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; el.querySelector('#rp-q').insertAdjacentHTML('beforeend', `<p>${ok ? '✔' : '✘'} <b>${tag}</b> : ${ans}. Première lettre <b>${tag[1]}</b> = ${CLS.find(c => c[0] === tag[1])[1]}.</p><button type="button" class="btn" id="rp-n">Suivant</button>`); el.querySelectorAll('#rp-q [data-o]').forEach(x => { x.disabled = true; }); el.querySelector('#rp-n').onclick = () => { q++; ask(); }; });
    };
    V().innerHTML = `<div class="simgrid"><div class="card"><div class="lbl" style="margin-top:0">Comment se lit un repère</div><p>Un repère complet a trois parties : <b>=</b> la fonction (=H05 : une cellule arrivée), <b>+</b> l'emplacement (+LV : le compartiment basse tension), <b>-</b> l'appareil (-QAB : le disjoncteur). Les lettres de l'appareil suivent la logique de la norme IEC 81346-2 : la <b>première lettre</b> dit à quoi il sert.</p><div class="scroll"><table><thead><tr><th>Lettre</th><th>Il sert à…</th><th>Exemples du tableau</th></tr></thead><tbody>${CLS.map(([a, b, c]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody></table></div><p class="note">Chaque constructeur applique la norme avec ses habitudes : la liste des repères en tête du dossier fait foi.</p></div><div class="card"><div class="lbl" style="margin-top:0">À vous : que désigne ce repère ?</div><div id="rp-q"></div></div></div>`;
    ask();
  }
  /* --- bornes de TC --- */
  function tc() {
    const S = { sh: 0, op: 0, cmc: 0, inj: 0, svc: 1, err: 0 }; let log = [];
    const draw = () => {
      const danger = S.svc && S.op && !S.sh;
      let h = `<circle cx="70" cy="150" r="34" fill="none" stroke="${C.al}" stroke-width="4"/>${L(70, 60, 70, 240, S.svc ? C.hv : C.dead, 6)}${T(84, 66, S.svc ? 'courant primaire : cellule en service' : 'cellule hors service', { a: 'start', s: 11, c: S.svc ? C.hv : C.mut })}${T(70, 270, 'TC', { s: 13, w: 700, c: C.al })}`;
      h += L(104, 130, 200, 130, C.ink) + L(104, 170, 200, 170, C.ink) + T(150, 122, 'S1', { s: 11, c: C.mut }) + T(150, 186, 'S2', { s: 11, c: C.mut });
      h += BOX(200, 100, 150, 100, { f: '#1b2c33', c: C.mut }) + T(275, 94, 'bornier -XDA', { s: 12, c: C.mut, w: 700 });
      [130, 170].forEach(y => { h += `<circle cx="212" cy="${y}" r="5" fill="${C.ink}"/><circle cx="338" cy="${y}" r="5" fill="${C.ink}"/>` + (S.op ? L(250, y, 278, y - 16, C.al, 4) : L(250, y, 300, y, C.al, 4)) + L(212, y, 250, y, C.ink, 2) + L(300, y, 338, y, C.ink, 2); });
      if (S.sh) h += `<rect x="222" y="124" width="14" height="52" rx="3" fill="${C.lv}"/>` + T(229, 222, 'pont', { s: 11, c: C.lv, w: 700 });
      h += T(275, 218, S.op ? 'barrettes ouvertes' : 'barrettes fermées', { s: 11, c: C.al });
      h += L(338, 130, 440, 130, C.ink) + L(338, 170, 440, 170, C.ink) + BOX(440, 100, 90, 100, { c: C.mv }) + T(485, 150, 'IED', { s: 14, w: 700 }) + T(485, 168, 'entrées I', { s: 11, c: C.mut });
      if (S.cmc) h += BOX(380, 230, 120, 44, { c: C.vio, f: '#2e2450' }) + T(440, 257, S.inj ? 'injecte 1 A' : 'valise branchée', { s: 12, w: 700, c: C.vio }) + L(400, 230, 400, 170, C.vio, 2) + L(420, 230, 420, 130, C.vio, 2);
      if (danger) h += bolt(275, 136, 1.4, C.hv) + T(275, 250, 'SECONDAIRE OUVERT : DANGER', { s: 14, w: 700, c: C.hv });
      el.querySelector('#tc-svg').innerHTML = SVG(560, 290, h, 'Bornes sectionnables d\'un circuit de TC');
      el.querySelector('#tc-log').innerHTML = log.map(([t, c]) => `<div style="padding:3px 0;border-bottom:1px solid var(--line);${c ? `color:var(--${c})` : ''}">${t}</div>`).join('');
    };
    const act = a => {
      const was = S.svc && S.op && !S.sh;
      if (a === 'sh') { S.sh = 1; log.unshift(['Pont de court-circuit posé côté TC : le courant secondaire passe par le pont.', 'ok']); }
      if (a === 'op') { S.op = 1; log.unshift([S.sh || !S.svc ? 'Barrettes ouvertes : l\'IED est isolé du TC.' : 'Barrettes ouvertes SANS pont, cellule en service !', S.sh || !S.svc ? 'ok' : 'bad']); }
      if (a === 'cmc') { if (!S.op) { log.unshift(['Valise branchée alors que les barrettes sont fermées : vous injecteriez aussi dans le TC. Ouvrez d\'abord.', 'bad']); } else { S.cmc = 1; log.unshift(['Valise branchée côté IED.', 'ok']); } }
      if (a === 'inj') { if (!S.cmc) log.unshift(['Branchez d\'abord la valise.', 'bad']); else { S.inj = !S.inj; log.unshift([S.inj ? 'Injection : seul l\'IED reçoit le courant de la valise.' : 'Injection arrêtée.', 'ok']); } }
      if (a === 'back') { if (S.inj) { log.unshift(['Arrêtez d\'abord l\'injection.', 'bad']); } else { S.cmc = 0; S.op = 0; log.unshift(['Valise débranchée, barrettes refermées.', 'ok']); if (S.sh) { S.sh = 0; log.unshift(['Pont retiré en dernier : le circuit est rendu normal.', 'ok']); } } }
      if (a === 'svc') { S.svc = S.svc ? 0 : 1; log.unshift([S.svc ? 'Cellule remise en service : du courant circule au primaire.' : 'Cellule hors service : plus de courant primaire.', '']); }
      if (!was && S.svc && S.op && !S.sh) log.unshift(['Un TC est une source de COURANT : il veut faire passer son courant coûte que coûte. Circuit ouvert, sa tension monte à des valeurs dangereuses (plusieurs kV en pointe), le noyau sature et chauffe. Fermez les barrettes ou posez le pont.', 'bad']);
      log = log.slice(0, 10); draw();
    };
    V().innerHTML = `<div class="simgrid"><div class="board"><div id="tc-svg"></div></div><div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Isoler un IED de son TC pour l'essayer</div><p>Les bornes <b>-XDA</b> des circuits de TC sont <b>sectionnables</b> : une barrette s'ouvre pour séparer l'IED du TC. L'ordre des gestes est vital.</p><div style="display:grid;gap:6px">${[['sh', '1. Poser le pont de court-circuit côté TC'], ['op', '2. Ouvrir les barrettes'], ['cmc', '3. Brancher la valise côté IED'], ['inj', '4. Injecter / arrêter'], ['back', 'Remettre en état (ordre inverse)'], ['svc', 'Basculer cellule en / hors service']].map(([a, l]) => `<button type="button" class="btn ${a === 'sh' || a === 'op' ? '' : 'ghost'}" data-a="${a}" style="text-align:left">${l}</button>`).join('')}</div><p class="note">Essayez aussi l'erreur : ouvrir les barrettes sans pont, cellule en service. Pour un TT, c'est l'inverse : on ne court-circuite jamais son secondaire, on ouvre son disjoncteur (bornes -XDV).</p></div><div class="card"><div class="lbl" style="margin-top:0">Journal</div><div id="tc-log"></div></div></div></div>`;
    V().addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); });
    draw();
  }
  /* --- contacts et entrées binaires --- */
  function bi() {
    const S = { cb: 0, cut: 0 };
    const draw = () => {
      const b1 = !S.cb, b2 = S.cb && !S.cut, pos = b1 && !b2 ? 'ouvert (01)' : !b1 && b2 ? 'fermé (10)' : !b1 && !b2 ? 'intermédiaire (00)' : 'invalide (11)', bad = (b1 === b2);
      let h = L(20, 34, 540, 34, C.hv, 3) + T(24, 26, '+ 125 V CC', { a: 'start', s: 12, w: 700, c: C.hv }) + L(20, 286, 540, 286, C.mv, 3) + T(24, 302, '− 125 V CC', { a: 'start', s: 12, w: 700, c: C.mv });
      const br = (x, closed, nc, lab, cut, on, bin, bl) => { let s2 = L(x, 34, x, 90) + L(x, 90, x, 98) + (closed ? L(x, 98, x, 124, C.ink, 3) : L(x, 124, x - 12, 100, C.ink, 3)) + (nc ? L(x - 8, 98, x + 2, 98, C.ink, 2) : '') + L(x, 124, x, 150) + T(x + 10, 116, lab, { a: 'start', s: 12, c: C.mut });
        s2 += cut ? L(x, 150, x, 168) + T(x + 6, 182, '✂ fil coupé', { a: 'start', s: 12, c: C.hv }) + L(x, 192, x, 214) : L(x, 150, x, 214);
        s2 += `<rect x="${x - 26}" y="214" width="52" height="40" rx="6" fill="${on ? C.lv : C.pn}" stroke="${C.ink}"/>` + T(x, 238, bin, { s: 13, w: 700, c: on ? '#0e2027' : C.ink }) + T(x, 270, bl, { s: 11, c: C.mut }) + L(x, 254, x, 286);
        if (on) s2 += `<circle cx="${x}" cy="${60}" r="4" fill="${C.al}"/><circle cx="${x}" cy="${180}" r="4" fill="${C.al}"/>`; return s2; };
      h += br(150, !S.cb, true, '52b (61-62)', false, b1, 'BI1', 'disjoncteur ouvert') + br(330, S.cb, false, '52a (53-54)', S.cut, b2, 'BI2', 'disjoncteur fermé');
      h += BOX(420, 90, 120, 70, { c: bad ? C.hv : C.lv, w: 2.5, f: C.bg }) + T(480, 112, 'position lue', { s: 11, c: C.mut }) + T(480, 134, pos.split(' ')[0], { s: 15, w: 700, c: bad ? C.hv : C.lv }) + T(480, 152, pos.split(' ')[1], { s: 12, c: C.mut });
      el.querySelector('#bi-svg').innerHTML = SVG(560, 310, h, 'Lecture de la position du disjoncteur par deux entrées binaires');
      el.querySelector('#bi-rd').innerHTML = bad ? `<b>Position ${pos}</b> : les deux entrées disent la même chose. L'IED signale une <b>discordance</b> après une temporisation (le temps normal d'une manœuvre), et la logique d'interverrouillage considère la position comme inconnue : manœuvres bloquées.` : `Disjoncteur <b>${S.cb ? 'fermé' : 'ouvert'}</b> : une seule entrée est active. C'est un « double point » : 01 ouvert, 10 fermé, 00 en cours de manœuvre, 11 incohérent. En IEC 61850, c'est l'attribut Pos.stVal du nœud XCBR.`;
    };
    V().innerHTML = `<div class="simgrid"><div class="board"><div id="bi-svg"></div><p id="bi-rd" style="margin:10px 2px 0;font-size:16px;line-height:1.5;color:var(--bink)"></p></div><div class="stack16"><div class="card"><div class="lbl" style="margin-top:0">Les contacts sont dessinés au repos</div><p>Le dossier le précise : les appareils sont représentés <b>hors tension</b>, disjoncteur <b>ouvert</b>. Un contact « 52b » est donc dessiné fermé (il est fermé quand le disjoncteur est ouvert), un « 52a » ouvert.</p><div style="display:grid;gap:6px"><button type="button" class="btn" data-a="cb">Manœuvrer le disjoncteur</button><label class="chk"><input type="checkbox" id="bi-cut"> Couper le fil de l'entrée BI2</label></div></div></div></div>`;
    V().querySelector('[data-a="cb"]').onclick = () => { S.cb = S.cb ? 0 : 1; draw(); };
    V().querySelector('#bi-cut').onchange = e => { S.cut = e.target.checked ? 1 : 0; draw(); };
    draw();
  }
  go(sub);
}

/* ================= Vue 6 : fiches d'essais (CMC 356 et SAT) ================= */
const si = (M, tms) => tms * 0.14 / (Math.pow(M, 0.02) - 1);
const fs = (v, d = 2) => n(v, d);
function rowsFor(ty, tap) {
  const D = TY[ty], r = D.ct ? D.ct.r[tap] : 0, R = [];
  const sec = (s, rows) => rows.forEach(x => R.push([s, ...x]));
  if (D.ct) sec('Transformateurs de courant', [
    ['Rapport et polarité, noyau par noyau', `Injection primaire de ${n(0.2 * r, 0)} A (20 % du rapport ${r}/1)`, `${fs(0.2)} A au secondaire de chaque noyau, même sens que la référence`],
    ['Prise du double rapport', 'Vérifier le câblage S1-S2 ou S1-S3 et le rapport paramétré dans l\'IED', `${r}/1 A dans les deux`],
    ['Charge du circuit', 'Mesurer la résistance de boucle câblage + IED, barrettes fermées', `≤ ${n(D.ct.va, 1)} Ω (${n(D.ct.va, 1)} VA sous 1 A)`],
    ['Mise à la terre', 'Un seul point de terre par circuit de TC', '1 point, au bornier'],
    ['Isolement', 'Mégohmmètre sur les circuits secondaires, terre provisoirement retirée', 'conforme au critère de la procédure']]);
  if (D.tore) sec('Tore homopolaire', [['Seuil primaire', 'Passer un fil d\'essai dans le tore et injecter 5 A primaire', 'démarrage de la 51N (0,1 A au secondaire)'], ['Sens', 'Le fil d\'essai ne doit pas entourer la tresse d\'écran des câbles, sinon le courant d\'écran fausse la mesure', 'tresses repassées dans le tore']]);
  if (D.vt || ty === 'D' || ty === 'TA') sec('Circuits de tension', [['Tensions au secondaire', D.vt && ty !== 'TT' ? 'Mesurer avec la cellule sous tension' : 'Tensions de barre reçues par la liaison entre cellules', '57,7 V phase-neutre, 100 V entre phases'], ['Disjoncteur du TT', 'L\'ouvrir', 'alarme « TT » et blocage des fonctions qui ont besoin de la tension']]);
  if (ty === 'A' || ty === 'CP') { const tms = ty === 'A' ? 0.3 : 0.2; sec('Protections (réglages d\'exemple)', [
    ['51 · seuil', `Is = 1,00 A (${r} A primaire) : monter lentement le courant`, 'démarrage à 1,00 A ± 5 %'],
    ['51 · temps à 2 Is', `Injecter 2,00 A, courbe CEI inverse, TMS ${fs(tms)}`, `${fs(si(2, tms))} s ± 5 %`],
    ['51 · temps à 5 Is', 'Injecter 5,00 A', `${fs(si(5, tms))} s ± 5 %`],
    ['51N', `Is = 0,20 A résiduel, TMS ${fs(tms)} : injecter 0,40 A sur une phase`, `${fs(si(2, tms))} s ± 5 %`],
    ['50LBB · sans blocage', 'Seuil 2,00 A, 0,10 s : injecter 3,00 A, entrée de blocage au repos', 'déclenchement en ≈ 0,10 s'],
    ['50LBB · avec blocage', 'Même injection, entrée de blocage activée par le départ', 'pas de déclenchement rapide (seule la 51 agit, plus tard)'],
    ['27 / 59', 'Seuils 70 % et 110 % : abaisser puis élever les trois tensions', '40,4 V et 63,5 V phase-neutre (70 et 110 V entre phases)'],
    ['59N', 'Seuil 3U0 = 17,3 V (10 %) : supprimer la tension d\'une phase', '3U0 = 57,7 V : démarrage'],
    ['25', 'ΔU 10 %, Δf 0,1 Hz, Δφ 10° : côté câble 50,00 Hz, côté barre 50,05 Hz', 'autorisation de fermeture quand l\'angle passe par 0 ± 10°'],
    ['81U / 81R', '49,0 Hz, 0,2 s ; −1 Hz/s : rampe de fréquence', 'déclenchement au seuil']]); }
  if (ty === 'D' || ty === 'TA') { const is = ty === 'D' ? 1 : 0.3, tms = 0.1, i50 = ty === 'D' ? 10 : 3; sec('Protections (réglages d\'exemple)', [
    ['51 · seuil', `Is = ${fs(is)} A (${n(is * r, 0)} A primaire)`, `démarrage à ${fs(is)} A ± 5 %`],
    ['51 · temps à 2 Is', `Injecter ${fs(2 * is)} A, courbe CEI inverse, TMS ${fs(tms)}`, `${fs(si(2, tms))} s ± 5 %`],
    ['51 · temps à 5 Is', `Injecter ${fs(5 * is)} A`, `${fs(si(5, tms))} s ± 5 %`],
    ['50', `Seuil ${fs(i50, 1)} A (${n(i50 * r, 0)} A primaire) : injecter ${fs(1.2 * i50, 1)} A`, 'déclenchement instantané (≤ 0,05 s + temps propre)'],
    ['51N sur tore', 'Seuil 0,10 A, temps défini 0,50 s : injecter 0,20 A', '0,50 s ± 5 %'],
    ['Blocage émis', `Injecter ${fs(1.5 * is)} A (démarrage du seuil bas)`, 'la sortie de blocage arrive aux arrivées de la même barre, et à toutes si le couplage est fermé'],
    ['79', 'Défaut fugitif puis défaut permanent', 'refermeture après le temps mort, puis déclenchement définitif'],
    ['46', 'Supprimer le courant d\'une phase (2 phases à 1 A)', 'démarrage « conducteur coupé »']]); }
  if (ty === 'TT') sec('Protections (réglages d\'exemple)', [['27', 'Seuil 70 % : abaisser les trois tensions', '40,4 V phase-neutre'], ['59', 'Seuil 110 %', '63,5 V phase-neutre'], ['59N', 'Seuil 3U0 = 17,3 V : supprimer une phase', 'démarrage'], ['81U / 81O / 81R', '49,0 Hz · 51,0 Hz · −1 Hz/s', 'déclenchement ou délestage selon la logique'], ['Une barre, un IED', 'Injecter sur l\'IED de la barre 1 seulement', 'seules les signalisations barre 1 réagissent']]);
  if (ty !== 'TT') sec('Commande et schémas', [
    ['Déclenchement par la bobine 1 seule', 'Circuit 2 isolé', 'le disjoncteur s\'ouvre'], ['Déclenchement par la bobine 2 seule', 'Circuit 1 isolé', 'le disjoncteur s\'ouvre'],
    ['Surveillance TCS 1 et 2', 'Ouvrir chaque circuit, disjoncteur ouvert puis fermé', 'alarme et voyant éteint dans les deux positions'],
    ['86', 'Déclencher par une protection, puis tenter de fermer', 'fermeture refusée jusqu\'au réarmement'],
    ['Antipompage', 'Fermer sur ordre maintenu avec un déclenchement présent', 'une seule fermeture'],
    ['Conditions de fermeture', 'Rendre fausse, une par une : ressort, gaz ×3, trappe, TCS, 86, local/distance', 'chaque condition bloque la fermeture'],
    ['Sectionneurs et terre', 'Essayer chaque manœuvre interdite', 'refus par la logique et par le verrouillage mécanique'],
    ['Pressions de gaz', 'Simuler la basse pression de chaque compartiment', 'alarme sur le bon voyant et au SCADA'],
    ['Présence de tension', 'Cellule sous tension', 'les 3 voyants de l\'indicateur capacitif allumés'],
    ['Local / distance', 'Commander depuis le SCADA en local, puis en distance', 'refusé en local, exécuté en distance'],
    ['Point à point SCADA', 'Positions, alarmes, mesures, commandes', 'libellé, état et horodatage conformes à la liste de points']]);
  return R;
}
function vTests(el, st) {
  const draw = () => {
    const ty = st.et, D = TY[ty], tap = D.ct ? st.etap || 0 : 0, rows = rowsFor(ty, tap), key = 'ess.' + ty + '.' + tap, done = store.get(key, {});
    let last = '', h = '';
    rows.forEach(([s2, t2, p, e], i) => { if (s2 !== last) { h += `<tr><th colspan="4" style="padding-top:16px;color:var(--ink);font-size:15px">${s2}</th></tr>`; last = s2; } h += `<tr><td style="width:34px"><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''} aria-label="${esc(t2)} fait"></td><td><b>${t2}</b></td><td>${p}</td><td>${e}</td></tr>`; });
    const nd = Object.values(done).filter(Boolean).length;
    el.querySelector('#es-body').innerHTML = `<p class="note">Avancement : <b>${nd} / ${rows.length}</b> essais cochés (gardés sur cet appareil).</p><div class="scroll"><table><thead><tr><th></th><th>Essai</th><th>Mode opératoire</th><th>Attendu</th></tr></thead><tbody>${h}</tbody></table></div>`;
    el.querySelector('#es-tap').innerHTML = D.ct ? `<div class="seg" role="group" aria-label="Prise du TC">${D.ct.r.map((v, k) => `<button type="button" data-tp="${k}" aria-pressed="${k === tap}">Prise ${v}/1 A</button>`).join('')}</div>` : '';
  };
  el.innerHTML = `<div class="card"><div class="lbl" style="margin-top:0">Type de cellule</div><div class="seg" id="es-ty" role="group" aria-label="Type de cellule">${Object.entries(TY).map(([k, v]) => `<button type="button" data-v="${k}" aria-pressed="${k === st.et}">${v.t}</button>`).join('')}</div><div id="es-tap" style="margin-top:8px"></div>
    <p class="key">Les réglages sont des <b>exemples</b> pour apprendre à calculer les valeurs d'injection. Sur un vrai poste, ils viennent du <b>plan de réglages</b> validé, et les tolérances de la notice de l'IED.</p><p class="note">Temps de la courbe CEI inverse : t = TMS × 0,14 / (M<sup>0,02</sup> − 1), avec M = I / Is. Valeurs d'injection au secondaire des TC, à envoyer avec la CMC 356 après avoir isolé l'IED (onglet « Lire un schéma », bornes de TC).</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" id="es-pr">Imprimer la fiche</button><button type="button" class="btn ghost" id="es-cl">Tout décocher</button></div><div id="es-body"></div></div>`;
  U.onSeg(el, 'es-ty', v => { st.et = v; st.etap = 0; draw(); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-tp]'); if (b) { st.etap = +b.dataset.tp; draw(); } if (e.target.closest('#es-pr')) window.print(); if (e.target.closest('#es-cl')) { store.set('ess.' + st.et + '.' + (st.etap || 0), {}); draw(); } });
  el.addEventListener('change', e => { const c = e.target.closest('[data-i]'); if (!c) return; const D = TY[st.et], key = 'ess.' + st.et + '.' + (D.ct ? st.etap || 0 : 0), d = store.get(key, {}); d[c.dataset.i] = c.checked; store.set(key, d); draw(); });
  draw();
}

/* ================= Le module ================= */
const ST = { v: 'cel', p: 4, tap: 0, ch: 'srv', lbb: { ic1: 1, ic2: 2, d: 1, bc: 1, f: 'F1', cut: false }, rd: 'cart', et: 'A', etap: 0 };
let clean = null;
const M = {
  id: 'tableau-hta', tab: 'Tableau GIS 36 kV',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Un vrai tableau 30 kV, cellule par cellule</h1><p>Étude de cas d'un tableau GIS 36 kV double barre de 12 cellules, d'après un dossier « conforme à exécution » réel, anonymisé et redessiné : les cellules, la logique d'interverrouillage, la protection de barres, les circuits de déclenchement, la lecture des schémas et les fiches d'essais.</p></header>
      <div class="sub" id="tb-sub"></div><div id="tb-v"></div><div class="learn-here"></div>`;
    U.sub(el.querySelector('#tb-sub'), [['cel', 'Les 12 cellules'], ['il', 'Interverrouillages'], ['lbb', 'Protection de barres 50LBB'], ['trip', 'Circuits de déclenchement'], ['read', 'Lire un schéma'], ['ess', 'Fiches d\'essais']], ST.v, v => { ST.v = v; this.view(el); });
    this.view(el);
  },
  view(el) {
    if (clean) { try { clean(); } catch (e) { /* */ } clean = null; }
    const o = el.querySelector('#tb-v'), V = document.createElement('div'); V.id = 'tb-v'; o.replaceWith(V);
    clean = ({ cel: vCells, il: vIL, lbb: vLBB, trip: vTrip, read: vRead, ess: vTests })[ST.v](V, ST) || null;
  },
  steps: [
    { t: 'Le tableau', h: `<p>Douze cellules isolées au gaz, alignées sur deux jeux de barres : deux arrivées venant des transformateurs 225/30 kV, six départs, deux départs vers les transformateurs auxiliaires, un couplage et une cellule de TT de barres.</p><p>Chaque type de cellule a son <b>dossier type</b> d'une quarantaine de folios : unifilaire, logiques, circuits de TC et de TT, câblage du disjoncteur, entrées et sorties de l'IED, nomenclature.</p>` },
    { t: 'Le sectionneur trois positions', h: `<p>Côté barre 1, un seul appareil fait <b>sectionneur et sectionneur de terre</b> : barre, ouvert, terre. Il ne peut pas être à la fois sur la barre et à la terre.</p><p class="key">Pour mettre le câble à la terre : position terre, puis fermeture du disjoncteur. Le disjoncteur établit la terre, la logique vérifie avant que le câble est hors tension.</p>` },
    { t: 'Les TC à plusieurs noyaux', h: `<p>Un noyau par usage : <b>5P20</b> pour les protections (précis jusqu'à 20 fois le courant assigné), <b>0,5</b> pour la mesure (précis autour du courant assigné, il sature vite et protège les appareils). Le double rapport (1600-800/1 A) se choisit par la prise secondaire : le même rapport doit être paramétré dans l'IED.</p>` },
    { t: 'La logique de fermeture', h: `<p>Le disjoncteur ne ferme que si tout est prêt (ressort armé, pressions de gaz, circuits de déclenchement sains, 86 réarmé, trappe fermée) <b>et</b> si l'on est dans un cas prévu : fermeture en service avec synchronisme, sur barre morte, en essai, ou pour mettre le câble à la terre.</p><p>Un sectionneur ne manœuvre que disjoncteur ouvert, sauf le <b>transfert de barre en charge</b> : couplage fermé, on ferme l'autre sectionneur puis on ouvre le premier.</p>` },
    { t: 'La protection de barres logique', h: `<p>Pas de TC dédiés : chaque départ qui voit un défaut <b>bloque</b> les arrivées et le couplage. Sans blocage, l'arrivée conclut à un défaut de barre et déclenche vite (50LBB). Les liaisons de blocage suivent la position des sectionneurs et du couplage.</p>` },
    { t: 'Les circuits de déclenchement', h: `<p>Deux bobines de déclenchement, deux circuits, chacun surveillé en permanence (TCS). Les déclenchements extérieurs arrivent en parallèle. Le 86 verrouille la refermeture. L'antipompage empêche les fermetures répétées sur un défaut.</p>` },
    { t: 'Lire et essayer', h: `<p>Les renvois de folio (.S04/1A), les repères (=fonction, +emplacement, -appareil) et les bornes sectionnables des TC sont la base du travail d'essais. Les fiches d'essais calculent les valeurs à injecter avec les vrais rapports de TC.</p>` }
  ],
  quiz: [
    { q: 'Comment met-on le câble d\'un départ à la terre dans ce tableau ?', o: ['On ferme un sectionneur de terre côté câble', 'Sectionneur trois positions sur terre, puis fermeture du disjoncteur', 'On ouvre le disjoncteur', 'On ferme le couplage'], a: 1, e: 'C\'est le disjoncteur, capable de fermer sur un court-circuit, qui établit la terre.' },
    { q: 'Un noyau de TC de classe 0,5 sert à…', o: ['la protection', 'la mesure et le comptage', 'la protection de barres', 'la surveillance du circuit de déclenchement'], a: 1, e: 'Précis autour du courant assigné, il sature vite et protège les appareils de mesure.' },
    { q: 'Un départ voit un défaut sur son câble. Que fait-il en plus de déclencher ?', o: ['Il ferme le couplage', 'Il bloque l\'étage rapide des arrivées de sa barre', 'Il réarme le 86', 'Rien'], a: 1, e: 'Le blocage dit aux arrivées que le défaut n\'est pas sur la barre.' },
    { q: 'Pourquoi deux bobines de déclenchement ?', o: ['Pour ouvrir plus vite', 'Pour qu\'un circuit défaillant n\'empêche pas le déclenchement', 'Pour la fermeture', 'Pour l\'antipompage'], a: 1, e: 'Deux circuits indépendants, chacun surveillé.' },
    { q: 'Avant d\'ouvrir les barrettes d\'un bornier de TC en service, il faut…', o: ['débrancher l\'IED', 'poser le pont de court-circuit côté TC', 'ouvrir le disjoncteur du TT', 'rien de spécial'], a: 1, e: 'Un secondaire de TC ouvert en service produit des tensions dangereuses.' }
  ]
};
window.APP.reg(M);
}
