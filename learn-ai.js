/* AI helpers for the Learning Center: plan a topic, write questions, write answer variations and find images.
   Nothing generated is added until it has passed every check and you have accepted it:
     format check → blind solve 1 → blind solve 2 (verifier model) → fact-check audit.
   The blind solves see the question with shuffled choices and no answer key, each in a fresh context: an answer counts
   as verified only when both pick the key with confidence and the audit accepts it. Images come from Wikimedia Commons
   and pass a vision check before they can be attached.
   Runs only when you press a button, with your own Claude API key (official SDK, loaded from jsDelivr) or a local Ollama.
   The pipeline functions take an `ask` function, so scripts/verify.mjs tests them with a scripted fake model. */
(function (root) {
  'use strict';
  const Learn = root.Learn;
  const SDK = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.18.0/+esm';
  const L = 'ABCDEF';
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- structured-output schemas (every object closed, as structured outputs require) ----------
  const obj = props => ({ type: 'object', properties: props, required: Object.keys(props), additionalProperties: false });
  const str = { type: 'string' }, list = items => ({ type: 'array', items });
  const SCHEMA = {
    outline: obj({ title: str, description: str, tags: list(str), sources: list(str), areas: list(obj({ name: str, focus: str })) }),
    questions: obj({ questions: list(obj({ q: str, correct: str, wrong: list(str), why: str, source: str, hint: str })) }),
    // Reasoning first: structured output is written in property order, so the model thinks before it commits.
    solve: obj({ reasoning: str, letter: { type: 'string', enum: [...L] }, confidence: { type: 'string', enum: ['high', 'medium', 'low'] } }),
    audit: obj({ problems: list(str), verdict: { type: 'string', enum: ['accept', 'reject'] } }),
    queries: obj({ queries: list(str) }),
    image: obj({ relevant: { type: 'boolean' }, accurate: { type: 'boolean' }, misleading: { type: 'boolean' }, notes: str }),
    ping: obj({ ok: { type: 'boolean' } }),
  };

  // ---------- prompts ----------
  const today = () => new Date().toISOString().slice(0, 10);
  const WRITER = () => `You write multiple-choice questions for exam preparation. Today is ${today()}.
Accuracy matters more than anything else: use only facts you are certain of and that are current; leave out anything uncertain, disputed or recently changed.
Each question has exactly one correct answer ("correct") and three plausible distractors ("wrong") that are clearly wrong to someone who knows the material.
Never use "all of the above", "none of the above", or choices that refer to other choices. Make the correct answer similar in length and style to the distractors.
When the subject has an official exam with official study material (a question pool, handbook, study guide, test standard or regulation), base every question on that material and test only what it covers.
"why" explains in one or two sentences why the answer is right. "source" names the official or primary source (handbook and chapter, regulation section, standard), or is empty when there is none.
"hint" tells the learner where to look or what concept to recall (for example the handbook chapter or rule that covers it) without stating, implying or narrowing down the answer.`;
  const SOLVER = 'You are taking an exam. Answer from your own knowledge only. Use confidence "low" when no choice is right, more than one choice could be right, or the question is unclear.';
  const AUDITOR = () => `You fact-check exam questions before they are given to learners. Today is ${today()}.
Reject the question if: the marked answer is wrong, incomplete or out of date; another choice is also defensible; the question is ambiguous or depends on an unstated assumption; the explanation contradicts or does not support the answer; the hint gives the answer away or points to the wrong material; it goes beyond or contradicts the official sources named; or anything in it is false.
Be conservative: when you are not sure, reject. List each problem you find; an accepted question may have an empty list.`;

  const tidy = c => ({ q: c.q.trim(), choices: [c.correct, ...c.wrong].map(s => s.trim()), answer: 0, why: c.why.trim(), ref: c.source.trim(), hint: String(c.hint || '').trim() });
  const official = sources => (sources && sources.length ? `\nOfficial sources to base every question on: ${sources.join('; ')}` : '');
  function sane(c) {   // cheap structural checks before spending model calls
    if (!c.q) return 'no question text';
    if (c.choices.length < 3 || c.choices.length > 6) return `needs 3 to 6 choices (has ${c.choices.length})`;
    if (c.choices.some(x => !x)) return 'an empty choice';
    if (new Set(c.choices.map(x => x.toLowerCase())).size !== c.choices.length) return 'two choices are the same';
    if (c.choices.some(x => /\b(all|none|both) (of )?(the above|these)\b/i.test(x))) return 'uses an "all/none of the above" choice';
    if (c.hint && c.hint.toLowerCase().includes(c.choices[c.answer].toLowerCase())) return 'the hint gives the answer away';
    return '';
  }

  // ---------- pipeline (pure: everything goes through ask(role, {system, text, schema, image})) ----------
  async function outline(ask, topic, notes) {
    return ask('main', { system: 'You plan study topics for exam preparation. Split the topic into 4 to 8 areas that follow its official syllabus or exam outline when one exists. Keep the title short. In "sources" list the official study material for the exam (question pool, handbook, study guide, test standard, regulation) by its exact title and document number, only ones you are certain exist; leave it empty when there is no official exam.', text: `Topic: ${topic}\n${notes ? `Notes: ${notes}\n` : ''}`, schema: SCHEMA.outline });
  }
  async function generate(ask, { topic, area, focus, count, notes, avoid = [], sources = [] }) {
    const r = await ask('main', { system: WRITER(), schema: SCHEMA.questions, text: `Topic: ${topic}\nArea: ${area}${focus ? ` (${focus})` : ''}${official(sources)}\n${notes ? `Notes: ${notes}\n` : ''}Write ${count} new questions for this area.${avoid.length ? `\nDo not repeat these existing questions:\n${avoid.slice(0, 40).map(q => `- ${q}`).join('\n')}` : ''}` });
    return r.questions.slice(0, count).map(tidy);
  }
  async function variations(ask, { context, q, count = 2 }) {
    const r = await ask('main', { system: WRITER(), schema: SCHEMA.questions, text: `Subject: ${context}\nWrite ${count} variations of the question below. Each must test exactly the same fact and have the same correct answer (you may reword the answer), with new wording and new distractors.\n\nQuestion: ${q.q}\nCorrect answer: ${q.choices[q.answer]}${q.why ? `\nWhy: ${q.why}` : ''}` });
    return r.questions.slice(0, count).map(tidy);
  }
  async function solve(ask, role, c) {
    const order = shuffle(c.choices.map((_, i) => i));
    const r = await ask(role, { system: SOLVER, schema: SCHEMA.solve, text: `${c.q}\n\n${order.map((ci, k) => `${L[k]}. ${c.choices[ci]}`).join('\n')}` });
    const picked = order[L.indexOf(r.letter)], right = picked === c.answer, pass = right && r.confidence !== 'low';
    return { pass, detail: `chose “${picked === undefined ? r.letter : c.choices[picked]}”, ${r.confidence} confidence${pass ? '' : `. ${r.reasoning}`}` };
  }
  async function audit(ask, c, context, original) {
    const r = await ask('verify', { system: AUDITOR(), schema: SCHEMA.audit, text: `Subject: ${context}
${original ? `This is a reworded variation of: “${original.q}” whose answer is “${original.choices[original.answer]}”. Reject it if it does not test the same fact with the same answer.\n` : ''}Question: ${c.q}
Marked correct: ${c.choices[c.answer]}
Other choices:
${c.choices.filter((_, i) => i !== c.answer).map(x => `- ${x}`).join('\n')}
Explanation: ${c.why || '(none)'}
Source: ${c.ref || '(none)'}
Hint: ${c.hint || '(none)'}` });
    return { pass: r.verdict === 'accept', detail: r.problems.length ? r.problems.join(' ') : r.verdict === 'accept' ? 'no problems found' : 'rejected' };
  }
  const CHECKS = ['Format', 'Blind solve 1', 'Blind solve 2', 'Fact check'];
  async function verify(ask, c, context, original) {
    const bad = sane(c);
    if (bad) return { ok: false, checks: [{ name: CHECKS[0], pass: false, detail: bad }] };
    const runs = await Promise.allSettled([solve(ask, 'main', c), solve(ask, 'verify', c), audit(ask, c, context, original)]);
    const checks = [{ name: CHECKS[0], pass: true, detail: 'ok' }, ...runs.map((r, i) => (r.status === 'fulfilled'
      ? { name: CHECKS[i + 1], ...r.value } : { name: CHECKS[i + 1], pass: false, detail: `could not run: ${(r.reason && r.reason.message) || r.reason}` }))];
    return { ok: checks.every(x => x.pass), checks };
  }
  async function each(items, n, fn) {   // run fn over items, n at a time, keeping order
    const out = new Array(items.length);
    let i = 0;
    await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } }));
    return out;
  }

  // ---------- images: Wikimedia Commons ----------
  const IMG_HOST = Learn.IMG_HOST;   // learn.js re-checks every stored image against the same pattern
  const textOf = html => String(html || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
  async function commons(query) {
    const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrsearch: query, gsrnamespace: '6', gsrlimit: '12',
      prop: 'imageinfo', iiprop: 'url|mime|extmetadata', iiurlwidth: '500', iiextmetadatafilter: 'LicenseShortName|Artist' });
    const r = await fetch(u);
    if (!r.ok) throw new Error(`Wikimedia Commons search failed (${r.status})`);
    return Object.values(((await r.json()).query || {}).pages || {}).sort((a, b) => a.index - b.index).map(p => {
      const i = (p.imageinfo || [])[0] || {}, m = i.extmetadata || {};
      return { mime: i.mime, url: String(i.thumburl || '').split('?')[0], page: i.descriptionurl, title: p.title.replace(/^File:/, ''),
        license: textOf((m.LicenseShortName || {}).value), credit: textOf((m.Artist || {}).value) };
    }).filter(x => /^image\/(png|jpeg|gif|svg\+xml|webp)$/.test(x.mime) && IMG_HOST.test(x.url) && /^https:\/\/commons\.wikimedia\.org\//.test(x.page || ''));
  }
  async function imageQueries(ask, q) {
    const r = await ask('main', { system: 'You suggest Wikimedia Commons search terms (2 to 5 words each, most specific first) for a diagram or photo that would help a learner understand an exam question. The image must not suggest a wrong answer.', schema: SCHEMA.queries, text: `Question: ${q.q}\nAnswer: ${q.choices ? q.choices[q.answer] : q.back}` });
    return r.queries.slice(0, 3);
  }
  async function checkImage(ask, q, img) {
    const r = await ask('verify', { image: img.url, schema: SCHEMA.image, system: 'You check whether an image is suitable to show next to an exam question. It must be relevant to the question, technically accurate, and must not mislead the learner or point to a wrong answer.', text: `Question: ${q.q}\nCorrect answer: ${q.choices ? q.choices[q.answer] : q.back}\nImage title: ${img.title}` });
    return { pass: r.relevant && r.accurate && !r.misleading, detail: `${r.relevant ? 'relevant' : 'not relevant'}, ${r.accurate ? 'accurate' : 'not accurate'}${r.misleading ? ', misleading' : ''}. ${r.notes}` };
  }

  // ---------- providers ----------
  const DEFAULTS = { provider: 'claude', model: 'claude-opus-5-5', verifier: 'claude-opus-5-5', ollama: 'http://localhost:11434', ollamaModel: '', ollamaVerifier: '', remember: false };
  const FALLBACKS = /^claude-(opus-5|opus-5-5|fable-5-[12]|sonnet-5-5)$/;   // models that accept server-side `fallbacks: "default"`
  const OLLAMA_HELP = 'Could not reach Ollama. It only answers pages served from http://localhost: run "python -m http.server 8000" in this folder and open http://localhost:8000, or set OLLAMA_ORIGINS=* and restart Ollama.';
  let sdk = null, client = null, clientKey = '';
  async function claude(cfg, model, { system, text, schema, image }) {
    if (!cfg.key) throw new Error('Add your Claude API key in AI settings.');
    sdk = sdk || import(SDK).then(m => m.default, e => { sdk = null; throw new Error(`Could not load the Anthropic SDK from jsDelivr (offline?): ${e.message}`); });
    const Anthropic = await sdk;
    if (!client || clientKey !== cfg.key) { client = new Anthropic({ apiKey: cfg.key, dangerouslyAllowBrowser: true }); clientKey = cfg.key; }
    const req = { model, max_tokens: 16000, system, messages: [{ role: 'user', content: image ? [{ type: 'image', source: { type: 'url', url: image } }, { type: 'text', text }] : text }],
      output_config: { format: { type: 'json_schema', schema }, ...(/^claude-.*-5/.test(model) ? { effort: 'high' } : {}) } };
    let res;
    try {
      res = FALLBACKS.test(model)
        ? await client.beta.messages.create({ ...req, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
        : await client.messages.create(req);
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) throw new Error('Claude rejected the API key.');
      if (e instanceof Anthropic.PermissionDeniedError) throw new Error('This API key may not use that model.');
      if (e instanceof Anthropic.RateLimitError) throw new Error('Rate limited by the Claude API: wait a minute, then retry.');
      if (e instanceof Anthropic.APIError) throw new Error(`Claude API error ${e.status ?? ''}: ${e.message}`);
      throw e;
    }
    if (res.stop_reason === 'refusal') throw new Error('The model declined this request.');
    if (res.stop_reason === 'max_tokens') throw new Error('The reply was cut off (max_tokens).');
    return JSON.parse(res.content.filter(b => b.type === 'text').map(b => b.text).join(''));
  }
  async function toBase64(url) {
    const blob = await (await fetch(url)).blob();
    return new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = bad; r.readAsDataURL(blob); });
  }
  async function ollama(cfg, model, { system, text, schema, image }) {
    if (!model) throw new Error('Choose an Ollama model in AI settings.');
    const user = { role: 'user', content: text };
    if (image) user.images = [await toBase64(image)];   // needs a vision model (e.g. gemma3)
    let r;
    try {
      r = await fetch(`${cfg.ollama.replace(/\/+$/, '')}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, stream: false, format: schema, options: { temperature: 0.2 }, messages: [{ role: 'system', content: system }, user] }) });
    } catch { throw new Error(OLLAMA_HELP); }
    if (r.status === 403) throw new Error(OLLAMA_HELP);
    if (!r.ok) throw new Error(`Ollama error ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return JSON.parse((await r.json()).message.content);
  }
  function asker(cfg, job) {
    return async (role, req) => {
      if (job && job.cancelled) throw new Error('cancelled');
      if (job) job.calls++;
      const v = role === 'verify';
      return cfg.provider === 'ollama' ? ollama(cfg, v ? cfg.ollamaVerifier || cfg.ollamaModel : cfg.ollamaModel, req) : claude(cfg, v ? cfg.verifier || cfg.model : cfg.model, req);
    };
  }

  // ---------- UI (U = helpers handed over by learn.js) ----------
  let U, cfg, job = null, cands = [], target = null;
  const $ = s => document.querySelector(s);
  function loadCfg() {
    const saved = U.load('clp.learn.ai', {});
    let key = saved.key || '';
    try { key = sessionStorage.getItem('clp.learn.ai.key') || key; } catch { /* blocked */ }
    return { ...DEFAULTS, ...(saved && typeof saved === 'object' ? saved : {}), key };
  }
  function saveCfg(next) {
    cfg = next;
    const { key, ...rest } = next;
    U.save('clp.learn.ai', next.remember ? next : rest);   // the key is written to storage only when "remember" is ticked
    try { if (next.remember) sessionStorage.removeItem('clp.learn.ai.key'); else sessionStorage.setItem('clp.learn.ai.key', key || ''); } catch { /* blocked */ }
  }
  function settingsHtml() {
    const c = cfg, e = U.esc, sel = v => (v === c.provider ? 'selected' : '');
    return `<details class="qcard aiset" ${c.key || c.ollamaModel ? '' : 'open'}><summary><b>AI settings</b> <span class="muted">${c.provider === 'ollama' ? `Ollama · ${e(c.ollamaModel || 'no model chosen')}` : `Claude · ${e(c.model)}${c.key ? '' : ' · no API key yet'}`}</span></summary>
      <form id="aiform" class="lform">
        <label>Provider <select name="provider"><option value="claude" ${sel('claude')}>Claude API (your API key)</option><option value="ollama" ${sel('ollama')}>Ollama on this computer</option></select></label>
        <div class="row3"><label>Claude API key <input type="password" name="key" autocomplete="off" value="${e(c.key)}" placeholder="sk-ant-…"></label>
          <label>Writer model <input name="model" value="${e(c.model)}"></label><label>Verifier model <input name="verifier" value="${e(c.verifier)}"></label></div>
        <label class="inline"><input type="checkbox" name="remember" ${c.remember ? 'checked' : ''}> Remember the key in this browser (otherwise it is forgotten when the tab closes)</label>
        <p class="muted">The key goes only to api.anthropic.com, straight from this page. Create one in the Claude Console (API keys) and give it a spend limit. A different verifier model makes the second blind solve more independent.</p>
        <div class="row3"><label>Ollama address <input name="ollama" value="${e(c.ollama)}"></label>
          <label>Ollama writer model <input name="ollamaModel" list="omodels" value="${e(c.ollamaModel)}"></label><label>Ollama verifier model <input name="ollamaVerifier" list="omodels" value="${e(c.ollamaVerifier)}"></label></div>
        <datalist id="omodels"></datalist>
        <div class="qnav"><button class="btn primary" type="submit">Save settings</button><button class="btn" type="button" data-aiact="test">Test connection</button><span id="aitest" class="muted" aria-live="polite"></span></div>
      </form></details>`;
  }
  function wireSettings() {
    const f = $('#aiform');
    const read = () => ({ provider: f.provider.value, key: f.key.value.trim(), model: f.model.value.trim() || DEFAULTS.model, verifier: f.verifier.value.trim() || DEFAULTS.verifier,
      ollama: f.ollama.value.trim() || DEFAULTS.ollama, ollamaModel: f.ollamaModel.value.trim(), ollamaVerifier: f.ollamaVerifier.value.trim(), remember: f.remember.checked });
    f.addEventListener('submit', e => { e.preventDefault(); saveCfg(read()); $('#aitest').textContent = 'Saved.'; });
    fetch(`${cfg.ollama.replace(/\/+$/, '')}/api/tags`).then(r => r.json()).then(j => {
      $('#omodels').innerHTML = (j.models || []).map(m => `<option value="${U.esc(m.name)}">`).join('');
    }).catch(() => { /* Ollama not running or not reachable from this page: Test connection explains why */ });
    f.querySelector('[data-aiact=test]').addEventListener('click', async () => {
      saveCfg(read());
      const out = $('#aitest'), ping = { system: 'Reply with ok set to true.', text: 'ping', schema: SCHEMA.ping };
      out.textContent = 'Testing…';
      try { await asker(cfg)('main', ping); await asker(cfg)('verify', ping); out.textContent = 'Both models answered.'; } catch (err) { out.textContent = err.message; }
    });
  }

  const checkList = checks => `<ul class="checks">${checks.map(c => `<li class="${c.pass ? 'ok' : 'no'}">${c.pass ? '✓' : '✗'} <b>${U.esc(c.name)}</b>: ${U.esc(c.detail)}</li>`).join('')}</ul>`;
  function candHtml(x, i) {
    const c = x.c, ok = x.res && x.res.ok;
    return `<div class="qcard cand">
      <div class="qmeta"><span>${U.esc(x.label)}</span><span class="${!x.res ? '' : ok ? 'ok' : 'no'}">${!x.res ? 'checking…' : ok ? 'verified' : 'failed: cannot be added'}</span></div>
      <p class="qtext">${U.esc(c.q)}</p><ol class="opts">${c.choices.map((t, k) => `<li class="${k === c.answer ? 'ok' : ''}">${U.esc(t)}${k === c.answer ? ' ✓' : ''}</li>`).join('')}</ol>
      ${c.why ? `<p>${U.esc(c.why)}</p>` : ''}${c.ref ? `<p class="muted">Source given: ${U.esc(c.ref)}</p>` : ''}${c.hint && !x.forId ? `<p class="muted">Hint: ${U.esc(c.hint)}</p>` : ''}
      ${x.res ? checkList(x.res.checks) : ''}
      ${ok ? `<label class="inline"><input type="checkbox" data-cand="${i}" ${x.keep ? 'checked' : ''}> Add this ${x.forId ? 'variation' : 'question'}</label>` : ''}</div>`;
  }
  function renderCands() {
    const el = $('#aicands');
    if (!el) return;
    const ok = cands.filter(x => x.res && x.res.ok).length, done = cands.filter(x => x.res).length;
    el.innerHTML = cands.length ? `<p class="muted">${done} of ${cands.length} checked · ${ok} verified${job && job.calls ? ` · ${job.calls} model calls` : ''}</p>${cands.map(candHtml).join('')}` : '';
    const save = $('#aisave'), n = cands.filter(x => x.keep && x.res && x.res.ok).length;
    if (save) { save.disabled = !n || !!(job && job.running); save.textContent = `Add ${n} verified item${n === 1 ? '' : 's'}`; }
  }
  // Write → verify every candidate (3 at a time) → show them for review. Only verified ones can be added.
  async function runJob(form, make, context, originals = {}) {
    if (job && job.running) return;
    job = { cancelled: false, calls: 0, running: true };
    cands = [];
    renderCands();
    const me = job, ask = asker(cfg, job), status = form.querySelector('.aistatus');
    const say = s => { status.textContent = s; };
    try {
      say('Writing…');
      for (const x of await make(ask)) cands.push({ ...x, keep: true });
      renderCands();
      say(`Verifying ${cands.length} item${cands.length === 1 ? '' : 's'}, 3 checks each…`);
      await each(cands, 3, async x => { x.res = await verify(ask, x.c, context, x.forId && originals[x.forId]); renderCands(); });
      const ok = cands.filter(x => x.res.ok).length;
      say(`${ok} of ${cands.length} passed every check.${ok < cands.length ? ' The rest failed a check and cannot be added.' : ''} Review them below.`);
    } catch (e) { say(me.cancelled ? 'Stopped.' : `Stopped: ${e.message}`); }
    finally { me.running = false; renderCands(); }
  }
  const jobBar = '<div class="qnav"><button class="btn primary" type="submit">Generate and verify</button><button class="btn" type="button" data-aiact="stop">Stop</button><span class="aistatus muted" aria-live="polite"></span></div>';
  const reviewBar = '<div id="aicands"></div><div class="qnav"><button class="btn primary" id="aisave" disabled data-aiact="save">Add verified items</button></div>';
  const note = () => `AI-written (${cfg.provider === 'ollama' ? cfg.ollamaModel : cfg.model}); passed 2 blind solves and a fact check on ${today()}`;
  function wireCommon() {
    const main = U.ctx.app.querySelector('main');
    main.addEventListener('change', e => { const i = e.target.dataset.cand; if (i !== undefined && cands[+i]) { cands[+i].keep = e.target.checked; renderCands(); } });
    return main;
  }

  // #/learn/ai[/title]: plan a new topic and fill it with verified questions
  function studio(title) {
    U.ctx.app.innerHTML = U.page(null, `<h1 style="margin-bottom:6px">Generate a topic with AI</h1>
      <p class="muted">Describe the topic, let the AI plan its areas, then generate questions. Each question is solved twice without the answer key and fact-checked; only questions that pass every check can be added, and you choose which.</p>
      ${settingsHtml()}
      <form id="aiplan" class="lform qcard">
        <label>Topic <input name="topic" required maxlength="120" value="${U.esc(title || '')}" placeholder="e.g. US citizenship civics test, CompTIA A+, first aid"></label>
        <label>Notes for the writer (exam name, country, level, what to stress) <input name="notes" maxlength="400"></label>
        <div class="qnav"><button class="btn" type="submit">Plan areas</button><span id="aiplanst" class="muted" aria-live="polite"></span></div>
      </form>
      <form id="aigen" class="lform qcard">
        <label>Official study material, one per line (handbook, study guide, question pool, regulation). Every question is based on these, and the fact check holds it to them.<textarea name="sources" rows="3" class="editor"></textarea></label>
        <label>Areas, one per line ("Area: what it covers")<textarea name="areas" rows="7" class="editor"></textarea></label>
        <div class="row3"><label>Questions per area <input type="number" name="count" min="1" max="15" value="4"></label>
          <label>Add to <select name="target"><option value="">A new topic</option>${U.mine().map(p => `<option value="${U.esc(p.id)}">${U.esc(p.title)}</option>`).join('')}</select></label></div>
        ${jobBar}</form>${reviewBar}`);
    wireSettings();
    const main = wireCommon(), plan = $('#aiplan'), gen = $('#aigen');
    let meta = null;
    plan.addEventListener('submit', async e => {
      e.preventDefault();
      const st = $('#aiplanst');
      st.textContent = 'Planning…';
      try {
        meta = await outline(asker(cfg), plan.topic.value.trim(), plan.notes.value.trim());
        gen.areas.value = meta.areas.map(a => `${a.name}: ${a.focus}`).join('\n');
        gen.sources.value = (meta.sources || []).join('\n');
        st.textContent = `Planned ${meta.areas.length} areas for “${meta.title}”. Check the official sources and areas, edit them if you like, then generate.`;
      } catch (err) { st.textContent = err.message; }
    });
    gen.addEventListener('submit', e => {
      e.preventDefault();
      const topic = plan.topic.value.trim(), notes = plan.notes.value.trim(), count = Math.min(15, Math.max(1, +gen.count.value || 4));
      const areas = gen.areas.value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [name, ...f] = l.split(':'); return { name: name.trim().slice(0, 80), focus: f.join(':').trim() }; });
      if (!topic || !areas.length) { gen.querySelector('.aistatus').textContent = 'Give a topic (above) and at least one area.'; return; }
      const into = gen.target.value ? U.find(gen.target.value) : null, sources = gen.sources.value.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 10);
      const based = sources.length ? ` Based on: ${sources.join('; ')}.` : '';
      target = { kind: 'topic', pack: into, meta: { title: (meta && meta.title) || topic, description: `${(meta && meta.description) || ''}${based}`.trim(), tags: (meta && meta.tags) || [] } };
      runJob(gen, async ask => {
        const out = [];
        for (const a of areas) {
          const avoid = into ? into.questions.filter(q => q.area === a.name).map(q => q.q) : [];
          for (const c of await generate(ask, { topic, area: a.name, focus: a.focus, count, notes, avoid, sources })) out.push({ c, area: a.name, label: a.name });
        }
        return out;
      }, `${topic}${notes ? ` (${notes})` : ''}${official(sources)}`);
    });
    main.addEventListener('click', e => { const b = e.target.closest('[data-aiact]'); if (b && b.dataset.aiact === 'stop' && job) job.cancelled = true; if (b && b.dataset.aiact === 'save') saveCands(); });
  }

  // #/learn/<topic>/ai: more questions, answer variations and images for an existing topic
  function tools(p) {
    const names = U.areasOf(p), areas = Object.entries(names);
    const areaSel = all => `<select name="area">${all ? '<option value="">All areas</option>' : ''}${areas.map(([k, v]) => `<option value="${U.esc(k)}">${U.esc(v)}</option>`).join('')}</select>`;
    U.ctx.app.innerHTML = U.page(p, `<h1 style="margin-bottom:6px">AI tools</h1>
      <p class="muted">Everything here is checked before you can add it: two blind solves without the answer key plus a fact check for questions and variations, and a vision check for images.${p.builtin ? ' This is an official question pool and the real test asks only these questions, so the AI writes no new ones here: a variation rewords an official question, keeps its answer, and appears only in practice, never in practice exams.' : ''}</p>
      ${settingsHtml()}
      <div class="cols">
        ${p.builtin ? '' : `<form id="aimore" class="lform qcard"><h2>More questions</h2>
          <div class="row3"><label>Area ${areaSel(false)}</label><label>How many <input type="number" name="count" min="1" max="15" value="5"></label></div>
          <label>Notes for the writer <input name="notes" maxlength="400"></label>${jobBar}</form>`}
        <form id="aivar" class="lform qcard"><h2>Answer variations</h2>
          <p class="muted">Rewords questions with new distractors, so you learn the fact rather than the wording. A variation shares its original's review schedule.</p>
          <div class="row3"><label>Area ${areaSel(true)}</label><label>Which questions <select name="which"><option value="missed">Ones I missed</option><option value="random">Random</option></select></label>
            <label>How many questions <input type="number" name="n" min="1" max="10" value="3"></label></div>
          <label>Variations of each <input type="number" name="each" min="1" max="3" value="2"></label>${jobBar}</form>
      </div>${reviewBar}
      <section class="qcard"><h2>Images</h2><p class="muted">Find a free image on Wikimedia Commons for a question. The AI suggests searches and checks a picture before it can be attached.</p>
        <div class="lform"><label>Question <input id="aiqfind" list="aiqlist" placeholder="Type to find a question"></label><datalist id="aiqlist">${p.questions.map(q => `<option value="${U.esc(q.id)}: ${U.esc(q.q.slice(0, 120))}">`).join('')}</datalist>
          <div class="qnav"><button class="btn" data-aiact="suggest">Suggest searches</button><input id="aiimgq" class="grow" placeholder="or type a search" aria-label="Image search"><button class="btn" data-aiact="search">Search Commons</button></div>
          <p id="aiimgst" class="muted" aria-live="polite"></p></div>
        <div id="aiimgs" class="imgs"></div></section>`);
    wireSettings();
    const sources = (p.sources || []).map(x => x.label), main = wireCommon(), context = `${p.title}${p.description ? `: ${p.description}` : ''}${official(sources)}`;
    if (!p.builtin) $('#aimore').addEventListener('submit', e => {   // official pools get variations only
      e.preventDefault();
      const f = e.target, area = f.area.value, count = Math.min(15, Math.max(1, +f.count.value || 5));
      target = { kind: 'topic', pack: p, areaNames: names };
      runJob(f, async ask => (await generate(ask, { topic: p.title, area: names[area] || area, count, notes: f.notes.value.trim(), sources, avoid: p.questions.filter(q => q.area === area).map(q => q.q) }))
        .map(c => ({ c, area, label: names[area] || area })), context);
    });
    $('#aivar').addEventListener('submit', e => {
      e.preventDefault();
      const f = e.target, srs = U.srs(), n = Math.min(10, Math.max(1, +f.n.value || 3)), per = Math.min(3, Math.max(1, +f.each.value || 2));
      let pool = p.questions.filter(q => Learn.isMC(q) && (!f.area.value || q.area === f.area.value));
      if (f.which.value === 'missed') pool = pool.filter(q => (srs[`${p.id}|${q.id}`] || {}).last === 0);
      const picks = shuffle(pool).slice(0, n);
      if (!picks.length) { f.querySelector('.aistatus').textContent = f.which.value === 'missed' ? 'No missed questions there yet: choose Random.' : 'No multiple-choice questions there.'; return; }
      target = { kind: 'variants', pack: p };
      const originals = Object.fromEntries(picks.map(q => [q.id, q]));
      runJob(f, async ask => (await each(picks, 3, async q => (await variations(ask, { context, q, count: per }))
        .map(c => ({ c, forId: q.id, area: q.area, label: `Variation of ${p.builtin && q.group ? `${q.id}: ` : ''}${q.q.slice(0, 90)}` })))).flat(), context, originals);
    });
    let found = [];
    const findQ = () => { const id = $('#aiqfind').value.split(':')[0].trim(); return p.questions.find(q => q.id === id); };
    const st = s => { $('#aiimgst').textContent = s; };
    const showImgs = async query => {
      st(`Searching Commons for “${query}”…`);
      try {
        found = await commons(query);
        $('#aiimgs').innerHTML = found.length ? found.map((x, i) => `<figure class="imgc"><img src="${U.esc(x.url)}" alt="${U.esc(x.title)}" loading="lazy"><figcaption>${U.esc(x.title)}<br><small class="muted">${U.esc(x.credit || 'unknown author')} · ${U.esc(x.license || 'license unknown')}</small><br>
          <button class="btn" data-aiact="checkimg" data-i="${i}">Check and attach</button> <span class="imgres" aria-live="polite"></span></figcaption></figure>`).join('') : '<p class="muted">No images found. Try another search.</p>';
        st(`${found.length} image${found.length === 1 ? '' : 's'} for “${query}”.`);
      } catch (err) { st(err.message); }
    };
    main.addEventListener('click', async e => {
      const b = e.target.closest('[data-aiact]');
      if (!b) return;
      const a = b.dataset.aiact;
      if (a === 'stop' && job) job.cancelled = true;
      else if (a === 'save') saveCands();
      else if (a === 'search') { const q = $('#aiimgq').value.trim() || (findQ() || {}).q; if (q) showImgs(q.slice(0, 120)); else st('Type a search or choose a question.'); }
      else if (a === 'suggest') {
        const q = findQ();
        if (!q) { st('Choose a question first.'); return; }
        st('Asking for search terms…');
        try { const qs = await imageQueries(asker(cfg), q); $('#aiimgq').value = qs[0] || ''; if (qs[0]) await showImgs(qs[0]); st(`Suggested: ${qs.join(' · ')}`); } catch (err) { st(err.message); }
      } else if (a === 'checkimg') {
        const q = findQ(), img = found[+b.dataset.i], out = b.nextElementSibling;
        if (!q) { out.textContent = 'Choose the question above first.'; return; }
        out.textContent = 'Checking…';
        try {
          const r = await checkImage(asker(cfg), q, img);
          out.innerHTML = `<span class="${r.pass ? 'ok' : 'no'}">${r.pass ? '✓ Attached' : '✗ Not attached'}: ${U.esc(r.detail)}</span>`;
          if (r.pass) U.setImage(p, q.id, { url: img.url, page: img.page, title: img.title, credit: img.credit, license: img.license, checked: note().replace('AI-written', 'Checked by AI') });
        } catch (err) { out.textContent = err.message; }
      }
    });
  }
  function saveCands() {
    const keep = cands.filter(x => x.keep && x.res && x.res.ok);   // only verified items can ever be saved
    if (!keep.length || !target || (job && job.running)) return;
    const src = note();
    if (target.kind === 'variants') {
      for (const x of keep) U.addVariant(target.pack, x.forId, { ...x.c, src });
      location.hash = `#/learn/${encodeURIComponent(target.pack.id)}/browse`;
      return;
    }
    const base = target.pack || { title: target.meta.title, description: target.meta.description, tags: target.meta.tags, areas: {}, questions: [], exam: { count: 20, passPct: 70, minutes: 0 } };
    const areas = { ...(base.areas || {}) };
    const qs = keep.map((x, i) => {
      areas[x.area] = areas[x.area] || (target.areaNames && target.areaNames[x.area]) || x.area;
      return { id: `ai-${Date.now().toString(36)}-${i}`, area: x.area, ...x.c, src };
    });
    const id = U.savePack({ ...base, areas, questions: [...base.questions, ...qs] });
    if (id) location.hash = `#/learn/${encodeURIComponent(id)}`;
  }

  // learn.js routes #/learn/ai[/title] to studio() and #/learn/<topic>/ai to tools(). The pipeline is exported for verify.
  Learn.ai = {
    SCHEMA, outline, generate, variations, verify, solve, audit, sane, commons, imageQueries, checkImage, each, IMG_HOST,
    asker,   // the real Claude/Ollama client, for scripts/ai-check.mjs
    studio: (ui, title) => { U = ui; cfg = loadCfg(); studio(title); },
    tools: (ui, p) => { U = ui; cfg = loadCfg(); tools(p); },
  };
})(typeof window !== 'undefined' ? window : globalThis);
