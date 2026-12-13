/* Module : le poste (unifilaire interactif, zones, codes ANSI) */
{
const U = window.U;
const B1 = 70, B2 = 110, BG = '#0e2027';
const EQ = {
  JDB: { n: 'Jeu de barres 225 kV (JDB1 / JDB2)', r: "Le carrefour où se raccordent toutes les travées. Deux jeux de barres permettent de répartir les départs, d'en consigner un sans arrêter le poste, ou de séparer le réseau en deux pour limiter le courant de court-circuit.", ln: 'Zones PDIF du P741', p: '87BB par zone, check zone, 50BF', s: 'Stabilité 87BB en charge, sélectivité JDB1/JDB2, image des sectionneurs' },
  SA: { n: "Sectionneur d'aiguillage (SA1 / SA2)", r: "Choisit le jeu de barres sur lequel la travée est raccordée. Il isole mais ne coupe pas de courant : on le manœuvre disjoncteur ouvert, ou en transfert de barres avec le couplage fermé.", ln: 'XSWI (position) · CSWI (commande) · CILO (verrouillage)', p: "Ses contacts auxiliaires donnent l'« image des sectionneurs » à la protection de barres (via le P742)", s: 'Positions remontées au P742 et à zenon, interverrouillages, temps de manœuvre' },
  DJ: { n: 'Disjoncteur (DJ)', r: "Le seul appareil capable de couper un court-circuit (plusieurs dizaines de kA en 225 kV). En GIS il est enfermé dans une enveloppe remplie de SF6.", ln: 'XCBR (position) · CSWI (commande) · CILO', p: 'Reçoit les ordres de toutes les protections de la travée, de la 87BB et de la 50BF', s: 'Ouverture par chaque protection (matrice de déclenchement), deux bobines de déclenchement, discordance de pôles, verrouillage basse pression SF6' },
  TC: { n: 'Transformateur de courant (TC)', r: "Fournit une image réduite du courant (ex. 2 000 A → 1 A). Sa position délimite les zones de protection : ce qui est entre les TC d'une zone est dans la zone.", ln: 'TCTR', p: '87BB, 87T, 87L, 21 (plusieurs secondaires : protection 1, protection 2, mesure)', s: 'Rapport, polarité P1/P2, résistance de boucle, point de coude, mise à la terre unique du secondaire' },
  TT: { n: 'Transformateur de tension (TT)', r: "Fournit une image réduite de la tension (225 kV/√3 → 100 V/√3). Indispensable à la distance (Z = U/I), au directionnel et au contrôle de synchronisme.", ln: 'TVTR', p: '21, 67N, 25, mesures', s: "Rapport, ordre des phases, disjoncteur miniature TT et son alarme" },
  SL: { n: 'Sectionneur de ligne (SL)', r: "Isole la travée de la ligne pour une consignation. Comme tout sectionneur, il se manœuvre hors charge.", ln: 'XSWI · CSWI · CILO', p: 'Interverrouillages', s: 'Interverrouillages avec le DJ et le sectionneur de terre' },
  ST: { n: 'Sectionneur de terre (ST)', r: "Met la ligne à la terre pour protéger les intervenants. Côté ligne il est souvent « rapide » : il peut fermer sur une ligne encore chargée par couplage capacitif avec une ligne voisine.", ln: 'XSWI · CSWI · CILO', p: 'Interverrouillages : absence de tension, SL ouvert', s: 'Refus de fermeture si tension présente ou SL fermé' },
  LIGNE: { n: 'Ligne 225 kV', r: "Relie le poste aux autres postes du réseau. Un défaut sur la ligne doit être éliminé aux deux extrémités, vite, et seulement sur cette ligne.", ln: 'PDIF (87L) · PDIS (21) · PTOC/PSDE (67N) · PSCH (85) · RSYN (25) · RREC (79)', p: '87L (P545) et 21 (P444) : deux principes différents qui se secourent', s: 'Essais bout en bout synchronisés GPS, zones et temps, téléaction avec le poste distant' },
  TR: { n: 'Transformateur 225/90/33 kV · 200 MVA', r: "Abaisse la tension 225 kV vers le 90 kV, avec un niveau 33 kV. C'est l'équipement le plus cher du poste et le plus long à remplacer.", ln: 'PDIF (87T et REF) · PTTR (49) · SIML (Buchholz, gaz dissous)', p: '87T + 64REF (P645), Buchholz, températures, analyse des gaz dissous (DGA)', s: "Adaptation et couplage (Id ≈ 0 en injection traversante), blocage harmoniques, REF, alarmes mécaniques" },
  CPL: { n: 'Travée de couplage', r: "Relie JDB1 et JDB2 par un disjoncteur. Fermé, il met les deux jeux de barres au même potentiel : on peut alors transférer un départ d'un jeu de barres à l'autre sans coupure.", ln: 'XCBR · XSWI · CSWI · CILO', p: "87BB : son TC sépare la zone JDB1 de la zone JDB2 (attention à la zone morte entre DJ et TC)", s: 'Zone morte, 50BF du couplage, interverrouillages de transfert' },
  TR30: { n: 'Transformateurs 225/30 kV (TR3, TR4)', r: "Ils abaissent le 225 kV en 30 kV pour le tableau GIS 30 kV, chacun sur une arrivée (A1, A2). La différentielle 87T compare le courant 225 kV à celui de l'arrivée 30 kV : d'après le dossier, le TC de l'arrivée réserve un noyau à cette différentielle, et le DJ 30 kV est déclenché et fermé depuis l'armoire 225 kV du transformateur, par des fils.", ln: 'PDIF (87T) · PTTR (49) · ATCC / YLTC (régleur)', p: '87T, REF, Buchholz, secours, et côté 30 kV les protections de l\'arrivée', s: 'Différentielle avec les TC 225 kV et le noyau dédié de l\'arrivée, déclenchement du DJ 30 kV par les fils venant de l\'armoire 225 kV' },
  H30: { n: 'Tableau GIS 30 kV (12 cellules)', r: "Double barre 30 kV : deux arrivées (A1 de TR3, A2 de TR4), six départs, deux transformateurs auxiliaires qui alimentent les services auxiliaires du poste, un couplage et une cellule TT. Chaque cellule a son IED de protection et commande dans son caisson basse tension. Données du dossier conforme à exécution, anonymisé.", ln: 'PTOC · RREC · RSYN · CSWI · XCBR · XSWI · MMXU', p: '50/51, 50N/51N, 67/67N, 79, 50LBB par verrouillage inverse câblé', s: 'Verrouillages des sectionneurs trois positions, chaîne de blocage 50LBB, circuits de déclenchement, point à point SCADA. <a href="#tableau-hta">Onglet Tableau GIS 36 kV</a> · <a href="#" data-pov="armoires" data-cab="H30">ses IED</a>' },
  M: { n: 'Travée mesure de barres', r: "TT raccordés à chaque jeu de barres : tension de barres pour la mesure, le synchronisme (25) et la référence des protections.", ln: 'TVTR · MMXU', p: '25, mesures, présence tension', s: "Sélection de la tension de barres selon l'aiguillage" }
};
const BAYS = [
  { id: 'L1', x: 110, t: 'L', b: 1 }, { id: 'L2', x: 195, t: 'L', b: 2 }, { id: 'L3', x: 280, t: 'L', b: 1 },
  { id: 'TR1', x: 375, t: 'T', b: 1 }, { id: 'CPL', x: 475, t: 'C' }, { id: 'TR2', x: 585, t: 'T', b: 2 },
  { id: 'L4', x: 680, t: 'L', b: 2 }, { id: 'TR3', x: 775, t: 'T3', b: 1 }, { id: 'TR4', x: 875, t: 'T3', b: 2 }, { id: 'M1', x: 965, t: 'M', b: 1 }, { id: 'M2', x: 1040, t: 'M', b: 2 }
];
const HV = 'var(--hv)', MV = 'var(--mv)', LV = 'var(--lv)';
const ln = (x1, y1, x2, y2, c = HV, w = 2.4) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const sw = (x, y1, y2, closed, c = HV) => `<line x1="${x - 5}" y1="${y1}" x2="${x + 5}" y2="${y1}" stroke="${c}" stroke-width="2"/>` + (closed ? ln(x, y1, x, y2, c) : ln(x, y2, x - 9, y1 + 3, c));
const cb = (x, y, closed, c = HV) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="${closed ? c : BG}" stroke="${c}" stroke-width="2"/>`;
const ct = (x, y, c = HV) => `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${c}" stroke-width="2"/>`;
const vt = (x, y, c = HV) => `<circle cx="${x}" cy="${y - 5}" r="6" fill="none" stroke="${c}" stroke-width="1.8"/><circle cx="${x}" cy="${y + 5}" r="6" fill="none" stroke="${c}" stroke-width="1.8"/>`;
const earth = (x, y) => `<path d="M${x - 7},${y}h14M${x - 4.5},${y + 4}h9M${x - 2},${y + 8}h4" stroke="var(--bmut)" stroke-width="2"/>`;
const hit = (k, lab, x, y, w, h, inner) => `<g class="eq" data-k="${k}" tabindex="0" role="button" aria-label="${lab}">${inner}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
const gap = (x, y) => `<rect x="${x - 3.5}" y="${y - 4}" width="7" height="8" fill="${BG}"/>`;
const txt = (x, y, s, a = 'middle', c = 'var(--bink)', w = 600) => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="14" font-weight="${w}">${s}</text>`;

function bayFork(x, b) {
  const x1 = x - 12, x2 = x + 12;
  let h = gap(x1, B2) + ln(x1, B1, x1, 124) + `<circle cx="${x1}" cy="${B1}" r="3.5" fill="${HV}"/>` + ln(x2, B2, x2, 124) + `<circle cx="${x2}" cy="${B2}" r="3.5" fill="${HV}"/>`;
  h += hit('SA', 'Sectionneur d aiguillage SA1', x1 - 12, 118, 20, 28, sw(x1, 124, 140, b === 1));
  h += hit('SA', 'Sectionneur d aiguillage SA2', x2 - 8, 118, 20, 28, sw(x2, 124, 140, b === 2));
  h += ln(x1, 140, x1, 150, b === 1 ? HV : 'var(--dead)') + ln(x2, 140, x2, 150, b === 2 ? HV : 'var(--dead)') + ln(x1, 150, x2, 150);
  return h;
}
function svgPoste() {
  let h = `<svg width="1100" height="456" viewBox="0 0 1100 456" role="img" aria-label="Schéma unifilaire d'exemple du poste 225/90/30 kV">`;
  h += `<g id="zones"></g>`;
  h += hit('JDB', 'Jeux de barres', 60, B1 - 8, 1026, 16, ln(64, B1, 1082, B1, HV, 5)) + hit('JDB', 'Jeux de barres', 60, B2 - 8, 1026, 16, ln(64, B2, 1082, B2, HV, 5));
  h += txt(8, B1 + 5, 'JDB1', 'start') + txt(8, B2 + 5, 'JDB2', 'start') + txt(1082, 36, '225 kV · GIS', 'end', 'var(--bmut)', 500);
  BAYS.forEach(B => {
    const x = B.x;
    if (B.t === 'L' || B.t === 'T' || B.t === 'T3') {
      h += bayFork(x, B.b);
      h += ln(x, 150, x, 166) + hit('DJ', 'Disjoncteur ' + B.id, x - 12, 160, 24, 26, cb(x, 173, true)) + ln(x, 180, x, 197);
      h += hit('TC', 'TC ' + B.id, x - 11, 194, 22, 20, ct(x, 203)) + ln(x, 209, x, 222);
      if (B.t === 'L') {
        h += hit('SL', 'Sectionneur de ligne ' + B.id, x - 12, 218, 22, 26, sw(x, 222, 238, true)) + ln(x, 238, x, 292);
        h += ln(x, 258, x + 16, 258) + hit('ST', 'Sectionneur de terre ' + B.id, x + 6, 250, 22, 40, sw(x + 16, 262, 276, false, 'var(--bmut)') + ln(x + 16, 258, x + 16, 262, 'var(--bmut)', 2) + earth(x + 16, 280));
        h += ln(x - 14, 282, x, 282) + hit('TT', 'TT ligne ' + B.id, x - 30, 270, 18, 26, vt(x - 20, 282));
        h += hit('LIGNE', 'Ligne ' + B.id, x - 14, 290, 28, 40, `<path d="M${x - 7},${292}L${x + 7},${292}L${x},${306}Z" fill="${HV}"/>` + txt(x, 324, B.id));
      } else if (B.t === 'T3') {
        const a = B.id === 'TR3' ? 'A1' : 'A2', yb = B.id === 'TR3' ? 392 : 406;
        h += ln(x, 222, x, 288) + hit('TR30', 'Transformateur 225/30 kV ' + B.id, x - 16, 284, 40, 50, `<circle cx="${x}" cy="300" r="12" fill="none" stroke="${HV}" stroke-width="2.2"/><circle cx="${x}" cy="318" r="12" fill="none" stroke="${LV}" stroke-width="2.2"/>`) + txt(x - 18, 304, B.id, 'end');
        h += ln(x, 330, x, 346, LV) + hit('H30', 'Arrivée ' + a + ' du tableau 30 kV', x - 12, 340, 24, 26, cb(x, 353, true, LV)) + ln(x, 360, x, yb, LV) + `<circle cx="${x}" cy="${yb}" r="3.5" fill="${LV}"/>` + `<text x="${x + 10}" y="357" fill="var(--lv)" font-size="12" font-weight="600">${a}</text>`;
      } else {
        h += ln(x, 222, x, 288);
        h += hit('TR', 'Transformateur ' + B.id, x - 16, 284, 58, 50, `<circle cx="${x}" cy="300" r="12" fill="none" stroke="${HV}" stroke-width="2.2"/><circle cx="${x}" cy="318" r="12" fill="none" stroke="${MV}" stroke-width="2.2"/><circle cx="${x + 17}" cy="309" r="8" fill="none" stroke="${LV}" stroke-width="2"/>`);
        h += txt(x - 18, 304, B.id, 'end') + ln(x + 25, 309, x + 42, 309, LV) + `<text x="${x + 45}" y="313" fill="var(--lv)" font-size="13" font-weight="600">33 kV</text>`;
        h += ln(x, 330, x, 346, MV) + hit('DJ', 'Disjoncteur 90 kV ' + B.id, x - 12, 340, 24, 26, cb(x, 353, true, MV)) + ln(x, 360, x, 370, MV) + hit('TC', 'TC 90 kV ' + B.id, x - 11, 368, 22, 16, ct(x, 376, MV)) + ln(x, 382, x, 400, MV);
      }
    } else if (B.t === 'C') {
      const x1 = x - 20, x2 = x + 20;
      h += gap(x1, B2) + ln(x1, B1, x1, 124) + `<circle cx="${x1}" cy="${B1}" r="3.5" fill="${HV}"/>`;
      h += hit('SA', 'Sectionneur couplage côté JDB1', x1 - 12, 118, 20, 28, sw(x1, 124, 140, true)) + ln(x1, 140, x1, 166);
      h += hit('CPL', 'Disjoncteur de couplage', x1 - 12, 160, 24, 26, cb(x1, 173, true)) + ln(x1, 180, x1, 197) + hit('TC', 'TC couplage', x1 - 11, 194, 22, 20, ct(x1, 203)) + ln(x1, 209, x1, 222) + ln(x1, 222, x2, 222) + ln(x2, 222, x2, 140);
      h += hit('SA', 'Sectionneur couplage côté JDB2', x2 - 8, 118, 20, 28, sw(x2, 124, 140, true)) + ln(x2, 124, x2, B2) + `<circle cx="${x2}" cy="${B2}" r="3.5" fill="${HV}"/>`;
      h += hit('CPL', 'Travée de couplage', x - 32, 228, 64, 22, txt(x, 244, 'Couplage'));
    } else {
      if (B.b === 1) h += gap(x, B2);
      h += ln(x, B.b === 1 ? B1 : B2, x, 124) + `<circle cx="${x}" cy="${B.b === 1 ? B1 : B2}" r="3.5" fill="${HV}"/>` + sw(x, 124, 140, true) + ln(x, 140, x, 150);
      h += hit('M', 'Travée mesure ' + (B.b === 1 ? 'JDB1' : 'JDB2'), x - 16, 118, 32, 80, vt(x, 160) + txt(x, 192, 'TT JDB' + B.b));
    }
  });
  h += ln(328, 400, 640, 400, MV, 5) + txt(322, 405, '90 kV', 'end', 'var(--mv)');
  [450, 485, 520].forEach(x => { h += ln(x, 400, x, 420, MV) + `<path d="M${x - 6},420L${x + 6},420L${x},432Z" fill="${MV}"/>`; });
  h += `<text x="485" y="446" text-anchor="middle" fill="var(--bmut)" font-size="13">départs 90 kV</text>`;
  let t3 = ln(728, 392, 1082, 392, LV, 4) + ln(728, 406, 1082, 406, LV, 4) + `<text x="722" y="396" text-anchor="end" fill="var(--lv)" font-size="13" font-weight="600">30 kV</text>`;
  [742, 806, 838, 912, 944, 976, 1010, 1046].forEach((x, i) => { t3 += ln(x, i % 2 ? 406 : 392, x, 428, LV, 2) + `<path d="M${x - 5},428L${x + 5},428L${x},438Z" fill="${LV}"/>`; });
  h += hit('H30', 'Tableau GIS 30 kV', 724, 384, 362, 70, t3 + `<text x="905" y="452" text-anchor="middle" fill="var(--bmut)" font-size="13">tableau GIS 30 kV : 12 cellules (6 départs, 2 TA, couplage, TT)</text>`);
  return h + '</svg>';
}
const PV = [['uni', 'Unifilaire et protections'], ['archi', 'Architecture numérique'], ['armoires', 'Armoires par travée'], ['flux', 'Flux de données'], ['donnees', 'Données du système']];
const ZONES = {
  bb: { c: 'var(--vio)', l: '87BB + check zone', r: () => [[56, 50, 1034, 162]] },
  t: { c: 'var(--mv)', l: '87T', r: () => BAYS.filter(b => b.t === 'T' || b.t === 'T3').map(b => [b.x - 44, 194, b.t === 'T3' ? 78 : 96, b.t === 'T3' ? 176 : 192]) },
  l: { c: 'var(--lv)', l: '87L / 21', r: () => BAYS.filter(b => b.t === 'L').map(b => [b.x - 32, 194, 64, 118]) }
};
const M = {
  id: 'poste', tab: 'Le poste', sel: null, zon: { bb: true, t: false, l: false },
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Le poste 225/90/33 kV, travée par travée</h1><p>L'unifilaire et ses protections, puis tout le contrôle-commande numérique : architecture IEC 61850, armoires de chaque travée, flux de données et données du système.</p></header><div class="sub" id="po-tabs"></div><div id="po-view"></div><div class="learn-here"></div>`;
    this.el = el; this.cl = null;
    const cur = U.store.get('po.v', 'uni');
    U.sub(el.querySelector('#po-tabs'), PV, cur, v => this.view(v));
    this.view(PV.some(x => x[0] === cur) ? cur : 'uni');
    el.addEventListener('click', e => { const b = e.target.closest('[data-pov]'); if (b) { e.preventDefault(); if (b.dataset.cab) U.store.set('cc.cab', b.dataset.cab); this.view(b.dataset.pov, true); } });
  },
  view(v, scroll) {
    if (this.cl) { try { this.cl(); } catch (e) { console.error(e); } this.cl = null; }
    U.store.set('po.v', v);
    this.el.querySelectorAll('#po-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    const box = this.el.querySelector('#po-view'); box.innerHTML = '';
    if (v === 'uni' || !window.PCC || !window.PCC[v]) this.uni(box); else this.cl = window.PCC[v](box) || null;
    if (scroll) this.el.querySelector('#po-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  uni(el) {
    el.innerHTML = `<div class="board"><div class="scroll" id="po-svg" style="display:flex"><div style="margin:0 auto">${svgPoste()}</div></div>
        <div class="legend"><span><i style="background:var(--hv)"></i>225 kV</span><span><i style="background:var(--mv)"></i>90 kV</span><span><i style="background:var(--lv)"></i>33 kV</span><span>Carré plein : disjoncteur fermé</span><span>Schéma d'exemple, pas le plan réel du poste</span></div></div>
      <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));margin-top:16px;align-items:start">
        <div class="card"><div class="lbl" style="margin-top:0">Afficher les zones de protection</div>
          ${Object.entries(ZONES).map(([k, z]) => `<label class="chk"><input type="checkbox" id="po-z-${k}" ${this.zon[k] ? 'checked' : ''}><span><i style="display:inline-block;width:14px;height:10px;border:2px dashed ${z.c};vertical-align:middle;margin-right:6px"></i>${z.l}</span></label>`).join('')}
          <p class="note">Les zones se chevauchent au niveau des TC : aucun point du circuit n'échappe à une protection.</p></div>
        <div class="card" id="po-info" aria-live="polite"></div>
    </div>
    <section class="card" style="margin-top:16px"><h2 style="font-size:24px;margin-bottom:10px">Qui protège quoi : les codes ANSI du projet</h2>
      <div class="scroll"><table class="stack"><thead><tr><th>Code</th><th>Fonction</th><th>Relais (exemple du projet)</th><th>Nœud logique IEC 61850</th><th>Son rôle en une phrase</th></tr></thead><tbody>
      ${[['87BB', 'Différentielle de barres', 'P741 + P742', 'PDIF', 'Élimine en quelques dizaines de ms un défaut sur un jeu de barres, sans toucher l\'autre.'],
        ['87CZ', 'Check zone', 'P741', 'PDIF', 'Confirmation globale, indépendante de l\'image des sectionneurs.'],
        ['50BF', 'Défaillance disjoncteur', 'P742 / protections de travée', 'RBRF', 'Si un DJ ne coupe pas, ouvre tous les DJ qui alimentent encore le défaut.'],
        ['87T', 'Différentielle transformateur', 'P645', 'PDIF', 'Défauts internes du transformateur.'],
        ['64REF', 'Terre restreinte', 'P645', 'PDIF', 'Défauts à la terre près du neutre, mal vus par la 87T.'],
        ['87L', 'Différentielle de ligne', 'P545', 'PDIF', 'Compare les courants des deux extrémités par fibre optique.'],
        ['21', 'Distance', 'P444', 'PDIS', 'Mesure Z = U/I et déclenche par zones et temporisations.'],
        ['67N', 'Directionnelle de terre', 'P444 / P545', 'PTOC, PSDE', 'Défauts à la terre résistants.'],
        ['85', 'Téléaction', 'P444 / P545', 'PSCH', 'Accélère le déclenchement grâce à l\'information de l\'autre extrémité.'],
        ['25', 'Contrôle de synchronisme', 'P545 ou unité de travée', 'RSYN', 'N\'autorise la fermeture que si U, f et φ concordent.'],
        ['79', 'Réenclencheur', 'P545 / P444', 'RREC', 'Referme après un défaut fugitif (coup de foudre, contournement).'],
        ['63', 'Buchholz', 'Transformateur', 'SIML', 'Gaz ou mouvement d\'huile : défaut interne lent ou violent.'],
        ['49', 'Image thermique', 'P645', 'PTTR', 'Surcharge prolongée.'],
        ['50/51 · 50N/51N', 'Maximum de courant phase et terre', 'IED de cellule 30 kV', 'PTOC', 'Protection des départs, arrivées et transformateurs auxiliaires du tableau 30 kV.'],
        ['50LBB', 'Protection de barres par verrouillage inverse', 'IED de cellule 30 kV + relais de blocage', 'PTOC + logique', 'Une arrivée qui voit un défaut sans blocage des départs en déduit qu\'il est sur la barre et déclenche vite.']].map(r => `<tr>${r.map((c, k) => `<td data-l="${['Code', 'Fonction', 'Relais', 'Nœud logique', 'Rôle'][k]}">${k === 0 ? `<span class="tag">${c}</span>` : c}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div></section>`;
    this.zones(el); this.info(el);
    Object.keys(ZONES).forEach(k => el.querySelector('#po-z-' + k).addEventListener('change', e => { this.zon[k] = e.target.checked; this.zones(el); }));
    const pick = e => { const g = e.target.closest('.eq'); if (!g) return; this.sel = g.dataset.k; this.info(el); el.querySelectorAll('.eq').forEach(x => x.style.opacity = x.dataset.k === this.sel ? 1 : .45); };
    const s = el.querySelector('#po-svg');
    s.addEventListener('click', pick);
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } });
  },
  zones(el) {
    const g = el.querySelector('#zones'); let h = '';
    Object.entries(ZONES).forEach(([k, z]) => { if (!this.zon[k]) return; z.r().forEach(([x, y, w, hh], i) => { h += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="8" fill="${z.c}" fill-opacity=".1" stroke="${z.c}" stroke-width="2" stroke-dasharray="6 4"/>`; if (k === 'bb' || i === 0) h += `<text x="${k === 'bb' ? x + 8 : x + 4}" y="${k === 'bb' ? y - 6 : y + hh + 16}" fill="${z.c}" font-size="13" font-weight="600">${z.l}</text>`; }); });
    g.innerHTML = h;
  },
  info(el) {
    const box = el.querySelector('#po-info');
    if (!this.sel) {
      box.innerHTML = `<h3 style="font-size:20px;margin-bottom:8px">Le poste en un coup d'œil</h3><table><tbody>
      ${[['Tensions', '225 / 90 / 30 kV (tertiaire 33 kV)'], ['Transformateurs', '2 × 200 MVA 225/90/33 kV, une première pour le réseau du pays ; 2 × 225/30 kV vers le tableau 30 kV'], ['Jeux de barres', 'Double, avec couplage (225 kV et 30 kV)'], ['Travées', '11 en 225 kV ; tableau 30 kV de 12 cellules'], ['Technologie', 'GIS, isolation SF6'], ['Protections', 'MiCOM P740/P742, P645, P545, P444'], ['Contrôle-commande', 'SCCN zenon, IEC 61850, réseau PRP/RSTP']].map(([a, b]) => `<tr><th style="width:42%">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
      <p class="note">Partie 225 kV : présentation publique du projet. Tableau 30 kV et ses transformateurs : dossier conforme à exécution, anonymisé. Cliquez sur un appareil du schéma.</p><button type="button" class="btn ghost" data-pov="archi">Voir le contrôle-commande numérique</button>`;
      return;
    }
    const q = EQ[this.sel];
    box.innerHTML = `<h3 style="font-size:20px;margin-bottom:8px">${q.n}</h3><p style="margin:0 0 10px">${q.r}</p>
      <div class="lbl">IEC 61850</div><p style="margin:0">${q.ln}</p><div class="lbl">Protections concernées</div><p style="margin:0">${q.p}</p><div class="lbl">Vérifié en essais SAT</div><p style="margin:0 0 12px">${q.s}</p>
      <button type="button" class="btn ghost" id="po-back">Revenir à la vue d'ensemble</button>`;
    box.querySelector('#po-back').onclick = () => { this.sel = null; this.info(el); el.querySelectorAll('.eq').forEach(x => x.style.opacity = 1); };
  },
  steps: [
    { t: 'Le terrain', h: `<p>Un poste HTB est un carrefour : l'énergie arrive par des lignes 225 kV, des transformateurs l'abaissent en 90 kV, puis elle repart vers le réseau. Ici, deux autres transformateurs alimentent aussi un tableau GIS 30 kV de distribution.</p><p>Premier réflexe de bureau d'études : calculer le courant nominal de chaque côté du transformateur.</p><div class="calc">I<sub>n</sub> = S / (√3 × U)<br>Côté 225 kV : 200 000 kVA / (1,732 × 225 kV) = <b>513 A</b><br>Côté 90 kV : 200 000 kVA / (1,732 × 90 kV) = <b>1 283 A</b></div><p class="key">Retenez ces deux nombres : ils reviennent dans le choix des TC et dans tous les réglages.</p>` },
    { t: 'Le GIS, un poste sous enveloppe', h: `<p>Dans un poste GIS (<i>Gas Insulated Switchgear</i>), barres, disjoncteurs et sectionneurs sont enfermés dans des tubes métalliques remplis de SF6, un gaz très isolant.</p><ul><li>Bien plus compact qu'un poste aérien.</li><li>Insensible au sel et à la poussière : un vrai atout en bord de mer.</li><li>En contrepartie : la densité de SF6 est surveillée en permanence (alarme, puis verrouillage des manœuvres).</li></ul><p>Norme de l'appareillage : IEC 62271 (partie 203 pour le GIS).</p>` },
    { t: 'Le double jeu de barres', h: `<p>Chaque travée peut se raccorder sur JDB1 ou sur JDB2 grâce à deux sectionneurs d'aiguillage. Le couplage relie les deux barres par un disjoncteur.</p><ul><li><b>Exploitation</b> : on répartit lignes et transformateurs sur les deux barres.</li><li><b>Maintenance</b> : on vide une barre pour la consigner, le poste continue de fonctionner.</li><li><b>Sécurité réseau</b> : un défaut sur une barre ne fait perdre que la moitié des départs.</li></ul><p class="key">Conséquence : la protection de barres doit savoir à tout moment quel départ est sur quelle barre.</p>` },
    { t: 'Une travée, pièce par pièce', h: `<p>Cliquez sur chaque symbole du schéma, de haut en bas : sectionneurs d'aiguillage, disjoncteur, TC, sectionneur de ligne, sectionneur de terre, TT.</p><p>Retenez la règle d'or : <b>le disjoncteur coupe le courant, le sectionneur isole</b>. Un sectionneur ne s'ouvre jamais en charge, sauf cas particulier du transfert de barres (module Interverrouillages).</p>` },
    { t: 'Les zones de protection', h: `<p>Cochez les trois zones à côté du schéma. Chaque protection différentielle surveille une zone délimitée par des TC.</p><ul><li>Les zones se <b>chevauchent</b> autour des disjoncteurs : pas de trou.</li><li>Un défaut dans la partie commune fait déclencher deux protections : c'est voulu.</li><li>Seul point délicat : entre un disjoncteur et un TC placé d'un seul côté, la <b>zone morte</b>. On la simule dans le module Jeu de barres.</li></ul>` },
    { t: 'Deux protections valent mieux qu\'une', h: `<p>Principe de base en HTB : <b>une seule panne ne doit jamais empêcher l'élimination d'un court-circuit</b>.</p><ul><li>Lignes : différentielle 87L et distance 21, deux principes de mesure différents.</li><li>Deux bobines de déclenchement par disjoncteur, alimentées séparément.</li><li>Si le disjoncteur lui-même refuse de couper : 50BF ouvre les disjoncteurs voisins.</li></ul>` },
    { t: 'Les niveaux du contrôle-commande', h: `<ul><li><b>Niveau 0</b> : l'appareillage (DJ, sectionneurs, TC, TT) et ses armoires locales (LCC).</li><li><b>Niveau 1</b> : la travée (protections MiCOM, unités de contrôle de travée), dans la salle de relayage.</li><li><b>Niveau 2</b> : le poste (SCCN zenon, passerelles, horloge GPS).</li><li><b>Niveau 3</b> : les centres de conduite (dispatching).</li></ul><p>Le bus de station IEC 61850 relie les niveaux 1 et 2, sur deux réseaux redondants A et B.</p><button type="button" class="btn ghost" data-pov="archi">Voir l'architecture du poste</button>` },
    { t: 'Dans les armoires de chaque travée', h: `<p>Une ligne, c'est deux armoires : protection (<b>+R1</b> : P545, P444, P742, borniers d'essai) et contrôle-commande (<b>+C1</b> : unité de travée, compteur, commutateurs réseau A et B).</p><p class="key">Les deux protections principales ne partagent rien : ni TC, ni alimentation 125 Vcc, ni bobine de déclenchement. Une seule panne ne doit jamais empêcher d'éliminer un défaut.</p><button type="button" class="btn ghost" data-pov="armoires">Ouvrir les armoires</button>` },
    { t: 'Câble, GOOSE, MMS, IEC 104 : qui sert à quoi', h: `<ul><li><b>Cuivre</b> : TC, TT, positions, commandes et surtout les <b>déclenchements</b>, de chaque protection vers sa bobine.</li><li><b>GOOSE</b> : messages rapides entre IED (verrouillages entre travées, démarrage du réenclencheur, marche en parallèle des régleurs).</li><li><b>MMS</b> : rapports et commandes entre les IED et zenon ou les passerelles.</li><li><b>IEC 60870-5-104</b> : la langue du dispatching, à travers le pare-feu.</li><li><b>SNTP, IRIG-B</b> : l'heure, à la milliseconde.</li></ul><button type="button" class="btn ghost" data-pov="flux">Suivre les messages pas à pas</button>` }
  ],
  quiz: [
    { q: 'Courant nominal côté 225 kV d\'un transformateur de 200 MVA ?', o: ['289 A', '513 A', '889 A', '1 283 A'], a: 1, e: '200 000 / (1,732 × 225) ≈ 513 A. 1 283 A est la valeur côté 90 kV.' },
    { q: 'Pourquoi les zones de protection se chevauchent-elles autour des disjoncteurs ?', o: ['Pour déclencher deux fois plus vite', 'Pour qu\'aucun point du circuit ne soit hors zone', 'Pour économiser des TC', 'Parce que la norme impose deux relais par TC'], a: 1, e: 'Le chevauchement garantit qu\'un défaut est toujours vu par au moins une protection.' },
    { q: 'Dans ce poste, par où passe l\'ordre de déclenchement de la P545 vers le disjoncteur ?', o: ['Par un GOOSE sur le bus de station', 'Par un câble cuivre vers la bobine 1, sans passer par le réseau', 'Par la passerelle IEC 104', 'Par la P741'], a: 1, e: 'Pas de bus de process ici : chaque protection attaque sa bobine par son propre circuit cuivre, indépendant du réseau.' },
    { q: 'Une fibre du réseau A est coupée. Que perd-on ?', o: ['Les GOOSE de la travée', 'Rien : chaque trame circule aussi sur le réseau B (PRP)', 'Les rapports vers zenon pendant la reconfiguration', 'La synchronisation horaire'], a: 1, e: 'Avec PRP, chaque IED envoie chaque trame sur A et sur B ; le récepteur garde la première arrivée.' },
    { q: 'Les deux serveurs zenon sont arrêtés. Le dispatching peut-il encore télécommander le poste ?', o: ['Non, tout passe par zenon', 'Oui : les passerelles IEC 104 sont clientes directes des IED', 'Seulement les disjoncteurs', 'Seulement en lecture'], a: 1, e: 'Les passerelles dialoguent directement en MMS avec les IED, indépendamment du SCADA du poste.' },
    { q: 'Le commutateur de la LCC d\'une travée est sur Local. Qui peut manœuvrer le disjoncteur ?', o: ['Le dispatching', 'zenon', 'La face avant de la BCU', 'Seulement les boutons de la LCC, avec les verrouillages câblés'], a: 3, e: 'Le niveau le plus proche de l\'appareil l\'emporte : la LCC en Local bloque tous les niveaux supérieurs.' },
    { q: 'Quelle précision d\'horodatage vise-t-on pour les événements du poste ?', o: ['±1 s', '±1 ms (classe T1)', '±1 µs (classe T5)', 'Aucune, l\'ordre suffit'], a: 1, e: 'La classe T1 de l\'IEC 61850-5 (±1 ms) suffit à reconstituer la séquence des événements, y compris entre postes.' },
    { q: 'Un sectionneur d\'aiguillage peut-il ouvrir un départ en charge ?', o: ['Oui, en GIS c\'est autorisé', 'Non, jamais', 'Non, sauf en transfert de barres couplage fermé (pas de courant coupé)', 'Oui si le SF6 est à pression nominale'], a: 2, e: 'Couplage fermé, les deux barres sont au même potentiel : la manœuvre ne coupe ni n\'établit de courant notable.' }
  ]
};
window.APP.reg(M);
}
