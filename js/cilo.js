/* Module : interverrouillages (CILO), commandes SBO et SCCN zenon */
{
const U = window.U;
const NAMES = { SA1: "Sectionneur d'aiguillage SA1 (vers JDB1)", SA2: "Sectionneur d'aiguillage SA2 (vers JDB2)", DJ: 'Disjoncteur L1', SL: 'Sectionneur de ligne SL', ST: 'Sectionneur de terre ligne ST', CPL: 'Disjoncteur de couplage', rem: 'Disjoncteur du poste distant (via dispatching)' };
const SHORT = { SA1: 'SA1', SA2: 'SA2', DJ: 'DJ', SL: 'SL', ST: 'ST', CPL: 'Couplage', rem: 'Poste distant' };
const CH = {
  transfert: { t: 'Transférer L1 de JDB1 vers JDB2 sans coupure', s: { SA1: 1, SA2: 0, DJ: 1, SL: 1, ST: 0, CPL: 0, rem: 1 }, g: [['L1 raccordée sur JDB2 (SA2 fermé)', K => K.SA2], ['SA1 ouvert', K => !K.SA1], ['Disjoncteur L1 resté fermé tout du long', (K, f) => !f.dj]], h: "Indice : tant que le couplage est ouvert, les deux barres peuvent être à des potentiels différents." },
  consigne: { t: 'Consigner la ligne L1 et la mettre à la terre', s: { SA1: 1, SA2: 0, DJ: 1, SL: 1, ST: 0, CPL: 1, rem: 1 }, g: [['DJ ouvert', K => !K.DJ], ['SL ouvert', K => !K.SL], ['SA1 et SA2 ouverts', K => !K.SA1 && !K.SA2], ['Poste distant ouvert', K => !K.rem], ['ST fermé', K => K.ST]], h: "Indice : la terre ne se ferme qu'en l'absence de tension, et la ligne reste alimentée par l'autre bout." },
  retour: { t: 'Remettre L1 en service sur JDB2', s: { SA1: 0, SA2: 0, DJ: 0, SL: 0, ST: 1, CPL: 1, rem: 0 }, g: [['ST ouvert', K => !K.ST], ['SA2 fermé', K => K.SA2], ['SL fermé', K => K.SL], ['DJ fermé', K => K.DJ], ['Poste distant refermé', K => K.rem]], h: 'Indice : lever la terre, préparer le chemin disjoncteur ouvert, fermer le disjoncteur en dernier.' },
  libre: { t: 'Manœuvres libres', s: null, g: [], h: 'Essayez de faire une erreur : la logique doit vous en empêcher.' }
};
let K = { ...CH.transfert.s, sf6: 1 }, flag = { dj: false }, ch = 'transfert', sel = 'CPL', log = [];
const Nl = () => K.SA1 || K.SA2;
const lineE = () => !!(K.rem || (K.DJ && K.SL && Nl()));
function IL(dev, close) {
  const A = (l, v) => [l, !!v];
  switch (dev) {
    case 'SA1': case 'SA2': { const o = dev === 'SA1' ? 'SA2' : 'SA1'; return ['ET', A('SF6 OK', K.sf6), ['OU', ['ET', A('DJ ouvert', !K.DJ), A(o + ' ouvert', !K[o])], ['ET', A(o + ' fermé', K[o]), A('Couplage fermé', K.CPL)]]]; }
    case 'DJ': return close ? ['ET', A('SF6 OK', K.sf6), A('ST ouvert', !K.ST)] : ['ET', A('SF6 OK', K.sf6)];
    case 'SL': return close ? ['ET', A('DJ ouvert', !K.DJ), A('ST ouvert', !K.ST)] : ['ET', A('DJ ouvert', !K.DJ)];
    case 'ST': return close ? ['ET', A('SL ouvert', !K.SL), A('Absence de tension ligne', !lineE())] : ['ET', A('Toujours autorisé', 1)];
    case 'CPL': return close ? ['ET', A('SF6 OK', K.sf6)] : ['ET', A('Aucun départ sur les deux barres à la fois', !(K.SA1 && K.SA2))];
    case 'rem': return close ? ['ET', A('ST ouvert côté poste', !K.ST)] : ['ET', A('Toujours autorisé', 1)];
  }
}
const ev = e => typeof e[0] === 'string' && (e[0] === 'ET' || e[0] === 'OU') && Array.isArray(e[1]) ? (e[0] === 'ET' ? e.slice(1).every(ev) : e.slice(1).some(ev)) : e[1];
const isG = e => (e[0] === 'ET' || e[0] === 'OU') && Array.isArray(e[1]);
function show(e, top) {
  if (!isG(e)) return `<span class="tag" style="color:${e[1] ? 'var(--ok)' : 'var(--bad)'};border:1px solid currentColor;background:transparent">${e[0]}</span>`;
  const inner = e.slice(1).map(x => show(x)).join(` <b style="font-size:13px">${e[0]}</b> `);
  return top ? inner : `( ${inner} )`;
}
function firstBad(e) { if (!isG(e)) return e[1] ? null : e[0]; if (e[0] === 'ET') { for (const x of e.slice(1)) { const b = firstBad(x); if (b) return b; } return null; } return ev(e) ? null : e.slice(1).map(firstBad).filter(Boolean).join(' ou '); }
function mimic() {
  const BG = '#0e2027', HV = 'var(--hv)', DEAD = 'var(--dead)', EA = 'var(--lv)';
  const L = (x1, y1, x2, y2, c, w = 2.6) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  const SW = (x, y1, y2, cl, c) => L(x - 6, y1, x + 6, y1, c, 2) + (cl ? L(x, y1, x, y2, c) : L(x, y2, x - 10, y1 + 3, c));
  const G = (k, x, y, w, h, inner) => `<g class="dev" data-d="${k}" tabindex="0" role="button" aria-label="${NAMES[k]}" style="cursor:pointer">${k === sel ? `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="6" fill="none" stroke="var(--alarm)" stroke-width="2" stroke-dasharray="4 3"/>` : ''}${inner}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
  const B1 = 50, B2 = 95, x = 340, x1 = x - 14, x2 = x + 14;
  const nE = Nl(), lE = lineE(), segE = (K.DJ && nE) || (K.SL && lE), lEarth = K.ST, segEarth = K.ST && K.SL;
  const cN = nE ? HV : DEAD, cSeg = segEarth ? EA : segE ? HV : DEAD, cLine = lEarth ? EA : lE ? HV : DEAD;
  let h = `<svg width="560" height="330" viewBox="0 0 560 330" role="img" aria-label="Synoptique de la travée L1 et du couplage">`;
  h += L(56, B1, 540, B1, HV, 5) + L(56, B2, 540, B2, HV, 5) + `<text x="6" y="${B1 + 5}" fill="var(--bink)" font-size="14" font-weight="600">JDB1</text><text x="6" y="${B2 + 5}" fill="var(--bink)" font-size="14" font-weight="600">JDB2</text>`;
  const c1 = 110, c2 = 160;
  h += `<rect x="${c1 - 3.5}" y="${B2 - 4}" width="7" height="8" fill="${BG}"/>` + L(c1, B1, c1, 160, HV) + `<circle cx="${c1}" cy="${B1}" r="3.5" fill="${HV}"/>`;
  h += G('CPL', c1 - 14, 146, 28, 28, `<rect x="${c1 - 8}" y="152" width="16" height="16" fill="${K.CPL ? HV : BG}" stroke="${HV}" stroke-width="2"/>`) + L(c1, 168, c1, 190, K.CPL ? HV : HV) + L(c1, 190, c2, 190, HV) + L(c2, 190, c2, B2, HV) + `<circle cx="${c2}" cy="${B2}" r="3.5" fill="${HV}"/><text x="${(c1 + c2) / 2}" y="214" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">Couplage</text>`;
  h += `<rect x="${x1 - 3.5}" y="${B2 - 4}" width="7" height="8" fill="${BG}"/>` + L(x1, B1, x1, 110, HV) + `<circle cx="${x1}" cy="${B1}" r="3.5" fill="${HV}"/>` + L(x2, B2, x2, 110, HV) + `<circle cx="${x2}" cy="${B2}" r="3.5" fill="${HV}"/>`;
  h += G('SA1', x1 - 16, 104, 22, 30, SW(x1, 110, 128, K.SA1, K.SA1 ? HV : DEAD)) + G('SA2', x2 - 8, 104, 22, 30, SW(x2, 110, 128, K.SA2, K.SA2 ? HV : DEAD));
  h += `<text x="${x1 - 20}" y="124" text-anchor="end" fill="var(--bmut)" font-size="13">SA1</text><text x="${x2 + 20}" y="124" fill="var(--bmut)" font-size="13">SA2</text>`;
  h += L(x1, 128, x1, 140, K.SA1 ? HV : DEAD) + L(x2, 128, x2, 140, K.SA2 ? HV : DEAD) + L(x1, 140, x2, 140, cN) + L(x, 140, x, 152, cN);
  h += G('DJ', x - 14, 150, 28, 28, `<rect x="${x - 8}" y="156" width="16" height="16" fill="${K.DJ ? cN : BG}" stroke="${cN === DEAD ? 'var(--bink)' : cN}" stroke-width="2"/>`) + `<text x="${x - 20}" y="169" text-anchor="end" fill="var(--bmut)" font-size="13">DJ</text>`;
  h += L(x, 172, x, 190, cSeg) + G('SL', x - 16, 186, 26, 28, SW(x, 192, 210, K.SL, K.SL ? cSeg : DEAD)) + `<text x="${x - 20}" y="206" text-anchor="end" fill="var(--bmut)" font-size="13">SL</text>` + L(x, 210, x, 262, cLine);
  h += L(x, 236, x + 26, 236, cLine) + G('ST', x + 14, 230, 26, 46, SW(x + 26, 242, 258, K.ST, K.ST ? EA : 'var(--bmut)') + L(x + 26, 236, x + 26, 242, cLine) + `<path d="M${x + 19},262h14M${x + 21.5},266h9M${x + 24},270h4" stroke="var(--bmut)" stroke-width="2"/>`) + `<text x="${x + 42}" y="256" fill="var(--bmut)" font-size="13">ST</text>`;
  h += `<path d="M${x - 8},262L${x + 8},262L${x},276Z" fill="${cLine}"/><text x="${x}" y="296" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">Ligne L1 ${lEarth ? '· à la terre' : lE ? '· sous tension' : '· hors tension'}</text>`;
  h += G('rem', 410, 300, 140, 26, `<rect x="410" y="300" width="140" height="26" rx="5" fill="#16323b" stroke="${K.rem ? HV : 'var(--bmut)'}" stroke-width="1.5"/><text x="480" y="318" text-anchor="middle" fill="var(--bink)" font-size="13">Poste distant : ${K.rem ? 'fermé' : 'ouvert'}</text>`);
  if (!K.sf6) h += `<text x="540" y="30" text-anchor="end" fill="var(--alarm)" font-size="14" font-weight="700">Basse pression SF6 : manœuvres bloquées</text>`;
  return h + '</svg>';
}
const tm = () => { const d = new Date(), p = (v, k = 2) => String(v).padStart(k, '0'); return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}.${p(d.getMilliseconds(), 3)}`; };
const M = {
  id: 'interverrouillages', tab: 'Interverrouillages et SCCN',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Manœuvrer en sécurité depuis zenon</h1><p>Chaque commande passe par l'interverrouillage CILO. Relevez les trois défis d'exploitation sans jamais être refusé… ou en comprenant pourquoi.</p></header>
      <div class="simgrid"><div class="stack16"><div class="board"><div class="scroll" id="ci-mim"></div><div class="legend"><span><i style="background:var(--hv)"></i>Sous tension</span><span><i style="background:var(--lv)"></i>À la terre</span><span><i style="background:var(--dead)"></i>Hors tension</span><span>Cliquez sur un appareil pour le commander</span></div></div>
        <div class="card"><div class="lbl" style="margin-top:0">Journal d'événements (comme la liste chronologique de zenon)</div><div id="ci-log" style="font:14px/1.5 'Barlow Semi Condensed',Barlow,sans-serif;max-height:220px;overflow:auto" aria-live="polite"></div></div></div>
      <div class="stack16"><div class="card"><label class="ctl" for="ci-ch"><span>Défi d'exploitation</span><select id="ci-ch">${Object.entries(CH).map(([k, v]) => `<option value="${k}" ${k === ch ? 'selected' : ''}>${v.t}</option>`).join('')}</select></label><div id="ci-goal"></div></div>
        <div class="card" id="ci-cmd"></div>
        <div class="card"><label class="chk"><input type="checkbox" id="ci-sf6" ${K.sf6 ? '' : 'checked'}> Simuler une basse pression SF6</label><button type="button" class="btn ghost" id="ci-rst">Recommencer le défi</button></div></div></div>
      <div class="learn-here"></div>`;
    this.el = el;
    const q = s => el.querySelector(s);
    q('#ci-ch').onchange = e => { ch = e.target.value; this.reset(); };
    q('#ci-sf6').onchange = e => { K.sf6 = e.target.checked ? 0 : 1; this.add(K.sf6 ? 'SF6 : pression rétablie' : 'ALARME SF6 : basse pression, verrouillage des manœuvres', K.sf6 ? '' : 'bad'); this.upd(); };
    q('#ci-rst').onclick = () => this.reset();
    const pick = e => { const g = e.target.closest('.dev'); if (!g) return; sel = g.dataset.d; this.upd(); };
    q('#ci-mim').addEventListener('click', pick);
    q('#ci-mim').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
    if (!log.length) this.add('Début du défi : ' + CH[ch].t, '');
    this.upd();
  },
  reset() { if (CH[ch].s) K = { ...CH[ch].s, sf6: 1 }; flag = { dj: false }; log = []; const c = this.el.querySelector('#ci-sf6'); if (c) c.checked = false; this.add('Début du défi : ' + CH[ch].t, ''); this.upd(); },
  add(t, c) { log.unshift([tm(), t, c]); log = log.slice(0, 30); },
  cmd(dev) {
    const close = !K[dev], e = IL(dev, close), ok = ev(e), verb = close ? 'fermer' : 'ouvrir';
    this.add(`${SHORT[dev]} : sélection « ${verb} »`, '');
    if (!ok) { this.add(`${SHORT[dev]} : commande refusée, CILO.${close ? 'EnaCls' : 'EnaOpn'} = faux, condition non remplie : ${firstBad(e)}`, 'bad'); this.upd(); return; }
    this.add(`${SHORT[dev]} : exécution acceptée`, '');
    K[dev] = close ? 1 : 0; if (dev === 'DJ' && !close && ch === 'transfert') flag.dj = true;
    this.add(`${SHORT[dev]} : fin de commande, position ${close ? 'fermée' : 'ouverte'}`, 'ok');
    const C = CH[ch]; if (C.g.length && C.g.every(([, f]) => f(K, flag))) this.add('Défi réussi : ' + C.t, 'ok');
    this.upd();
  },
  upd() {
    const q = s => this.el.querySelector(s);
    q('#ci-mim').innerHTML = mimic();
    q('#ci-log').innerHTML = log.map(([t, x, c]) => `<div style="display:flex;gap:10px;padding:3px 0;border-bottom:1px solid var(--line);${c ? `color:var(--${c})` : ''}"><span style="color:var(--mut);white-space:nowrap;font-variant-numeric:tabular-nums">${t}</span><span>${x}</span></div>`).join('');
    const C = CH[ch];
    q('#ci-goal').innerHTML = C.g.length ? `<ul style="list-style:none;padding:0;margin:6px 0">${C.g.map(([l, f]) => { const d = f(K, flag); return `<li style="display:flex;gap:8px;align-items:center;margin:4px 0"><span style="width:18px;height:18px;border-radius:50%;flex:none;border:2px solid ${d ? 'var(--ok)' : 'var(--line)'};background:${d ? 'var(--ok)' : 'transparent'}"></span>${l}</li>`; }).join('')}</ul><p class="note">${C.h}</p>` : `<p class="note">${C.h}</p>`;
    const close = !K[sel], e = IL(sel, close), ok = ev(e);
    q('#ci-cmd').innerHTML = `<div class="lbl" style="margin-top:0">Appareil sélectionné</div><h3 style="font-size:20px;margin-bottom:4px">${NAMES[sel]}</h3><p style="margin:0 0 10px">Position : <b>${K[sel] ? 'fermé' : 'ouvert'}</b></p>
      <div class="lbl">Condition CILO pour ${close ? 'fermer (EnaCls)' : 'ouvrir (EnaOpn)'}</div><div style="line-height:2.1">${show(e, true)}</div>
      <p style="margin:8px 0 12px;font-weight:600;color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? 'Manœuvre autorisée' : 'Manœuvre interdite'}</p>
      <button type="button" class="btn" id="ci-go">${close ? 'Fermer' : 'Ouvrir'} (sélection puis exécution)</button>
      <div class="seg" style="margin-top:12px" role="group" aria-label="Choisir un appareil">${Object.keys(SHORT).map(k => `<button type="button" data-s="${k}" aria-pressed="${k === sel}">${SHORT[k]}</button>`).join('')}</div>`;
    q('#ci-go').onclick = () => this.cmd(sel);
    q('#ci-cmd').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sel = b.dataset.s; this.upd(); });
  },
  steps: [
    { t: 'Le terrain', h: `<p>Au pupitre zenon du poste, ou depuis le centre de conduite, l'opérateur manœuvre disjoncteurs et sectionneurs à distance.</p><p>Une fausse manœuvre peut être grave : ouvrir un sectionneur en charge crée un arc, fermer une terre sur une ligne sous tension provoque un court-circuit franc. En GIS, l'appareil est enfermé : impossible de « voir » avant d'agir.</p><p class="key">L'interverrouillage est la barrière logique qui rend ces erreurs impossibles.</p>` },
    { t: "L'architecture du SCCN", h: `<ul><li><b>Niveau travée</b> : unités de contrôle de travée et protections, qui exécutent commandes et verrouillages.</li><li><b>Niveau poste</b> : serveurs zenon (souvent redondants), postes opérateurs, horloge GPS, passerelle.</li><li><b>Centres de conduite</b> : reliés par la passerelle, typiquement en IEC 60870-5-104.</li></ul><p>zenon dialogue avec les relais en IEC 61850 (MMS) et reçoit les alarmes horodatées à la source.</p>` },
    { t: "Le principe de l'interverrouillage", h: `<p>Pour chaque appareil et chaque sens de manœuvre, une équation booléenne : <b>EnaOpn</b> et <b>EnaCls</b> du nœud logique CILO.</p><div class="calc">SA2.EnaCls = SF6_OK ET [ (DJ ouvert ET SA1 ouvert) OU (SA1 fermé ET couplage fermé) ]</div><p>Pour un automaticien, c'est un réseau ladder de validation. Les états d'autres travées (couplage, terres de barres) arrivent par GOOSE.</p><p>Sélectionnez un appareil dans le simulateur : chaque terme de l'équation s'affiche en vert ou en rouge.</p>` },
    { t: 'Les règles du double jeu de barres', h: `<ul><li>Un sectionneur ne manœuvre que <b>sans courant</b> : disjoncteur ouvert.</li><li>Exception : le <b>transfert de barres</b>. Couplage fermé, les deux barres sont au même potentiel : on ferme SA2 puis on ouvre SA1, disjoncteur fermé, sans coupure.</li><li>Tant qu'un départ est sur les deux barres, <b>on n'ouvre pas le couplage</b> : le courant passerait par les sectionneurs.</li><li>Une terre ne se ferme qu'<b>en l'absence de tension</b> et appareil isolé.</li></ul>` },
    { t: 'Sélection avant exécution (SBO)', h: `<ol><li><b>Sélection</b> : zenon réserve l'appareil ; l'unité de travée vérifie CILO et l'absence d'autre sélection.</li><li><b>Exécution</b> : l'ordre part vers la bobine.</li><li><b>Fin de commande</b> : la nouvelle position est confirmée par les contacts auxiliaires, dans un délai surveillé (sinon : discordance).</li></ol><p>Ce dialogue évite qu'un ordre parasite ou un double clic ne fasse manœuvrer le mauvais appareil.</p>` },
    { t: 'Alarmes et événements', h: `<ul><li><b>Horodatage à la source</b> à la milliseconde, grâce à l'horloge GPS : on reconstitue l'ordre exact d'un incident.</li><li><b>Classes d'alarmes</b> (urgente, non urgente) et acquittement par l'opérateur.</li><li><b>Perturbographie</b> : les relais enregistrent les formes d'onde ; zenon ou un outil dédié les rapatrie pour l'analyse.</li></ul>` },
    { t: 'Vers les centres de conduite', h: `<p>La passerelle traduit les données IEC 61850 en IEC 60870-5-104 pour le dispatching. Chaque information reçoit une adresse (IOA) dans une <b>liste de points</b>.</p><p>C'est exactement votre logique de fichier Excel d'adressage des E/S : une ligne par signal, un type, une adresse, un libellé. Les essais « point à point » vérifient chaque ligne de bout en bout.</p>` },
    { t: "Ce qu'on valide en SAT", h: `<ul><li><b>Interverrouillages</b> : chaque condition rendue vraie puis fausse, pour chaque appareil et chaque sens.</li><li><b>Commandes</b> depuis zenon et depuis le dispatching, avec vérification de la position retour.</li><li><b>Alarmes</b> : provoquées à la source, contrôlées sur zenon et au dispatching (libellé, classe, horodatage).</li><li><b>Redondance</b> : bascule des serveurs zenon sans perte de données.</li></ul>` }
  ],
  quiz: [
    { q: 'L1 est sur JDB1, disjoncteur fermé, couplage ouvert. Peut-on fermer SA2 ?', o: ['Oui, toujours', 'Non : il faut d\'abord fermer le couplage', 'Oui si le SF6 est bon', 'Non, il faut ouvrir le DJ de L1'], a: 1, e: 'Sans couplage fermé, SA2 relierait deux barres à des potentiels peut-être différents.' },
    { q: 'Que vérifie l\'unité de travée à l\'étape « sélection » d\'une commande SBO ?', o: ['La tension du dispatching', 'L\'interverrouillage CILO et l\'absence d\'autre sélection', 'La température du disjoncteur', 'Rien, elle exécute'], a: 1, e: 'La sélection réserve l\'appareil et contrôle les conditions avant toute exécution.' },
    { q: 'Pourquoi ne pas ouvrir le couplage quand un départ est sur les deux barres ?', o: ['Le couplage n\'a pas de bobine', 'Le courant entre barres passerait par les sectionneurs du départ', 'Cela déclenche la 87BB', 'Ce n\'est pas interdit'], a: 1, e: 'Les sectionneurs devraient alors couper ou porter le courant d\'échange entre barres.' }
  ]
};
window.APP.reg(M);
}
