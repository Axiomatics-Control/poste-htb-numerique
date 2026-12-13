/* Installation et mises à jour façon App Store */
{
const VER = { v: '1.10.0', d: '13 décembre 2026' };
const LOG = [
{ v: '1.10.0', d: '13 décembre 2026', n: ['Le poste s’agrandit d’après un vrai dossier conforme à exécution (anonymisé) : deux transformateurs 225/30 kV (TR3, TR4) et le tableau GIS 30 kV de 12 cellules apparaissent sur l’unifilaire, avec leur fiche.', 'Architecture numérique : nouvelle bande « Tableau 30 kV » avec l’IED de chaque cellule (deux pour les TT), son unique port réseau relié aux réseaux A et B par une RedBox, le verrouillage inverse 50LBB câblé et les liaisons avec les armoires 225 kV de TR3 et TR4 (noyau de TC pour la 87T, déclenchement et fermeture du DJ 30 kV).', 'Armoires : faces avant des caissons basse tension des cellules (IED, commutateurs, voyants, mesures) et des armoires de TR3 et TR4. Deux nouveaux scénarios animés : défaut sur un départ 30 kV avec blocage, défaut interne dans TR3. Données : ce que dit le dossier, cellule par cellule.'] },
{ v: '1.9.0', d: '13 décembre 2026', n: ['Le poste, nouvel onglet « Architecture numérique » : tout le contrôle-commande IEC 61850 du poste sur un schéma cliquable (niveaux 0 à 3, bus de station PRP A et B, serveurs zenon, passerelles IEC 104, pare-feu, télécom, horloge GPS), avec des calques pour les fibres 87BB, la 87L et la téléaction, l’heure, les câbles cuivre et chaque message GOOSE.', '« Armoires par travée » : les armoires de protection et de contrôle-commande de chaque travée en face avant (lignes, transformateurs, couplage, barres, services auxiliaires, niveau poste). Pour chaque IED : rôle, fonctions ANSI et IEC 61850, câblage, messages, données remontées au dispatching, essais SAT.', '« Flux de données » : six scénarios animés pas à pas (télécommande du dispatching, défaut de ligne et réenclenchement, défaut de barres, transfert de barre, consigne de tension, perte de l’horloge GPS) avec le contenu de chaque message.', '« Données du système » : inventaire et adresses, ports et redondance, messages GOOSE, clients MMS, points IEC 104, synchronisation horaire, niveaux de commande, alimentations, cybersécurité.'] },
{ v: '1.8.0', d: '13 décembre 2026', n: ['Pause et ralenti pour les animations : une barre de lecture (pause, × ½, × ¼, rejouer) apparaît sous chaque animation du parcours, des maquettes 3D, du tableau GIS et du synchronisme. La chaîne de protection et le cycle de réenclenchement se suivent enfin à votre rythme.', 'Jeu de barres 87BB, nouveaux onglets « Lire le graphe » (la méthode en trois questions, sept cas réels, points déplaçables, exercice noté) et « Pentes et réglages » (à quoi servent k1, k2, kCZ, ID>1 et ID>2, d’où viennent les formules, vérification de vos réglages règle par règle).', 'Check zone : pourquoi elle est indispensable, logique zone ET check zone, cinq situations calculées avec et sans elle, et un interrupteur « check zone hors service » dans le simulateur.', 'Zone morte rejouée pas à pas (couplage à un ou deux TC, départ avec TC côté ligne ou côté barres) et alarme ID>1 expliquée : anomalies de TC, de rapport ou d’image, temporisation, blocage, méthode de diagnostic.', 'Essais à la CMC 356 d’une 87BB déjà réglée : seuils, pentes k2 et kCZ par deux courants en opposition, ID>1, k1 et temporisation, courants secondaires calculés, piège de l’alarme pendant les rampes, saisie et contrôle des mesures.'] },
{ v: '1.7.0', d: '9 décembre 2026', n: ['Nouvel onglet « Tableau GIS 36 kV » : l’étude de cas d’un vrai tableau 30 kV double barre de 12 cellules, d’après un dossier conforme à exécution anonymisé et redessiné. Unifilaire cliquable : appareils et repères de chaque cellule, TC à plusieurs noyaux (5P20, 0,5, double rapport) avec les calculs, fonctions des IED reliées aux codes ANSI.', 'Simulateur de la logique réelle de la cellule arrivée : conditions de fermeture du disjoncteur, sectionneurs, transfert de barre en charge, mise à la terre du câble par le disjoncteur, défis et recherche de panne à partir des voyants.', 'Protection de barres par verrouillage inverse (50LBB) : placez le défaut, voyez qui bloque qui selon les barres et le couplage, et ce qui se passe si la liaison de blocage est coupée. Circuits de déclenchement animés : deux bobines, surveillance TCS, 86, antipompage.', 'Lire un schéma développé (renvois de folio, cartouche, repères IEC 81346, bornes sectionnables de TC, entrées binaires) et fiches d’essais CMC 356 / SAT par type de cellule, avec les valeurs d’injection calculées.'] },
{ v: '1.6.0', d: '9 décembre 2026', n: ['Protections propres du transformateur : deux nouvelles leçons (niveau 3) avec un schéma animé pour chacune : relais Buchholz (défaut lent, défaut violent, fuite), analyse du gaz, soupape de surpression, clapet de retenue d’huile, masse-cuve, températures d’huile et d’enroulement avec image thermique, niveau d’huile, assécheur, protection du régleur, et un jeu « alarme ou déclenchement ? ».', 'Nouvelle maquette 3D : le transformateur et toutes ses protections propres, avec les animations défaut lent, arc interne, défaut à la masse, respiration du conservateur et défaut du régleur.', 'Nouveau chapitre au niveau 4 sur les protections électriques du poste : lire un code ANSI (IEEE C37.2), dictionnaire de 41 codes, protections du transformateur (qui voit quel défaut), des jeux de barres et du couplage (87B, zone morte, 50BF), des lignes (21, téléaction, 87L, 67N, 79) et des départs HTA (sélectivité des 50/51), et un plan de protection cliquable.'] },
{ v: '1.5.0', d: '8 décembre 2026', n: ['Nouvelle leçon « Les jeux de barres en vrai : comment se branchent les phases » : les trois tubes de la barre, le chemin d’une phase du portique au pantographe, pourquoi ça ne fait pas court-circuit, et un exercice de mise à la terre d’une ligne.', '4 nouvelles maquettes 3D des jeux de barres, phase par phase (L1 rouge, L2 jaune, L3 bleu) : simple barre, barre tronçonnée, double barre avec couplage, disjoncteur et demi. Chacune avec visite guidée, une phase à la fois, phases écartées en trois étages, et le schéma unifilaire vu de dessus synchronisé avec la 3D.', 'Manœuvres en 3D : touchez un disjoncteur ou un sectionneur, les interverrouillages refusent les manœuvres dangereuses et expliquent pourquoi ; le courant circule en particules dans chaque phase ; défauts de barre, transfert de barre et entretien de disjoncteur animés.'] },
{ v: '1.4.0', d: '7 décembre 2026', n: ['De zéro à héros, chapitres plus explicites : 35 leçons et 105 cartes, dont trois leçons détaillées sur les architectures de jeux de barres (simple barre, tronçonnée, double barre et couplage, disjoncteur et demi, anneau, tableau de choix).', 'Nouveaux jeux : transférer un départ d’une barre à l’autre sans coupure, cinq architectures face à un défaut de barre ou à un entretien.', '15 maquettes 3D réalistes avec étiquettes : poste AIS double barre animé (transfert de barre, défaut de barre), poste GIS 9 travées, ligne 225 kV double terne, disjoncteur en coupe, sectionneurs animés, TC et TT, parafoudre, armoire de protection, salle de contrôle-commande, auxiliaires, alternateur.', 'Nouvelles leçons : production de l’électricité, lignes aériennes et souterraines, bâtiment de commande et auxiliaires, plan de protection d’un poste.'] },
{ v: '1.3.0', d: '7 décembre 2026', n: ['Nouvel onglet « De zéro à héros » : un parcours débutant en 7 niveaux et 29 leçons pour comprendre la haute tension et les postes HTB, une idée à la fois.', 'Schémas animés et petits jeux : circuit d’eau, triphasé, pertes en ligne, réseau maillé, manœuvre de consignation, coupure d’un disjoncteur, zones de protection, GOOSE et PRP…', 'Maquettes 3D à manipuler : transformateur 225/90 kV (vue intérieure), travée GIS (suivre le courant), AIS et GIS côte à côte à la même échelle.', 'Lexique cliquable, vérification à la fin de chaque leçon, rangs et examen final « Héros de la HT ».'] },
{ v: '1.2.0', d: '6 décembre 2026', n: ['Nouvel onglet « Appareils de mesure » : 12 appareils de maintenance et d’essai (micro-ohmmètre, mégohmmètre, analyseur de disjoncteur, rapportmètre, ohmmètre d’enroulement, spintermètre, DGA, SFRA, analyseur SF6, détecteur de fuite SF6, telluromètre, chariot SF6).', 'Pour chacun : schéma de principe, rôle, équipements concernés, caractéristiques, mode opératoire, critères normatifs (IEC 62271, 60076, 60422, 60480…) et pièges.', 'Calculateurs : discordance des pôles, IP et DAR, rapport de transformation, résistance ramenée à 75 °C, claquage de l’huile, Duval, point de rosée du SF6, taux de fuite, résistivité du sol, récupération SF6, et un simulateur SFRA.'] },
{ v: '1.1.0', d: '6 décembre 2026', n: ['Nouveau module « Valise CMC 356 » : 13 missions de protection (87BB, 50BF, 87T, 64REF, 87L, 21, 67N, 85, 79/25), chacune avec le bon module Test Universe, le calcul du point d’essai, un essai virtuel et sa fiche terrain.', 'Nouveau module « Essais 61850 » : 13 missions IEDScout, StationScout et CMC (GOOSE, rapports, commandes SBO, mode test, redondance, passerelle 104).', 'Mon SCD : chargez votre fichier SCD, l’application en tire la liste des IED, GOOSE, abonnements et rapports, et une matrice d’essais à cocher et exporter. Le fichier reste sur votre appareil.', 'Jeu « Chasse aux anomalies » : trouvez le champ fautif dans une trame GOOSE. XP, étoiles et grades dans votre carnet de mise en service.'] },
{ v: '1.0.0', d: '6 décembre 2026', n: ['Première version installable : le poste, la protection de barres 87BB, le transformateur 87T, les lignes 21 · 87L · 25, IEC 61850, les interverrouillages et les essais SAT.', 'Fonctionne hors ligne une fois installée.', 'Les nouvelles versions sont proposées automatiquement, avec la liste des nouveautés.'] },
];
const URL_APP = 'https://axiomatics-control.github.io/poste-htb-numerique/';
const $ = (s, r = document) => r.querySelector(s);
const HOSTED = (location.protocol === 'https:' && /\.github\.io$/.test(location.hostname)) || ['localhost', '127.0.0.1'].includes(location.hostname);
const S = { reg: null, remote: null, state: HOSTED ? 'checking' : 'preview', last: null, applying: false };
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p > q; } return false; };
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const txt = (el, v) => { if (el) el.textContent = v; };
const UA = navigator.userAgent;
const BR = /Claude\//.test(UA) ? 'claude' : /Edg\//.test(UA) ? 'edge' : /Firefox\//.test(UA) ? 'firefox' : (/iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) ? 'ios' : /Android/.test(UA) ? 'android' : /Chrome\//.test(UA) ? 'chrome' : /Safari\//.test(UA) ? 'safari' : 'autre';
const WIN = /Windows/.test(UA);
const HELP = {
  claude: "Vous êtes dans le navigateur intégré de l'app Claude : il ne peut pas installer d'applications. Ouvrez l'adresse dans Edge ou Chrome, puis revenez sur cette page.",
  edge: "Dans Edge : menu ··· en haut à droite → Applications → « Installer ce site en tant qu'application ». Ou l'icône d'installation à droite de la barre d'adresse.",
  chrome: "Dans Chrome : icône d'installation (un écran avec une flèche) à droite de la barre d'adresse. Sinon, menu ⋮ → « Caster, enregistrer et partager » → « Installer la page en tant qu'application ».",
  firefox: "Firefox ne sait pas installer ce type d'application sur ordinateur. Ouvrez l'adresse dans Edge ou Chrome.",
  ios: "Dans Safari : bouton Partager (le carré avec une flèche) → « Sur l'écran d'accueil » → Ajouter.",
  android: "Dans Chrome : menu ⋮ → « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
  safari: "Dans Safari sur Mac : menu Fichier → « Ajouter au Dock ».",
  autre: "Ouvrez l'adresse dans Edge ou Chrome sur ordinateur, ou dans Safari sur iPhone et iPad."
};
const DONE = "Elle s'ouvre dans sa propre fenêtre : menu Démarrer sur PC, Launchpad sur Mac, écran d'accueil sur téléphone et tablette.";

function paint() {
  const chip = $('#chip'); if (chip) { chip.textContent = 'v' + VER.v + (S.state === 'available' ? ' · mise à jour' : ''); chip.classList.toggle('up', S.state === 'available'); }
  const ic = $('#ichip'); if (ic) ic.hidden = !HOSTED || installed();
  const st = $('#vst'); if (!st) return;
  const h = S.last ? S.last.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  const M = { preview: "Aperçu : les mises à jour fonctionnent dans l'application installée depuis son adresse.", checking: 'Recherche de mise à jour…', uptodate: `Votre application est à jour (vérifié à ${h}).`, available: `Version ${S.remote ? S.remote.version : ''} disponible.`, offline: "Pas de connexion : vérification impossible pour l'instant. L'application fonctionne hors ligne." };
  st.textContent = M[S.state] || ''; st.style.color = S.state === 'available' ? 'var(--bad)' : S.state === 'uptodate' ? 'var(--ok)' : '';
  const g = $('#vgo'); if (g) g.hidden = S.state !== 'available';
  const ins = $('#vins'); if (ins) ins.hidden = !HOSTED || installed();
  txt($('#vinst'), installed() ? "L'application est installée sur cet appareil." : HOSTED ? "Elle n'est pas encore installée sur cet appareil." : 'Adresse de l\'application : ' + URL_APP);
}
async function check() {
  if (!HOSTED) { paint(); return; }
  S.state = 'checking'; paint();
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0;
    const j = await r.json(); S.remote = j; S.last = new Date();
    if (newer(j.version, VER.v)) { S.state = 'available'; if (S.reg) S.reg.update().catch(() => {}); banner(j); } else S.state = 'uptodate';
  } catch (e) { S.state = 'offline'; }
  paint();
}
function banner(j, force) {
  let skip = null; try { skip = sessionStorage.getItem('phtb-later'); } catch (e) { /* */ }
  if (skip === j.version && !force) return;
  txt($('#updS'), 'Version ' + j.version + (j.date ? ' · ' + j.date : ''));
  const ul = $('#updN'); ul.innerHTML = ''; (j.notes || []).slice(0, 4).forEach(x => { const li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
  $('#upd').hidden = false;
}
function hardReload() { Promise.all([caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('phtb-')).map(x => caches.delete(x)))), S.reg ? S.reg.unregister() : 0]).catch(() => {}).then(() => location.reload()); }
async function apply() {
  const b = $('#updG'); b.disabled = true; b.textContent = 'Installation…'; S.applying = true;
  const vg = $('#vgo'); if (vg) { vg.disabled = true; vg.textContent = 'Installation…'; }
  const go = w => w.postMessage('skip');
  if (!S.reg) return hardReload();
  if (S.reg.waiting) return go(S.reg.waiting);
  try { await S.reg.update(); } catch (e) { /* */ }
  if (S.reg.waiting) return go(S.reg.waiting);
  const w = S.reg.installing;
  if (w) { w.addEventListener('statechange', () => { if (w.state === 'installed') go(w); }); setTimeout(hardReload, 20000); } else hardReload();
}
async function doInstall() {
  if (location.hash !== '#mises-a-jour') { location.hash = 'mises-a-jour'; await new Promise(r => setTimeout(r, 120)); }
  const h = $('#vhelp'); if (!h) return;
  const show = (t, html) => { h.hidden = false; h.innerHTML = '<b>' + t + '</b> ' + html; h.scrollIntoView({ block: 'nearest' }); };
  const extra = () => '<span style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' + (WIN ? '<a class="btn" href="microsoft-edge:' + URL_APP + '#mises-a-jour">Ouvrir dans Edge</a>' : '') + '<button type="button" class="btn ghost" id="vcopy">Copier l\'adresse</button><span class="note" id="vcm"></span></span>';
  const bind = () => { const cp = $('#vcopy'); if (cp) cp.onclick = () => { try { navigator.clipboard.writeText(URL_APP).then(() => txt($('#vcm'), 'Adresse copiée : collez-la dans Edge ou Chrome.'), () => txt($('#vcm'), URL_APP)); } catch (e) { txt($('#vcm'), URL_APP); } }; };
  if (installed()) { show('Déjà installée.', "Vous utilisez déjà l'application installée."); return; }
  if (BR === 'claude' || BR === 'firefox') { show("Ce navigateur ne peut pas installer d'application.", HELP[BR] + extra()); bind(); return; }
  if (BR === 'ios' || BR === 'safari') { show('Comment installer :', HELP[BR]); return; }
  let ev = window.__bip;
  if (!ev) { show("Préparation de l'installation…", 'Une seconde.'); ev = await new Promise(res => { const t = setTimeout(() => res(window.__bip), 2500); addEventListener('bip-ready', () => { clearTimeout(t); res(window.__bip); }, { once: true }); }); }
  if (ev) {
    window.__bip = null; show("Fenêtre d'installation ouverte.", 'Confirmez avec « Installer ». Si rien ne s\'affiche : ' + HELP[BR]);
    try { const r = await ev.prompt(); const c = (r && r.outcome) ? r : await ev.userChoice; if (c && c.outcome === 'accepted') show('Installation lancée.', DONE); else show('Installation annulée.', 'Vous pouvez recommencer à tout moment. ' + HELP[BR]); } catch (e) { show('Comment installer depuis ce navigateur :', HELP[BR]); }
    paint(); return;
  }
  show('Comment installer depuis ce navigateur :', HELP[BR] + (BR === 'autre' ? extra() : '')); bind();
}
const M = {
  id: 'mises-a-jour', tab: 'Mises à jour', hidden: true, noLearn: true,
  render(el) {
    el.innerHTML = `<header class="mhead"><h1>Mises à jour et installation</h1></header>
    <div class="simgrid"><div class="card"><div style="display:flex;gap:14px;align-items:center"><img src="icons/icon-192.png" alt="" width="64" height="64" style="border-radius:14px;flex:none"><div><b style="font-size:20px;display:block;line-height:1.2">Poste HTB numérique</b><span class="note">Version ${VER.v} · ${VER.d}</span></div></div>
      <p id="vst" style="margin:16px 0 12px;font-weight:600"></p>
      <p style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="btn ghost" id="vchk">Rechercher une mise à jour</button><button type="button" class="btn" id="vgo" hidden>Mettre à jour</button></p>
      <p class="note" style="margin:0">L'application vérifie seule à chaque ouverture. Quand une nouvelle version est publiée, un bandeau propose de l'installer avec la liste des nouveautés. Votre progression (cours vus, quiz, cahier de recette) est conservée.</p></div>
    <div class="card"><h3 style="font-size:20px;margin-bottom:6px">Installer l'application</h3><p id="vinst" class="note" style="margin:0 0 10px"></p>
      <ul style="padding-left:18px;margin:0 0 12px"><li><b>iPhone, iPad</b> : Safari → Partager → « Sur l'écran d'accueil ».</li><li><b>PC, Mac</b> : Edge ou Chrome → icône « Installer » dans la barre d'adresse.</li><li><b>Android</b> : Chrome → menu → « Installer l'application ».</li></ul>
      <button type="button" class="btn" id="vins" hidden>Installer sur cet appareil</button><p class="verdict" id="vhelp" hidden style="margin-top:12px;font-weight:500"></p>
      <p class="note">Adresse : <a href="${URL_APP}">${URL_APP}</a></p></div></div>
    <section class="card" style="margin-top:16px"><h2 style="font-size:24px;margin-bottom:8px">Historique des versions</h2>
      ${LOG.map(x => `<div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 16px;padding:10px 0;border-top:1px solid var(--line)"><span class="tag" style="font-size:15px;align-self:start">${x.v}</span><div><b>${x.d}</b><ul style="margin:4px 0 0;padding-left:18px">${x.n.map(t => `<li>${t}</li>`).join('')}</ul></div></div>`).join('')}</section>`;
    $('#vchk').onclick = () => { check().then(() => { if (S.state === 'available' && S.remote) banner(S.remote, true); }); };
    $('#vgo').onclick = apply; $('#vins').onclick = doInstall;
    paint();
  }
};
window.APP.reg(M);
function init() {
  $('#updG').onclick = apply;
  $('#updL').onclick = () => { $('#upd').hidden = true; try { sessionStorage.setItem('phtb-later', S.remote ? S.remote.version : ''); } catch (e) { /* */ } };
  $('#wnOk').onclick = () => { $('#wn').hidden = true; };
  $('#ichip').onclick = doInstall;
  addEventListener('bip-ready', paint);
  addEventListener('appinstalled', () => { window.__bip = null; paint(); const h = $('#vhelp'); if (h) { h.hidden = false; h.innerHTML = '<b>Application installée.</b> ' + DONE; } });
  if (HOSTED && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { S.reg = r; }).catch(() => {}).then(check);
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (S.applying) { S.applying = false; location.reload(); } });
  } else check();
  let lastChk = Date.now();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastChk > 5 * 60e3) { lastChk = Date.now(); check(); } });
  setInterval(() => { lastChk = Date.now(); check(); }, 30 * 60e3);
  try {
    const seen = localStorage.getItem('phtb-version');
    if (seen && newer(VER.v, seen)) { const cur = LOG[0]; txt($('#wnV'), 'Version ' + cur.v + ' · ' + cur.d); $('#wnN').innerHTML = cur.n.map(x => `<li>${x}</li>`).join(''); $('#wn').hidden = false; }
    localStorage.setItem('phtb-version', VER.v);
  } catch (e) { /* stockage indisponible */ }
  paint();
}
document.addEventListener('DOMContentLoaded', init);
}
