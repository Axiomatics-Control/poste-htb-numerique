/* Module : IEC 61850, GOOSE, redondance PRP/RSTP, fichiers SCL */
{
const U = window.U, n = U.n;
const LNC = {
  LLN0: ['Nœud logique zéro : réglages communs du LD (mode, GOOSE, rapports)', [['Mod', 'ST', "Mode demandé (on, test, blocked…)", 'stVal'], ['Beh', 'ST', 'Comportement résultant', 'stVal']]],
  LPHD: ["Équipement physique : santé de l'IED", [['PhyHealth', 'ST', "Santé de l'équipement", 'stVal']]],
  PDIF: ['Protection différentielle (87BB, 87T, 87L, REF)', [['Str', 'ST', 'Démarrage : le relais a détecté', 'general'], ['Op', 'ST', 'Déclenchement : ordre émis', 'general'], ['DifAClc', 'MX', 'Courant différentiel calculé', 'phsA.cVal.mag.f'], ['RstA', 'MX', 'Courant de retenue', 'phsA.cVal.mag.f']]],
  PDIS: ['Protection de distance (une instance par zone)', [['Str', 'ST', 'Démarrage de la zone', 'general'], ['Op', 'ST', 'Déclenchement de la zone', 'general'], ['PoRch', 'SG', 'Portée de la zone (réglage)', 'setMag.f']]],
  PTOC: ['Maximum de courant temporisé (ici 67N)', [['Str', 'ST', 'Démarrage', 'general'], ['Op', 'ST', 'Déclenchement', 'general'], ['StrVal', 'SG', 'Seuil de démarrage (réglage)', 'setMag.f']]],
  PTTR: ['Image thermique (49)', [['Op', 'ST', 'Déclenchement surcharge', 'general'], ['TmpRl', 'MX', 'Échauffement relatif', 'mag.f']]],
  RBRF: ['Défaillance disjoncteur (50BF)', [['OpEx', 'ST', 'Déclenchement des DJ voisins', 'general'], ['OpIn', 'ST', 'Redéclenchement du DJ de la travée', 'general']]],
  RSYN: ['Contrôle de synchronisme (25)', [['Rel', 'ST', 'Autorisation de fermeture', 'stVal'], ['DifVClc', 'MX', 'ΔU calculé', 'mag.f'], ['DifHzClc', 'MX', 'Δf calculé', 'mag.f'], ['DifAngClc', 'MX', 'Δφ calculé', 'mag.f']]],
  RREC: ['Réenclencheur (79)', [['Op', 'ST', 'Ordre de réenclenchement', 'general'], ['AutoRecSt', 'ST', 'État du cycle', 'stVal']]],
  PSCH: ['Logique de téléaction (85)', [['ProTx', 'ST', 'Signal émis vers le poste distant', 'general'], ['ProRx', 'ST', 'Signal reçu', 'general'], ['Op', 'ST', 'Déclenchement accéléré', 'general']]],
  XCBR: ['Disjoncteur (vue appareil)', [['Pos', 'ST', 'Position : intermédiaire, ouvert, fermé, défectueux', 'stVal'], ['BlkOpn', 'ST', 'Ouverture bloquée', 'stVal'], ['OpCnt', 'ST', 'Compteur de manœuvres', 'stVal']]],
  XSWI: ['Sectionneur (vue appareil)', [['Pos', 'ST', 'Position', 'stVal'], ['SwTyp', 'ST', "Type d'appareil (sectionneur, terre…)", 'stVal']]],
  CSWI: ["Commande d'appareil depuis zenon", [['Pos', 'CO', 'Commande ouvrir / fermer (sélection avant exécution)', 'Oper.ctlVal'], ['Pos', 'ST', 'Position vue par la commande', 'stVal']]],
  CILO: ['Interverrouillage', [['EnaOpn', 'ST', 'Ouverture autorisée', 'stVal'], ['EnaCls', 'ST', 'Fermeture autorisée', 'stVal']]],
  MMXU: ['Mesures (I, U, P, f)', [['A', 'MX', 'Courants de phase', 'phsA.cVal.mag.f'], ['PhV', 'MX', 'Tensions simples', 'phsA.cVal.mag.f'], ['TotW', 'MX', 'Puissance active', 'mag.f'], ['Hz', 'MX', 'Fréquence', 'mag.f']]],
  TCTR: ['Transformateur de courant', [['AmpSv', 'MX', 'Échantillons de courant', 'instMag.i']]],
  SIML: ["Surveillance de l'isolant liquide (Buchholz, gaz dissous)", [['InsAlm', 'ST', 'Alarme isolant', 'stVal'], ['H2ppm', 'MX', 'Hydrogène dissous', 'mag.f'], ['C2H2ppm', 'MX', 'Acétylène dissous', 'mag.f']]]
};
const IEDS = [
  ['BB_P741', 'Protection de barres, unité centrale', 'PROT', [['LLN0', ''], ['LPHD1', ''], ['PDIF1', 'zone JDB1'], ['PDIF2', 'zone JDB2'], ['PDIF3', 'check zone']]],
  ['L1_P742', 'Unité périphérique 87BB de la travée L1', 'PROT', [['LLN0', ''], ['TCTR1', 'TC de L1'], ['XSWI1', 'SA1'], ['XSWI2', 'SA2'], ['XCBR1', 'DJ'], ['RBRF1', '50BF']]],
  ['TR1_P645', 'Protection du transformateur TR1', 'PROT', [['LLN0', ''], ['PDIF1', '87T'], ['PDIF2', '64REF'], ['PTTR1', '49'], ['SIML1', 'Buchholz et DGA']]],
  ['L1_P545', 'Différentielle de la ligne L1', 'PROT', [['LLN0', ''], ['PDIF1', '87L'], ['PSCH1', '85'], ['RREC1', '79'], ['RSYN1', '25']]],
  ['L1_P444', 'Distance de la ligne L1', 'PROT', [['LLN0', ''], ['PDIS1', 'zone 1'], ['PDIS2', 'zone 2'], ['PDIS3', 'zone 3'], ['PTOC1', '67N'], ['PSCH1', '85']]],
  ['L1_BCU', 'Unité de contrôle de la travée L1', 'CTRL', [['LLN0', ''], ['CSWI1', 'commande DJ'], ['CSWI2', 'commande SA1'], ['CILO1', 'verrouillage SA1'], ['XCBR1', 'DJ'], ['MMXU1', 'mesures']]]
];
const FC = { ST: 'état', MX: 'mesure', CO: 'commande', SG: 'réglage' };
let E = { ied: 2, ln: 1, d: 1 };
let G = { t1: 2, t0: 1000, cut: false, cutAt: 5 };
let N = { mode: 'prp', cut: true, rec: 30 };
const SCL = [['SSD', 'Spécification du poste', "Outil d'ingénierie système", 'Unifilaire et fonctions attendues par travée'], ['ICD', 'Capacités d\'un type d\'IED', 'Constructeur (ex. GE pour les MiCOM)', 'Tous les nœuds logiques que le relais sait offrir'], ['IID', 'IED instancié', "Outil de l'IED", 'Un IED précis, configuré pour ce projet (Ed. 2)'], ['SCD', 'Description complète du poste', "Outil d'ingénierie système", 'Tous les IED, adresses, GOOSE, rapports, liens avec l\'unifilaire'], ['CID', "Configuration chargée dans l'IED", "Outil de l'IED, à partir du SCD", 'Ce que le relais exécute réellement'], ['SED', 'Échange entre projets', 'Outil système', 'Interfaces avec un autre poste ou un autre intégrateur (Ed. 2)']];
function gooseMsgs() {
  const m = []; let st = 12, sq = 40;
  [-2000, -1000].forEach(t => m.push({ t, st, sq: sq++, v: 'faux', tal: 2 * G.t0 }));
  st++; sq = 0; let t = 0, iv = G.t1;
  while (t <= 2600) { const nx = Math.min(iv, G.t0); m.push({ t, st, sq: sq++, v: 'vrai', tal: 2 * nx }); t += nx; iv = Math.min(iv * 2, G.t0); }
  return m;
}
function drawTL(s, msgs) {
  const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
  const l = 18, r = 18, lo = Math.log10(0.5), hi = Math.log10(3000), X = t => l + (Math.log10(Math.max(t, 0.5)) - lo) / (hi - lo) * (W - l - r);
  let o = `<line class="ax" x1="${l}" x2="${W - r}" y1="${H - 34}" y2="${H - 34}"/>`;
  [1, 10, 100, 1000].forEach(t => { o += `<line class="gr" x1="${X(t)}" x2="${X(t)}" y1="10" y2="${H - 34}"/><text x="${X(t)}" y="${H - 16}" text-anchor="middle">${t < 1000 ? t + ' ms' : '1 s'}</text>`; });
  o += `<text x="${l}" y="${H - 16}">0</text>`;
  msgs.filter(q => q.t >= 0).forEach((q, i) => { const x = X(q.t), y = H - 34 - 18 - (i % 2) * 22; o += `<line x1="${x}" x2="${x}" y1="${y}" y2="${H - 34}" stroke="${q.lost ? 'var(--bad)' : 'var(--hvt)'}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="${q.lost ? 'var(--bg)' : 'var(--hvt)'}" stroke="${q.lost ? 'var(--bad)' : 'var(--hvt)'}" stroke-width="2"/>`; });
  if (G.cut) { const x = X(G.cutAt); o += `<line x1="${x}" x2="${x}" y1="6" y2="${H - 34}" stroke="var(--bad)" stroke-width="2" stroke-dasharray="4 3"/><text x="${x + 6}" y="18" style="fill:var(--bad);font-weight:600">coupure</text>`; }
  s.innerHTML = o;
}
function netSVG() {
  const xs = [110, 250, 390, 530], names = ['zenon', 'P741', 'P545', 'BCU'];
  const ln = (x1, y1, x2, y2, c, w = 3, d) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${d ? 'stroke-dasharray="' + d + '"' : ''}/>`;
  const hasB = N.mode === 'prp', recA = N.cut, A = 'var(--hv)', B = 'var(--mv)';
  let o = `<svg width="640" height="300" viewBox="0 0 640 300" role="img" aria-label="Réseau de poste redondant">`;
  o += ln(xs[0], 60, xs[0], 26, recA ? 'var(--alarm)' : A, recA ? 4 : 2, recA ? null : '3 6') + ln(xs[0], 26, xs[3], 26, recA ? 'var(--alarm)' : A, recA ? 4 : 2, recA ? null : '3 6') + ln(xs[3], 26, xs[3], 60, recA ? 'var(--alarm)' : A, recA ? 4 : 2, recA ? null : '3 6');
  if (!recA) o += `<text x="${(xs[1] + xs[2]) / 2}" y="20" text-anchor="middle" fill="var(--bmut)" font-size="12">lien bloqué par RSTP (secours)</text>`;
  for (let i = 0; i < 3; i++) o += ln(xs[i], 60, xs[i + 1], 60, i === 0 && N.cut ? 'var(--dead)' : (recA && i > 0 ? 'var(--alarm)' : A), recA && i > 0 ? 4 : 3, i === 0 && N.cut ? '4 4' : null);
  if (N.cut) o += `<path d="M${(xs[0] + xs[1]) / 2 - 9},51l18,18M${(xs[0] + xs[1]) / 2 + 9},51l-18,18" stroke="var(--bad)" stroke-width="4"/>`;
  if (hasB) { o += ln(xs[0], 240, xs[0], 274, B) + ln(xs[0], 274, xs[3], 274, B) + ln(xs[3], 274, xs[3], 240, B); for (let i = 0; i < 3; i++) o += ln(xs[i], 240, xs[i + 1], 240, i === 0 && N.cut ? 'var(--lv)' : B, i === 0 && N.cut ? 5 : 3); }
  xs.forEach((x, i) => {
    o += ln(x, 60, x, 132, A, 2) + (hasB ? ln(x, 168, x, 240, B, 2) : '');
    o += `<rect x="${x - 16}" y="48" width="32" height="24" rx="4" fill="#0e2027" stroke="${A}" stroke-width="2"/><text x="${x}" y="65" text-anchor="middle" fill="var(--bink)" font-size="12">A${i + 1}</text>`;
    if (hasB) o += `<rect x="${x - 16}" y="228" width="32" height="24" rx="4" fill="#0e2027" stroke="${B}" stroke-width="2"/><text x="${x}" y="245" text-anchor="middle" fill="var(--bink)" font-size="12">B${i + 1}</text>`;
    o += `<rect x="${x - 40}" y="132" width="80" height="36" rx="6" fill="#16323b" stroke="var(--bink)" stroke-width="1.5"/><text x="${x}" y="155" text-anchor="middle" fill="var(--bink)" font-size="14" font-weight="600">${names[i]}</text>`;
  });
  o += `<text x="626" y="64" text-anchor="end" fill="var(--hv)" font-size="13" font-weight="600">LAN A</text>` + (hasB ? `<text x="626" y="244" text-anchor="end" fill="var(--mv)" font-size="13" font-weight="600">LAN B</text>` : '');
  return o + '</svg>';
}
const M = {
  id: 'iec-61850', tab: 'IEC 61850 et réseau', t2: 'model',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>IEC 61850 : le langage commun du poste</h1><p>Naviguez dans les relais du projet jusqu'à la donnée, suivez une trame GOOSE, coupez une fibre.</p></header><div class="sub" id="ie-sub"></div><div id="ie-box"></div><div class="learn-here"></div>`;
    this.el = el;
    U.sub(el.querySelector('#ie-sub'), [['model', 'Modèle de données'], ['goose', 'Messages GOOSE'], ['red', 'Redondance PRP / RSTP'], ['scl', 'Fichiers SCL']], this.t2, v => { this.t2 = v; this.draw(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b) return; const o = JSON.parse(b.dataset.try); this.t2 = o.tab; el.querySelectorAll('#ie-sub button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === o.tab))); this.draw(); el.querySelector('#ie-sub').scrollIntoView({ behavior: 'smooth' }); });
    this.draw();
  },
  draw() { this['d_' + this.t2](this.el.querySelector('#ie-box')); },
  d_model(b) {
    const col = (t, items, cur, key) => `<div><div class="lbl" style="margin-top:0">${t}</div><div class="qo">${items.map((x, i) => `<button type="button" data-${key}="${i}" style="${i === cur ? 'border-color:var(--btn);border-width:2px;font-weight:600' : ''}">${x}</button>`).join('')}</div></div>`;
    const ied = IEDS[E.ied], lns = ied[3]; if (E.ln >= lns.length) E.ln = 0;
    const lnName = lns[E.ln][0], cls = lnName.replace(/\d+$/, ''), c = LNC[cls]; if (E.d >= c[1].length) E.d = 0;
    const d = c[1][E.d], ref = `${ied[0]}${ied[2]}/${lnName}.${d[0]}.${d[3]}`;
    b.innerHTML = `<div class="board" style="padding:18px"><div style="font-size:14px;color:var(--bmut);margin-bottom:6px">Référence de la donnée</div><div style="font:600 clamp(18px,2.6vw,28px)/1.2 'Barlow Semi Condensed',Barlow,sans-serif;overflow-wrap:anywhere"><span style="color:var(--hv)">${ied[0]}${ied[2]}</span>/<span style="color:var(--mv)">${lnName}</span>.<span style="color:var(--lv)">${d[0]}</span>.<span style="color:var(--alarm)">${d[3]}</span> <span style="color:var(--bmut);font-size:.7em">[${d[1]}]</span></div>
      <div class="legend" style="margin-top:12px"><span><i style="background:var(--hv)"></i>Équipement logique (nom IED + instance)</span><span><i style="background:var(--mv)"></i>Nœud logique</span><span><i style="background:var(--lv)"></i>Objet de données</span><span><i style="background:var(--alarm)"></i>Attribut</span><span>[${d[1]}] contrainte fonctionnelle : ${FC[d[1]]}</span></div></div>
      <div class="card" style="margin-top:16px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
      ${col('1. IED (relais physique)', IEDS.map(x => `<b>${x[0]}</b><br><small>${x[1]}</small>`), E.ied, 'i')}
      ${col('2. Nœud logique (LD ' + ied[2] + ')', lns.map(x => `<b>${x[0]}</b>${x[1] ? ' · ' + x[1] : ''}`), E.ln, 'l')}
      ${col('3. Objet de données', c[1].map(x => `<b>${x[0]}</b> <span class="tag">${x[1]}</span><br><small>${x[2]}</small>`), E.d, 'd')}</div>
      <p style="margin:14px 0 0"><b>${cls}</b> : ${c[0]}. Pour <b>${d[0]}</b> (${d[2].charAt(0).toLowerCase() + d[2].slice(1)}), on lit <code>${d[3]}</code>, accompagné de sa qualité <code>q</code> (bonne, invalide, test…) et de son horodatage <code>t</code>.</p>
      <p class="note">Noms d'IED et instances choisis pour l'exemple ; les classes de nœuds logiques et d'objets sont celles de la norme.</p></div>`;
    b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { E.ied = +x.dataset.i; E.ln = 0; E.d = 0; this.d_model(b); });
    b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { E.ln = +x.dataset.l; E.d = 0; this.d_model(b); });
    b.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { E.d = +x.dataset.d; this.d_model(b); });
  },
  d_goose(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div id="ie-gv" aria-live="polite"></div><div class="card"><div class="fig" style="min-height:170px"><svg id="ie-tl" role="img" aria-label="Chronologie des trames GOOSE, échelle logarithmique"></svg></div><p class="note">Événement à t = 0 : BB_P741PROT/PDIF1.Op.general passe à vrai. Échelle de temps logarithmique.</p>
      <div class="scroll"><table><thead><tr><th class="n">Temps</th><th class="n">stNum</th><th class="n">sqNum</th><th>Op.general</th><th class="n">TAL</th><th>Abonné</th></tr></thead><tbody id="ie-gt"></tbody></table></div></div></div>
      <div class="card">${U.range('ie-t1', 'Première répétition', 1, 8, 1, G.t1, G.t1 + ' ms')}${U.range('ie-t0', 'Battement de cœur (régime établi)', 500, 2000, 100, G.t0, G.t0 + ' ms')}
      <label class="chk"><input type="checkbox" id="ie-cut" ${G.cut ? 'checked' : ''}> Couper la liaison vers l'abonné</label>${U.range('ie-ca', 'Instant de la coupure', 1, 2500, 1, G.cutAt, G.cutAt + ' ms')}
      <p class="note">Le GOOSE est envoyé en multicast directement sur Ethernet (couche 2), sans accusé de réception : la fiabilité vient des répétitions.</p></div></div>`;
    const q = s => b.querySelector(s), svg = q('#ie-tl');
    const upd = () => {
      const msgs = gooseMsgs(); let lastOk = null;
      msgs.forEach(m => { m.lost = G.cut && m.t > G.cutAt; if (!m.lost) lastOk = m; });
      const det = G.cut && lastOk ? lastOk.t + lastOk.tal : null;
      q('#ie-gt').innerHTML = msgs.filter(m => m.t <= 2600).map(m => `<tr><td class="n">${m.t} ms</td><td class="n">${m.st}</td><td class="n">${m.sq}</td><td>${m.v}</td><td class="n">${m.tal} ms</td><td style="color:${m.lost ? 'var(--bad)' : 'var(--ok)'};font-weight:600">${m.lost ? 'perdue' : 'reçue'}</td></tr>`).join('');
      q('#ie-gv').innerHTML = G.cut ? `<div class="verdict bad">Abonné : GOOSE perdu détecté à t = ${det} ms<small>Dernière trame reçue à ${lastOk.t} ms avec une durée de validité (TAL) de ${lastOk.tal} ms. Passé ce délai, l'abonné lève une alarme et traite les données comme invalides.${G.cutAt < G.t1 ? ' La coupure a lieu avant même la première répétition : seul le premier message est passé.' : ''}</small></div>` : `<div class="verdict ok">Changement d'état diffusé : stNum passe de 12 à 13, sqNum repart à 0<small>Rafale de répétitions avec des intervalles de ${G.t1}, ${2 * G.t1}, ${4 * G.t1} ms… (trames à ${G.t1}, ${3 * G.t1}, ${7 * G.t1} ms), puis un battement toutes les ${G.t0} ms. Chaque trame annonce sa durée de validité (TAL), ici le double de l'intervalle suivant.</small></div>`;
      drawTL(svg, msgs);
      svg._msgs = msgs;
    };
    if (!svg._ro) { svg._ro = new ResizeObserver(() => drawTL(svg, svg._msgs || [])); svg._ro.observe(svg); }
    [['t1', v => v + ' ms'], ['t0', v => v + ' ms'], ['ca', v => v + ' ms']].forEach(([k, f]) => q('#ie-' + k).oninput = e => { const v = +e.target.value; if (k === 'ca') G.cutAt = v; else G[k] = v; q('#ie-' + k + '-o').textContent = f(v); upd(); });
    q('#ie-cut').onchange = e => { G.cut = e.target.checked; upd(); };
    upd();
  },
  d_red(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div class="board"><div class="scroll" id="ie-net"></div><div class="legend"><span><i style="background:var(--alarm)"></i>Chemin de secours après reconfiguration RSTP</span><span><i style="background:var(--lv)"></i>Copie PRP qui passe par le LAN B</span></div></div><div id="ie-nv" aria-live="polite"></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">Architecture</div>${U.seg('ie-mode', [['rstp', 'Un anneau RSTP'], ['prp', 'PRP sur deux anneaux A et B']], N.mode, 'Architecture')}
      <label class="chk" style="margin-top:8px"><input type="checkbox" id="ie-nc" ${N.cut ? 'checked' : ''}> Couper la fibre A1–A2</label>${U.range('ie-rec', 'Temps de reconfiguration RSTP', 5, 200, 5, N.rec, N.rec + ' ms')}
      <p class="note">Le temps RSTP dépend des commutateurs et du nombre de sauts : de quelques ms à plusieurs dizaines de ms ou plus. Valeur ici à titre d'exemple.</p></div></div>`;
    const q = s => b.querySelector(s);
    const upd = () => {
      q('#ie-net').innerHTML = netSVG();
      let cls, t, s;
      if (!N.cut) { cls = 'ok'; t = 'Réseau sain'; s = N.mode === 'prp' ? "Chaque IED (équipement à double attachement, DANP) envoie chaque trame sur A et sur B ; le récepteur garde la première et jette le doublon." : "L'anneau a un lien logiquement bloqué par RSTP pour éviter les boucles : il ne sert qu'en secours."; }
      else if (N.mode === 'rstp') { const sv = N.rec * 4; cls = 'bad'; t = `Coupure : ${N.rec} ms sans communication`; s = `Pendant la reconfiguration, environ ${sv} trames de valeurs échantillonnées (4 000 trames/s à 80 échantillons par période) et toute trame GOOSE émise sont perdues. Un ordre de déclenchement par GOOSE serait retardé jusqu'à la première répétition après rétablissement.`; }
      else { cls = 'ok'; t = 'Coupure : 0 trame perdue, 0 ms'; s = "La copie du LAN B arrive normalement pendant que l'anneau A se reconfigure en RSTP. C'est l'intérêt d'un CCN redondant PRP/RSTP : la redondance sans temps de reprise."; }
      q('#ie-nv').innerHTML = `<div class="verdict ${cls}">${t}<small>${s}</small></div>`;
    };
    U.onSeg(b, 'ie-mode', v => { N.mode = v; upd(); });
    q('#ie-nc').onchange = e => { N.cut = e.target.checked; upd(); };
    q('#ie-rec').oninput = e => { N.rec = +e.target.value; q('#ie-rec-o').textContent = N.rec + ' ms'; upd(); };
    upd();
  },
  d_scl(b) {
    b.innerHTML = `<div class="card"><div class="scroll"><table class="stack"><thead><tr><th>Fichier</th><th>Ce que c'est</th><th>Qui le produit</th><th>Ce qu'il contient</th></tr></thead><tbody>${SCL.map(r => `<tr>${r.map((c, k) => `<td data-l="${['Fichier', 'Rôle', 'Produit par', 'Contenu'][k]}">${k === 0 ? `<span class="tag">.${c.toLowerCase()}</span>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="lbl">Le chemin d'ingénierie</div><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:600">${['SSD', 'ICD de chaque relais', 'Outil système', 'SCD', 'Outil de chaque IED', 'CID chargé dans le relais'].map((x, i) => `<span class="tag" style="font-size:15px;padding:6px 10px">${x}</span>${i < 5 ? '<span aria-hidden="true">→</span>' : ''}`).join('')}</div>
      <p class="note">Le SCD est la « vérité » du poste : en SAT, on vérifie que ce qui tourne dans chaque relais (CID) correspond bien au SCD validé.</p></div>`;
  },
  steps: [
    { t: 'Le terrain', h: `<p>Dans un poste classique, chaque information circule sur sa paire de fils : des milliers de conducteurs entre relais, borniers et pupitres.</p><p>Dans le poste numérique, protections, unités de travée et SCADA zenon parlent sur un <b>réseau Ethernet</b> avec un langage normalisé : IEC 61850.</p><p class="key">Moins de cuivre, mais l'ingénierie se déplace dans des fichiers et des configurations qu'il faut tester avec autant de rigueur que du câblage.</p>` },
    { t: 'Le modèle de données', h: `<p>Chaque relais est décrit comme un arbre :</p><ul><li><b>IED</b> : le relais physique (ex. TR1_P645).</li><li><b>LD</b> : équipement logique (PROT, CTRL…).</li><li><b>LN</b> : nœud logique, une fonction (PDIF = différentielle).</li><li><b>DO</b> : objet de données (Op = déclenchement).</li><li><b>DA</b> : attribut (general = vrai/faux, q = qualité, t = heure).</li></ul><button type="button" class="btn ghost" data-try='{"tab":"model"}'>Naviguer dans l'arbre</button>` },
    { t: 'Les familles de nœuds logiques', h: `<p>La première lettre dit la famille :</p><ul><li><b>P</b> protection (PDIF, PDIS, PTOC) ; <b>R</b> fonctions liées (RBRF, RSYN, RREC).</li><li><b>X</b> appareillage (XCBR, XSWI) ; <b>C</b> contrôle (CSWI, CILO).</li><li><b>M</b> mesure (MMXU) ; <b>T</b> transformateurs de mesure (TCTR, TVTR).</li><li><b>S</b> surveillance (SIML) ; <b>L</b> système (LLN0, LPHD).</li></ul><p>Pour un automaticien : c'est l'équivalent d'une table de mnémoniques normalisée, identique chez tous les constructeurs.</p>` },
    { t: 'MMS : le dialogue avec zenon', h: `<p>Entre zenon et les relais, on utilise <b>MMS</b>, en client-serveur :</p><ul><li><b>Rapports</b> : le relais envoie lui-même les changements (bufferisés pour ne rien perdre lors d'une coupure).</li><li><b>Commandes</b> : en « sélection avant exécution » (SBO), le relais vérifie l'interverrouillage CILO avant d'agir.</li><li><b>Lecture</b> de mesures, réglages, enregistrements de perturbographie.</li></ul>` },
    { t: 'GOOSE : les échanges rapides', h: `<p>Pour les échanges entre relais (déclenchement 50BF, verrouillages, positions), on utilise <b>GOOSE</b> : diffusion multicast, directement sur Ethernet, en quelques millisecondes.</p><ul><li>Pas d'accusé de réception : la trame est répétée en rafale après chaque changement, puis à intervalle régulier.</li><li><b>stNum</b> augmente à chaque changement d'état, <b>sqNum</b> à chaque répétition.</li><li>Si plus rien n'arrive avant la fin de la durée de validité (TAL), l'abonné passe en alarme.</li></ul><button type="button" class="btn ghost" data-try='{"tab":"goose"}'>Suivre une trame GOOSE</button>` },
    { t: 'Qualité et mode test', h: `<p>Chaque donnée porte sa <b>qualité</b> : bonne, invalide, douteuse, et un drapeau <b>test</b>.</p><p>En essais, on passe un relais en mode test (Mod/Beh = test) : ses messages sont marqués, et les abonnés en service les ignorent. C'est l'équivalent numérique des barrettes d'essai.</p><p class="key">Erreur classique en SAT : oublier de remettre un IED en mode normal, ou un abonné qui accepte les messages de test.</p>` },
    { t: 'La redondance du réseau', h: `<ul><li><b>RSTP</b> : un anneau, un lien bloqué en secours. Sur coupure, le réseau se reconfigure, mais on perd des trames pendant ce temps.</li><li><b>PRP</b> (IEC 62439-3) : deux réseaux indépendants A et B. Chaque trame part sur les deux, le récepteur garde la première. Temps de reprise : zéro.</li><li><b>HSR</b> : variante en anneau unique, trames envoyées dans les deux sens.</li></ul><p>Un CCN « PRP/RSTP » combine les deux : deux anneaux RSTP indépendants, IED raccordés en PRP.</p><button type="button" class="btn ghost" data-try='{"tab":"red"}'>Couper une fibre</button>` },
    { t: 'Les fichiers SCL', h: `<p>Toute la configuration est décrite en XML (langage SCL). Le constructeur fournit un ICD par type de relais ; l'outil système assemble le poste dans le SCD ; chaque relais reçoit son CID.</p><p>Pour vous, c'est l'équivalent du projet TIA Portal du poste : le SCD fait foi, et toute modification doit y passer.</p><button type="button" class="btn ghost" data-try='{"tab":"scl"}'>Voir les fichiers</button>` },
    { t: 'Ce qu\'on valide en SAT', h: `<ul><li><b>Conformité</b> : CID chargés = SCD validé (versions, révisions).</li><li><b>GOOSE</b> : chaque message publié et reçu par les bons abonnés, temps mesurés, alarme de perte testée.</li><li><b>Redondance</b> : coupure de fibre, d'alimentation de commutateur, sans perte de fonction.</li><li><b>Synchronisation horaire</b> (SNTP ou PTP depuis l'horloge GPS) : horodatage cohérent dans zenon.</li><li><b>Sécurité</b> : comptes, ports inutilisés fermés, sauvegardes de configuration.</li></ul>` }
  ],
  quiz: [
    { q: 'Que signifie le passage de stNum de 12 à 13 dans une trame GOOSE ?', o: ['Une répétition de plus', 'Un changement d\'état de la donnée publiée', 'Une erreur de réseau', 'Un changement de VLAN'], a: 1, e: 'stNum change à chaque changement d\'état ; sqNum compte les répétitions.' },
    { q: 'Pourquoi le PRP n\'a-t-il aucun temps de reprise sur coupure de fibre ?', o: ['Il reconfigure plus vite que RSTP', 'Chaque trame circule en double sur deux réseaux indépendants', 'Il utilise des fibres plus robustes', 'Il ralentit les trames'], a: 1, e: 'La copie de l\'autre réseau arrive normalement ; il n\'y a rien à reconfigurer.' },
    { q: 'Quel fichier décrit le poste complet (tous les IED, GOOSE, liens avec l\'unifilaire) ?', o: ['ICD', 'CID', 'SCD', 'IID'], a: 2, e: 'Le SCD (Substation Configuration Description) est produit par l\'outil système.' }
  ]
};
window.APP.reg(M);
}
