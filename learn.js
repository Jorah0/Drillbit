/* Learning Center: topic packs (multiple-choice questions and flashcards) studied with spaced review, practice exams,
   flashcards and a searchable question bank. Packs live in learn/*.js (built in) or in localStorage (yours).
   The engine half has no DOM access, so scripts/verify.mjs can load and test it. The UI half runs only from view(). */
(function (root) {
  'use strict';
  const DAY = 86400000, INTERVALS = [0, 1, 3, 7, 14, 30];   // same Leitner boxes as the coding drills
  const builtins = [];
  const add = pack => { builtins.push({ ...pack, builtin: true }); };

  // ---------- engine ----------
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isMC = q => Array.isArray(q.choices);
  const keyOf = (pack, q) => `${pack.id}|${q.id}`;
  const areasOf = p => p.areas || Object.fromEntries(p.questions.map(q => [q.area, q.area]));
  const answerText = q => (isMC(q) ? q.choices[q.answer] : q.back);

  // Right moves a question up one box (due in 1, 3, 7, 14, 30 days); wrong sends it back to box 1 (tomorrow).
  function review(st, right, now = Date.now()) {
    const s = { box: 0, right: 0, wrong: 0, ...st };
    const box = right ? Math.min(5, s.box + 1) : 1;
    return { box, due: now + INTERVALS[box] * DAY, right: s.right + (right ? 1 : 0), wrong: s.wrong + (right ? 0 : 1), last: right ? 1 : 0, seen: now };
  }

  // A study round: due questions first (most overdue first), then new ones, then the weakest not-yet-due. Shuffled, so
  // areas interleave.
  function pickQueue(pack, srs, { area = '', missed = false, n = 10, now = Date.now() } = {}) {
    const st = q => srs[keyOf(pack, q)];
    const pool = pack.questions.filter(q => (!area || q.area === area) && (!missed || (st(q) && st(q).last === 0)));
    const due = pool.filter(q => st(q) && st(q).due <= now).sort((a, b) => st(a).due - st(b).due);
    const fresh = shuffle(pool.filter(q => !st(q)));
    const later = pool.filter(q => st(q) && st(q).due > now).sort((a, b) => st(a).box - st(b).box || st(a).due - st(b).due);
    return shuffle([...due, ...fresh, ...later].slice(0, n));
  }

  // A mock exam in the real format: one question per group (as the FCC exams are built) or a random sample.
  function buildExam(pack) {
    const mc = pack.questions.filter(isMC), ex = pack.exam || {};
    if (ex.perGroup) {
      const groups = new Map();
      for (const q of mc) groups.set(q.group, [...(groups.get(q.group) || []), q]);
      return [...groups.values()].map(list => list[Math.floor(Math.random() * list.length)]);
    }
    return shuffle(mc).slice(0, Math.min(ex.count || 20, mc.length));
  }
  const passMark = (pack, total) => (pack.exam && pack.exam.pass) || Math.ceil(total * ((pack.exam && pack.exam.passPct) || 70) / 100);

  // Shuffled answer order, so you learn answers and not letters. Not when a choice refers to the others by position.
  const FIXED = /\b(all|none|both|either|neither) (of )?(these|the above)\b|\bchoices\b|\b[A-F] and [A-F]\b/i;
  const choiceOrder = q => { const idx = q.choices.map((_, i) => i); return q.choices.some(c => FIXED.test(c)) ? idx : shuffle(idx); };

  // New numbers for an official calculation question: the official wording with its numbers swapped, the answer worked
  // out exactly. Practice only: exams always ask the official question. gens[topicId][questionId] is a spec
  // { unit, vals() -> numbers in the order the question states them, f(numbers) -> answer, why(numbers, answer), wrong?(numbers) }
  // (data files such as learn/ham-calc.js fill it in; verify checks that each spec gives back the official question).
  const gens = {};
  const NUM = /(\d+(?:\.\d+)?)(?:( )(amperes?|volts?|watts?|ohms?)\b)?/g;
  const fmt = x => String(+(+x).toPrecision(3));
  const unitOf = (word, x) => (+fmt(x) === 1 ? word.replace(/s$/, '') : word.replace(/s?$/, 's'));
  function numeric(q, spec, given) {
    for (let tries = 0; tries < 20; tries++) {
      const n = given || spec.vals();
      let k = 0;
      const text = q.q.replace(NUM, (_, d, sp, w) => { const x = n[k++]; return fmt(x) + (w ? sp + unitOf(w, x) : ''); })
        .replace(/\b([Aa])n? (\d+)/g, (_, A, d) => `${A}${/^8|^1[18](\d{3})*$/.test(d) ? 'n' : ''} ${d}`);   // a 10-ohm, an 80-ohm, an 11-ohm
      const say = x => `${fmt(x)} ${spec.unit === 'dB' ? 'dB' : unitOf(spec.unit, x)}`, a = spec.f(n), right = say(a), [x, y] = n;
      const wrong = shuffle([...new Set((spec.wrong ? spec.wrong(n) : [x * y, x / y, y / x, x + y, Math.abs(x - y)].filter(v => v > 0)).map(say))].filter(s => s !== right)).slice(0, q.choices.length - 1);
      if (k === n.length && wrong.length === q.choices.length - 1)
        return { q: text, choices: [right, ...wrong], answer: 0, why: spec.why(n.map(fmt), right), src: `${q.id} with new numbers`, gen: true };
      if (given) return null;
    }
    return null;
  }

  // Hints. First: where the answer is in the official material (the question's own hint, its syllabus group, the
  // test outline area and the rule or handbook it comes from). Second: strike out half the wrong choices, always
  // leaving at least one, so a hint never hands over the answer. An answer given after a hint counts as not yet known.
  // A part that contains the answer itself (a syllabus title listing "Capacitors", a source named after it) is left out.
  function hintOf(p, q) {
    const a = String(answerText(q)).toLowerCase(), safe = s => s && (a.length < 3 || !s.toLowerCase().includes(a));
    return [q.hint, p.groups && q.group && p.groups[q.group] && `Syllabus ${q.group}: ${p.groups[q.group]}`, p.guide && p.guide[q.area], q.ref && `Look it up in ${q.ref}`]
      .filter(safe).join(' · ') || [`Area: ${areasOf(p)[q.area] || q.area}`].filter(safe)[0] || 'Think about what the question is really asking before you look at the choices.';
  }
  const strike = q => { const wrong = q.choices.map((_, i) => i).filter(i => i !== q.answer); return shuffle(wrong).slice(0, Math.min(Math.ceil(wrong.length / 2), wrong.length - 1)); };

  // ---------- your own topics: a plain-text question format ----------
  const FORMAT = `## Area name             (optional: groups the questions below it)
Q: Question text?
- A wrong choice
* The right choice          (exactly one "*")
- Another wrong choice
Why: Optional explanation, shown after you answer.
Ref: Optional source, e.g. a rule or page number.
Hint: Optional hint: where to look, without giving the answer.

Q: A flashcard has an "A:" answer instead of choices.
A: The answer.`;
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(36); };

  function parse(text) {
    const questions = [], errors = [], areas = {}, ids = new Set();
    let area = 'General', cur = null;
    const finish = () => {
      if (!cur) return;
      const { line, right, back, ...q } = cur;
      cur = null;
      if (!q.q) return errors.push(`Line ${line}: "Q:" has no question text`);
      if (q.choices.length && back) return errors.push(`Line ${line}: use choices (* and -) or an "A:" answer, not both`);
      if (q.choices.length) {
        if (q.choices.length < 2) return errors.push(`Line ${line}: a multiple-choice question needs at least 2 choices`);
        if (right.length !== 1) return errors.push(`Line ${line}: mark exactly one choice correct with "*" (found ${right.length})`);
        if (new Set(q.choices).size !== q.choices.length) return errors.push(`Line ${line}: two choices are identical`);
        q.answer = right[0];
      } else if (back) { delete q.choices; q.back = back; }
      else return errors.push(`Line ${line}: no answer: add choices (* right, - wrong) or an "A:" line`);
      let id = 'q' + hash(q.area + '|' + q.q);
      for (let n = 2; ids.has(id); n++) id = 'q' + hash(q.area + '|' + q.q) + '-' + n;
      ids.add(id);
      areas[q.area] = q.area;
      questions.push({ id, ...q });
    };
    text.split(/\r?\n/).forEach((raw, i) => {
      const l = raw.trim(), n = i + 1;
      let m;
      if (!l) return;
      if ((m = l.match(/^##\s*(.+)$/))) { finish(); area = m[1].trim(); }
      else if ((m = l.match(/^Q:\s*(.*)$/i))) { finish(); cur = { line: n, right: [], area, q: m[1].trim(), choices: [] }; }
      else if (!cur) errors.push(`Line ${n}: text before the first "Q:" line`);
      else if ((m = l.match(/^([*-])\s+(.+)$/))) { if (m[1] === '*') cur.right.push(cur.choices.length); cur.choices.push(m[2].trim()); }
      else if ((m = l.match(/^A:\s*(.+)$/i))) cur.back = m[1].trim();
      else if ((m = l.match(/^Why:\s*(.+)$/i))) cur.why = m[1].trim();
      else if ((m = l.match(/^Ref:\s*(.+)$/i))) cur.ref = m[1].trim();
      else if ((m = l.match(/^Hint:\s*(.+)$/i))) cur.hint = m[1].trim();
      else if (!cur.choices.length && !cur.back) cur.q += (cur.q ? ' ' : '') + l;   // a question may wrap onto more lines
      else errors.push(`Line ${n}: not understood (choices start with "* " or "- ")`);
    });
    finish();
    return { questions, areas, errors };
  }

  function toText(pack) {
    const out = [], names = areasOf(pack);
    let area = null;
    for (const q of pack.questions) {
      if (q.area !== area) { area = q.area; out.push(`## ${names[area] || area}`, ''); }
      out.push(`Q: ${q.q}`);
      if (isMC(q)) q.choices.forEach((c, i) => out.push(`${i === q.answer ? '*' : '-'} ${c}`));
      else out.push(`A: ${q.back}`);
      if (q.why) out.push(`Why: ${q.why}`);
      if (q.ref) out.push(`Ref: ${q.ref}`);
      if (q.hint) out.push(`Hint: ${q.hint}`);
      out.push('');
    }
    return out.join('\n');
  }

  // Shape check for built-in packs (verify) and for imported files (which are untrusted: only known fields are kept).
  const IMG = /^learn\/[\w-]+(\/[\w-]+)*\.(png|jpg|svg)$/;
  function checkPack(p) {
    const e = [];
    if (!p || typeof p !== 'object') return ['not a topic object'];
    if (typeof p.id !== 'string' || !/^[\w-]{1,80}$/.test(p.id)) e.push('bad id');
    if (typeof p.title !== 'string' || !p.title.trim()) e.push('missing title');
    for (const s of p.sources || []) if (!s || typeof s.label !== 'string' || !/^https:\/\//.test(s.url)) e.push('sources need a label and an https:// url');
    for (const f of ['groups', 'guide']) if (p[f] !== undefined && (!p[f] || typeof p[f] !== 'object' || Object.values(p[f]).some(v => typeof v !== 'string'))) e.push(`${f} must map names to text`);
    if (!Array.isArray(p.questions) || !p.questions.length) return [...e, 'no questions'];
    const ids = new Set();
    p.questions.forEach((q, i) => {
      const w = `question ${i + 1}${q && q.id ? ` (${q.id})` : ''}`;
      if (!q || typeof q.q !== 'string' || !q.q.trim()) return e.push(`${w}: no question text`);
      if (typeof q.id !== 'string' || !q.id || ids.has(q.id)) e.push(`${w}: missing or duplicate id`);
      ids.add(q.id);
      if (typeof q.area !== 'string' || !q.area || (p.areas && !Object.hasOwn(p.areas, q.area))) e.push(`${w}: unknown area`);
      if (isMC(q)) {
        if (q.choices.length < 2 || q.choices.some(c => typeof c !== 'string' || !c.trim())) e.push(`${w}: needs 2 or more choices`);
        else if (new Set(q.choices).size !== q.choices.length) e.push(`${w}: duplicate choices`);
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) e.push(`${w}: answer index out of range`);
      } else if (typeof q.back !== 'string' || !q.back.trim()) e.push(`${w}: no choices and no answer`);
      for (const f of ['why', 'ref', 'hint', 'group', 'img', 'src']) if (q[f] !== undefined && typeof q[f] !== 'string') e.push(`${w}: ${f} must be text`);
      if (q.img !== undefined && !IMG.test(q.img)) e.push(`${w}: img must be a file under learn/`);
    });
    return e;
  }
  const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.min(hi, Math.max(lo, Math.round(+v))) : undefined);
  function cleanPack(raw) {
    const pick = (o, ks) => Object.fromEntries(ks.filter(k => o[k] !== undefined).map(k => [k, o[k]]));
    const ex = (raw.exam && typeof raw.exam === 'object') ? raw.exam : {};
    return {
      ...pick(raw, ['id', 'title', 'description', 'areas', 'sources', 'groups', 'guide']),
      ...(typeof raw.extends === 'string' ? { extends: raw.extends } : {}),   // AI extra questions for a built-in topic
      tags: Array.isArray(raw.tags) ? raw.tags.filter(t => typeof t === 'string') : [],
      exam: { count: num(ex.count, 1, 1000), passPct: num(ex.passPct, 1, 100), pass: num(ex.pass, 1, 1000), minutes: num(ex.minutes, 0, 600) || 0, perGroup: ex.perGroup === true },
      questions: Array.isArray(raw.questions) ? raw.questions.map(q => (q && typeof q === 'object' ? pick(q, ['id', 'area', 'group', 'q', 'choices', 'answer', 'back', 'why', 'ref', 'hint', 'img', 'src']) : q)) : [],
    };
  }

  // Extras for any topic, built-in ones included: verified answer variations and a checked Wikimedia Commons image per
  // question. Kept apart from the topic in clp.learn.extras = {topicId: {questionId: {variants: [...], image: {...}}}}.
  // Untrusted (storage, imported files): only valid entries survive.
  const IMG_HOST = /^https:\/\/(upload|thumb)\.wikimedia\.org\/[^\s"'<>?#]+$/;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const str = v => (typeof v === 'string' ? v : '');
  function cleanVariant(v) {
    if (!v || typeof v !== 'object' || typeof v.q !== 'string' || !v.q.trim() || !Array.isArray(v.choices)) return null;
    const c = v.choices;
    if (c.length < 2 || c.length > 6 || c.some(x => typeof x !== 'string' || !x.trim()) || new Set(c).size !== c.length) return null;
    if (!Number.isInteger(v.answer) || v.answer < 0 || v.answer >= c.length) return null;
    return { q: v.q, choices: [...c], answer: v.answer, why: str(v.why), ref: str(v.ref), src: str(v.src) };
  }
  function cleanImage(m) {
    if (!m || typeof m !== 'object' || !IMG_HOST.test(m.url) || !/^https:\/\/commons\.wikimedia\.org\/[^\s"'<>]+$/.test(m.page)) return null;
    return { url: m.url, page: m.page, title: str(m.title), credit: str(m.credit), license: str(m.license), checked: str(m.checked) };
  }
  function cleanExtras(raw) {   // one topic's extras
    const out = {};
    for (const [qid, e] of Object.entries(obj(raw))) {
      const variants = (Array.isArray(obj(e).variants) ? e.variants : []).map(cleanVariant).filter(Boolean).slice(-10);
      const image = cleanImage(obj(e).image);
      if (variants.length || image) out[qid] = { ...(variants.length ? { variants } : {}), ...(image ? { image } : {}) };
    }
    return out;
  }

  // ---------- UI ----------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const enc = encodeURIComponent, $ = s => document.querySelector(s), L = 'ABCDEF';
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked: keep working in memory */ } };
  let ctx, srs, mine, exams, extras, run = null, exam = null, query = '';
  const ext = (p, q) => (extras[p.id] || {})[q.id] || {};
  function setExtra(p, qid, patch) {
    const all = extras[p.id] || {}, next = cleanExtras({ ...all, [qid]: { ...(all[qid] || {}), ...patch(all[qid] || {}) } });
    if (Object.keys(next).length) extras[p.id] = next; else delete extras[p.id];
    sv('clp.learn.extras', extras);
  }
  const allPacks = () => [...builtins, ...mine];
  const find = id => allPacks().find(p => p.id === id);
  const short = p => p.title.split(':')[0];
  const areaName = (p, a) => areasOf(p)[a] || a;
  const saveMine = () => sv('clp.learn.mine', mine);
  const TOOLS = [
    { mode: 'quiz', tab: 'Practice', name: 'Smart practice', desc: 'Rounds of 10: due questions first, then new ones, with instant feedback. Misses come back at the end of the round.', kw: 'quiz practice spaced repetition review study drill learn' },
    { mode: 'exam', tab: 'Exam', name: 'Practice exam', desc: 'A full mock test in the real format, scored only when you submit.', kw: 'test exam mock timed score pass simulation' },
    { mode: 'cards', tab: 'Flashcards', name: 'Flashcards', desc: 'Recall the answer before you flip, then say whether you knew it.', kw: 'flashcard cards flip recall memorize memorise' },
    { mode: 'missed', tab: 'Missed', name: 'Missed questions', desc: 'Only the questions you got wrong the last time you saw them.', kw: 'mistakes wrong missed weak retry errors' },
    { mode: 'browse', tab: 'Bank', name: 'Question bank', desc: 'Read every question with its answer, area by area.', kw: 'browse read list bank all answers reference study guide' },
    { mode: 'ai', tab: 'AI', name: 'AI tools', desc: 'More questions, reworded answer variations and pictures. Each is solved twice blind and fact-checked before you can add it.', kw: 'ai generate variations images pictures claude ollama write new questions' },
  ];

  function statsOf(p, now = Date.now()) {
    let due = 0, seen = 0, mastered = 0, lastRight = 0;
    for (const q of p.questions) {
      const s = srs[keyOf(p, q)];
      if (!s) continue;
      seen++; if (s.due <= now) due++; if (s.box >= 3) mastered++; if (s.last) lastRight++;
    }
    // "Ready" is the share of the whole pool you answered right the last time you saw it: unseen questions count as not ready.
    return { total: p.questions.length, due, seen, mastered, missed: seen - lastRight, fresh: p.questions.length - seen, ready: Math.round(100 * lastRight / p.questions.length) };
  }
  // Header bars: every topic (with what is due) on the Learning Center pages; inside a topic, its study tools and readiness.
  const homeBar = () => allPacks().map(p => { const d = statsOf(p).due; return `<a href="#/learn/${enc(p.id)}">${esc(short(p))}${d ? ` <span class="badge" title="${d} due">${d}</span>` : ''}</a>`; }).join('') +
    '<a href="#/learn/new" class="add">+ New topic</a>';
  function topicBar(p, mode = '') {
    const s = statsOf(p);
    return `<b class="ctxtitle">${esc(short(p))}</b>` +
      [['', 'Overview'], ...TOOLS.map(x => [x.mode, x.tab])].map(([m, t]) => `<a href="#/learn/${enc(p.id)}${m ? `/${m}` : ''}" class="${mode === m ? 'on' : ''}"${mode === m ? ' aria-current="page"' : ''}>${t}</a>`).join('') +
      `<span class="ctxmeter">${meter(s.ready)}${s.ready}% ready${s.due ? ` · ${s.due} due` : ''}</span>`;
  }
  const dueNow = (now = Date.now()) => Object.values(obj(ld('clp.learn.srs', {}))).filter(s => obj(s).due <= now).length;   // for the dashboard bar
  const page = (p, inner) => `<main class="dash"><p class="crumb"><a href="#/learn">Learning Center</a>${p ? ` / <a href="#/learn/${enc(p.id)}">${esc(p.title)}</a>` : ''}</p>${inner}</main>`;
  const meter = pct => `<span class="meter" role="img" aria-label="${pct}%"><i style="width:${pct}%"></i></span>`;
  const explain = (p, q) => `${q.why ? `<p>${esc(q.why)}</p>` : ''}<p class="muted">${[q.ref && `Source: ${esc(q.ref)}`, p.builtin && q.group && `Pool question ${esc(q.id)}`, q.src && esc(q.src)].filter(Boolean).join(' · ')}</p>`;
  const img = (p, q) => {
    if (q.img) return `<img class="qimg" src="${esc(q.img)}" alt="Diagram: ${esc(q.img.replace(/^.*\/|\.\w+$/g, '').replace('T-', 'Figure T-'))}">`;
    const m = ext(p, q).image;
    return m ? `<figure class="qimg"><img src="${esc(m.url)}" alt="${esc(m.title)}" loading="lazy"><figcaption class="muted"><a href="${esc(m.page)}" target="_blank" rel="noopener noreferrer">${esc(m.title)}</a> · ${esc(m.credit || 'unknown author')} · ${esc(m.license || 'license on file page')}</figcaption></figure>` : '';
  };
  const examDesc = p => {
    const ex = p.exam || {}, n = buildExamSize(p);
    return `${n} questions${ex.perGroup ? ', one per group' : ''}${ex.minutes ? `, ${ex.minutes} min` : ', untimed'}, pass at ${passMark(p, n)}`;
  };
  const buildExamSize = p => { const mc = p.questions.filter(isMC); return p.exam && p.exam.perGroup ? new Set(mc.map(q => q.group)).size : Math.min((p.exam && p.exam.count) || 20, mc.length); };

  // ---------- home + search ----------
  function topicRow(p) {
    const s = statsOf(p);
    return `<a class="topic" href="#/learn/${enc(p.id)}"><span><b>${esc(p.title)}</b><small class="muted">${s.total} questions${s.due ? ` · <span class="tin">${s.due} due</span>` : ''}${p.builtin ? '' : ' · your topic'}</small></span>${meter(s.ready)}<small>${s.ready}% ready</small></a>`;
  }
  function results(q) {
    const packs = allPacks(), t = q.trim().toLowerCase();
    if (!t) return `<h2>Topics</h2><div class="topics">${packs.map(topicRow).join('')}</div>
      <p class="muted">Add any subject with <a href="#/learn/new">New topic</a>: paste questions, or import a topic file someone shared.</p>`;
    const has = s => String(s || '').toLowerCase().includes(t);
    const topics = packs.filter(p => has(p.title) || has(p.description) || (p.tags || []).some(has));
    const areas = packs.flatMap(p => Object.entries(areasOf(p)).filter(([, v]) => has(v))
      .map(([k, v]) => `<li><a href="#/learn/${enc(p.id)}/quiz/${enc(k)}">Practice: ${esc(v)}</a><small class="muted">${esc(short(p))}</small></li>`));
    const tools = TOOLS.filter(x => has(x.name) || has(x.kw) || has(x.desc))
      .map(x => `<li><span><b>${x.name}</b><br><span class="muted">${x.desc}</span></span><small>${packs.map(p => `<a href="#/learn/${enc(p.id)}/${x.mode}">${esc(short(p))}</a>`).join(' · ')}</small></li>`);
    const hits = [];
    for (const p of packs) for (const x of p.questions) if (has(x.q) || (x.choices || []).some(has) || has(x.back)) hits.push([p, x]);
    const qs = hits.slice(0, 30).map(([p, x]) => `<details class="qhit"><summary>${esc(x.q)} <small class="muted">${esc(short(p))}</small></summary>
      ${img(p, x)}<p><b>Answer:</b> ${esc(answerText(x))}</p>${explain(p, x)}<a href="#/learn/${enc(p.id)}/quiz/${enc(x.area)}">Practice ${esc(areaName(p, x.area))}</a></details>`);
    const block = (title, items, list = true) => (items.length ? `<section class="block"><h2>${title}</h2>${list ? `<ul class="list">${items.join('')}</ul>` : items.join('')}</section>` : '');
    const any = topics.length + areas.length + tools.length + hits.length;
    return (any ? '' : `<p class="muted">Nothing matches “${esc(q)}”.</p>`) +
      block('Topics', topics.map(topicRow), false) + block('Study tools', tools) + block('Areas', areas) +
      block(`Questions${hits.length > 30 ? ` (first 30 of ${hits.length})` : ''}`, qs, false) +
      `<p><a class="btn" href="#/learn/new/${enc(q.trim())}">Create a topic called “${esc(q.trim())}”</a> <a class="btn" href="#/learn/ai/${enc(q.trim())}">Generate “${esc(q.trim())}” with AI</a></p>`;
  }
  function home() {
    const st = allPacks().map(p => statsOf(p)), sum = f => st.reduce((a, s) => a + s[f], 0);
    ctx.app.innerHTML = `<main class="dash">
      <div class="hero"><div><h1>Learning Center</h1><p>Study for a license or exam, or any topic you add: spaced review, practice exams, flashcards and a searchable question bank.</p><p id="lnote" class="tin" aria-live="polite"></p></div>
        <div class="actions"><a class="btn primary" href="#/learn/new">New topic</a><a class="btn" href="#/learn/ai">Generate a topic with AI</a><button class="btn" data-lact="import">Import topic file</button><input type="file" id="limport" accept=".json,application/json" hidden></div></div>
      <div class="stats"><div>${st.length}<span>topics</span></div><div>${sum('due')}<span>questions due</span></div><div>${sum('mastered')}<span>mastered (box 3+)</span></div><div>${sum('total')}<span>questions in the library</span></div></div>
      <input type="search" id="lsearch" class="lsearch" placeholder="Search topics, areas, questions and study tools…" aria-label="Search the Learning Center" value="${esc(query)}">
      <div id="lresults">${results(query)}</div></main>`;
    const box = $('#lsearch');
    box.addEventListener('input', () => { query = box.value; $('#lresults').innerHTML = results(query); });
    $('#limport').addEventListener('change', e => { if (e.target.files[0]) importFile(e.target.files[0]); });
  }

  // ---------- topic ----------
  function topic(p) {
    const s = statsOf(p), hist = exams[p.id] || [], hasMC = p.questions.some(isMC);
    const counts = { quiz: `${s.due} due · ${s.fresh} new`, exam: hasMC ? examDesc(p) : 'needs multiple-choice questions', cards: `${s.total} cards`, missed: `${s.missed} to retry`, browse: `${s.total} questions`, ai: 'Your Claude API key or a local Ollama' };
    const tools = TOOLS.map(x => ((x.mode === 'missed' && !s.missed) || (x.mode === 'exam' && !hasMC)
      ? `<div class="tool off"><b>${x.name}</b><span>${x.desc}</span><small>${counts[x.mode]}</small></div>`
      : `<a class="tool" href="#/learn/${enc(p.id)}/${x.mode}"><b>${x.name}</b><span>${x.desc}</span><small>${counts[x.mode]}</small></a>`)).join('');
    const areas = Object.entries(areasOf(p)).map(([k, v]) => {
      const qs = p.questions.filter(q => q.area === k), d = qs.filter(q => (srs[keyOf(p, q)] || {}).last === 1).length;
      return qs.length ? `<div><a href="#/learn/${enc(p.id)}/quiz/${enc(k)}">${esc(v)}</a>${meter(Math.round(100 * d / qs.length))}<small class="muted">${d}/${qs.length}</small></div>` : '';
    }).join('');
    const past = hist.slice(-10).reverse().map(h => `<li><span>${new Date(h.at).toLocaleString()}</span><span class="${h.score >= h.pass ? 'ok' : 'no'}">${h.score} / ${h.total} · ${h.score >= h.pass ? 'pass' : 'fail'}${h.real ? ' · real-test conditions' : ''}${h.hints ? ` · ${h.hints} hinted` : ''}</span></li>`).join('');
    ctx.app.innerHTML = page(null, `<div class="hero"><div><h1>${esc(p.title)}</h1>${p.description ? `<p>${esc(p.description)}</p>` : ''}
        ${(p.sources || []).length ? `<p class="muted">Sources: ${p.sources.map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.label)}</a>`).join(' · ')}</p>` : ''}</div>
      <div class="actions">${p.builtin ? '' : `<a class="btn" href="#/learn/${enc(p.id)}/edit">Edit</a>`}<button class="btn" data-lact="export" data-id="${esc(p.id)}">Export</button>
        <button class="btn" data-lact="reset" data-id="${esc(p.id)}">Reset progress</button>${p.builtin ? '' : `<button class="btn" data-lact="delete" data-id="${esc(p.id)}">Delete</button>`}</div></div>
      <div class="stats"><div>${s.ready}%<span>ready (right last time, whole pool)</span></div><div>${s.seen}<span>of ${s.total} seen</span></div><div>${s.due}<span>due now</span></div><div>${s.mastered}<span>mastered (box 3+)</span></div></div>
      <section class="block"><h2>Study tools</h2><div class="tools">${tools}</div></section>
      <div class="cols"><section class="block"><h2>Areas</h2><div class="mastery">${areas}</div></section>
      <section class="block"><h2>Practice exams</h2>${hasMC ? `<p><a href="#/learn/${enc(p.id)}/exam/real">Take one under real-test conditions</a> <span class="muted">(no hints)</span></p>` : ''}${past ? `<ul class="list">${past}</ul>` : '<p class="muted">None yet. Take one when most areas are green: it shows what the real test will feel like.</p>'}</section></div>`);
  }

  // ---------- smart practice, missed questions, flashcards ----------
  function startRun(p, mode, area) {
    const queue = pickQueue(p, srs, { area, missed: mode === 'missed', n: mode === 'cards' ? 20 : 10 });
    run = { p, mode, area, queue, first: queue.length, i: 0, score: 0, answered: 0, hinted: 0, again: new Set(), state: 'ask' };
    renderQ();
  }
  function renderQ() {
    const { p, mode, queue, i, area } = run;
    if (!queue.length) { ctx.app.innerHTML = page(p, `<div class="qcard"><p>${mode === 'missed' ? 'No missed questions: everything you have seen, you got right last time.' : 'Nothing to study here yet.'}</p><a class="btn" href="#/learn/${enc(p.id)}">Back to the topic</a></div>`); run = null; return; }
    if (i >= queue.length) return summary();
    // Half the time a question with verified variations (or, for an official calculation, new numbers) is asked in another form; the answer still
    // counts for the original question's review schedule. Practice exams always use the original wording.
    const q = queue[i], g = isMC(q) && (gens[p.id] || {})[q.id], made = g && numeric(q, g);
    const vs = isMC(q) ? [...(ext(p, q).variants || []), ...(made ? [made] : [])] : [];
    const s = run.shown = vs.length && Math.random() < 0.5 ? vs[Math.floor(Math.random() * vs.length)] : q;
    const card = mode === 'cards' || !isMC(s);
    run.order = card ? null : choiceOrder(s);
    run.state = 'ask';
    run.hints = 0;
    const label = { quiz: 'Smart practice', missed: 'Missed questions', cards: 'Flashcards' }[mode] + (area ? `: ${areaName(p, area)}` : '');
    ctx.app.innerHTML = page(p, `<div class="qcard">
      <div class="qmeta"><span>${esc(label)} · ${i + 1} of ${queue.length}${i >= run.first ? ' (again)' : ''}${s === q ? '' : s.gen ? ' (new numbers)' : ' (variation)'}</span><span>${esc(areaName(p, q.area))}</span></div>
      <p class="qtext">${esc(s.q)}</p>${img(p, q)}
      ${card ? `<div id="back" hidden></div><p id="hint" class="hintbox" aria-live="polite" hidden></p><div class="qnav" id="cardnav"><button class="btn primary" data-lact="flip">Show answer <kbd>Space</kbd></button>${hintBtn}</div>`
        : `<div class="choices" role="group" aria-label="Choices">${run.order.map((ci, k) => `<button class="choice" data-lact="pick" data-k="${k}"><b>${L[k]}</b><span>${esc(s.choices[ci])}</span></button>`).join('')}</div>
           <p id="hint" class="hintbox" aria-live="polite" hidden></p><div class="qnav" id="hintnav">${hintBtn}</div>
           <p class="muted keys">Keys: 1–${s.choices.length} to answer, H for a hint, Enter for the next question.</p><div id="fb" aria-live="polite"></div>`}</div>`);
    const first = $(card ? '[data-lact=flip]' : '.choice');
    if (first) first.focus({ preventScroll: true });
  }
  // Hint 1 shows where the answer is in the official material; hint 2 strikes out wrong choices (on a flashcard, it
  // shows the answer's first letters). Either way the answer then counts as not yet known in the review schedule.
  const hintBtn = '<button class="btn" data-lact="hint">Hint <kbd>H</kbd></button>';
  const initials = t => String(t).replace(/(\S)(\S*)/g, (_, a, b) => a + '·'.repeat(Math.min(b.length, 12)));
  function hint() {
    if (!run || run.state !== 'ask') return;
    const q = run.queue[run.i], s = run.shown, box = $('#hint'), n = ++run.hints;
    box.hidden = false;
    if (n === 1) box.innerHTML = `<b>Hint:</b> ${esc(hintOf(run.p, q))}`;
    else if (run.order) {
      const out = strike(s);
      document.querySelectorAll('.choice').forEach((b, k) => { if (out.includes(run.order[k])) { b.disabled = true; b.classList.add('struck'); } });
      box.innerHTML += `<br>${out.length} wrong choice${out.length === 1 ? '' : 's'} struck out.`;
    } else box.innerHTML += `<br>The answer starts: ${esc(initials(answerText(s)))}`;
    if (n >= 2 || (run.order && !strike(s).length)) { const b = $('[data-lact=hint]'); if (b) b.remove(); }
  }
  function record(q, right) {
    const known = right && !run.hints;   // a hinted answer is not yet known: it comes back tomorrow
    if (run.i < run.first) { const k = keyOf(run.p, q); srs[k] = review(srs[k], known); sv('clp.learn.srs', srs); ctx.nav('learn', topicBar(run.p, run.mode)); }   // re-asks are practice only
    ctx.bump();
    run.answered++; if (right) run.score++; if (run.hints) run.hinted++;
    if (!right && !run.again.has(q.id)) { run.again.add(q.id); run.queue.push(q); }   // missed: ask again before the round ends
  }
  function pick(k) {
    if (!run || run.state !== 'ask' || !run.order || k >= run.order.length || document.querySelectorAll('.choice')[k].disabled) return;   // struck by a hint
    const q = run.queue[run.i], s = run.shown, right = run.order[k] === s.answer;
    run.state = 'shown';
    document.querySelectorAll('.choice').forEach((b, j) => { b.disabled = true; if (run.order[j] === s.answer) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
    record(q, right);
    const hb = $('[data-lact=hint]');
    if (hb) hb.remove();
    $('#fb').innerHTML = `<p class="${right ? 'ok' : 'no'}"><b>${right ? (run.hints ? 'Correct, with a hint: it comes back tomorrow to try without one.' : 'Correct.') : `Not quite: the answer is ${L[run.order.indexOf(s.answer)]}, “${esc(answerText(s))}”.`}</b></p>${explain(run.p, s)}
      <div class="qnav"><button class="btn primary" data-lact="next">Next <kbd>Enter</kbd></button></div>`;
    $('[data-lact=next]').focus({ preventScroll: true });
  }
  function flip() {
    if (!run || run.state !== 'ask' || run.order) return;
    const s = run.shown, back = $('#back');
    run.state = 'shown';
    back.hidden = false;
    back.innerHTML = `<div class="answer"><b>${esc(answerText(s))}</b></div>${explain(run.p, s)}`;
    $('#cardnav').innerHTML = `<button class="btn" data-lact="knew" data-v="0">Missed it <kbd>1</kbd></button><button class="btn primary" data-lact="knew" data-v="1">Knew it <kbd>2</kbd></button>`;
    $('[data-lact=knew][data-v="1"]').focus({ preventScroll: true });
  }
  function next() { if (run && run.state === 'shown') { run.i++; renderQ(); } }
  function summary() {
    const { p, mode, area, score, answered, hinted } = run;
    run.state = 'done';
    const s = statsOf(p);
    ctx.app.innerHTML = page(p, `<div class="qcard"><h2>Round complete: ${score} of ${answered} right${hinted ? `, ${hinted} with a hint` : ''}</h2>
      <p class="muted">Readiness for this topic is now ${s.ready}%. ${s.due ? `${s.due} more question${s.due === 1 ? ' is' : 's are'} due.` : 'Nothing else is due right now.'}</p>
      <div class="qnav"><button class="btn primary" data-lact="again">Another round <kbd>Enter</kbd></button><a class="btn" href="#/learn/${enc(p.id)}">Back to the topic</a></div></div>`);
    run.again = { mode, area };
    $('[data-lact=again]').focus({ preventScroll: true });
  }

  // ---------- practice exam: one page, scored at the end ----------
  // real: under real-test conditions, with no hints, as on the official test
  function startExam(p, real) {
    const qs = buildExam(p), minutes = (p.exam && p.exam.minutes) || 0;
    if (!qs.length) { topic(p); return; }
    exam = { p, qs, real: !!real, orders: qs.map(choiceOrder), hints: qs.map(() => 0), start: Date.now(), end: minutes ? Date.now() + minutes * 60000 : 0, done: false };
    const me = exam, base = `#/learn/${enc(p.id)}/exam`;
    ctx.app.innerHTML = page(p, `<h1 style="margin-bottom:6px">${real ? 'Practice exam: real-test conditions' : 'Practice exam'}</h1><p class="muted">${esc(examDesc(p))}. Answers are checked when you submit; leaving this page abandons the attempt. ${real
      ? `No hints, as on the real test. <a href="${base}">Take one with hints instead</a>.`
      : `Hints are there if you are stuck (the real test has none); a hinted question counts as not yet known. <a href="${base}/real">Take one under real-test conditions</a>.`}</p>
      <form id="examf">${qs.map((q, n) => `<fieldset class="qcard"><legend>${n + 1}. ${esc(q.q)}</legend>${img(p, q)}<div class="choices">
        ${me.orders[n].map((ci, k) => `<label class="choice"><input type="radio" name="q${n}" value="${ci}"><b>${L[k]}</b><span>${esc(q.choices[ci])}</span></label>`).join('')}</div>
        ${real ? '' : `<p id="eh${n}" class="hintbox" aria-live="polite" hidden></p><div class="qnav"><button type="button" class="btn" data-lact="ehint" data-n="${n}">Hint</button></div>`}</fieldset>`).join('')}
      <div class="exambar"><span id="eprog">0 of ${qs.length} answered</span><span id="eclock" role="timer" aria-live="off"></span><button class="btn primary" type="submit">Submit exam</button></div></form>`);
    const form = $('#examf');
    form.addEventListener('change', () => { $('#eprog').textContent = `${form.querySelectorAll('input:checked').length} of ${qs.length} answered`; });
    form.addEventListener('submit', e => { e.preventDefault(); finishExam(false); });
    const tick = () => {
      const c = $('#eclock');
      if (exam !== me || me.done || !c) return clearInterval(me.timer);
      const ms = me.end ? Math.max(0, me.end - Date.now()) : Date.now() - me.start, m = Math.floor(ms / 60000);
      c.textContent = `${m}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}${me.end ? ' left' : ' elapsed'}`;
      if (me.end && !ms) finishExam(true);
    };
    me.timer = setInterval(tick, 1000);
    tick();
  }
  function examHint(n) {
    if (!exam || exam.done || exam.real || !exam.qs[n]) return;
    const q = exam.qs[n], box = $(`#eh${n}`), t = ++exam.hints[n];
    box.hidden = false;
    if (t === 1) box.innerHTML = `<b>Hint:</b> ${esc(hintOf(exam.p, q))}`;
    else {
      const out = strike(q);
      document.querySelectorAll(`input[name="q${n}"]`).forEach(i => { if (out.includes(Number(i.value))) { i.checked = false; i.disabled = true; i.closest('.choice').classList.add('struck'); } });
      box.innerHTML += `<br>${out.length} wrong choice${out.length === 1 ? '' : 's'} struck out.`;
      $('#examf').dispatchEvent(new Event('change'));   // a struck choice may have been the one picked
    }
    if (t >= 2 || !strike(q).length) { const b = $(`[data-lact=ehint][data-n="${n}"]`); if (b) b.remove(); }
  }
  function finishExam(timeUp) {
    const { p, qs } = exam, form = $('#examf');
    if (!form || exam.done) return;
    const picks = qs.map((q, n) => { const v = form.querySelector(`input[name="q${n}"]:checked`); return v ? Number(v.value) : -1; });
    const blank = picks.filter(v => v < 0).length;
    if (!timeUp && blank && !confirm(`${blank} question${blank === 1 ? ' is' : 's are'} unanswered and will count as wrong. Submit anyway?`)) return;
    exam.done = true;
    clearInterval(exam.timer);
    const score = picks.filter((v, n) => v === qs[n].answer).length, pass = passMark(p, qs.length), ok = score >= pass, hinted = exam.hints.filter(Boolean).length;
    qs.forEach((q, n) => { const k = keyOf(p, q); srs[k] = review(srs[k], picks[n] === q.answer && !exam.hints[n]); });   // a blank or hinted answer counts as not known
    sv('clp.learn.srs', srs);
    exams[p.id] = [...(exams[p.id] || []), { at: Date.now(), score, total: qs.length, pass, hints: hinted, real: exam.real }].slice(-20);
    sv('clp.learn.exams', exams);
    ctx.nav('learn', topicBar(p, 'exam'));
    ctx.bump();
    const by = new Map();
    qs.forEach((q, n) => { const a = by.get(q.area) || [0, 0]; a[1]++; if (picks[n] === q.answer) a[0]++; by.set(q.area, a); });
    const missed = qs.map((q, n) => [q, picks[n]]).filter(([q, v]) => v !== q.answer);
    const mins = Math.round((Date.now() - exam.start) / 60000);
    ctx.app.innerHTML = page(p, `<div class="qcard"><h1 class="${ok ? 'ok' : 'no'}">${ok ? 'Pass' : 'Not yet'}: ${score} / ${qs.length}</h1>
        <p>${timeUp ? 'Time ran out. ' : ''}Passing needs ${pass}. You took ${mins} minute${mins === 1 ? '' : 's'}. Every question you saw was added to your review schedule.${hinted ? ` You used hints on ${hinted} question${hinted === 1 ? '' : 's'}: the real test has none, so those count as not yet known.` : ''}</p>
        <div class="mastery">${[...by].map(([a, [r, t]]) => `<div><span>${esc(areaName(p, a))}</span>${meter(Math.round(100 * r / t))}<small class="muted">${r}/${t}</small></div>`).join('')}</div>
        <div class="qnav"><a class="btn primary" href="#/learn/${enc(p.id)}/missed">Practise what you missed</a><button class="btn" data-lact="retake">New exam</button><a class="btn" href="#/learn/${enc(p.id)}">Back to the topic</a></div></div>
      ${missed.length ? `<h2>Review (${missed.length})</h2>` : ''}${missed.map(([q, v]) => `<div class="qcard"><p class="qtext">${esc(q.q)}</p>${img(p, q)}
        <p class="no">Your answer: ${v < 0 ? 'none' : esc(q.choices[v])}</p><p class="ok">Correct: ${esc(answerText(q))}</p>${explain(p, q)}</div>`).join('')}`);
    window.scrollTo(0, 0);
  }

  // ---------- question bank ----------
  function browse(p, area) {
    const names = areasOf(p), shown = p.questions.filter(q => !area || q.area === area);
    const chips = `<p class="chips"><a href="#/learn/${enc(p.id)}/browse" class="${area ? '' : 'on'}">All</a>${Object.entries(names).map(([k, v]) => `<a href="#/learn/${enc(p.id)}/browse/${enc(k)}" class="${k === area ? 'on' : ''}">${esc(v)}</a>`).join('')}</p>`;
    const opts = q => `<ol class="opts">${q.choices.map((c, i) => `<li class="${i === q.answer ? 'ok' : ''}">${esc(c)}${i === q.answer ? ' ✓' : ''}</li>`).join('')}</ol>`;
    const extra = q => {
      const e = ext(p, q), del = (what, n = '') => `<button class="btn" data-lact="${what}" data-id="${esc(p.id)}" data-q="${esc(q.id)}" data-n="${n}">Remove</button>`;
      return (e.image ? `<p class="muted">Picture from Wikimedia Commons${e.image.checked ? ` (${esc(e.image.checked)})` : ''} ${del('unimg')}</p>` : '') +
        (e.variants || []).map((v, n) => `<details class="qhit"><summary>Variation ${n + 1}: ${esc(v.q)}</summary>${opts(v)}${explain(p, v)}${del('unvar', n)}</details>`).join('');
    };
    ctx.app.innerHTML = page(p, `<h1 style="margin-bottom:10px">Question bank</h1>${chips}<p class="muted">${shown.length} questions. Reading is not recall: use Smart practice to remember them.</p>
      ${shown.map(q => `<div class="qcard"><div class="qmeta"><span>${esc(areaName(p, q.area))}</span><span>${p.builtin && q.group ? esc(q.id) : ''}</span></div><p class="qtext">${esc(q.q)}</p>${img(p, q)}
        ${isMC(q) ? opts(q) : `<p class="ok">${esc(q.back)}</p>`}${explain(p, q)}${extra(q)}</div>`).join('')}`);
  }

  // ---------- your topics: create, edit, import, export, delete ----------
  const newId = title => `my-${(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'topic').slice(0, 40)}-${Date.now().toString(36)}`;
  function editor(p, title) {
    const ex = (p && p.exam) || {};
    ctx.app.innerHTML = page(null, `<h1 style="margin-bottom:6px">${p ? 'Edit topic' : 'New topic'}</h1>
      <p class="muted">Write or paste questions in the format below. Topics stay in this browser: use Export on a topic to back it up or share it.</p>
      <form id="lform" class="lform">
        <label>Title <input name="title" required maxlength="120" value="${esc(p ? p.title : title || '')}"></label>
        <label>Description <input name="description" maxlength="400" value="${esc(p ? p.description : '')}"></label>
        <label>Search tags, comma separated <input name="tags" maxlength="300" value="${esc(p ? (p.tags || []).join(', ') : '')}"></label>
        <div class="row3"><label>Questions per practice exam <input type="number" name="count" min="1" max="1000" value="${ex.count || 20}"></label>
          <label>Pass mark, % <input type="number" name="passPct" min="1" max="100" value="${ex.passPct || 70}"></label>
          <label>Time limit, minutes (0 = none) <input type="number" name="minutes" min="0" max="600" value="${ex.minutes || 0}"></label></div>
        <label>Questions <textarea name="text" class="editor" spellcheck="true" placeholder="${esc(FORMAT)}">${esc(p ? toText(p) : '')}</textarea></label>
        <p id="lparse" aria-live="polite"></p>
        <details><summary>Question format</summary><pre>${esc(FORMAT)}</pre></details>
        <div class="qnav"><button class="btn primary" type="submit">Save topic</button><a class="btn" href="${p ? `#/learn/${enc(p.id)}` : '#/learn'}">Cancel</a></div>
      </form>`);
    const form = $('#lform'), status = $('#lparse');
    const check = () => {
      const r = parse(form.text.value);
      status.className = r.errors.length ? 'no' : 'muted';
      status.innerHTML = r.errors.length ? `${r.errors.length} problem${r.errors.length === 1 ? '' : 's'}:<br>${r.errors.slice(0, 8).map(esc).join('<br>')}`
        : `${r.questions.length} question${r.questions.length === 1 ? '' : 's'} in ${Object.keys(r.areas).length} area${Object.keys(r.areas).length === 1 ? '' : 's'}.`;
      return r;
    };
    let t;
    form.text.addEventListener('input', () => { clearTimeout(t); t = setTimeout(check, 250); });
    if (p) check();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const r = check();
      if (r.errors.length || !r.questions.length) { if (!r.questions.length && !r.errors.length) status.textContent = 'Add at least one question.'; status.className = 'no'; status.focus(); return; }
      const pack = cleanPack({ id: p ? p.id : newId(form.title.value), title: form.title.value.trim(), description: form.description.value.trim(),
        tags: form.tags.value.split(',').map(s => s.trim()).filter(Boolean), areas: r.areas, questions: r.questions,
        exam: { count: form.count.value, passPct: form.passPct.value, minutes: form.minutes.value } });
      const errs = checkPack(pack);
      if (errs.length) { status.className = 'no'; status.textContent = errs.slice(0, 5).join('; '); return; }
      mine = mine.filter(x => x.id !== pack.id).concat(pack);
      saveMine();
      location.hash = `#/learn/${enc(pack.id)}`;
    });
  }
  async function importFile(file) {
    const note = s => { const n = $('#lnote'); if (n) n.textContent = s; };
    let data;
    try { data = JSON.parse(await file.text()); } catch { return note('That file is not a topic file (it is not valid JSON).'); }
    const added = [], bad = [];
    for (const raw of Array.isArray(data) ? data : [data]) {
      if (!raw || typeof raw !== 'object') { bad.push('an entry that is not a topic'); continue; }
      const p = cleanPack(raw);
      if (!p.id || builtins.some(b => b.id === p.id)) p.id = newId(String(p.title || 'topic'));   // never shadow a built-in topic
      const errs = checkPack(p);
      if (errs.length) { bad.push(`${p.title || 'Untitled'}: ${errs.slice(0, 3).join('; ')}`); continue; }
      mine = mine.filter(x => x.id !== p.id).concat(p);
      const e = cleanExtras(raw.extras);
      if (Object.keys(e).length) extras[p.id] = e; else delete extras[p.id];
      added.push(p.title);
    }
    saveMine();
    sv('clp.learn.extras', extras);
    home();
    note([added.length && `Imported: ${added.join(', ')}.`, bad.length && `Skipped ${bad.join(' / ')}.`].filter(Boolean).join(' '));
  }
  function exportPack(p) {
    const { builtin, ...plain } = p;
    if (extras[p.id]) plain.extras = extras[p.id];   // variations and pictures travel with the topic
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(plain, null, 1)], { type: 'application/json' }));
    a.download = `${p.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function forget(p) {
    for (const k of Object.keys(srs)) if (k.startsWith(p.id + '|')) delete srs[k];
    delete exams[p.id];
    sv('clp.learn.srs', srs); sv('clp.learn.exams', exams);
  }

  // ---------- events ----------
  function act(a, el) {
    const p = el.dataset.id && find(el.dataset.id);
    if (a === 'pick') pick(Number(el.dataset.k));
    else if (a === 'next') next();
    else if (a === 'flip') flip();
    else if (a === 'hint') hint();
    else if (a === 'ehint') examHint(Number(el.dataset.n));
    else if (a === 'knew' && run && run.state === 'shown') { record(run.queue[run.i], el.dataset.v === '1'); run.state = 'shown'; next(); }
    else if (a === 'again' && run && run.state === 'done') startRun(run.p, run.again.mode, run.again.area);
    else if (a === 'retake' && exam) startExam(exam.p, exam.real);
    else if (a === 'import') $('#limport').click();
    else if (a === 'export' && p) exportPack(p);
    else if (a === 'reset' && p && confirm(`Forget all progress and exam results for “${p.title}”?`)) { forget(p); topic(p); }
    else if (a === 'delete' && p && !p.builtin && confirm(`Delete “${p.title}” and its progress? Export it first if you may want it back.`)) {
      forget(p); mine = mine.filter(x => x.id !== p.id); saveMine(); delete extras[p.id]; sv('clp.learn.extras', extras); location.hash = '#/learn';
    }
    else if (a === 'unvar' && p) { setExtra(p, el.dataset.q, e => ({ variants: (e.variants || []).filter((_, n) => n !== Number(el.dataset.n)) })); browse(p, ''); }
    else if (a === 'unimg' && p) { setExtra(p, el.dataset.q, () => ({ image: null })); browse(p, ''); }
  }
  let wired = false;
  function wire() {
    if (wired) return;
    wired = true;
    document.addEventListener('click', e => { const el = e.target.closest('[data-lact]'); if (el && el.tagName === 'BUTTON') act(el.dataset.lact, el); });
    document.addEventListener('keydown', e => {
      if (!run || !/^#\/learn\//.test(location.hash) || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;   // the focused button handles these
      const n = '123456'.indexOf(e.key);
      if (run.state === 'ask' && run.order && n >= 0) { e.preventDefault(); pick(n); }
      else if (run.state === 'ask' && (e.key === 'h' || e.key === 'H')) { e.preventDefault(); hint(); }
      else if (run.state === 'ask' && !run.order && e.key === ' ') { e.preventDefault(); flip(); }
      else if (run.state === 'shown' && !run.order && (e.key === '1' || e.key === '2')) { e.preventDefault(); act('knew', { dataset: { v: e.key === '2' ? '1' : '0' } }); }
      else if (run.state === 'shown' && e.key === 'Enter') { e.preventDefault(); next(); }
      else if (run.state === 'done' && e.key === 'Enter') { e.preventDefault(); startRun(run.p, run.again.mode, run.again.area); }
    });
  }

  // What learn-ai.js needs from here. Only verified items reach addVariant and savePack (learn-ai's saveCands).
  const ui = () => ({
    load: ld, save: sv, esc, page, ctx, find, areasOf, mine: () => mine, srs: () => srs,
    setImage: (p, qid, image) => setExtra(p, qid, () => ({ image })),
    addVariant: (p, qid, v) => setExtra(p, qid, e => ({ variants: [...(e.variants || []), v] })),
    savePack: raw => {
      const pack = cleanPack({ ...raw, id: raw.id && !builtins.some(b => b.id === raw.id) ? raw.id : newId(String(raw.title || 'topic')) });
      const errs = checkPack(pack);
      if (errs.length) { alert(`Could not save the topic: ${errs.slice(0, 3).join('; ')}`); return null; }
      mine = mine.filter(x => x.id !== pack.id).concat(pack);
      saveMine();
      return pack.id;
    },
  });

  // Routes: #/learn, #/learn/new[/title], #/learn/ai[/title], #/learn/<topic>[/quiz|missed|cards|browse[/<area>]|exam[/real]|edit|ai]
  function view(parts, c) {
    ctx = c;
    if (!srs) {
      srs = obj(ld('clp.learn.srs', {}));
      exams = obj(ld('clp.learn.exams', {}));
      const saved = ld('clp.learn.mine', []);
      mine = (Array.isArray(saved) ? saved : []).map(p => (p && typeof p === 'object' ? cleanPack(p) : null)).filter(p => p && !checkPack(p).length && !builtins.some(b => b.id === p.id));
      extras = Object.fromEntries(Object.entries(obj(ld('clp.learn.extras', {}))).map(([k, v]) => [k, cleanExtras(v)]).filter(([, v]) => Object.keys(v).length));
    }
    wire();
    run = null;
    if (exam && !exam.done) { clearInterval(exam.timer); exam = null; }
    const [id, mode, arg] = parts.filter(Boolean);
    const here = id && id !== 'new' && id !== 'ai' && find(id);
    ctx.nav('learn', here ? topicBar(here, mode === 'edit' ? '' : mode) : homeBar());
    if (!id) return home();
    if (id === 'new') return editor(null, mode);
    if (id === 'ai') return root.Learn.ai ? root.Learn.ai.studio(ui(), mode) : home();
    const p = find(id);
    if (!p) { ctx.app.innerHTML = page(null, '<p class="muted">That topic is not in this browser. It may have been deleted.</p>'); return; }
    const area = arg && Object.hasOwn(areasOf(p), arg) ? arg : '';
    if (mode === 'ai' && root.Learn.ai) root.Learn.ai.tools(ui(), p);
    else if (mode === 'edit' && !p.builtin) editor(p);
    else if (mode === 'exam') startExam(p, arg === 'real');
    else if (mode === 'browse') browse(p, area);
    else if (['quiz', 'missed', 'cards'].includes(mode)) startRun(p, mode, area);
    else topic(p);
  }

  root.Learn = { add, builtins, gens, numeric, review, pickQueue, buildExam, passMark, choiceOrder, hintOf, strike, parse, toText, checkPack, cleanPack, cleanExtras, isMC, INTERVALS, IMG_HOST, dueNow, view };
})(typeof window !== 'undefined' ? window : globalThis);
