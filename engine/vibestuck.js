/* VIBESTUCK viewer engine.
 * Works from file:// (no fetch). Episodes are plain scripts that call VS.episode({...}).
 * episodes/manifest.js calls VS.manifest([...ids]) and the engine loads each episodes/<id>.js.
 * URL: index.html (list) or index.html?ep=<id>#3 (page 3, 1-based).
 */
(function () {
  const VS = (window.VS = { episodes: {}, order: [] });
  const app = () => document.getElementById('app');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- storage (best effort, never required) ---- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('vs:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('vs:' + k, JSON.stringify(v)); } catch { /* private mode etc */ } },
  };

  /* ---- tiny inline markup: **bold**, `code`, ==mark==, [label](url) ---- */
  function inline(s) {
    let t = esc(s);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    t = t.replace(/==([^=]+)==/g, '<mark>$1</mark>');
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, l, u) => {
      const ext = /^https?:/.test(u);
      return `<a href="${u}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${l}</a>`;
    });
    return t;
  }

  function block(b) {
    if (typeof b === 'string') return `<p>${inline(b)}</p>`;
    if (b.list) return `<ul>${b.list.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>`;
    if (b.code != null) return `<pre><code>${esc(b.code)}</code></pre>`;
    if (b.kv) return `<dl class="vs-kv">${b.kv.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${inline(v)}</dd>`).join('')}</dl>`;
    if (b.tldr) return `<div class="vs-tldr"><b>TL;DR</b> ${inline(b.tldr)}</div>`;
    return '';
  }

  /* ---- chat log handles ---- */
  const HANDLES = {
    CLAUDE: { tag: 'CC', color: '#d1286e', dark: '#ff5c9d' },
    ZEUGH: { tag: 'ZG', color: '#1b7f8f', dark: '#3dd9ff' },
    TESTS: { tag: 'TS', color: '#2f8a3c', dark: '#3dff8a' },
    SYSTEM: { tag: 'SY', color: '#7a6a12', dark: '#ffd23d' },
    CODEX: { tag: 'CX', color: '#6a3fb5', dark: '#b79bff' },
    GEMINI: { tag: 'GM', color: '#b5531f', dark: '#ffa36c' },
    CURSOR: { tag: 'CR', color: '#2f5f8a', dark: '#8fc3ff' },
    DEVIN: { tag: 'DV', color: '#1f7a6a', dark: '#6fe0c8' },
  };
  function logLine(l) {
    if (typeof l === 'string') return `<p class="vs-line sys">${inline(l)}</p>`;
    const who = String(l.who || 'CLAUDE').toUpperCase();
    const h = HANDLES[who] || { tag: who.slice(0, 2), color: '#55526a', dark: '#a29fb5' };
    const dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
    return `<p class="vs-line" style="color:${dark ? h.dark : h.color}"><span class="who">${esc(h.tag)}:</span> ${inline(l.say)}</p>`;
  }

  /* ---- loading ---- */
  function loadScript(src) {
    return new Promise((res) => {
      const s = document.createElement('script');
      s.src = src; s.onload = () => res(true); s.onerror = () => res(false);
      document.head.appendChild(s);
    });
  }
  VS.manifest = (ids) => { VS.order = ids.slice(); };
  VS.episode = (ep) => { VS.episodes[ep.id] = ep; };

  /* ---- views ---- */
  function renderIndex() {
    document.title = 'Vibestuck';
    const eps = VS.order.slice().reverse().map((id) => VS.episodes[id]).filter(Boolean);
    const missing = VS.order.filter((id) => !VS.episodes[id]);
    const items = eps.map((ep) => {
      const answered = store.get('sent:' + ep.id, false);
      const badge = ep.ask ? `<span class="vs-badge">${answered ? 'RESPONDIDO' : 'AGUARDA VOCÊ'}</span>` : '';
      return `<a class="vs-ep" href="?ep=${encodeURIComponent(ep.id)}">
        <div class="d">${ep.project ? `<span class="vs-proj">${esc(ep.project)}</span> · ` : ''}${esc(ep.date || '')} · ${ep.pages.length} páginas · ${esc(ep.id)}${ep.agent ? ` · por ${esc(ep.agent)}` : ''}</div>
        <div class="t">${esc(ep.title)}${badge}</div>
        ${ep.tldr ? `<div class="s">${inline(ep.tldr)}</div>` : ''}
      </a>`;
    }).join('');
    app().innerHTML = `<main class="vs-col vs-index">
      <h1>VIBESTUCK</h1>
      <p>Entregas em páginas. Uma ideia por painel. Escolha, anote, copie, cole no chat.</p>
      ${items || '<p class="vs-empty">Nenhum episódio ainda. Silêncio suspeito.</p>'}
      ${missing.length ? `<p class="vs-empty">Não carregou: ${missing.map(esc).join(', ')}</p>` : ''}
    </main>`;
  }

  function pageFromHash(ep) {
    const n = parseInt(location.hash.slice(1), 10);
    return Number.isFinite(n) ? Math.min(Math.max(n, 1), ep.pages.length) : 1;
  }

  function renderPage(ep, n) {
    const pg = ep.pages[n - 1];
    const last = n === ep.pages.length;
    const seen = store.get('seen:' + ep.id, []);
    if (!seen.includes(n)) { seen.push(n); store.set('seen:' + ep.id, seen); }
    const notes = store.get('notes:' + ep.id, {});
    document.title = `${ep.title} · ${n}/${ep.pages.length}`;

    const dots = ep.pages.map((p, i) => {
      const k = i + 1;
      const cls = k === n ? 'on' : seen.includes(k) ? 'seen' : '';
      return `<a class="${cls}" href="#${k}" aria-label="Página ${k}: ${esc(p.cmd)}" title="${esc(p.cmd)}"></a>`;
    }).join('');

    const log = pg.log && pg.log.length ? `<div class="vs-log">
      <button type="button" aria-expanded="${pg.logClosed ? 'false' : 'true'}">${pg.logClosed ? 'Mostrar log' : 'Esconder log'}</button>
      <div class="vs-log-body" ${pg.logClosed ? 'hidden' : ''}>${pg.log.map(logLine).join('')}</div>
    </div>` : '';

    const noteVal = notes[n] || '';
    const note = `<div class="vs-note" ${noteVal ? 'data-has' : ''}>
      <label for="vs-note-ta">NOTA SOBRE ESTA PÁGINA<span class="hint">enter = próxima · shift+enter = nova linha</span></label>
      <textarea id="vs-note-ta" placeholder="discordo / dúvida / gostei / faz X em vez disso...">${esc(noteVal)}</textarea>
    </div>`;

    const next = last
      ? (ep.ask ? renderAsk(ep) : `<nav class="vs-next"><a href="?">&gt; Fim. Voltar ao índice.</a></nav>`)
      : `<nav class="vs-next"><a href="#${n + 1}" rel="next">&gt; <span>${inline(ep.pages[n].cmd)}</span></a></nav>`;

    app().innerHTML = `<main class="vs-col">
      <div class="vs-meta"><span>${ep.project ? `<span class="vs-proj">${esc(ep.project)}</span> · ` : ''}${esc(ep.title)}</span><span>${ep.agent ? `por ${esc(ep.agent)} · ` : ''}${n} / ${ep.pages.length}</span></div>
      <h1 class="vs-cmd">${inline(pg.cmd)}</h1>
      <figure class="vs-panel">${VSArt.render(pg.art)}</figure>
      <section class="vs-text">${(pg.text || []).map(block).join('')}</section>
      ${log}
      ${note}
      ${next}
      <footer class="vs-foot">
        <span><a href="#1">Start over</a> · ${n > 1 ? `<a href="#${n - 1}" rel="prev">Go back</a>` : 'Go back'} · <a href="?">Índice</a></span>
        <span class="vs-dots">${dots}</span>
      </footer>
    </main>`;

    // wiring
    const lb = app().querySelector('.vs-log > button');
    if (lb) lb.addEventListener('click', () => {
      const body = lb.nextElementSibling; body.hidden = !body.hidden;
      lb.setAttribute('aria-expanded', String(!body.hidden));
      lb.textContent = body.hidden ? 'Mostrar log' : 'Esconder log';
    });
    const ta = app().querySelector('.vs-note textarea');
    // Enter = save + next page (Shift+Enter = new line). Esc = leave the box so arrows work again.
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { ta.blur(); return; }
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
      e.preventDefault();
      if (!last) { location.hash = n + 1; return; }
      const first = app().querySelector('.vs-ask input, .vs-ask textarea');
      if (first) first.focus();
    });
    ta.addEventListener('input', () => {
      const all = store.get('notes:' + ep.id, {});
      if (ta.value.trim()) all[n] = ta.value; else delete all[n];
      store.set('notes:' + ep.id, all);
      ta.closest('.vs-note').toggleAttribute('data-has', !!ta.value.trim());
      const st = app().querySelector('.vs-copy .status'); if (st) st.textContent = '';
    });
    if (last && ep.ask) wireAsk(ep);
    window.scrollTo({ top: 0 });
  }

  /* ---- ask panel ---- */
  function questions(ep) {
    const a = ep.ask;
    if (a.questions) return a.questions;
    return [{ id: 'q', q: a.prompt, options: a.options || [], multi: a.multi }];
  }
  function renderAsk(ep) {
    const saved = store.get('ask:' + ep.id, {});
    const qs = questions(ep).map((q, qi) => {
      const type = q.multi ? 'checkbox' : 'radio';
      const opts = (q.options || []).map((o, oi) => {
        const key = o.key || String.fromCharCode(65 + oi);
        const checked = (saved[q.id || qi] || []).includes(key) ? 'checked' : '';
        return `<label class="vs-opt"><input type="${type}" name="q${qi}" value="${esc(key)}" ${checked}>
          <span><span class="k">${esc(key)})</span> ${inline(o.label)}${o.hint ? `<small>${inline(o.hint)}</small>` : ''}</span></label>`;
      }).join('');
      return `<fieldset class="vs-q" data-qi="${qi}"><legend>${inline(q.q)}${q.multi ? ' <small>(várias)</small>' : ''}</legend>${opts}</fieldset>`;
    }).join('');
    return `<section class="vs-ask" aria-label="Sua resposta">
      <h3>${esc(ep.ask.title || 'AGUARDANDO SEU COMANDO')}</h3>
      ${qs}
      <label for="vs-free"><b>Comando livre</b> <small>(opcional)</small></label>
      <textarea id="vs-free" placeholder="${esc(ep.ask.freeHint || 'qualquer outra coisa que eu deva saber')}">${esc(saved.free || '')}</textarea>
      <div class="vs-copy"><button type="button">COPIAR RESPOSTA</button><span class="status" role="status"></span></div>
      <div class="vs-out" hidden><textarea readonly aria-label="Resposta para colar no chat"></textarea></div>
    </section>`;
  }

  function collect(ep) {
    const root = app().querySelector('.vs-ask');
    const qs = questions(ep);
    const ans = {};
    const lines = [`[vibestuck ${ep.id}${ep.project ? ' @' + ep.project : ''}] ${ep.title}`];
    qs.forEach((q, qi) => {
      const picked = [...root.querySelectorAll(`fieldset[data-qi="${qi}"] input:checked`)].map((i) => i.value);
      ans[q.id || qi] = picked;
      const labels = picked.map((k) => {
        const o = (q.options || []).find((o, oi) => (o.key || String.fromCharCode(65 + oi)) === k);
        return `${k}) ${o ? o.label : ''}`;
      });
      const qid = q.id ? q.id : `q${qi + 1}`;
      lines.push(`${qid}: ${labels.length ? labels.join(' + ') : '(sem escolha)'}`);
    });
    const free = root.querySelector('#vs-free').value.trim();
    ans.free = free;
    const notes = store.get('notes:' + ep.id, {});
    // read live note on this page too
    const liveNote = app().querySelector('.vs-note textarea');
    if (liveNote && liveNote.value.trim()) notes[ep.pages.length] = liveNote.value;
    const nk = Object.keys(notes).map(Number).sort((a, b) => a - b);
    if (nk.length) {
      lines.push('notas:');
      nk.forEach((k) => lines.push(`- p${k} (${ep.pages[k - 1] ? ep.pages[k - 1].cmd : '?'}): ${notes[k].trim().replace(/\n+/g, ' / ')}`));
    }
    if (free) { lines.push('comando:'); lines.push(free); }
    return { ans, text: lines.join('\n') };
  }

  function wireAsk(ep) {
    const root = app().querySelector('.vs-ask');
    const persist = () => store.set('ask:' + ep.id, collect(ep).ans);
    root.addEventListener('change', persist);
    root.querySelector('#vs-free').addEventListener('input', persist);
    root.querySelector('.vs-copy button').addEventListener('click', async () => {
      const { text } = collect(ep);
      const out = root.querySelector('.vs-out'); const ta = out.querySelector('textarea');
      out.hidden = false; ta.value = text;
      const st = root.querySelector('.status');
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {
        ta.select(); try { ok = document.execCommand('copy'); } catch { ok = false; }
      }
      st.textContent = ok ? 'Copiado. Cola no chat.' : 'Não deu pra copiar sozinho. Seleciona o texto abaixo.';
      store.set('sent:' + ep.id, true);
    });
  }

  /* ---- router ---- */
  function route() {
    const id = new URLSearchParams(location.search).get('ep');
    if (!id) return renderIndex();
    const ep = VS.episodes[id];
    if (!ep) {
      app().innerHTML = `<main class="vs-col"><h1 class="vs-cmd">&gt; Procurar episódio "${esc(id)}".</h1><p class="vs-text">Não existe. Ou existe e não foi registrado em <code>episodes/manifest.js</code>. <a href="?">Voltar ao índice.</a></p></main>`;
      return;
    }
    renderPage(ep, pageFromHash(ep));
  }

  function keys(e) {
    if (e.target.closest('textarea, input, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const id = new URLSearchParams(location.search).get('ep');
    const ep = id && VS.episodes[id];
    if (!ep) return;
    const n = pageFromHash(ep);
    if ((e.key === 'ArrowRight' || e.key === 'l') && n < ep.pages.length) location.hash = n + 1;
    if ((e.key === 'ArrowLeft' || e.key === 'h') && n > 1) location.hash = n - 1;
  }

  function theme() {
    const btn = document.getElementById('vs-theme');
    const apply = (t) => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; };
    apply(store.get('theme', null));
    btn.addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme
        || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const nxt = cur === 'dark' ? 'light' : 'dark';
      apply(nxt); store.set('theme', nxt); route();
    });
  }

  function textSize() {
    const sizes = [15, 16, 17, 18, 19, 20, 22];
    // Snap any saved size (including ones from older versions) to the nearest available step.
    const saved = Number(store.get('fs', 17)) || 17;
    let i = sizes.reduce((best, s, k) => (Math.abs(s - saved) < Math.abs(sizes[best] - saved) ? k : best), 2);
    const apply = () => { document.documentElement.style.setProperty('--fs', sizes[i] + 'px'); store.set('fs', sizes[i]); };
    apply();
    document.getElementById('vs-smaller').addEventListener('click', () => { i = Math.max(0, i - 1); apply(); });
    document.getElementById('vs-bigger').addEventListener('click', () => { i = Math.min(sizes.length - 1, i + 1); apply(); });
  }

  async function boot() {
    theme();
    textSize();
    const ok = (await loadScript('episodes/manifest.js')) || (await loadScript('episodes/manifest.example.js'));
    if (!ok) { app().innerHTML = '<main class="vs-col"><p>episodes/manifest.js sumiu.</p></main>'; return; }
    await Promise.all(VS.order.map((id) => loadScript(`episodes/${id}.js`)));
    window.addEventListener('hashchange', route);
    window.addEventListener('keydown', keys);
    route();
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
