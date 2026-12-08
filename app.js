/* DrillBit UI: dashboard, problem workspace, runtimes, spaced review. Data and test running live in harness.js. */
(function () {
  'use strict';
  const P = window.Practice, LANGS = P.LANGS, $ = s => document.querySelector(s);
  const app = $('#app');
  const CDN = {
    ts: 'https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/typescript.js',
    pyodide: 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/',
    sqljs: 'https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/',
  };
  const DAY = 86400000, INTERVALS = [0, 1, 3, 7, 14, 30];   // Leitner boxes 0..5, in days
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const show = v => (v === undefined ? '—' : esc(JSON.stringify(v)));
  const today = (d = new Date()) => d.toLocaleDateString('en-CA');   // local YYYY-MM-DD, so days turn over at local midnight

  // ---------- storage ----------
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked: keep working in memory */ } };
  const progress = obj(load('clp.progress', {})) || {};
  const activity = obj(load('clp.activity', {})) || {};
  const isLang = l => typeof l === 'string' && Object.hasOwn(LANGS, l);   // not `LANGS[l]`: "constructor" is truthy too
  let lang = isLang(load('clp.lang', 'python')) ? load('clp.lang', 'python') : 'python';
  const keyOf = (l, id) => `${l}:${id}`;
  const stateOf = (l, id) => progress[keyOf(l, id)];
  const isDue = st => !!(st && st.box && st.due <= Date.now());
  const statusOf = (l, id) => { const s = stateOf(l, id); return !s ? 'new' : isDue(s) ? 'due' : s.solved ? 'solved' : 'tried'; };
  const bump = () => { activity[today()] = (activity[today()] || 0) + 1; save('clp.activity', activity); };
  function touch(l, id, patch) {
    const k = keyOf(l, id);
    progress[k] = { box: 0, due: 0, solved: false, attempts: 0, ...progress[k], ...patch, last: Date.now() };
    save('clp.progress', progress);
    save('clp.last', { lang: l, id });
  }

  const byId = new Map(P.problems.map(p => [p.id, p]));
  // Progress keys whose problem still exists (catalog items can disappear when the catalog is regenerated).
  const splitKey = k => [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
  const liveKey = k => { const [l, id] = splitKey(k), p = byId.get(id); return isLang(l) && !!p && P.langsOf(p).includes(l); };
  const kindOf = p => (p.kind === 'concept' ? 'concept' : p.catalog ? 'mine' : p.topic === 'Debugging' ? 'debug' : 'coding');
  const runnable = (p, l) => !!LANGS[l].runner && p.kind !== 'concept' && !!(p.checks || (p.tests && p.tests.length));

  // ---------- runtimes (lazy, from CDN on first use) ----------
  const loadScript = src => new Promise((ok, bad) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => bad(new Error('Could not load ' + src + ' (offline?)'));
    document.head.appendChild(s);
  });
  const once = f => { let p; return () => (p = p || f().catch(e => { p = null; throw e; })); };
  const loadTS = once(() => (window.ts ? Promise.resolve() : loadScript(CDN.ts)));
  const loadPy = once(async () => { await loadScript(CDN.pyodide + 'pyodide.js'); return window.loadPyodide({ indexURL: CDN.pyodide }); });
  const loadSQL = once(async () => { await loadScript(CDN.sqljs + 'sql-wasm.js'); return window.initSqlJs({ locateFile: f => CDN.sqljs + f }); });
  const LOADING = { ts: 'Loading the TypeScript compiler (first run only)…', python: 'Loading Python (Pyodide, about 10 MB, first run only)…', sql: 'Loading SQLite (first run only)…' };

  async function runCode(p, l, code, tests, setStatus) {
    const q = tests ? { ...p, tests, checks: null } : p;
    const r = LANGS[l].runner;
    if (r === 'js') return P.runJS(q, code, l);
    if (r === 'ts') { if (!window.ts) setStatus(LOADING.ts); await loadTS(); return P.runJS(q, code, l); }
    if (r === 'python') {
      setStatus(LOADING.python);
      const py = await loadPy(), out = [], err = [];
      setStatus('Running…');
      py.setStdout({ batched: s => out.push(s) });
      py.setStderr({ batched: s => err.push(s) });
      const g = py.globals.get('dict')();     // fresh namespace per run
      try { await py.runPythonAsync(P.pythonDriver(q, code), { globals: g }); }
      catch (e) { err.push(String(e.message || e).trim().split('\n').slice(-8).join('\n')); }
      finally { g.destroy(); }
      return P.pythonResults(q, out.join('\n'), err.join('\n'));
    }
    if (r === 'sql') {
      setStatus(LOADING.sql);
      const SQL = await loadSQL();
      const results = p.tests.map(t => {
        const db = new SQL.Database();
        try {
          db.exec(t.setup);
          const stmt = db.prepare(code.trim().replace(/;\s*$/, ''));
          const columns = stmt.getColumnNames(), rows = [];
          while (stmt.step()) rows.push(stmt.get());
          stmt.free();
          return P.sqlResult(p, t, columns, rows);
        } catch (e) { return P.sqlResult(p, t, [], [], String(e.message || e)); }
        finally { db.close(); }
      });
      return { results, logs: [] };
    }
    throw new Error(`${LANGS[l].label} runs on your machine: compare with the reference and grade yourself.`);
  }

  // ---------- timer + mock interview ----------
  let timer = load('clp.timer', null), mock = load('clp.mock', null);
  // Markup is rebuilt only when the timer starts/stops; each second just the clock text changes (keeps focus on Stop).
  function renderTimer() {
    const el = $('#timer');
    el.className = 'timer';
    el.innerHTML = !timer
      ? `<label class="muted" for="tsel">Timer</label><select id="tsel" data-act="timer"><option value="">off</option><option>15</option><option>25</option><option>40</option></select>`
      : `${mock ? '<span class="muted">Mock interview</span>' : ''}<span class="clock" role="timer"></span><button class="btn" data-act="stop-timer">${mock ? 'End interview' : 'Stop'}</button>`;
    tick();
  }
  function tick() {
    const c = $('#timer .clock');
    if (!timer || !c) return;
    const left = Math.max(0, timer.end - Date.now());
    c.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
    $('#timer').classList.toggle('done', !left);
    if (!left && mock) { const was = mock; mock = null; save('clp.mock', null); unlock(was); renderTimer(); }
  }
  const mockLocked = (l, id) => !!(mock && mock.lang === l && mock.id === id && timer && timer.end > Date.now());
  // Interview over: reveal hints and the reference button in place, keeping the editor, caret and results.
  function unlock(m) {
    if (!current || current.lang !== m.lang || current.p.id !== m.id) return;
    const note = $('#locked'), btn = $('[data-act=solution]');
    if (note) note.outerHTML = hintsHtml(current.p);
    if (btn) btn.disabled = false;
    const sc = $('[data-act=scaffold]');
    if (sc) sc.disabled = false;
  }
  setInterval(tick, 1000);
  function startTimer(min) { timer = min ? { end: Date.now() + min * 60000 } : null; save('clp.timer', timer); renderTimer(); }

  // ---------- nav ----------
  // The header has the three sections, then a bar that belongs to the current one: the dashboard shows what is due,
  // code practice shows the languages, and the Learning Center (learn.js) passes its own topic or study-tool bar.
  function renderNav(view, bar) {
    $('#nav').innerHTML = [['dash', '#/', 'Dashboard'], ['ws', `#/${lang}`, 'Code'], ['learn', '#/learn', 'Learn']]
      .map(([v, href, t]) => `<a href="${href}" class="${view === v ? 'on' : ''}"${view === v ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    document.body.dataset.view = view;
    $('#ctx').innerHTML = bar !== undefined ? bar : view === 'ws' ? langBar() : dashBar();
  }
  const badge = n => (n ? ` <span class="badge" title="${n} due">${n}</span>` : '');
  const langBar = () => Object.entries(LANGS).map(([k, v]) =>
    `<a href="#/${k}" class="${k === lang ? 'on' : ''}">${v.label}${badge(P.forLang(k).filter(p => isDue(stateOf(k, p.id))).length)}</a>`).join('');
  function dashBar() {
    const due = Object.entries(progress).filter(([k, s]) => obj(s) && liveKey(k) && isDue(s)).sort((a, b) => a[1].due - b[1].due);
    const study = window.Learn ? window.Learn.dueNow() : 0, n = streak(), first = due.length && splitKey(due[0][0]);
    return `<span class="chip">${n} day streak</span>
      <a class="chip" href="${first ? `#/${first[0]}/${encodeURIComponent(first[1])}` : `#/${lang}`}">${due.length} code review${due.length === 1 ? '' : 's'} due</a>
      <a class="chip" href="#/learn">${study} study question${study === 1 ? '' : 's'} due</a>`;
  }

  // ---------- dashboard ----------
  function streak() {
    let n = 0, d = new Date();
    if (!activity[today(d)]) d = new Date(d - DAY);
    while (activity[today(d)]) { n++; d = new Date(d - DAY); }
    return n;
  }
  function dashboard() {
    renderNav('dash');
    const entries = Object.entries(progress).filter(([k, s]) => obj(s) && liveKey(k));
    const due = entries.filter(([, s]) => isDue(s)).sort((a, b) => a[1].due - b[1].due);
    const solved = entries.filter(([, s]) => s.solved).length;
    const last = obj(load('clp.last', null));
    const lastP = last && isLang(last.lang) && byId.get(last.id);
    const bits = Object.entries(LANGS).map(([k, v]) => {
      const all = P.forLang(k), done = all.filter(p => (stateOf(k, p.id) || {}).solved).length;
      const d = all.filter(p => isDue(stateOf(k, p.id))).length;
      return `<a class="bit-row" href="#/${k}"><b>${v.label}</b><span class="bit" role="img" aria-label="${done} of ${all.length} solved"><i style="width:${all.length ? (100 * done / all.length).toFixed(1) : 0}%"></i></span><small>${done} / ${all.length} solved${d ? `, ${d} due` : ''}</small></a>`;
    }).join('');
    const topics = new Map();
    for (const p of P.forLang(lang)) {
      const name = p.catalog ? 'From your code' : p.topic, t = topics.get(name) || [0, 0];
      t[1]++; if ((stateOf(lang, p.id) || {}).solved) t[0]++;
      topics.set(name, t);
    }
    const mastery = [...topics].map(([t, [d, n]]) => `<div><span>${esc(t)}</span><span class="meter"><i style="width:${(100 * d / n).toFixed(0)}%"></i></span><small class="muted">${d}/${n}</small></div>`).join('');
    const cells = [], start = new Date(Date.now() - (7 * 26 - 1 + new Date().getDay()) * DAY);
    for (let d = start; d <= new Date(); d = new Date(+d + DAY)) {
      const n = activity[today(d)] || 0;
      cells.push(`<i data-l="${n ? Math.min(3, Math.ceil(n / 4)) : 0}" title="${today(d)}: ${n} action${n === 1 ? '' : 's'}"></i>`);
    }
    const queue = due.slice(0, 10).map(([k, s]) => {
      const [l, id] = splitKey(k);
      return `<li><a href="#/${l}/${encodeURIComponent(id)}">${esc(byId.get(id).title)}</a><small class="muted">${LANGS[l].label}, box ${s.box}</small></li>`;
    }).join('');
    const first = due.length && splitKey(due[0][0]);
    app.innerHTML = `<main class="dash">
      <div class="hero">
        <div><h1>${due.length ? `${due.length} problem${due.length === 1 ? '' : 's'} due for review` : solved ? 'Nothing due. Pick something new.' : 'Pick a language and start drilling.'}</h1>
        <p>${lastP ? `Last time: <a href="#/${last.lang}/${encodeURIComponent(last.id)}">${esc(lastP.title)}</a> in ${LANGS[last.lang].label}.` : 'Problems you grade come back on a schedule: tomorrow, then in 3, 7, 14 and 30 days.'}</p></div>
        <div class="actions">
          ${first ? `<a class="btn primary" href="#/${first[0]}/${encodeURIComponent(first[1])}">Start reviews</a>` : ''}
          <label class="muted" for="dlang" style="align-self:center">Language</label>
          <select id="dlang" data-act="dash-lang">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
          <button class="btn" data-act="random">Random problem</button>
          <button class="btn" data-act="mock">Mock interview (40 min)</button>
        </div>
      </div>
      <div class="stats">
        <div>${solved}<span>problems solved</span></div>
        <div>${streak()}<span>day streak</span></div>
        <div>${due.length}<span>due today</span></div>
        <div>${P.problems.length}<span>problems and cards in the library</span></div>
      </div>
      <section class="block"><h2>Progress by language</h2><div class="bits">${bits}</div></section>
      <div class="cols">
        <section class="block"><h2>Review queue</h2>${queue ? `<ul class="list">${queue}</ul>` : '<p class="muted">Empty. Grade a problem after solving it and it comes back here when it is due.</p>'}</section>
        <section class="block"><h2>${LANGS[lang].label} topics</h2><div class="mastery">${mastery}</div></section>
      </div>
      <section class="block"><h2>Activity, last 26 weeks</h2><div class="heat">${cells.join('')}</div></section>
    </main>`;
  }

  // ---------- workspace ----------
  const filters = load('clp.filters', { q: '', diff: '', topic: '', status: '', kind: '' });
  const session = { base: new Map(), passed: new Set(), busy: false };
  let current = null;   // { p, lang }

  function listHtml() {
    const all = P.forLang(lang);
    const q = filters.q.toLowerCase();
    const shown = all.filter(p => (!q || (p.title + ' ' + p.topic).toLowerCase().includes(q)) &&
      (!filters.diff || p.difficulty === filters.diff) && (!filters.topic || p.topic === filters.topic) &&
      (!filters.status || statusOf(lang, p.id) === filters.status) && (!filters.kind || kindOf(p) === filters.kind));
    const topics = [...new Set(all.map(p => p.topic))];
    const opt = (name, vals, label) => `<select data-filter="${name}" aria-label="${label}"><option value="">${label}</option>${vals.map(([v, t]) => `<option value="${esc(v)}" ${filters[name] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    return `<div class="filters">
        <input type="search" data-filter="q" placeholder="Search ${all.length} items" value="${esc(filters.q)}" aria-label="Search problems">
        ${opt('diff', ['Easy', 'Medium', 'Hard'].map(x => [x, x]), 'Any difficulty')}
        ${opt('status', [['new', 'New'], ['due', 'Due'], ['tried', 'Tried'], ['solved', 'Solved']], 'Any status')}
        ${opt('kind', [['coding', 'Coding'], ['concept', 'Concept cards'], ['debug', 'Fix the bug'], ['mine', 'From your code']].filter(([k]) => all.some(p => kindOf(p) === k)), 'Any kind')}
        ${opt('topic', topics.map(t => [t, t]), 'Any topic')}
      </div>
      <div class="count">${shown.length} shown</div>
      <div class="plist">${shown.map(p => `<a href="#/${lang}/${encodeURIComponent(p.id)}" class="${current && current.p.id === p.id ? 'on' : ''}"><span class="dot ${statusOf(lang, p.id)}" title="${statusOf(lang, p.id)}"></span>${esc(p.title)}<small>${esc(p.topic)}${p.difficulty ? `, <span class="diff-${p.difficulty}">${p.difficulty}</span>` : ''}</small></a>`).join('')}</div>`;
  }

  function workspace(l, id) {
    lang = l; save('clp.lang', l);
    renderNav('ws');
    const p = id ? byId.get(id) : null;
    if (p) session.base.delete(keyOf(l, p.id));   // a new visit gets a new grade
    current = p && P.langsOf(p).includes(l) ? { p, lang: l } : null;
    app.innerHTML = `<main class="ws"><aside class="pane" id="list">${listHtml()}</aside>${current ? problemHtml() : `<section class="pane empty"><h2>${LANGS[l].label}</h2><p>Choose a problem on the left, or <button class="btn" data-act="random">open a random one</button>.</p></section><section></section>`}</main>`;
    if (current) { wireEditor(); const on = $('.plist a.on'); if (on) on.scrollIntoView({ block: 'nearest' }); }
  }

  const hintsHtml = p => (p.hints || []).map((h, i) => `<details><summary>Hint ${i + 1}</summary><div>${h}</div></details>`).join('');

  function problemHtml() {
    const { p, lang: l } = current, st = stateOf(l, p.id), locked = mockLocked(l, p.id);
    const concept = p.kind === 'concept';
    const hints = hintsHtml(p);
    const tasks = p.tasks ? `<h3 style="margin-top:18px">Your solution should</h3><div class="tasks">${p.tasks.map(t => `<label><input type="checkbox"> <span>${esc(t)}</span></label>`).join('')}</div>` : '';
    const meta = [p.difficulty && `<span class="diff-${p.difficulty}">${p.difficulty}</span>`, esc(p.topic), LANGS[l].label,
      !st ? 'new' : st.box ? `box ${st.box}, next review ${today(new Date(st.due))}` : 'not graded yet'].filter(Boolean).map(x => `<span>${x}</span>`).join('');
    const desc = `<section class="pane desc"><h1>${esc(p.title)}</h1><div class="tags">${meta}</div>
      ${concept ? '' : p.description}${concept && p.description !== p.title ? p.description : ''}
      ${locked ? '<p class="muted" id="locked">Mock interview: hints and the reference unlock when the timer ends.</p>' : hints}
      ${tasks}
      <div id="reveal"></div></section>`;
    const canRun = runnable(p, l);
    const fresh = canRun && p.gen && ['javascript', 'typescript', 'python'].includes(l);
    const editor = `<section class="edit">
      <div class="toolbar">
        ${canRun ? '<button class="btn primary" data-act="run" title="Ctrl+Enter">Run tests</button>' : ''}
        ${fresh ? '<button class="btn" data-act="fresh" title="Five new random inputs, answers from the verified reference">Fresh tests</button>' : ''}
        ${!concept && P.scaffold(p, l) ? `<button class="btn" data-act="scaffold" ${locked ? 'disabled' : ''} title="Load the reference with one line left for you to write">Scaffold</button>` : ''}
        <button class="btn" data-act="reset">Reset code</button>
        <button class="btn" data-act="solution" ${locked ? 'disabled' : ''}>${concept ? 'Show answer' : 'Show reference'}</button>
        <span class="status" id="status" aria-live="polite">${canRun ? 'Ctrl+Enter runs the tests' : concept ? 'Answer in your own words, then compare' : 'Self-review: compare with the reference'}</span>
      </div>
      <textarea class="editor" id="code" spellcheck="false" aria-label="${concept ? 'Your answer' : 'Code editor'}">${esc(load(`clp.code.${l}.${p.id}`, null) ?? (concept ? '' : P.starter(p, l)))}</textarea>
      <div class="results" id="results"><p class="muted">${canRun ? 'Results appear here.' : 'Write your answer above. When you are done, open the reference and grade yourself below.'}</p></div>
      <div class="grade"><span>How did it go?</span>
        <button class="btn" data-grade="again">Again</button><button class="btn" data-grade="hard">Hard</button>
        <button class="btn" data-grade="good">Good</button><button class="btn" data-grade="easy">Easy</button>
      </div></section>`;
    return desc + editor;
  }

  function wireEditor() {
    const ta = $('#code'), { p, lang: l } = current;
    const unit = l === 'go' ? '\t' : ['javascript', 'typescript'].includes(l) ? '  ' : '    ';
    let t;
    ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => save(`clp.code.${l}.${p.id}`, ta.value), 300); });
    // execCommand keeps the browser's undo history; setRangeText is the fallback where it is unsupported.
    const insert = (text, a, b) => {
      ta.setSelectionRange(a, b);
      if (!document.execCommand('insertText', false, text)) { ta.setRangeText(text, a, b, 'end'); ta.dispatchEvent(new Event('input')); }
    };
    let escaped = false;   // Escape, then Tab, moves focus out of the editor (no keyboard trap)
    ta.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'Escape') { escaped = true; $('#status').textContent = 'Press Tab to leave the editor.'; return; }
      const leave = escaped; escaped = false;
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); act('run'); return; }
      const { selectionStart: a, selectionEnd: b, value: v } = ta;
      if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !leave) {
        e.preventDefault();
        const ls = v.lastIndexOf('\n', a - 1) + 1;
        if (!e.shiftKey) insert(unit, a, b);
        else if (v.startsWith(unit, ls)) { insert('', ls, ls + unit.length); ta.setSelectionRange(Math.max(ls, a - unit.length), Math.max(ls, a - unit.length)); }
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const line = v.slice(v.lastIndexOf('\n', a - 1) + 1, a);
        insert('\n' + line.match(/^\s*/)[0] + (/[:{[(]\s*$/.test(line) ? unit : ''), a, b);
      }
    });
  }

  function renderResults(res, title) {
    const { results, logs } = res;
    const passed = results.filter(r => r.pass).length, all = passed === results.length && results.length > 0;
    const rows = results.map(r => `<div class="res ${r.pass ? 'pass' : 'fail'}">
        <div>${r.pass ? 'Pass' : 'Fail'}: <code>${esc(r.input)}</code></div>
        ${r.pass ? '' : `${'expected' in r ? `<div>expected <code>${show(r.expected)}</code></div><div>got <code>${show(r.got)}</code></div>` : ''}${r.error ? `<div class="muted">${esc(r.error)}</div>` : ''}`}
      </div>`).join('');
    $('#results').innerHTML = `<div class="summary ${all ? 'pass' : 'fail'}">${title}: ${passed} / ${results.length} passed</div>${rows}${logs && logs.length ? `<h3 style="margin-top:12px">Console output</h3><pre>${esc(logs.join('\n'))}</pre>` : ''}`;
    return all;
  }

  async function act(what, el) {
    const setStatus = s => { const x = $('#status'); if (x) x.textContent = s; };
    if (what === 'run' || what === 'fresh') {
      if (!current || !runnable(current.p, current.lang) || session.busy) return;
      const { p, lang: l } = current, code = $('#code').value;
      save(`clp.code.${l}.${p.id}`, code);
      setStatus(what === 'fresh' ? 'Generating fresh inputs…' : 'Running…');
      session.busy = true;   // one run at a time: Pyodide's stdout is shared
      document.querySelectorAll('[data-act=run],[data-act=fresh]').forEach(b => { b.disabled = true; });
      try {
        const tests = what === 'fresh' ? await P.freshTests(p, 5) : null;
        const res = await runCode(p, l, code, tests, setStatus);
        if (!current || current.p !== p) return;
        const all = renderResults(res, what === 'fresh' ? 'Fresh tests' : 'Tests');
        const st = stateOf(l, p.id) || {}, peeked = (st.peekedAt || 0) > (st.gradedAt || 0);
        if (all && !peeked) session.passed.add(keyOf(l, p.id));
        touch(l, p.id, { attempts: (st.attempts || 0) + 1, solved: st.solved || (all && !peeked) });
        bump();
        setStatus(all ? 'All passed. Grade yourself below to schedule the next review.' : 'Some tests failed.');
        refreshList();
      } catch (e) {
        setStatus('');
        const r = $('#results');
        if (r) r.innerHTML = `<div class="summary fail">Could not run</div><pre>${esc(e.message || e)}</pre>`;
      } finally {
        session.busy = false;
        document.querySelectorAll('[data-act=run],[data-act=fresh]').forEach(b => { b.disabled = false; });
      }
    } else if (what === 'reset') {
      if (!current || !confirm('Replace your code with the starter code?')) return;
      localStorage.removeItem(`clp.code.${current.lang}.${current.p.id}`);
      $('#code').value = current.p.kind === 'concept' ? '' : P.starter(current.p, current.lang);
    } else if (what === 'scaffold') {
      if (!current || mockLocked(current.lang, current.p.id)) return;
      const { p, lang: l } = current, s = P.scaffold(p, l), ta = $('#code');
      if (!s) return;
      const edited = ta.value.trim() && ![P.starter(p, l), s.code].some(x => x.trim() === ta.value.trim());
      if (edited && !confirm('Replace your code with the scaffold?')) return;
      ta.value = s.code;
      save(`clp.code.${l}.${p.id}`, s.code);
      touch(l, p.id, { peekedAt: Date.now() });   // most of the answer is visible: same as opening the reference
      const lines = s.code.split('\n'), start = lines.slice(0, s.line - 1).join('\n').length + (s.line > 1 ? 1 : 0);
      ta.focus();
      ta.setSelectionRange(start, start + lines[s.line - 1].length);   // select the marked line
      setStatus(p.topic === 'Debugging' ? `The bug is on line ${s.line + 1}, under the FIX comment.`
        : `Write line ${s.line}: it starts with "${s.hint}". A scaffold keeps this problem in its review box.`);
    } else if (what === 'solution') {
      if (!current || mockLocked(current.lang, current.p.id)) return;
      const { p, lang: l } = current;
      touch(l, p.id, { peekedAt: Date.now() });
      const sol = P.solutionFor(p, l);
      $('#reveal').innerHTML = p.kind === 'concept'
        ? `<h3 style="margin-top:18px">Answer</h3><div>${p.answer}</div>`
        : `<h3 style="margin-top:18px">Reference</h3>${sol && sol.note ? `<p class="muted">${esc(sol.note)}</p>` : ''}<pre>${esc(sol ? sol.code : 'No reference for this language.')}</pre>${p.approach ? `<h3>Approach</h3><div>${p.approach}</div>` : ''}<p class="muted">Looking at the reference keeps this problem in its current review box.</p>`;
      $('#reveal').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (what === 'random') {
      const all = P.forLang(lang), fresh = all.filter(p => p.kind !== 'concept' && statusOf(lang, p.id) !== 'solved');
      const pool = fresh.length ? fresh : all;
      if (pool.length) location.hash = `#/${lang}/${encodeURIComponent(pool[Math.floor(Math.random() * pool.length)].id)}`;
    } else if (what === 'mock') {
      const pool = P.forLang(lang).filter(p => p.kind !== 'concept' && !p.catalog && p.difficulty === 'Medium' && statusOf(lang, p.id) !== 'solved');
      const p = pool[Math.floor(Math.random() * pool.length)] || P.forLang(lang).find(x => x.kind !== 'concept');
      if (!p) return;
      mock = { lang, id: p.id }; save('clp.mock', mock);
      startTimer(40);
      location.hash = `#/${lang}/${encodeURIComponent(p.id)}`;
    } else if (what === 'stop-timer') {
      const wasMock = mock;
      mock = null; save('clp.mock', null); startTimer(0);
      if (wasMock) unlock(wasMock);
    } else if (what === 'timer') startTimer(Number(el.value));
    else if (what === 'dash-lang' && isLang(el.value)) { lang = el.value; save('clp.lang', lang); dashboard(); }
  }

  // One grade per visit: clicking again replaces it (computed from the state before the first grade), never stacks.
  function grade(q) {
    if (!current) return;
    const { p, lang: l } = current, k = keyOf(l, p.id);
    if (!session.base.has(k)) session.base.set(k, { box: 0, solved: false, gradedAt: 0, ...stateOf(l, p.id) });
    const base = session.base.get(k), now = stateOf(l, p.id) || {};
    const peeked = (now.peekedAt || 0) > (base.gradedAt || 0);   // reference opened since the last graded visit
    let box = q === 'again' ? 1 : q === 'hard' ? Math.max(1, base.box) : Math.min(5, base.box + (q === 'easy' ? 2 : 1));
    if (q !== 'again' && peeked) box = Math.min(box, Math.max(1, base.box));   // peeking blocks promotion
    touch(l, p.id, { box, due: Date.now() + INTERVALS[box] * DAY, gradedAt: Date.now(),
      solved: base.solved || session.passed.has(k) || (!peeked && (q === 'good' || q === 'easy')) });
    bump();
    const s = $('#status');
    if (s) s.textContent = `Saved. Next review ${box === 1 ? 'tomorrow' : `in ${INTERVALS[box]} days`}.`;
    refreshList();
  }

  function refreshList() { const el = $('#list'); if (el) { const top = el.scrollTop; el.innerHTML = listHtml(); el.scrollTop = top; } }

  // ---------- events + routing ----------
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]'), g = e.target.closest('[data-grade]');
    if (a && a.tagName === 'BUTTON') act(a.dataset.act, a);
    if (g) grade(g.dataset.grade);
  });
  document.addEventListener('change', e => {
    const f = e.target.dataset.filter, a = e.target.dataset.act;
    if (f && f !== 'q') { filters[f] = e.target.value; save('clp.filters', filters); refreshList(); }
    if (a) act(a, e.target);
  });
  document.addEventListener('input', e => {
    if (e.target.dataset.filter === 'q' && !e.isComposing) {
      filters.q = e.target.value; save('clp.filters', filters);
      const el = $('#list'), pos = e.target.selectionStart;
      refreshList();
      const box = el.querySelector('[data-filter="q"]'); box.focus(); box.setSelectionRange(pos, pos);
    }
  });

  function route() {
    let parts = [];
    try { parts = location.hash.replace(/^#\/?/, '#/').split('/').map(decodeURIComponent); } catch { /* malformed %-escape */ }
    const [, l, id] = parts;
    if (l === 'learn' && window.Learn) window.Learn.view(parts.slice(2), { app: $('#app'), nav: renderNav, bump });
    else if (isLang(l)) workspace(l, id || null);
    else dashboard();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  renderTimer();
  route();
})();
