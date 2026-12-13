/* Noyau : navigation, cours pas à pas, quiz, graphiques, contrôles */
{
const APP = window.APP = { mods: [], reg(m) { this.mods.push(m); } };
const store = {
  get(k, d) { try { const v = localStorage.getItem('htb.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('htb.' + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n = (x, d = 1) => (isFinite(x) ? x : 0).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });

function range(id, lab, min, max, step, val, out) {
  return `<label class="ctl" for="${id}"><span>${lab}</span><output id="${id}-o">${out ?? val}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
}
function seg(id, opts, val, label) {
  return `<div class="seg" role="group" aria-label="${esc(label || '')}" id="${id}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(val)}">${l}</button>`).join('')}</div>`;
}
function onSeg(root, id, fn) {
  const g = root.querySelector('#' + id); if (!g) return;
  g.addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    fn(b.dataset.v);
  });
}
function sub(el, tabs, cur, fn) {
  el.innerHTML = tabs.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(b.dataset.v); };
}
function ticks(max, cnt = 5) {
  if (!(max > 0)) return [0];
  const raw = max / cnt, p = 10 ** Math.floor(Math.log10(raw));
  const st = [1, 2, 2.5, 5, 10].find(v => v * p >= raw) * p;
  const a = []; for (let v = 0; v <= max + 1e-9; v += st) a.push(+v.toFixed(6)); return a;
}
/* Graphique Id = f(Ibias) ou courbes : cfg {xMax,yMax,xl,yl,lines:[{p:[[x,y]],c,w,d}],fill:[[x,y]],pts:[{x,y,c,l,s}],vx} */
function plot(svg, cfg) {
  svg._cfg = cfg;
  if (!svg._ro) { svg._ro = new ResizeObserver(() => drawPlot(svg)); svg._ro.observe(svg); }
  drawPlot(svg);
}
function drawPlot(s) {
  const c = s._cfg; if (!c) return;
  const W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
  const m = { l: 50, r: 18, t: 16, b: 42 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const sx = x => m.l + Math.max(0, Math.min(1.02, x / c.xMax)) * pw;
  const sy = y => m.t + ph - Math.max(-0.02, Math.min(1.02, y / c.yMax)) * ph;
  const xt = ticks(c.xMax, W < 520 ? 3 : 6), yt = ticks(c.yMax, 5);
  let h = '';
  xt.forEach(v => { h += `<line class="gr" x1="${sx(v)}" x2="${sx(v)}" y1="${m.t}" y2="${m.t + ph}"/><text x="${sx(v)}" y="${m.t + ph + 18}" text-anchor="middle">${n(v, v % 1 ? 1 : 0)}</text>`; });
  yt.forEach(v => { h += `<line class="gr" x1="${m.l}" x2="${m.l + pw}" y1="${sy(v)}" y2="${sy(v)}"/><text x="${m.l - 6}" y="${sy(v) + 4}" text-anchor="end">${n(v, v % 1 ? 1 : 0)}</text>`; });
  h += `<line class="ax" x1="${m.l}" x2="${m.l + pw}" y1="${m.t + ph}" y2="${m.t + ph}"/><line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${m.t + ph}"/>`;
  h += `<text x="${m.l + pw}" y="${H - 6}" text-anchor="end">${c.xl}</text><text x="${m.l + 4}" y="${m.t + 12}" style="font-weight:600">${c.yl}</text>`;
  if (c.fill) h += `<path d="M${c.fill.map(([x, y]) => sx(x) + ',' + sy(y)).join('L')}L${sx(c.xMax)},${sy(c.yMax)}L${sx(0)},${sy(c.yMax)}Z" fill="${c.fillC || 'var(--hvt)'}" opacity=".07"/>`;
  (c.lines || []).forEach(L => { h += `<polyline points="${L.p.map(([x, y]) => sx(x) + ',' + sy(y)).join(' ')}" fill="none" stroke="${L.c}" stroke-width="${L.w || 2.5}" ${L.d ? `stroke-dasharray="${L.d}"` : ''} stroke-linejoin="round"/>`; if (L.l) { const q = L.p[L.p.length - 1]; h += `<text x="${Math.min(sx(q[0]), W - m.r) - 4}" y="${Math.max(sy(q[1]) - 6, m.t + 26)}" text-anchor="end" style="fill:${L.c};font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px">${L.l}</text>`; } });
  if (c.vx != null) h += `<line x1="${sx(c.vx)}" x2="${sx(c.vx)}" y1="${m.t}" y2="${m.t + ph}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  (c.pts || []).forEach(p => {
    const X = sx(p.x), Y = sy(p.y), r = 7;
    const shp = p.s === 'sq' ? `<rect x="${X - 6}" y="${Y - 6}" width="12" height="12" fill="${p.c}" stroke="var(--bg)" stroke-width="2"/>` : p.s === 'di' ? `<path d="M${X},${Y - 8}L${X + 8},${Y}L${X},${Y + 8}L${X - 8},${Y}Z" fill="${p.c}" stroke="var(--bg)" stroke-width="2"/>` : `<circle cx="${X}" cy="${Y}" r="${r}" fill="${p.c}" stroke="var(--bg)" stroke-width="2"/>`;
    const right = X < W - 120;
    h += shp + (p.l ? `<text x="${right ? X + 11 : X - 11}" y="${Y + (p.dy || 4)}" text-anchor="${right ? 'start' : 'end'}" style="fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--bg);stroke-width:4px">${p.l}</text>` : '');
  });
  s.innerHTML = h;
}
/* Progression */
function modDone(m) {
  const seen = store.get('seen.' + m.id, []), q = store.get('qz.' + m.id, null);
  return seen.length >= (m.steps || []).length && q != null;
}
function updProgress() {
  let tot = 0, got = 0;
  APP.mods.filter(m => !m.hidden).forEach(m => { tot += (m.steps || []).length + 1; got += Math.min(store.get('seen.' + m.id, []).length, (m.steps || []).length) + (store.get('qz.' + m.id, null) != null ? 1 : 0); });
  const p = tot ? Math.round(100 * got / tot) : 0;
  const t = document.getElementById('pg-t'), b = document.getElementById('pg-b');
  if (t) t.textContent = p + ' %'; if (b) b.style.width = p + '%';
  APP.mods.filter(m => !m.hidden).forEach(m => { const ck = document.querySelector(`#tabs a[data-id="${m.id}"] .ck`); if (ck) ck.classList.toggle('done', modDone(m)); });
}
/* Cours pas à pas */
function steps(el, m) {
  const S = m.steps || []; if (!S.length) { el.remove(); return; }
  let i = Math.min(store.get('st.' + m.id, 0), S.length - 1);
  const draw = () => {
    const seen = new Set(store.get('seen.' + m.id, [])); seen.add(i); store.set('seen.' + m.id, [...seen]); store.set('st.' + m.id, i);
    const s = S[i];
    el.innerHTML = `<div class="sthead"><span class="stn">Cours pas à pas · étape ${i + 1} sur ${S.length}</span><div class="dots">${S.map((x, k) => `<button type="button" data-k="${k}" class="${seen.has(k) ? 'seen' : ''}" ${k === i ? 'aria-current="step"' : ''} aria-label="Étape ${k + 1} : ${esc(x.t)}">${k + 1}</button>`).join('')}</div></div>
      <h2>${s.t}</h2><div class="stbody">${s.h}</div>
      <div class="stnav"><button type="button" class="btn ghost" data-a="p" ${i === 0 ? 'disabled' : ''}>Précédent</button><button type="button" class="btn" data-a="n" ${i === S.length - 1 ? 'disabled' : ''}>Suivant : ${i < S.length - 1 ? S[i + 1].t : 'fin'}</button></div>`;
    updProgress();
    if (s.go) s.go();
  };
  el.onclick = e => {
    const d = e.target.closest('[data-k]'), a = e.target.closest('[data-a]');
    if (d) { i = +d.dataset.k; draw(); }
    else if (a) { i += a.dataset.a === 'n' ? 1 : -1; i = Math.max(0, Math.min(S.length - 1, i)); draw(); el.scrollIntoView({ block: 'nearest' }); }
  };
  draw();
}
/* Quiz */
function quiz(el, m) {
  const Q = m.quiz || []; if (!Q.length) { el.remove(); return; }
  let i = 0, score = 0, answered = false;
  const draw = () => {
    if (i >= Q.length) {
      const best = Math.max(score, store.get('qz.' + m.id, 0) || 0); store.set('qz.' + m.id, best); updProgress();
      el.innerHTML = `<h2>Quiz terminé</h2><p class="qq">${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''} sur ${Q.length}</p><p class="qe">${score === Q.length ? 'Parfait : vous pouvez passer au module suivant.' : 'Relisez les étapes concernées, puis refaites le quiz.'}</p><div class="stnav"><button type="button" class="btn" data-a="r">Recommencer</button></div>`;
      return;
    }
    const q = Q[i]; answered = false;
    el.innerHTML = `<div class="sthead"><span class="stn">Quiz · question ${i + 1} sur ${Q.length}</span></div><h2>Vérifiez-vous</h2><p class="qq">${q.q}</p><div class="qo">${q.o.map((o, k) => `<button type="button" data-o="${k}">${o}</button>`).join('')}</div><div class="qe" aria-live="polite"></div>`;
  };
  el.onclick = e => {
    const o = e.target.closest('[data-o]'), a = e.target.closest('[data-a]');
    if (a && a.dataset.a === 'r') { i = 0; score = 0; draw(); return; }
    if (a && a.dataset.a === 'next') { i++; draw(); return; }
    if (o && !answered) {
      answered = true; const q = Q[i], k = +o.dataset.o;
      if (k === q.a) score++;
      el.querySelectorAll('[data-o]').forEach(b => { const kk = +b.dataset.o; if (kk === q.a) b.classList.add('good'); else if (kk === k) b.classList.add('wrong'); });
      el.querySelector('.qe').innerHTML = `<p><b style="color:${k === q.a ? 'var(--ok)' : 'var(--bad)'}">${k === q.a ? 'Exact.' : 'Pas tout à fait.'}</b> ${q.e}</p><div class="stnav"><span></span><button type="button" class="btn" data-a="next">${i < Q.length - 1 ? 'Question suivante' : 'Voir le score'}</button></div>`;
    }
  };
  draw();
}
function route() {
  const id = location.hash.slice(1);
  const m = APP.mods.find(x => x.id === id) || APP.mods[0];
  const main = document.getElementById('main');
  document.querySelectorAll('#tabs a').forEach(a => { if (a.dataset.id === m.id) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else a.removeAttribute('aria-current'); });
  main.innerHTML = '';
  try { m.render(main); } catch (err) { main.innerHTML = `<p>Erreur d'affichage du module : ${esc(err.message)}</p>`; console.error(err); }
  if (m.noLearn) { updProgress(); return; }
  const L = document.createElement('div'); L.className = 'learn';
  L.innerHTML = '<section class="card steps" aria-label="Cours pas à pas"></section><section class="card quiz" aria-label="Quiz"></section>';
  const anchor = main.querySelector('.learn-here');
  if (anchor) anchor.replaceWith(L); else main.appendChild(L);
  steps(L.children[0], m); quiz(L.children[1] || L.querySelector('.quiz'), m);
  const f = document.createElement('p'); f.className = 'foot';
  f.textContent = "Outil pédagogique. Schémas, réglages et valeurs sont des exemples d'école inspirés d'un poste GIS 225/90/33 kV ; pour un vrai poste, seuls le plan de protection, le plan de réglages et les manuels constructeur font foi.";
  main.appendChild(f);
  updProgress();
}
function start() {
  document.getElementById('tabs').innerHTML = APP.mods.filter(m => !m.hidden).map(m => `<a href="#${m.id}" data-id="${m.id}"><span class="ck" aria-hidden="true"></span>${m.tab}</a>`).join('');
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
  route();
}
document.addEventListener('DOMContentLoaded', start);
/* Horloge commune des animations : l'utilisateur peut ralentir ou mettre en pause toutes les animations */
const clk = (() => {
  let sp = +store.get('anim.sp', 1) || 1, pz = false, vt = 0, lr = performance.now(), used = 0, rq = 0;
  const subs = new Set(), q = [];
  const sync = () => { const r = performance.now(); if (!pz) vt += (r - lr) * sp; lr = r; };
  const emit = () => subs.forEach(f => { try { f(); } catch (e) { /* */ } });
  const pump = () => { rq = 0; const t = api.now(); q.sort((x, y) => x.due - y.due); while (q.length && q[0].due <= t) { const it = q.shift(); try { it.fn(); } catch (e) { console.error(e); } } if (q.length) rq = requestAnimationFrame(pump); };
  const api = {
    now() { sync(); used = performance.now(); return vt; },
    get sp() { return sp; }, get paused() { return pz; }, get used() { return used; },
    speed(v) { sync(); sp = v; store.set('anim.sp', v); emit(); },
    pause(p) { sync(); pz = p === undefined ? !pz : !!p; emit(); },
    after(ms, fn) { const it = { due: api.now() + ms, fn }; q.push(it); if (!rq) rq = requestAnimationFrame(pump); return () => { const i = q.indexOf(it); if (i >= 0) q.splice(i, 1); }; },
    on(f) { subs.add(f); return () => subs.delete(f); },
    bar(onReplay) {
      const d = document.createElement('div'); d.className = 'anim-bar'; let seen = false;
      const draw = () => { if (seen && !d.isConnected) { off(); return; } if (d.isConnected) seen = true;
        d.innerHTML = `<button type="button" class="btn ghost" data-ab="p" aria-pressed="${pz}">${pz ? '▶ Reprendre' : '❚❚ Pause'}</button><span class="ab-l">Vitesse</span>${[[0.25, '× ¼'], [0.5, '× ½'], [1, '× 1']].map(([v, l]) => `<button type="button" class="btn ghost" data-ab="s" data-v="${v}" aria-pressed="${sp === v}" aria-label="Vitesse ${l}">${l}</button>`).join('')}${onReplay ? '<button type="button" class="btn ghost" data-ab="r">↺ Rejouer</button>' : ''}`; };
      const off = api.on(draw);
      d.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (!b) return; const k = b.dataset.ab; if (k === 'p') api.pause(); if (k === 's') api.speed(+b.dataset.v); if (k === 'r') { api.pause(false); onReplay(); } });
      draw(); return d;
    }
  };
  return api;
})();
window.U = { store, esc, n, range, seg, onSeg, sub, plot, ticks, clk };
}
