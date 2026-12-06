/* Module : essais SAT (points d'essai, cahier de recette) */
{
const U = window.U, n = U.n;
let P = { which: 'zone', ctr: 2000, id: 2000, k: 65 };
let Q = { is1: 0.2, k1: 30, is2: 2, k2: 150 };
const REC = [
  ['Contrôles préalables', [
    ['vis', 'Inspection des armoires et du câblage', 'Conformité aux schémas, repérage, serrages, mises à la terre', 'Aucune réserve bloquante'],
    ['tcr', 'Rapports et polarités des TC', 'Injection primaire ou essai de polarité', 'Rapport conforme, sens P1 → P2 conforme au plan'],
    ['tck', 'Courbe d\'excitation des TC', 'Montée en tension au secondaire jusqu\'au coude', 'Point de coude au moins égal à la valeur exigée par l\'étude'],
    ['tcb', 'Résistance de boucle des circuits TC', 'Mesure au secondaire', 'Conforme au calcul de dimensionnement'],
    ['tt', 'Circuits TT', 'Injection, contrôle des rapports et de l\'ordre des phases', 'Rapport et rotation corrects, alarme du disjoncteur TT'],
    ['dc', 'Alimentations auxiliaires continues', 'Contrôle des sources et de leur séparation', 'Deux sources indépendantes, surveillance d\'isolement active']]],
  ['Protections', [
    ['bb1', '87BB : seuils et pentes par zone', 'Injection secondaire aux points calculés', 'Déclenchement dans la tolérance du manuel'],
    ['bb2', '87BB : check zone et sélectivité JDB1 / JDB2', 'Défaut simulé sur chaque barre', 'Seuls les départs de la barre en défaut déclenchent'],
    ['bb3', '87BB : image des sectionneurs', 'Manœuvre réelle de chaque sectionneur d\'aiguillage', 'Image lue sur la P741 conforme à la position réelle'],
    ['bf', '50BF : temporisations et matrice', 'Ordre de déclenchement avec DJ maintenu fermé', 'Ouverture des DJ voisins après la temporisation réglée'],
    ['t1', '87T : adaptation, couplage, pentes', 'Injection triphasée traversante HT/BT puis points de pente', 'Id ≈ 0 en traversant, déclenchement aux points calculés'],
    ['t2', '87T : blocage harmoniques 2 et 5', 'Injection 50 Hz + 100 Hz ou 250 Hz', 'Blocage au taux réglé'],
    ['ref', '64REF : stabilité et sensibilité', 'Défaut externe puis interne simulés', 'Stable en externe, déclenche en interne'],
    ['l87', '87L : essai bout en bout', 'Valises synchronisées GPS aux deux postes', 'Déclenchement aux deux extrémités aux points calculés'],
    ['d21', '21 : portées et temps par zone', 'Injection de défauts à impédance donnée', 'Zone et temps conformes au plan de réglages'],
    ['div', '67N, 85, 25, 79', 'Essais fonctionnels avec le poste distant', 'Émission/réception téléaction, fenêtres 25, cycles 79']]],
  ['Contrôle-commande', [
    ['sbo', 'Commandes depuis zenon', 'Chaque appareil, chaque sens', 'Position retour confirmée dans le délai'],
    ['ilo', 'Interverrouillages', 'Chaque condition rendue vraie puis fausse', 'Manœuvre refusée ou autorisée comme prévu'],
    ['soe', 'Alarmes et événements', 'Provoqués à la source', 'Libellé, classe et horodatage corrects'],
    ['gps', 'Synchronisation horaire', 'Comparaison des horodatages entre IED', 'Écart conforme à la spécification'],
    ['red', 'Redondance des serveurs zenon', 'Arrêt du serveur actif', 'Bascule sans perte de données']]],
  ['Communication', [
    ['cid', 'Conformité CID / SCD', 'Comparaison des fichiers chargés', 'Versions identiques au SCD validé'],
    ['goo', 'GOOSE', 'Publication, abonnement, coupure', 'Messages reçus, alarme de perte au bout du TAL'],
    ['prp', 'Redondance PRP', 'Coupure du LAN A puis du LAN B', 'Aucune fonction perdue'],
    ['104', 'Points à points avec le dispatching', 'Chaque ligne de la liste de points', 'Adresse, valeur et sens conformes']]],
  ['Mise sous tension', [
    ['shu', 'Remise en état', 'Retrait des shunts, barrettes en service, IED en mode normal', 'Liste de remise en service signée'],
    ['dir', 'Contrôle des sens en charge', 'Relevé des phaseurs sur chaque relais', 'Sens et amplitudes conformes, Id ≈ 0 en 87BB, 87T, 87L'],
    ['enc', 'Enclenchement des transformateurs', 'Mise sous tension à vide', 'Pas de déclenchement 87T, inrush enregistré']]]
];
const ALL = REC.flatMap(g => g[1]);
function p54trip(ib, s) {
  const a = s.k1 / 200, b = s.k2 / 200;
  let ia = (s.is1 + ib * (1 + a)) / (1 - a);
  if (0.5 * (ia + ib) >= s.is2) { if (b >= 1) return null; ia = (s.is1 + (s.k1 - s.k2) / 100 * s.is2 + ib * (1 + b)) / (1 - b); }
  return ia;
}
const p54 = (ib, s) => ib < s.is2 ? s.is1 + s.k1 / 100 * ib : s.is1 + s.k1 / 100 * s.is2 + s.k2 / 100 * (ib - s.is2);
function curve(fn, xM, yM) { const p = []; for (let k = 0; k <= 100; k++) { const x = xM * k / 100, y = fn(x); if (y > yM) { if (p.length) { const [a, b] = p[p.length - 1]; p.push([a + (x - a) * (yM - b) / (y - b), yM]); } break; } p.push([x, y]); } return p; }
const M = {
  id: 'essais-sat', tab: 'Essais SAT', t2: 'bb',
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Préparer et dérouler les essais SAT</h1><p>Calculez les points d'injection avant d'aller sur site, puis suivez le cahier de recette jusqu'à la mise sous tension.</p></header><div class="sub" id="sa-sub"></div><div id="sa-box"></div><div class="learn-here"></div>`;
    this.el = el;
    U.sub(el.querySelector('#sa-sub'), [['bb', "Points d'essai 87BB"], ['l87', "Points d'essai 87L"], ['rec', 'Cahier de recette']], this.t2, v => { this.t2 = v; this.draw(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (!b) return; this.t2 = JSON.parse(b.dataset.try).tab; el.querySelectorAll('#sa-sub button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === this.t2))); this.draw(); el.querySelector('#sa-sub').scrollIntoView({ behavior: 'smooth' }); });
    this.draw();
  },
  draw() { this['d_' + this.t2](this.el.querySelector('#sa-box')); },
  d_bb(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div class="card"><div class="fig" style="min-height:320px"><svg id="sa-bp" role="img" aria-label="Points d'essai sur la caractéristique 87BB"></svg></div></div>
      <div class="card"><div class="scroll"><table><thead><tr><th class="n">Point</th><th class="n">I2 fixe</th><th class="n">I1 attendu</th><th class="n">Tolérance ±5 %</th><th class="n">Id / Ibias</th><th>Région</th></tr></thead><tbody id="sa-bt"></tbody></table></div><p class="note">Courants au secondaire des TC. Tolérance de ±5 % donnée en exemple : prenez celle du manuel et de la procédure d'essai.</p></div></div>
      <div class="card"><div class="lbl" style="margin-top:0">Caractéristique testée</div>${U.seg('sa-w', [['zone', 'Zone (ID>2, k2)'], ['cz', 'Check zone (IDCZ>2, kCZ)']], P.which, 'Caractéristique')}<div style="margin-top:12px"></div>
      <label class="ctl" for="sa-ctr"><span>Rapport TC : primaire (A) pour 1 A</span><input type="number" id="sa-ctr" value="${P.ctr}" min="1" inputmode="numeric"></label>
      <label class="ctl" for="sa-id"><span>Seuil réglé (A primaire)</span><input type="number" id="sa-id" value="${P.id}" min="1" inputmode="numeric"></label>
      ${U.range('sa-k', 'Pente réglée', 5, 90, 1, P.k, P.k + ' %')}
      <p class="note">Méthode : deux courants en opposition sur deux départs de la même zone (même rapport TC). I2 reste fixe, I1 monte lentement jusqu'au déclenchement. Id = I1 − I2, Ibias = I1 + I2.</p></div></div>`;
    const q = s => b.querySelector(s);
    const upd = () => {
      const ids = P.id / P.ctr, k = P.k / 100, mult = [0.1, 0.25, 0.5, 1, 2];
      const rows = mult.map((m, i) => { const i2 = ids * m, it = i2 + ids, is = i2 * (1 + k) / (1 - k), i1 = Math.max(it, is); return { i, i2, i1, reg: it >= is ? 'seuil' : 'pente', id: i1 - i2, ib: i1 + i2 }; });
      q('#sa-bt').innerHTML = rows.map(r => `<tr><td class="n">${r.i + 1}</td><td class="n">${n(r.i2, 3)} A</td><td class="n"><b>${n(r.i1, 3)} A</b></td><td class="n">${n(r.i1 * 0.95, 3)} à ${n(r.i1 * 1.05, 3)} A</td><td class="n">${n(100 * r.id / r.ib, 0)} %</td><td>${r.reg === 'seuil' ? 'Seuil' : 'Pente'}</td></tr>`).join('');
      const xM = Math.max(...rows.map(r => r.ib)) * 1.15, yM = Math.max(...rows.map(r => r.id)) * 1.25;
      const ch = x => Math.max(ids, k * x);
      U.plot(q('#sa-bp'), { xMax: xM, yMax: yM, xl: 'Ibias = I1 + I2 (A secondaire)', yl: 'Id = I1 − I2 (A)', fill: curve(ch, xM, yM), lines: [{ p: curve(ch, xM, yM), c: 'var(--hvt)', l: P.which === 'zone' ? 'Zone' : 'Check zone' }], pts: rows.map(r => ({ x: r.ib, y: r.id, c: r.reg === 'seuil' ? 'var(--mvt)' : 'var(--ink)', l: String(r.i + 1), s: r.reg === 'seuil' ? 'sq' : undefined })) });
    };
    U.onSeg(b, 'sa-w', v => { P.which = v; P.k = v === 'zone' ? 65 : 30; q('#sa-k').value = P.k; q('#sa-k-o').textContent = P.k + ' %'; upd(); });
    q('#sa-ctr').oninput = e => { const v = parseFloat(e.target.value); if (v > 0) { P.ctr = v; upd(); } };
    q('#sa-id').oninput = e => { const v = parseFloat(e.target.value); if (v > 0) { P.id = v; upd(); } };
    q('#sa-k').oninput = e => { P.k = +e.target.value; q('#sa-k-o').textContent = P.k + ' %'; upd(); };
    upd();
  },
  d_l87(b) {
    b.innerHTML = `<div class="simgrid"><div class="stack16"><div class="card"><div class="fig" style="min-height:320px"><svg id="sa-lp" role="img" aria-label="Points d'essai sur la caractéristique 87L"></svg></div></div>
      <div class="card"><div class="scroll"><table><thead><tr><th class="n">Point</th><th class="n">IB fixe (poste B)</th><th class="n">IA attendu (poste A)</th><th class="n">Id</th><th class="n">Ibias</th></tr></thead><tbody id="sa-lt"></tbody></table></div><p class="note">Valeurs en pu du courant nominal du relais (1 pu = 1 A si In = 1 A). Essai bout en bout : IA et IB injectés en opposition (courant traversant), valises synchronisées par GPS.</p></div></div>
      <div class="card">${U.range('sa-is1', 'Is1', 0.1, 1, 0.05, Q.is1, n(Q.is1, 2) + ' pu')}${U.range('sa-k1', 'k1', 10, 60, 5, Q.k1, Q.k1 + ' %')}${U.range('sa-is2', 'Is2', 1, 4, 0.1, Q.is2, n(Q.is2) + ' pu')}${U.range('sa-k2', 'k2', 50, 190, 10, Q.k2, Q.k2 + ' %')}
      <div class="calc" style="font-size:15px">Région 1 (Ibias &lt; Is2) :<br>IA = (Is1 + IB·(1 + k1/2)) / (1 − k1/2)<br>Région 2 :<br>IA = (Is1 + (k1 − k2)·Is2 + IB·(1 + k2/2)) / (1 − k2/2)</div></div></div>`;
    const q = s => b.querySelector(s);
    const upd = () => {
      const rows = [0, 0.5, 1, 2, 3].map((ib, i) => { const ia = p54trip(ib, Q); return { i, ib, ia, id: ia == null ? null : ia - ib, bi: ia == null ? null : 0.5 * (ia + ib) }; });
      q('#sa-lt').innerHTML = rows.map(r => `<tr><td class="n">${r.i + 1}</td><td class="n">${n(r.ib, 2)} pu</td><td class="n"><b>${r.ia == null ? 'hors plage' : n(r.ia, 3) + ' pu'}</b></td><td class="n">${r.id == null ? '–' : n(r.id, 3)}</td><td class="n">${r.bi == null ? '–' : n(r.bi, 3)}</td></tr>`).join('');
      const ok = rows.filter(r => r.ia != null), xM = Math.max(4, ...ok.map(r => r.bi * 1.15)), yM = Math.max(2, ...ok.map(r => r.id * 1.25));
      U.plot(q('#sa-lp'), { xMax: xM, yMax: yM, xl: 'Ibias (pu)', yl: 'Id (pu)', fill: curve(x => p54(x, Q), xM, yM), lines: [{ p: curve(x => p54(x, Q), xM, yM), c: 'var(--hvt)', l: '87L' }], pts: ok.map(r => ({ x: r.bi, y: r.id, c: 'var(--ink)', l: String(r.i + 1) })) });
    };
    [['is1', v => n(v, 2) + ' pu'], ['k1', v => v + ' %'], ['is2', v => n(v) + ' pu'], ['k2', v => v + ' %']].forEach(([k, f]) => q('#sa-' + k).oninput = e => { Q[k] = +e.target.value; q('#sa-' + k + '-o').textContent = f(Q[k]); upd(); });
    upd();
  },
  d_rec(b) {
    const done = new Set(U.store.get('sat.chk', ['vis', 'tcr', 'tck', 'tcb', 'tt', 'dc', 'bb1']));
    const draw = () => {
      const p = Math.round(100 * done.size / ALL.length);
      b.innerHTML = `<div class="card"><div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><div style="flex:1 1 260px"><div style="font-size:clamp(28px,4vw,40px);font-weight:700;line-height:1">${done.size} / ${ALL.length} essais</div><div style="height:10px;border-radius:5px;background:var(--soft);margin-top:10px;overflow:hidden"><div style="height:100%;width:${p}%;background:var(--ok)"></div></div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="sa-copy">Copier l'état du cahier</button><button type="button" class="btn ghost" id="sa-clr">Tout décocher</button></div></div><p class="note" id="sa-msg" aria-live="polite">Exemple pré-rempli : les contrôles préalables sont faits. Vos coches restent enregistrées dans ce navigateur.</p></div>
        ${REC.map(([g, items]) => `<section class="card" style="margin-top:16px"><h3 style="font-size:20px;margin-bottom:6px">${g} <span class="tag">${items.filter(i => done.has(i[0])).length}/${items.length}</span></h3><div class="scroll"><table class="stack"><thead><tr><th style="width:44px">Fait</th><th>Essai</th><th>Méthode</th><th>Critère d'acceptation</th></tr></thead><tbody>${items.map(([id, t, h, c]) => `<tr><td data-l="Fait"><input type="checkbox" data-c="${id}" ${done.has(id) ? 'checked' : ''} aria-label="${t}" style="width:22px;height:22px;accent-color:var(--ok)"></td><td data-l="Essai"><b>${t}</b></td><td data-l="Méthode">${h}</td><td data-l="Critère">${c}</td></tr>`).join('')}</tbody></table></div></section>`).join('')}`;
      b.querySelectorAll('[data-c]').forEach(x => x.onchange = () => { if (x.checked) done.add(x.dataset.c); else done.delete(x.dataset.c); U.store.set('sat.chk', [...done]); draw(); });
      b.querySelector('#sa-clr').onclick = () => { done.clear(); U.store.set('sat.chk', []); draw(); };
      b.querySelector('#sa-copy').onclick = async () => {
        const d = new Date(), txt = `Cahier de recette SAT - état au ${d.toLocaleDateString('fr-FR')}\n` + REC.map(([g, items]) => `\n${g}\n` + items.map(([id, t, , c]) => `[${done.has(id) ? 'x' : ' '}] ${t} - critère : ${c}`).join('\n')).join('\n');
        const m = b.querySelector('#sa-msg');
        try { await navigator.clipboard.writeText(txt); m.textContent = 'Copié : collez-le dans votre rapport ou votre mail.'; } catch (e) { m.textContent = 'Copie refusée par le navigateur : sélectionnez le texte ci-dessous.'; const ta = document.createElement('textarea'); ta.value = txt; ta.rows = 8; ta.style.width = '100%'; m.after(ta); }
      };
    };
    draw();
  },
  steps: [
    { t: 'FAT, SAT et mise en service', h: `<ul><li><b>FAT</b> (essais usine) : armoires et configuration testées chez l'intégrateur, souvent avec un poste simulé.</li><li><b>SAT</b> (essais sur site) : tout est installé et câblé au vrai matériel ; on teste chaque fonction avant mise sous tension.</li><li><b>Mise en service</b> : première mise sous tension, puis essais en charge.</li></ul><p class="key">Le SAT est la dernière occasion de trouver une erreur sans courant de court-circuit réel.</p>` },
    { t: 'Les documents de référence', h: `<ul><li><b>Plan de protection</b> : quelles fonctions, sur quels relais, avec quels déclenchements.</li><li><b>Plan de réglages</b> : toutes les valeurs (seuils, pentes, temps).</li><li><b>Schémas</b> et <b>SCD</b> : ce qui est câblé et ce qui est configuré.</li><li><b>Procédures d'essais</b> et <b>procès-verbaux</b> : la méthode et la preuve.</li></ul><p>Sans PV signé, un essai n'existe pas.</p>` },
    { t: 'Le matériel', h: `<ul><li>Valise d'injection secondaire triphasée (type Omicron CMC), pilotée par logiciel.</li><li>Récepteurs GPS pour synchroniser deux valises (essais 87L bout en bout).</li><li>Analyseur de trames IEC 61850 pour les GOOSE et la qualité des données.</li><li>Injecteur primaire, mégohmmètre, testeur de TC.</li></ul>` },
    { t: "Isoler avant d'injecter", h: `<p>Avant toute injection sur un relais en service ou raccordé à un disjoncteur :</p><ul><li>ouvrir les <b>barrettes d'essai</b> : court-circuiter les TC côté ligne, isoler les déclenchements ;</li><li>passer l'IED en <b>mode test</b> pour que ses GOOSE soient ignorés des autres relais ;</li><li>tenir une <b>liste des shunts et isolements</b> posés, à défaire à la fin.</li></ul><p class="key">Un TC ouvert en charge produit des surtensions dangereuses : on ne l'ouvre jamais.</p>` },
    { t: "Calculer un point d'essai de pente", h: `<p>87BB, TC 2000/1, ID>2 = 2 000 A soit 1 A secondaire, k2 = 65 %. On fixe I2 = 1 A et on monte I1.</p><div class="calc">Condition de pente : I1 − I2 = k2 × (I1 + I2)<br>I1 = I2 × (1 + k2) / (1 − k2) = 1 × 1,65 / 0,35 = <b>4,71 A</b><br>Condition de seuil : I1 − I2 > 1 A, soit I1 > 2 A : moins contraignante<br>Déclenchement attendu à 4,71 A (Id = 3,71 A, Ibias = 5,71 A)</div><button type="button" class="btn ghost" data-try='{"tab":"bb"}'>Ouvrir le calculateur</button>` },
    { t: 'Les essais fonctionnels', h: `<ul><li><b>Matrice de déclenchement</b> : chaque protection ouvre les bons disjoncteurs, sur les deux bobines.</li><li><b>50BF</b> : disjoncteur maintenu fermé, les voisins s'ouvrent.</li><li><b>Bout en bout 87L</b> : deux équipes, deux valises synchronisées, un plan d'injection commun.</li><li><b>GOOSE</b> : chaque message échangé vérifié avec l'analyseur.</li></ul><button type="button" class="btn ghost" data-try='{"tab":"l87"}'>Points d'essai 87L</button>` },
    { t: 'Mise sous tension et essais en charge', h: `<p>Après la mise sous tension, on relève sur chaque relais les phaseurs des courants et tensions :</p><ul><li>sens de la puissance conforme au réseau ;</li><li>courant différentiel proche de zéro sur la 87BB, la 87T et la 87L ;</li><li>une polarité de TC inversée se voit immédiatement : Id ≈ 2 × I au lieu de 0.</li></ul>` },
    { t: 'Les pièges classiques', h: `<ul><li>Shunt de TC ou barrette d'essai oublié à la remise en service.</li><li>IED laissé en mode test : il ne déclenche plus ou ses GOOSE sont ignorés.</li><li>Groupe de réglages actif différent de celui testé.</li><li>Rapport TC saisi dans le relais différent de la plaque.</li><li>Point de mise à la terre du secondaire TC en double.</li></ul><button type="button" class="btn ghost" data-try='{"tab":"rec"}'>Ouvrir le cahier de recette</button>` }
  ],
  quiz: [
    { q: '87BB, ID>2 = 1 A secondaire, k2 = 65 %, I2 fixé à 1 A. À quel I1 attendez-vous le déclenchement ?', o: ['2,00 A', '2,65 A', '4,71 A', '6,50 A'], a: 2, e: 'I1 = I2 (1 + k)/(1 − k) = 1,65 / 0,35 = 4,71 A ; la condition de seuil (2 A) est moins contraignante.' },
    { q: 'Après mise sous tension, une 87T affiche Id ≈ 2 × I en charge. Cause la plus probable ?', o: ['Inrush', 'Polarité d\'un TC inversée', 'Régleur en butée', 'GOOSE perdu'], a: 1, e: 'Un TC inversé fait additionner les courants au lieu de les soustraire.' },
    { q: 'Pourquoi passer un IED en mode test avant d\'injecter ?', o: ['Pour accélérer les essais', 'Pour que ses messages marqués « test » soient ignorés par les relais en service', 'Pour désactiver ses réglages', 'Pour couper son alimentation'], a: 1, e: 'Le mode test protège le reste du poste contre des ordres issus des injections.' }
  ]
};
window.APP.reg(M);
}
