/* Moteur de missions : briefing, bon outil, défi, essai virtuel, fiche terrain. XP et grades communs à toute l'appli. */
{
const U = window.U, n = U.n, esc = U.esc;
const RANKS = [[0, 'Stagiaire essais'], [150, "Technicien d'essais"], [350, 'Metteur en service'], [550, 'Expert poste numérique'], [720, 'Chef de mise en service']];
const PH = ['Briefing', 'Le bon outil', 'Le défi', "L'essai", 'Fiche terrain'];
const st = () => U.store.get('mis', {});
const totalXP = () => Object.values(st()).reduce((a, m) => a + (m.xp || 0), 0);
function rank(x) { let r = RANKS[0]; RANKS.forEach(k => { if (x >= k[0]) r = k; }); const nx = RANKS.find(k => k[0] > x); return { name: r[1], from: r[0], next: nx }; }
const dec = v => Math.abs(v) < 1 ? 3 : Math.abs(v) < 10 ? 2 : Math.abs(v) < 100 ? 1 : 0;
const stars = x => [0, 1, 2].map(i => `<span aria-hidden="true" style="color:${x >= (i + 1) * 10 ? 'var(--warn)' : 'var(--line)'};font-size:20px">★</span>`).join('') + `<span class="note" style="margin-left:6px">${x ? x + ' XP' : 'à faire'}</span>`;
function shuffle(a, seed) { const b = a.slice(); let s = seed || 7; for (let i = b.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }

U.missions = function (el, list, o) {
  const L = o.labels;
  let cur = null, ph = 0, maxPh = 0, R = null;
  const head = () => {
    const x = totalXP(), r = rank(x), done = list.filter(m => (st()[m.id] || {}).xp).length;
    const pct = r.next ? Math.round(100 * (x - r.from) / (r.next[0] - r.from)) : 100;
    return `<div class="board" style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px 16px">
      <svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="21" fill="none" stroke="#ffffff22" stroke-width="4"/><circle cx="23" cy="23" r="21" fill="none" stroke="var(--alarm)" stroke-width="4" stroke-dasharray="${(pct / 100 * 132).toFixed(1)} 132" transform="rotate(-90 23 23)"/><text x="23" y="28" text-anchor="middle" fill="var(--bink)" font-size="13" font-weight="700">${x}</text></svg>
      <div><div style="font-weight:700;font-size:18px">${r.name}</div><div style="color:var(--bmut);font-size:14px">${x} XP${r.next ? ` · encore ${r.next[0] - x} XP pour « ${r.next[1]} »` : ' · grade maximal'} · ${done}/${list.length} missions de ce module</div></div>
      <span style="color:var(--bmut);font-size:13px;text-align:right">Carnet de<br>mise en service</span></div>`;
  };
  const grid = () => {
    const S = st();
    el.innerHTML = head() + (o.intro ? `<p class="note" style="margin:12px 0 0">${o.intro}</p>` : '') + `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px;margin-top:14px">${list.map((m, i) => `<div class="card" style="display:flex;flex-direction:column;gap:6px;padding:14px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="tag">${m.tag}</span><span class="note" style="margin:0">Mission ${i + 1}</span></div>
      <h3 style="font-size:18px">${m.t}</h3><p style="margin:0;color:var(--mut);font-size:15px;flex:1">${m.r}</p><div>${stars((S[m.id] || {}).xp || 0)}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn" data-go="${m.id}">${(S[m.id] || {}).xp ? 'Rejouer' : 'Jouer'}</button><button type="button" class="btn ghost" data-fiche="${m.id}">Fiche terrain</button></div></div>`).join('')}</div>`;
  };
  const open = (id, toFiche) => { cur = list.find(m => m.id === id); R = { tool: 0, chal: 0, ran: 0, toolOk: false, chalOk: false, chalWon: false, order: [] }; ph = toFiche ? 4 : 0; maxPh = toFiche ? 4 : 0; mission(); el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const award = () => { const x = (R.toolOk && R.tool === 1 ? 10 : 0) + (R.chalWon ? (R.chal === 1 ? 10 : 5) : 0) + (R.ran ? 10 : 0); const S = st(); const old = (S[cur.id] || {}).xp || 0; if (x > old) { S[cur.id] = { xp: x }; U.store.set('mis', S); } return x; };
  const choice = (q, opts, ok, key) => `<p class="qq">${q.q}</p><div class="qo">${opts.map((t, k) => `<button type="button" data-${key}="${k}" class="${R[key + 'Ok'] && k === q.a ? 'good' : ''}">${t}</button>`).join('')}</div><div class="qe" aria-live="polite">${R[key + 'Ok'] ? `<p><b style="color:var(--ok)">Exact.</b> ${q.e}</p>` : ''}</div>`;
  function mission() {
    const m = cur, c = m.chal;
    let body = '';
    if (ph === 0) body = `<div class="stbody">${m.brief}</div>`;
    else if (ph === 1) body = choice(m.tool, m.tool.o, R.toolOk, 'tool');
    else if (ph === 2) {
      if (c.type === 'num') body = `<p class="qq">${c.q}</p><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input type="text" inputmode="decimal" autocomplete="off" id="mi-num" style="width:9em;min-height:44px;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font-size:16px;background:var(--bg)" ${R.chalOk ? `value="${c.ans}" disabled` : ''} aria-label="Votre réponse"><span style="font-weight:600">${c.unit}</span><button type="button" class="btn" id="mi-chk" ${R.chalOk ? 'disabled' : ''}>Vérifier</button></div><div class="qe" id="mi-fb" aria-live="polite">${R.chalOk ? `<p><b style="color:var(--ok)">Exact.</b> ${c.e}</p>` : ''}</div>`;
      else if (c.type === 'choice') body = choice(c, c.o, R.chalOk, 'chal');
      else { const pool = shuffle(c.items, c.items.length * 31 + R.chal); body = `<p class="qq">${c.q}</p><p class="note" style="margin:0 0 8px">Cliquez les étapes dans l'ordre où vous les feriez sur site.</p><ol style="padding-left:22px;margin:0 0 10px" id="mi-ord">${R.order.map(i => `<li style="margin:4px 0">${c.items[i]}</li>`).join('')}</ol><div class="qo">${pool.map(t => { const i = c.items.indexOf(t); return R.order.includes(i) ? '' : `<button type="button" data-ord="${i}">${t}</button>`; }).join('')}</div><div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="btn ghost" id="mi-reset" ${R.chalOk ? 'disabled' : ''}>Recommencer</button></div><div class="qe" id="mi-fb" aria-live="polite">${R.chalOk ? `<p><b style="color:var(--ok)">Bon ordre.</b> ${c.e}</p>` : ''}</div>`; }
    } else if (ph === 3) {
      body = `<div class="board" style="padding:0;overflow:hidden"><div style="display:flex;justify-content:space-between;gap:10px;padding:8px 14px;background:#16323b;font-size:14px"><b>Test Universe · ${m.run.mod}</b><span style="color:var(--bmut)">${m.tag}</span></div>
        <div style="padding:14px"><p style="margin:0 0 10px;color:var(--bink)">${m.run.lab}</p><div style="height:12px;border-radius:6px;background:#ffffff1a;overflow:hidden"><div id="mi-bar" style="height:100%;width:${R.ran ? 100 : 0}%;background:var(--alarm);transition:width 1.6s linear"></div></div>
        <div id="mi-res" style="margin-top:12px">${R.ran ? resTable() : ''}</div>
        <button type="button" class="btn" id="mi-run" style="margin-top:10px;background:var(--bink);color:#0e2027" ${R.ran ? 'disabled' : ''}>${R.ran ? 'Essai terminé' : "Lancer l'essai"}</button></div></div><p class="note">Essai virtuel : les valeurs « mesurées » sont simulées autour des valeurs attendues, comme le ferait un relais bien réglé.</p>`;
    } else {
      const F = m.fiche, x = award();
      body = `${R.ran || x ? `<div class="verdict ok" style="margin-bottom:14px">Mission ${R.ran ? 'terminée' : 'en cours'} : ${stars(x)}</div>` : ''}<div id="mi-fiche">${Object.entries(L).map(([k, lab]) => F[k] && F[k].length ? `<h3 style="font-size:18px;margin:14px 0 6px">${lab}</h3><${k === 'dep' ? 'ol' : 'ul'} style="padding-left:22px;margin:0">${F[k].map(t => `<li style="margin:5px 0">${t}</li>`).join('')}</${k === 'dep' ? 'ol' : 'ul'}>` : '').join('')}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px"><button type="button" class="btn ghost" id="mi-copy">Copier la fiche</button>${list.indexOf(m) < list.length - 1 ? `<button type="button" class="btn" id="mi-next">Mission suivante : ${list[list.indexOf(m) + 1].t}</button>` : ''}</div><p class="note" id="mi-cm" aria-live="polite"></p>`;
    }
    const can = k => k <= maxPh || k === 4;
    el.innerHTML = head() + `<div class="card" style="margin-top:14px">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><button type="button" class="btn ghost" id="mi-back">← Toutes les missions</button><span class="tag">${m.tag}</span></div>
      <h2 style="font-size:clamp(24px,3vw,32px);margin:14px 0 10px">${m.t}</h2>
      <div class="sub" role="group" aria-label="Étapes de la mission">${PH.map((p, k) => `<button type="button" data-ph="${k}" aria-pressed="${k === ph}" ${can(k) ? '' : 'disabled style="opacity:.45"'}>${p === 'Le défi' && m.chal.type === 'order' ? 'Le bon ordre' : p}</button>`).join('')}</div>
      <div id="mi-body">${body}</div>
      <div class="stnav">${ph > 0 && ph < 4 ? `<button type="button" class="btn ghost" data-nav="-1">Précédent</button>` : '<span></span>'}${ph < 4 ? `<button type="button" class="btn" data-nav="1" ${ph === 0 || (ph === 1 && R.toolOk) || (ph === 2 && R.chalOk) || (ph === 3 && R.ran) ? '' : 'disabled'}>${ph === 0 ? 'Commencer' : 'Suivant : ' + PH[ph + 1]}</button>` : ''}</div></div>`;
    bind();
  }
  function resTable() {
    const seed = cur.id.length * 13 + 5;
    return `<div class="scroll"><table style="color:var(--bink)"><thead><tr><th style="color:var(--bmut)">Point</th><th class="n" style="color:var(--bmut)">Attendu</th><th class="n" style="color:var(--bmut)">Mesuré</th><th class="n" style="color:var(--bmut)">Écart</th><th style="color:var(--bmut)">Évaluation</th></tr></thead><tbody>${cur.run.rows.map(([lab, v, u], i) => {
      if (typeof v !== 'number') return `<tr><td>${lab}</td><td class="n">${v}</td><td class="n">${v}</td><td class="n">–</td><td style="color:var(--lv);font-weight:700">Réussi</td></tr>`;
      const r = Math.sin(seed + i * 7.3) * 0.015, mv = v === 0 ? 0.004 : v * (1 + r), d = dec(v || 0.01);
      return `<tr><td>${lab}</td><td class="n">${n(v, d)} ${u}</td><td class="n">${n(mv, d)} ${u}</td><td class="n">${v === 0 ? n(mv, d) + ' ' + u : n(100 * r, 1) + ' %'}</td><td style="color:var(--lv);font-weight:700">Réussi</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }
  function bind() {
    const q = s => el.querySelector(s), m = cur, c = m.chal;
    q('#mi-back').onclick = () => { cur = null; grid(); };
    el.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const k = +b.dataset.ph; if (k <= maxPh || k === 4) { ph = k; mission(); } });
    el.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { ph += +b.dataset.nav; maxPh = Math.max(maxPh, ph); mission(); });
    el.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { if (R.toolOk) return; R.tool++; const k = +b.dataset.tool; if (k === m.tool.a) { R.toolOk = true; mission(); } else { b.classList.add('wrong'); q('.qe').innerHTML = `<p><b style="color:var(--bad)">Pas celui-là.</b> Réessayez : ${R.tool === 1 ? 'pensez à ce que l\'essai doit faire varier ou mesurer.' : m.tool.e}</p>`; } });
    el.querySelectorAll('[data-chal]').forEach(b => b.onclick = () => { if (R.chalOk) return; R.chal++; const k = +b.dataset.chal; if (k === c.a) { R.chalOk = R.chalWon = true; mission(); } else { b.classList.add('wrong'); q('.qe').innerHTML = `<p><b style="color:var(--bad)">Non.</b> ${R.chal >= 2 ? c.e : 'Réessayez.'}</p>`; } });
    const chk = q('#mi-chk');
    if (chk) { const go = () => { const v = parseFloat(String(q('#mi-num').value).replace(',', '.')); if (!isFinite(v)) { q('#mi-fb').innerHTML = '<p>Entrez une valeur numérique.</p>'; return; } R.chal++; if (Math.abs(v - c.ans) <= Math.abs(c.ans) * (c.tol || 0.02) + 1e-9) { R.chalOk = R.chalWon = true; mission(); } else q('#mi-fb').innerHTML = `<p><b style="color:var(--bad)">Pas tout à fait.</b> ${R.chal >= 2 ? `Réponse : ${n(c.ans, dec(c.ans))} ${c.unit}. ${c.e}` : c.hint}</p>`; if (R.chal >= 2 && !R.chalOk) { R.chalOk = true; setTimeout(() => { const nx = el.querySelector('[data-nav="1"]'); if (nx) nx.disabled = false; }, 0); } }; chk.onclick = go; q('#mi-num').onkeydown = e => { if (e.key === 'Enter') go(); }; }
    el.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => { R.order.push(+b.dataset.ord); if (R.order.length === c.items.length) { R.chal++; if (R.order.every((v, i) => v === i)) { R.chalOk = R.chalWon = true; mission(); } else { mission(); q('#mi-fb').innerHTML = `<p><b style="color:var(--bad)">Pas dans le bon ordre.</b> ${R.chal >= 2 ? 'Ordre correct : ' + c.items.map((t, i) => (i + 1) + '. ' + t).join(' ; ') + '. ' + c.e : 'Recommencez.'}</p>`; if (R.chal >= 2) { R.chalOk = true; const nx = el.querySelector('[data-nav="1"]'); if (nx) nx.disabled = false; } } } else mission(); });
    const rs = q('#mi-reset'); if (rs) rs.onclick = () => { R.order = []; mission(); };
    const run = q('#mi-run');
    if (run) run.onclick = () => { run.disabled = true; run.textContent = 'Injection en cours…'; const bar = q('#mi-bar'); const fin = () => { R.ran = 1; q('#mi-res').innerHTML = resTable(); run.textContent = 'Essai terminé'; const nx = el.querySelector('[data-nav="1"]'); if (nx) nx.disabled = false; award(); }; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bar.style.width = '100%'; fin(); } else { requestAnimationFrame(() => { bar.style.width = '100%'; }); setTimeout(fin, 1650); } };
    const cp = q('#mi-copy');
    if (cp) cp.onclick = async () => { const F = m.fiche; const t = m.t + '\n' + Object.entries(L).filter(([k]) => F[k] && F[k].length).map(([k, lab]) => '\n' + lab + '\n' + F[k].map((x, i) => (k === 'dep' ? (i + 1) + '. ' : '- ') + x.replace(/<[^>]+>/g, '')).join('\n')).join('\n'); try { await navigator.clipboard.writeText(t); q('#mi-cm').textContent = 'Fiche copiée : collez-la dans votre procédure ou votre carnet.'; } catch (e) { q('#mi-cm').textContent = 'Copie refusée par le navigateur : sélectionnez le texte à la main.'; } };
    const nx = q('#mi-next'); if (nx) nx.onclick = () => open(list[list.indexOf(m) + 1].id);
  }
  el.onclick = e => { const g = e.target.closest('[data-go]'), f = e.target.closest('[data-fiche]'); if (g) open(g.dataset.go); else if (f) open(f.dataset.fiche, true); };
  grid();
  return { open };
};
}
