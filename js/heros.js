/* Parcours « La HT de zéro à héros » : moteur (carte du parcours, leçons en cartes, vérifications, rangs, lexique, examen, maquettes 3D) */
{
const U = window.U, HZ = window.HZ, esc = U.esc, S = U.store;
const CSS = `
.hz-top{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:16px 22px;align-items:center;background:var(--board);color:var(--bink);border-radius:16px;padding:18px 22px;margin:0 0 22px}
@media(max-width:760px){.hz-top{grid-template-columns:auto minmax(0,1fr)}.hz-go{grid-column:1/-1}}
.hz-k{font-size:14px;color:var(--bmut)}.hz-rk{font-size:clamp(24px,3vw,30px);font-weight:700;line-height:1.1}
.hz-bar{height:10px;border-radius:5px;background:#ffffff1f;overflow:hidden;margin:10px 0 6px;max-width:460px}.hz-bar i{display:block;height:100%;background:var(--lv);border-radius:5px}
.hz-go{display:flex;flex-direction:column;gap:8px}.hz-go .btn{white-space:normal;text-align:left}.hz-top .btn{background:var(--bink);color:#0e2027}.hz-top .btn.ghost{background:transparent;color:var(--bink);border:1px solid #ffffff4d}
.hz-lvl{margin:0 0 26px}.hz-lh{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 14px;align-items:center;margin-bottom:10px}
.hz-ln{width:44px;height:44px;border-radius:12px;background:var(--lc);color:#0e2027;display:grid;place-items:center;font-weight:700;font-size:20px}
.hz-lh h2{font-size:clamp(20px,2.4vw,24px)}.hz-lh p{margin:2px 0 0;color:var(--mut);font-size:15px}.hz-lc{font-size:14px;color:var(--mut);font-weight:600;text-align:right}
@media(max-width:600px){.hz-lh{grid-template-columns:auto minmax(0,1fr)}.hz-lc{grid-column:2;text-align:left}}
.hz-line{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.hz-lb{width:100%;text-align:left;display:grid;grid-template-columns:40px minmax(0,1fr);gap:10px;align-items:center;border:1px solid var(--line);background:var(--bg);border-radius:12px;padding:10px 12px;cursor:pointer;min-height:66px}
.hz-lb:hover{border-color:var(--lc)}.hz-lb b{display:block;font-size:16px;line-height:1.2}.hz-lb small{color:var(--mut);font-size:13px}
.hz-num{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:700;border:2.5px solid var(--lc)}
.hz-lb.done .hz-num{background:var(--lc);color:#0e2027}.hz-lb.next{border:2px solid var(--lc);box-shadow:0 0 0 3px color-mix(in srgb,var(--lc) 25%,transparent)}
.hz-crumb{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;color:var(--mut);font-weight:600;font-size:15px}
.hz-lhead{border-left:6px solid var(--lc);padding:2px 0 2px 14px;margin-bottom:14px}.hz-lhead h2{font-size:clamp(26px,3.4vw,36px)}.hz-lhead p{margin:6px 0 10px;color:var(--mut);font-size:16px}
.hz-dots{display:flex;gap:6px;flex-wrap:wrap}.hz-dots i{width:28px;height:6px;border-radius:3px;background:var(--line)}.hz-dots i.on{background:var(--lc)}.hz-dots i.q{width:14px;border-radius:50%;height:14px;margin-top:-4px}
.hz-les{display:grid;gap:16px;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start}.hz-les>.hz-bw{order:-1;min-width:0}
.hz-les.solo{grid-template-columns:minmax(0,1fr);max-width:860px}
@media(max-width:980px){.hz-les{grid-template-columns:minmax(0,1fr)}.hz-les>.hz-bw{order:0}}
.hz-bw>.anim-bar{margin-top:8px}
.hz-txt h3{font-size:24px;margin:2px 0 10px}.hz-cn{font-size:14px;color:var(--mut);font-weight:600}
.hz-nav{display:flex;gap:8px;justify-content:space-between;margin-top:14px;grid-column:1/-1}
.hz-b{background:var(--board);color:var(--bink);border-radius:14px;padding:12px}
.hz-sc{overflow-x:auto}.hz-svg{width:100%;height:auto;display:block;font-family:"Barlow Semi Condensed",Barlow,sans-serif;user-select:none}
.hz-ctl{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin-top:10px}.hz-ctl .ctl{flex:1 1 220px;margin:0}.hz-ctl .seg{flex:1 1 100%}
.hz-b .ctl>span{color:var(--bmut)}.hz-b .ctl output{color:var(--bink)}.hz-b input[type=range]{accent-color:#ff6b57}
.hz-b .seg button{background:transparent;color:var(--bink);border-color:#ffffff3d}.hz-b .seg button[aria-pressed=true]{background:var(--bink);color:#0e2027;border-color:var(--bink)}
.hz-b .btn{background:var(--bink);color:#0e2027}.hz-b .btn.ghost{background:transparent;color:var(--bink);border:1px solid #ffffff4d}.hz-b .chk{color:var(--bink)}
.hz-read{margin:10px 2px 0;font-size:16px;line-height:1.5;color:var(--bink);min-height:1.5em}.hz-read b{color:#ffd23f}.hz-b a{color:#74bcff;font-weight:600}
.hz-cap{margin:2px 2px 10px;font-size:16px}
.hz-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.hz-tiles button{background:#16323b;color:var(--bink);border:1px solid #ffffff2a;border-radius:12px;padding:12px;display:grid;justify-items:center;align-content:center;gap:6px;cursor:pointer;min-height:100px;font-size:15px}
.hz-tiles button[aria-pressed=true],.hz-addr button[aria-pressed=true],.hz-tl button[aria-pressed=true]{border-color:#ffd23f;box-shadow:inset 0 0 0 2px #ffd23f}
.hz-ansi button{justify-items:start;text-align:left;min-height:76px}.hz-code{font-size:22px;color:#ffd23f}
.hz-addr{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.hz-addr button{background:#16323b;color:var(--bink);border:1px solid #ffffff2a;border-radius:10px;padding:8px 12px;cursor:pointer;display:grid;text-align:left;min-height:56px}.hz-addr b{font-family:ui-monospace,Consolas,monospace;font-size:17px}.hz-addr small{color:var(--bmut);font-size:12px}.hz-addr span{font-size:24px;font-weight:700;color:var(--bmut)}
.hz-ord{display:grid;gap:8px}.hz-ord button{background:#16323b;color:var(--bink);border:1px solid #ffffff2a;border-radius:10px;padding:12px 14px;cursor:pointer;text-align:left;min-height:48px;font-size:16px;font-weight:600}.hz-ord button[disabled]{opacity:.55;cursor:default}.hz-ord em{font-style:normal;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#35d08f;color:#0e2027;margin-right:10px;font-size:14px}
.hz-done{margin:12px 0 0;padding-left:22px;color:var(--bink)}.hz-done li{margin:4px 0}
.hz-tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.hz-tl button{background:#16323b;color:var(--bink);border:1px solid #ffffff2a;border-radius:10px;padding:10px 12px;cursor:pointer;text-align:left;min-height:56px;font-weight:600;font-size:15px}.hz-tl em{font-style:normal;color:#ffd23f;margin-right:8px;font-weight:700}
.hz-cmd{font-size:15px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.hz-evl{font-size:14px;color:var(--bmut);margin:8px 0 0;padding-left:18px}
.hz3-cv{position:relative;border-radius:10px;overflow:hidden;min-height:260px;display:grid;background:#0e2027;cursor:grab}.hz3-cv canvas{display:block;width:100%!important}
.hz3-lbls{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden}.hz3-lbls[hidden]{display:none}
.hz3-l{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;background:rgba(14,32,39,.82);color:#dbe6e9;border:1px solid #ffffff55;border-radius:7px;padding:2px 7px;font:600 12px/1.3 'Barlow Semi Condensed',Barlow,sans-serif;white-space:nowrap;min-height:0}.hz3-l::after{content:'';position:absolute;left:50%;bottom:-5px;width:1px;height:5px;background:#ffffff88}.hz3-l.on{background:#ffd23f;color:#0e2027;border-color:#ffd23f}
.hz3-wait{place-self:center;color:var(--bmut);padding:20px;text-align:center}.hz3-bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.hz3-uni{margin-top:10px;background:#0a171c;border-radius:10px;padding:8px 8px 4px}.hz3-ut{font-size:14px;color:var(--bink);margin:0 0 6px}.hz3-ut span{display:block;color:var(--bmut);font-size:13px}.hz3-uni .hz-svg{max-width:500px;margin:0 auto}.hz-b table{width:100%;border-collapse:collapse;font-size:15px;margin-top:10px}.hz-b th,.hz-b td{border-bottom:1px solid #ffffff22;padding:7px 8px;text-align:left;vertical-align:top}.hz-b th{color:#ffd23f}.hz-uf{stroke-dasharray:7 6;animation:hzuf 1s linear infinite}@keyframes hzuf{to{stroke-dashoffset:-13}}@media(prefers-reduced-motion:reduce){.hz-uf{animation:none}}.hz3-tn{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.hz3-tn .btn{min-height:40px}
.hz3-pd{margin-top:10px}.hz3-pd>summary{cursor:pointer;color:var(--bink);font-weight:600;font-size:15px;min-height:36px;display:flex;align-items:center}.hz3-parts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.hz3-parts button{background:transparent;color:var(--bink);border:1px solid #ffffff3d;border-radius:999px;padding:6px 12px;min-height:38px;cursor:pointer;font-size:14px}.hz3-parts button[aria-pressed=true]{background:#ffd23f;color:#0e2027;border-color:#ffd23f}
.hz-g{border:0;background:none;padding:0;font:inherit;color:inherit;border-bottom:2px dotted var(--mvt);cursor:help}
.hz-pop{position:fixed;z-index:45;width:min(360px,calc(100vw - 24px));background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.28);padding:14px 16px;font-size:15px}.hz-pop[hidden]{display:none}.hz-pop p{margin:6px 0 10px}
.hz-chk{max-width:760px}.hz-chk h3{font-size:24px;margin-bottom:4px}
.hz-win{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center}.hz-win h3{font-size:26px}
.hz-gl{display:grid;gap:0;max-width:900px}.hz-gl div{display:grid;grid-template-columns:minmax(150px,220px) minmax(0,1fr) auto;gap:6px 16px;padding:10px 0;border-bottom:1px solid var(--line);align-items:baseline}.hz-gl dt{font-weight:700}.hz-gl dd{margin:0}
@media(max-width:600px){.hz-gl div{grid-template-columns:minmax(0,1fr) auto}.hz-gl dd{grid-column:1/-1;grid-row:2}}
.hz-srch{width:min(420px,100%);border:1px solid var(--line);border-radius:10px;padding:10px 12px;min-height:44px;background:var(--bg);font-size:16px;margin-bottom:12px}
.hz-tx{font-size:13px;color:var(--mut);font-weight:600}
.hz-focus>.mhead,.hz-focus>#hz-tabs{display:none}
.hz-sc.ov{position:relative;-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent)}.hz-sc.ov.end{-webkit-mask-image:none;mask-image:none}
.hz-hint{display:none;font-size:13px;color:var(--bmut);margin:4px 2px 0}.hz-b.ov .hz-hint{display:block}
@media(max-width:600px){.hz-les>.hz-bw{margin:0 -16px}.hz-les>.hz-bw>.hz-b,#hz-main .hz-bw>.hz-b{border-radius:0;padding:10px}#hz-main>.hz-bw{margin:0 -16px}.hz-bw>.anim-bar{padding:0 12px}}`;

const NV = () => HZ.NIV, LS = () => HZ.L;
const done = () => S.get('hz.done', {});
const exam = () => S.get('hz.exam', null);
const lessonsOf = n => LS().filter(l => l.n === n);
const lvlDone = (n, D = done()) => lessonsOf(n).every(l => D[l.id]);
const nLvl = (D = done()) => NV().filter((_, i) => lvlDone(i, D)).length;
const rankOf = (D = done()) => (exam() || {}).passed ? HZ.RANKX : nLvl(D) ? NV()[nLvl(D) - 1].r : HZ.RANK0;
const xp = () => Object.values(done()).reduce((s, d) => s + (d.xp || 0), 0) + ((exam() || {}).passed ? 50 : 0);
const nextL = () => LS().find(l => !done()[l.id]);
const gl = h => h.replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (m, k, lab) => { const g = HZ.G[k]; return g ? `<button type="button" class="hz-g" data-g="${k}">${lab || k}</button>` : (lab || k); });
const mins = l => Math.max(3, l.cards.length * 2 + 1);
const badge = (k, hero, sz = 64) => `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64" aria-hidden="true"><path d="M32,3l25,9v18c0,16-11,26-25,31C18,56,7,46,7,30V12z" fill="${hero ? '#ffd23f' : '#16323b'}" stroke="${hero ? '#ffd23f' : '#35d08f'}" stroke-width="3"/><path d="M35,13l-11,21h8l-4,17l14-24h-8l5-14z" fill="${hero ? '#0e2027' : '#ffd23f'}"/>${hero ? '' : `<text x="50" y="58" font-size="15" font-weight="700" fill="#dbe6e9" text-anchor="middle">${k}/7</text>`}</svg>`;
const st = { view: 'map', lid: null, card: 0, phase: 'cards', q: 0, first: [], miss: false, ex: null };
let clean = null, root = null;
const stop = () => { if (clean) { try { clean(); } catch (e) { /* */ } clean = null; } };

function mapView(box) {
  const D = done(), nx = nextL(), nd = Object.keys(D).filter(k => LS().some(l => l.id === k)).length, tot = LS().length, ex = exam(), hero = !!(ex && ex.passed);
  let h = `<section class="hz-top">${badge(nLvl(D), hero)}<div><div class="hz-k">Votre rang</div><div class="hz-rk">${esc(rankOf(D))}</div><div class="hz-bar"><i style="width:${Math.round(100 * nd / tot)}%"></i></div><div class="hz-k">${nd} leçon${nd > 1 ? 's' : ''} sur ${tot} · ${xp()} points d'expérience${ex ? ` · meilleur examen : ${ex.best}/12` : ''}</div></div>
    <div class="hz-go">${nx ? `<button type="button" class="btn" data-l="${nx.id}">${nd ? 'Continuer' : 'Commencer'} : ${esc(nx.t)}</button>` : ''}<button type="button" class="btn ghost" data-a="exam">${hero ? 'Repasser' : 'Passer'} l'examen final</button></div></section>`;
  NV().forEach((v, i) => {
    const ls = lessonsOf(i), c = ls.filter(l => D[l.id]).length;
    h += `<section class="hz-lvl" style="--lc:${v.c}"><div class="hz-lh"><span class="hz-ln">${i}</span><div><h2>Niveau ${i} · ${esc(v.t)}</h2><p>${esc(v.s)}</p></div><span class="hz-lc">${c}/${ls.length}${c === ls.length ? ` · rang « ${esc(v.r)} »` : ''}</span></div><ol class="hz-line">${ls.map(l => { const k = LS().indexOf(l) + 1, d = D[l.id]; return `<li><button type="button" class="hz-lb${d ? ' done' : ''}${nx && nx.id === l.id ? ' next' : ''}" data-l="${l.id}"><span class="hz-num">${d ? '✓' : k}</span><span><b>${esc(l.t)}</b><small>${l.cards.length} carte${l.cards.length > 1 ? 's' : ''} · ≈ ${mins(l)} min${d ? ` · ${d.xp} pts` : ''}</small></span></button></li>`; }).join('')}</ol></section>`;
  });
  h += `<section class="hz-lvl" style="--lc:#ffd23f"><div class="hz-lh"><span class="hz-ln">★</span><div><h2>Examen final · Héros de la HT</h2><p>12 questions tirées de tout le parcours. 10 bonnes réponses pour devenir « Héros de la HT ».</p></div><span class="hz-lc">${ex ? `meilleur score ${ex.best}/12` : 'pas encore passé'}</span></div><ol class="hz-line"><li><button type="button" class="hz-lb${hero ? ' done' : ''}" data-a="exam"><span class="hz-num">${hero ? '✓' : '★'}</span><span><b>Passer l'examen</b><small>≈ 10 min · conseillé après les 7 niveaux</small></span></button></li></ol></section>
    <p class="note">Vous pouvez suivre les leçons dans le désordre, mais l'ordre proposé construit chaque notion sur les précédentes. Votre progression est gardée sur cet appareil.</p>`;
  box.innerHTML = h;
}
function cardsView(box) {
  const l = LS().find(x => x.id === st.lid), i = LS().indexOf(l), v = NV()[l.n], c = l.cards[st.card], last = st.card === l.cards.length - 1;
  box.innerHTML = `<nav class="hz-crumb"><button type="button" class="btn ghost" data-a="map">← Parcours</button><span>Niveau ${l.n} · Leçon ${i + 1} sur ${LS().length}</span></nav>
    <header class="hz-lhead" style="--lc:${v.c}"><h2>${esc(l.t)}</h2><p><b>Objectif :</b> ${esc(l.obj)}</p><div class="hz-dots" role="img" aria-label="Carte ${st.card + 1} sur ${l.cards.length}">${l.cards.map((_, k) => `<i class="${k <= st.card ? 'on' : ''}"></i>`).join('')}<i class="q"></i></div></header>
    <div class="hz-les${c.v ? '' : ' solo'}" style="--lc:${v.c}"><div class="card hz-txt"><span class="hz-cn">Carte ${st.card + 1} sur ${l.cards.length}</span><h3>${esc(c.t)}</h3><div class="stbody">${gl(c.h)}</div></div>${c.v ? '<div class="hz-bw"><div class="hz-b" id="hz-vis"></div></div>' : ''}
    <div class="hz-nav"><button type="button" class="btn ghost" data-a="prev"${st.card === 0 ? ' disabled' : ''}>Précédent</button><button type="button" class="btn" data-a="next">${last ? 'Vérifier mes acquis' : 'Suivant'}</button></div></div>`;
  if (c.v) { const sp = typeof c.v === 'string' ? { k: c.v } : c.v, vis = box.querySelector('#hz-vis'); const mount = () => { try { clean = HZ.V[sp.k](vis, sp) || null; } catch (e) { vis.textContent = 'Schéma indisponible.'; console.error(e); } hint(vis); }; mount(); animBar(vis, () => { if (clean) clean(); clean = null; vis.innerHTML = ''; vis.className = 'hz-b'; mount(); }); }
  S.set('hz.pos', { lid: l.id, card: st.card });
}
/* Barre pause / ralenti : elle apparaît dès qu'une animation du schéma utilise l'horloge commune */
function animBar(vis, remount) {
  const K = U.clk, wrap = vis.parentElement, t0 = performance.now(); let btn = null; K.pause(false);
  const add = () => { if (!vis.isConnected || wrap.querySelector('.anim-bar')) return; wrap.append(K.bar(remount || btn ? () => { if (btn && btn.isConnected) btn.click(); else if (remount) { btn = null; remount(); } } : null)); };
  setTimeout(() => { if (K.used > t0) add(); }, 450);
  vis.addEventListener('click', e => { const b = e.target.closest('button'), tc = performance.now(); setTimeout(() => { if (K.used > tc) { if (b && b.isConnected && !b.closest('.anim-bar')) btn = b; add(); } }, 300); });
}
function hint(vis) {
  const sc = vis.querySelector('.hz-sc'); if (!sc) return;
  const chk = () => { const ov = sc.scrollWidth > sc.clientWidth + 4; sc.classList.toggle('ov', ov); vis.classList.toggle('ov', ov); sc.classList.toggle('end', sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4); };
  if (!vis.querySelector('.hz-hint')) sc.insertAdjacentHTML('afterend', '<p class="hz-hint">Glissez le schéma vers la gauche pour voir la suite.</p>');
  sc.addEventListener('scroll', chk, { passive: true }); requestAnimationFrame(chk);
}
function chkView(box) {
  const l = LS().find(x => x.id === st.lid), i = LS().indexOf(l), v = NV()[l.n], Q = l.chk[st.q];
  box.innerHTML = `<nav class="hz-crumb"><button type="button" class="btn ghost" data-a="map">← Parcours</button><span>Niveau ${l.n} · Leçon ${i + 1} sur ${LS().length}</span></nav>
    <header class="hz-lhead" style="--lc:${v.c}"><h2>${esc(l.t)}</h2><div class="hz-dots" role="img" aria-label="Vérification">${l.cards.map(() => '<i class="on"></i>').join('')}<i class="q on"></i></div></header>
    <section class="card hz-chk quiz"><h3>Vérifiez vos acquis</h3><p class="note">Question ${st.q + 1} sur ${l.chk.length}</p><p class="qq">${esc(Q.q)}</p><div class="qo">${Q.o.map((o, k) => `<button type="button" data-o="${k}">${esc(o)}</button>`).join('')}</div><div class="qe" aria-live="polite"></div>
    <div class="stnav"><button type="button" class="btn ghost" data-a="back">Revoir les cartes</button><span></span></div></section>`;
}
function winView(box, gain, lvlUp) {
  const l = LS().find(x => x.id === st.lid), nx = nextL(), i = LS().indexOf(l), nxt = LS()[i + 1], v = NV()[l.n];
  const m = l.more && window.APP.mods.find(x => x.id === l.more[0]);
  box.innerHTML = `<nav class="hz-crumb"><button type="button" class="btn ghost" data-a="map">← Parcours</button></nav>
    <section class="card hz-chk" style="--lc:${v.c}"><div class="hz-win">${badge(nLvl(), (exam() || {}).passed, 72)}<div><h3>Leçon terminée</h3><p class="qq">+ ${gain} points d'expérience${st.first.every(Boolean) ? ' · tout juste du premier coup' : ''}</p>${lvlUp ? `<p class="key">Niveau ${l.n} terminé ! Nouveau rang : « ${esc(v.r)} ».</p>` : ''}</div></div>
    ${m ? `<p class="note">Pour aller plus loin : <a href="#${m.id}">module « ${esc(m.tab)} »</a>.</p>` : ''}
    <div class="stnav" style="flex-wrap:wrap">${nxt ? `<button type="button" class="btn" data-l="${nxt.id}">Leçon suivante : ${esc(nxt.t)}</button>` : `<button type="button" class="btn" data-a="exam">Passer l'examen final</button>`}<button type="button" class="btn ghost" data-a="redo">Revoir la leçon</button></div>${nx && nxt && nx.id !== nxt.id ? `<p class="note">Il vous reste aussi « ${esc(nx.t)} » à faire.</p>` : ''}</section>`;
}
function examView(box) {
  const E = st.ex;
  if (E.i >= E.qs.length) {
    const pass = E.score >= 10, prev = exam() || { best: 0, passed: false };
    const rec = { best: Math.max(prev.best, E.score), passed: prev.passed || pass, date: pass && !prev.passed ? new Date().toISOString().slice(0, 10) : prev.date };
    if (!E.saved) { S.set('hz.exam', rec); if (rec.passed) S.set('qz.zero-heros', rec.best); E.saved = true; }
    const miss = [...new Set(E.wrong.map(w => w.lid))].map(id => LS().find(l => l.id === id));
    box.innerHTML = `<nav class="hz-crumb"><button type="button" class="btn ghost" data-a="map">← Parcours</button></nav><section class="card hz-chk"><div class="hz-win">${badge(nLvl(), pass, 84)}<div><h3>${pass ? 'Bravo, Héros de la HT !' : 'Presque !'}</h3><p class="qq">${E.score} bonnes réponses sur ${E.qs.length}</p><p>${pass ? 'Vous maîtrisez les bases de la haute tension et des postes HTB. Les modules spécialisés de l\'application sont maintenant à votre portée.' : 'Il en faut 10 sur 12. Revoyez les leçons ci-dessous, puis retentez votre chance.'}</p></div></div>
      ${miss.length ? `<p class="lbl">À revoir</p><ol class="hz-line">${miss.map(l => `<li><button type="button" class="hz-lb" style="--lc:${NV()[l.n].c}" data-l="${l.id}"><span class="hz-num">${LS().indexOf(l) + 1}</span><span><b>${esc(l.t)}</b><small>Niveau ${l.n}</small></span></button></li>`).join('')}</ol>` : ''}
      <div class="stnav"><button type="button" class="btn" data-a="exam">Repasser l'examen</button><button type="button" class="btn ghost" data-a="map">Retour au parcours</button></div></section>`;
    return;
  }
  const [lid, qi] = E.qs[E.i], l = LS().find(x => x.id === lid), Q = l.chk[qi];
  box.innerHTML = `<nav class="hz-crumb"><button type="button" class="btn ghost" data-a="map">← Parcours</button><span>Examen final · question ${E.i + 1} sur ${E.qs.length} · ${E.score} bonne${E.score > 1 ? 's' : ''} réponse${E.score > 1 ? 's' : ''}</span></nav>
    <section class="card hz-chk quiz" style="--lc:#ffd23f"><div class="hz-dots" style="margin-bottom:12px">${E.qs.map((_, k) => `<i class="${k < E.i ? 'on' : ''}"></i>`).join('')}</div><span class="hz-tx">Niveau ${l.n} · ${esc(l.t)}</span><p class="qq">${esc(Q.q)}</p><div class="qo">${Q.o.map((o, k) => `<button type="button" data-x="${k}">${esc(o)}</button>`).join('')}</div><div class="qe" aria-live="polite"></div></section>`;
}
function glossView(box) {
  const items = Object.entries(HZ.G).sort((a, b) => a[1][0].localeCompare(b[1][0], 'fr'));
  box.innerHTML = `<input type="search" class="hz-srch" id="hz-q" placeholder="Chercher un mot : TC, GOOSE, sectionneur…" aria-label="Chercher dans le lexique"><dl class="hz-gl">${items.map(([k, [t, d, lid]]) => `<div data-s="${esc((t + ' ' + d).toLowerCase())}"><dt>${esc(t)}</dt><dd>${esc(d)}</dd>${lid ? `<button type="button" class="btn ghost" data-l="${lid}" style="min-height:36px;padding:4px 10px;font-size:14px">Leçon ${LS().findIndex(l => l.id === lid) + 1}</button>` : ''}</div>`).join('')}</dl>`;
  box.querySelector('#hz-q').oninput = e => { const q = e.target.value.trim().toLowerCase(); box.querySelectorAll('.hz-gl>div').forEach(d => { d.hidden = !!q && !d.dataset.s.includes(q); }); };
}
function d3View(box) {
  const M = [['tprot', 'Transformateur : protections propres'], ['arch_s', 'Simple barre, phase par phase'], ['arch_t', 'Barre tronçonnée'], ['arch_d', 'Double barre et couplage'], ['arch_h', 'Disjoncteur et demi'], ['poste', 'Poste AIS double barre'], ['gis9', 'Poste GIS 9 travées'], ['pylone', 'Ligne 225 kV'], ['compare', 'AIS et GIS côte à côte'], ['ais', 'Travée AIS'], ['gis', 'Travée GIS'], ['transfo', 'Transformateur'], ['disj', 'Disjoncteur'], ['sect', 'Sectionneurs'], ['mesure', 'TC et TT'], ['parafoudre', 'Parafoudre'], ['armoire', 'Armoire de protection'], ['salle', 'Salle de contrôle-commande'], ['aux', 'Auxiliaires'], ['alternateur', 'Alternateur']];
  const cur = st.d3 || 'arch_s';
  box.innerHTML = `<p class="note" style="margin:0 0 10px">Glissez pour tourner, pincez ou utilisez la molette pour zoomer, touchez une pièce pour savoir à quoi elle sert.</p><div class="sub" id="hz-d3m"></div><div class="hz-bw"><div class="hz-b" id="hz-vis"></div></div>`;
  U.sub(box.querySelector('#hz-d3m'), M, cur, v => { st.d3 = v; draw(); });
  clean = HZ.D3.mount(box.querySelector('#hz-vis'), { model: cur }); animBar(box.querySelector('#hz-vis'), null);
}
function draw(scroll) {
  stop(); const box = root.querySelector('#hz-main'); hidePop();
  const tab = ['gloss', 'd3'].includes(st.view) ? st.view : 'map'; root.classList.toggle('hz-focus', st.view === 'lesson' || st.view === 'exam');
  root.querySelectorAll('#hz-tabs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === tab)));
  if (st.view === 'map') mapView(box); else if (st.view === 'lesson') (st.phase === 'chk' ? chkView : cardsView)(box); else if (st.view === 'exam') examView(box); else if (st.view === 'gloss') glossView(box); else if (st.view === 'd3') d3View(box);
  if (scroll) { const y = root.querySelector('#hz-tabs').getBoundingClientRect().top + window.scrollY - 120; if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y), behavior: 'instant' in window ? 'instant' : 'auto' }); }
}
const openL = (id, card = 0) => { Object.assign(st, { view: 'lesson', lid: id, card, phase: 'cards', q: 0, first: [], miss: false }); draw(true); };
const startExam = () => {
  const pool = []; LS().forEach(l => l.chk.forEach((_, k) => pool.push([l.id, k])));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const qs = pool.slice(0, 12).sort((a, b) => LS().findIndex(l => l.id === a[0]) - LS().findIndex(l => l.id === b[0]));
  st.view = 'exam'; st.ex = { qs, i: 0, score: 0, wrong: [], answered: false }; draw(true);
};
function onAnswer(btn) {
  const l = LS().find(x => x.id === st.lid), Q = l.chk[st.q], k = +btn.dataset.o, qe = root.querySelector('.qe');
  if (btn.disabled || root.querySelector('.qo .good')) return;
  if (k !== Q.a) { btn.classList.add('wrong'); btn.disabled = true; st.miss = true; qe.innerHTML = '<p><b style="color:var(--bad)">Pas tout à fait.</b> Relisez la question et essayez une autre réponse.</p>'; return; }
  btn.classList.add('good'); st.first[st.q] = !st.miss;
  const lastQ = st.q === l.chk.length - 1;
  qe.innerHTML = `<p><b style="color:var(--ok)">Exact.</b> ${esc(Q.e)}</p><div class="stnav"><span></span><button type="button" class="btn" data-a="${lastQ ? 'finish' : 'nextq'}">${lastQ ? 'Terminer la leçon' : 'Question suivante'}</button></div>`;
}
function finish() {
  const l = LS().find(x => x.id === st.lid), D = done(), before = lvlDone(l.n, D), gain = 10 + 5 * st.first.filter(Boolean).length;
  const prev = D[l.id]; D[l.id] = { xp: Math.max(gain, prev ? prev.xp : 0), at: Date.now() }; S.set('hz.done', D);
  winView(root.querySelector('#hz-main'), gain, !before && lvlDone(l.n, D));
}
function onExam(btn) {
  const E = st.ex; if (E.answered) return; E.answered = true;
  const [lid, qi] = E.qs[E.i], Q = LS().find(x => x.id === lid).chk[qi], k = +btn.dataset.x, ok = k === Q.a;
  if (ok) E.score++; else E.wrong.push({ lid });
  root.querySelectorAll('[data-x]').forEach(b => { const kk = +b.dataset.x; if (kk === Q.a) b.classList.add('good'); else if (kk === k) b.classList.add('wrong'); });
  root.querySelector('.qe').innerHTML = `<p><b style="color:${ok ? 'var(--ok)' : 'var(--bad)'}">${ok ? 'Exact.' : 'Pas tout à fait.'}</b> ${esc(Q.e)}</p><div class="stnav"><span></span><button type="button" class="btn" data-a="nextx">${E.i < E.qs.length - 1 ? 'Question suivante' : 'Voir le résultat'}</button></div>`;
}
/* lexique en bulle */
let pop = null;
const hidePop = () => { if (pop) pop.hidden = true; };
function showPop(b) {
  const g = HZ.G[b.dataset.g]; if (!g) return; const r = b.getBoundingClientRect();
  pop.innerHTML = `<b>${esc(g[0])}</b><p>${esc(g[1])}</p><button type="button" class="btn ghost" data-a="closepop" style="min-height:36px;padding:4px 12px">Fermer</button>`;
  pop.hidden = false; const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left)) + 'px';
  pop.style.top = (r.bottom + h + 12 < window.innerHeight ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + 'px';
  pop.querySelector('button').focus({ preventScroll: true });
}
const M = {
  id: 'zero-heros', tab: 'De zéro à héros', noLearn: true,
  render(el) {
    if (!document.getElementById('hz-css')) { const s = document.createElement('style'); s.id = 'hz-css'; s.textContent = CSS; document.head.appendChild(s); }
    root = el; if (st.view === 'lesson' || st.view === 'exam') st.view = 'map';
    el.innerHTML = `<header class="mhead"><h1>La haute tension, de zéro à héros</h1><p>Un parcours en 7 niveaux pour comprendre la haute tension et les postes HTB, une idée à la fois : schémas animés, maquettes 3D, petits jeux et une vérification à la fin de chaque leçon. Aucun prérequis.</p></header>
      <div class="sub" id="hz-tabs"></div><div id="hz-main"></div><div class="hz-pop" id="hz-pop" hidden role="dialog" aria-label="Définition"></div>
      <p class="foot">Outil pédagogique : les valeurs sont des ordres de grandeur et des exemples d'école. Sur un ouvrage réel, seuls les documents du projet, les règles du site et les manuels des constructeurs font foi.</p>`;
    pop = el.querySelector('#hz-pop');
    U.sub(el.querySelector('#hz-tabs'), [['map', 'Parcours'], ['gloss', 'Lexique'], ['d3', 'Maquettes 3D']], 'map', v => { st.view = v; draw(); });
    el.addEventListener('click', e => {
      const g = e.target.closest('.hz-g'); if (g) { showPop(g); return; }
      if (pop && !pop.hidden && !e.target.closest('#hz-pop')) hidePop();
      if (e.target.closest('[data-a="closepop"]')) { hidePop(); return; }
      const lb = e.target.closest('[data-l]'); if (lb && !e.target.closest('#hz-tabs')) { openL(lb.dataset.l); return; }
      const o = e.target.closest('.qo [data-o]'); if (o) { onAnswer(o); return; }
      const x = e.target.closest('.qo [data-x]'); if (x) { onExam(x); return; }
      const a = e.target.closest('[data-a]'); if (!a || !root.querySelector('#hz-main').contains(a)) return;
      const act = a.dataset.a, l = LS().find(y => y.id === st.lid);
      if (act === 'map') { st.view = 'map'; draw(true); }
      else if (act === 'exam') startExam();
      else if (act === 'prev') { st.card = Math.max(0, st.card - 1); draw(true); }
      else if (act === 'next') { if (st.card < l.cards.length - 1) st.card++; else { st.phase = 'chk'; st.q = 0; st.first = []; st.miss = false; } draw(true); }
      else if (act === 'back') { st.phase = 'cards'; st.card = 0; draw(true); }
      else if (act === 'nextq') { st.q++; st.miss = false; draw(); }
      else if (act === 'finish') finish();
      else if (act === 'redo') openL(st.lid);
      else if (act === 'nextx') { st.ex.i++; st.ex.answered = false; draw(); }
    });
    const key = e => { if (e.key === 'Escape') hidePop(); };
    document.addEventListener('keydown', key); window.addEventListener('scroll', hidePop, { passive: true });
    window.addEventListener('hashchange', () => { stop(); document.removeEventListener('keydown', key); window.removeEventListener('scroll', hidePop); }, { once: true });
    draw();
  }
};
window.APP.reg(M);
}
