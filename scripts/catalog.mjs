#!/usr/bin/env node
// Catalog your own code into practice problems. Local only: reads source files, writes problems/catalog.js.
//
//   node scripts/catalog.mjs                      scan the folder that contains this repo (e.g. ~/source/repos)
//   node scripts/catalog.mjs D:/work C:/code      scan specific folders (each child folder counts as one repo)
//   node scripts/catalog.mjs --max 300            keep up to 300 functions (default 150), spread across repos
//
// For every documented function of a practice-friendly size it makes two items:
//   • "Rebuild" problem — you get the doc comment + signature, write the body, compare with your original.
//   • "Read the code" card — you get the code without its docs, explain it, and the doc comment is the answer.
// Functions whose code or docs look like they contain secrets are skipped. The output contains your own code:
// keep problems/catalog.js out of anything you publish.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXT = { '.py': 'python', '.js': 'javascript', '.mjs': 'javascript', '.cjs': 'javascript', '.ts': 'typescript', '.tsx': 'typescript',
  '.java': 'java', '.cs': 'csharp', '.go': 'go', '.cpp': 'cpp', '.cc': 'cpp', '.cxx': 'cpp', '.hpp': 'cpp' };
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'bin', 'obj', 'vendor', 'venv', '.venv', 'env', '__pycache__',
  'target', 'coverage', '.next', '.nuxt', '.idea', '.vs', '.vscode', 'packages', 'third_party', 'external', 'Library', 'Temp']);
// ponytail: deliberately over-broad (skips anything that mentions credentials); false positives only cost practice items.
const SECRET = new RegExp([
  'api[_-]?key', 'secret', 'passw(or)?d', 'passwd', '\\bpwd\\b', 'passphrase', 'token', 'bearer\\s', 'credential', 'private[_-]?key',
  'connection[_ ]?string', '-----BEGIN', '[a-z][a-z0-9+.-]*://[^\\s/:@]+:[^\\s/@]+@',      // PEM blocks, user:password@ in URLs
  'AKIA[0-9A-Z]{16}', 'gh[pousr]_[A-Za-z0-9]{20,}', 'github_pat_', 'glpat-', '[sr]k_(live|test)_', 'sk-[A-Za-z0-9_-]{20,}', 'xox[abpr]-',
  'AIza[0-9A-Za-z_-]{20,}', 'eyJ[A-Za-z0-9_-]{8,}\\.eyJ', '["\'`][A-Za-z0-9+/_=-]{32,}["\'`]',  // JWTs, long key-like literals
].join('|'), 'i');
export const looksSecret = text => SECRET.test(text);
const NOT_NAMES = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'else', 'do', 'using', 'lock', 'foreach', 'sizeof', 'new', 'typeof', 'function']);
const MIN_LINES = 3, MAX_LINES = 60;

// ---------- extraction ----------
const SIG = {
  javascript: /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\([^)]*\)[^{]*\{\s*$/,
  java: /^\s*(?:(?:public|private|protected|static|final|synchronized|abstract|default)\s+)*(?:<[^>]+>\s+)?[\w<>[\],.? ]+?\s+([a-zA-Z_]\w*)\s*\([^)]*\)\s*(?:throws\s+[\w.,\s]+)?\{\s*$/,
  csharp: /^\s*(?:(?:public|private|protected|internal|static|async|virtual|override|sealed|unsafe|extern|partial|new|abstract)\s+)*[\w<>[\],.?() ]+?\s+([A-Za-z_]\w*)\s*(?:<[^>]+>)?\s*\([^)]*\)\s*(?:where\s+[^{]+)?\{\s*$/,
  cpp: /^\s*(?:(?:static|inline|virtual|constexpr|explicit|friend)\s+)*[\w:<>,*&\s]+?[\s*&]([A-Za-z_][\w:]*)\s*\([^;]*\)\s*(?:const)?\s*(?:noexcept)?\s*(?:override)?\s*\{\s*$/,
  go: /^func\s+(?:\([^)]*\)\s*)?([A-Za-z_]\w*)\s*(?:\[[^\]]*\])?\s*\([^)]*\)[^{]*\{\s*$/,
};
SIG.typescript = /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*\([^)]*\)[^{]*\{\s*$/;

const dedent = lines => {
  const pad = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^\s*/)[0].length));
  return lines.map(l => l.slice(Math.min(pad, l.match(/^\s*/)[0].length)));
};

// Index just past the brace that closes the one opened at `open`, skipping strings and comments. -1 if unbalanced.
function closeBrace(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) return -1; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2); if (i < 0) return -1; i++; continue; }
    if (c === '"' || c === "'" || c === '`') {
      // ' and " strings end at the line break: a stray quote (regex literal, C++ digit separator) only derails one line.
      for (i++; i < src.length && src[i] !== c && (c === '`' || src[i] !== '\n'); i++) if (src[i] === '\\') i++;
      continue;
    }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return i + 1;
  }
  return -1;
}

// Comment lines directly above line `at` (skipping annotations/attributes), with markers stripped.
function docAbove(lines, at) {
  const doc = [];
  let i = at - 1;
  while (i >= 0 && /^\s*(@\w|\[\w)/.test(lines[i])) i--;
  for (; i >= 0; i--) {
    const t = lines[i].trim();
    if (!/^(\/\/\/?|\/\*\*?|\*\/?|\*)/.test(t)) break;
    doc.unshift(t.replace(/^\/\/\/?\s?|^\/\*\*?\s?|\*\/$|^\*\s?/g, '').replace(/<\/?(summary|remarks|returns|para)>/g, '').trim());
  }
  return doc.filter(Boolean).join('\n').trim();
}

export function extract(src, lang) {
  const lines = src.split(/\r?\n/), found = [];
  if (lang === 'python') {
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(/^(\s*)(?:async\s+)?def\s+([A-Za-z_]\w*)\s*\(/);
      if (!m) continue;
      const indent = m[1].length, sigEnd = /\)\s*(->[^:]+)?:\s*(#.*)?$/;
      let end = i;
      while (end < lines.length && end - i < 12 && !sigEnd.test(lines[end])) {       // multi-line signatures
        if (/\)\s*(->[^:]+)?:\s*[^\s#]/.test(lines[end])) break;                      // one-liner `def f(x): return x`
        end++;
      }
      if (end >= lines.length || !sigEnd.test(lines[end])) continue;
      let j = end + 1;
      while (j < lines.length && (!lines[j].trim() || lines[j].match(/^\s*/)[0].length > indent)) j++;
      while (j > end + 1 && !lines[j - 1].trim()) j--;
      const body = lines.slice(end + 1, j), first = body.findIndex(l => l.trim());
      if (first < 0) continue;
      body[first] = body[first].replace(/^(\s*)[rRuU](?=["'])/, '$1');   // r"""…""" / u"""…""" docstrings
      const q = body[first].trim().slice(0, 3);
      if (q !== '"""' && q !== "'''") continue;
      let k = first;
      if (!(body[first].trim().length > 3 && body[first].trim().endsWith(q))) { k++; while (k < body.length && !body[k].includes(q)) k++; }
      const doc = body.slice(first, k + 1).join('\n').replace(/"""|'''/g, '').split('\n').map(l => l.trim()).join('\n').trim();
      const sigLines = lines.slice(i, end + 1), rest = body.slice(k + 1);
      found.push({ name: m[2], line: i + 1, doc, signature: dedent(sigLines).join('\n'),
        code: dedent([...sigLines, ...body]).join('\n'), bare: dedent([...sigLines, ...rest]).join('\n'), bodyLines: rest.filter(l => l.trim()).length });
      i = j - 1;
    }
    return found;
  }
  const sig = SIG[lang];
  const offsets = [];
  for (let i = 0, o = 0; i < lines.length; i++) { offsets.push(o); o += lines[i].length + 1; }
  const joined = lines.join('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].length > 300) continue;   // the Java/C# signature regexes backtrack badly on very long padded lines
    const m = lines[i].match(sig);
    if (!m || NOT_NAMES.has(m[1])) continue;
    const doc = docAbove(lines, i);
    if (!doc) continue;
    const end = closeBrace(joined, offsets[i] + lines[i].lastIndexOf('{'));
    if (end < 0) continue;
    const fn = joined.slice(offsets[i], end).split('\n');
    found.push({ name: m[1].split('::').pop(), line: i + 1, doc, signature: dedent([lines[i]])[0].trim(),
      code: dedent(fn).join('\n'), bare: dedent(fn).join('\n'), bodyLines: fn.length - 2 });
  }
  return found;
}

// ---------- problems ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
function starterFor(f, lang) {
  if (lang === 'python') return `${f.signature}\n    pass`;
  const indent = lang === 'go' ? '\t' : '    ';
  return `${f.signature}\n${indent}\n}`;
}
// The id leaves out the line number, so editing the file above a function keeps its review progress.
export function toItems(f, lang, repo, rel) {
  const id = `mine-${slug(repo)}-${slug(rel)}-${slug(f.name)}`, where = `${repo}/${rel.replace(/\\/g, '/')}:${f.line}`;
  const difficulty = f.bodyLines < 12 ? 'Easy' : f.bodyLines < 30 ? 'Medium' : 'Hard';
  return [
    { id, catalog: true, title: `Rebuild ${f.name}()`, difficulty, topic: `From your code: ${repo}`, langs: [lang],
      description: `<p>Re-implement this function from your own codebase (<code>${esc(where)}</code>) using only its documentation:</p><pre>${esc(f.doc)}</pre>`,
      hints: ['Write down the inputs, outputs and edge cases the doc implies before coding.', 'Only open the reference once you have a working version — then diff the two.'],
      approach: `Compare with your original in <code>${esc(where)}</code>: did you handle the same edge cases? Is either version simpler?`,
      tasks: ['Implements everything the documentation promises', 'Handles the edge cases the original handles (empty input, errors, limits)', 'Same or better time/space complexity than the original', 'No more code than needed — and you noted anything the original could improve'],
      starter: { [lang]: starterFor(f, lang) }, solutions: { [lang]: f.code } },
    { id: `${id}-read`, catalog: true, kind: 'concept', title: `What does ${f.name}() do?`, topic: `From your code: ${repo}`, langs: [lang],
      description: `<p>Explain what this function from <code>${esc(where)}</code> does, its inputs/outputs and its edge cases:</p><pre>${esc(f.bare)}</pre>`,
      answer: `<pre>${esc(f.doc)}</pre>` },
  ];
}

function* walk(dir, depth = 0) {
  if (depth > 12) return;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    if (e.name.startsWith('.') && e.name !== '.') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) yield* walk(p, depth + 1); }
    else if (e.isFile()) yield p;
  }
}

function main() {
  const args = process.argv.slice(2);
  const maxAt = args.indexOf('--max');
  const max = maxAt >= 0 ? Number(args.splice(maxAt, 2)[1]) : 150;
  if (!Number.isInteger(max) || max < 1) { console.error('--max needs a positive whole number, e.g. --max 300'); process.exit(2); }
  const dirs = args.length ? args.map(d => path.resolve(d)) : [path.dirname(ROOT)];
  const byRepo = new Map();
  let files = 0, skippedSecret = 0;
  for (const base of dirs) {
    for (const file of walk(base)) {
      if (file.toLowerCase().startsWith((ROOT + path.sep).toLowerCase())) continue;   // not this app's own code
      const lang = EXT[path.extname(file).toLowerCase()];
      const rel = path.relative(base, file);
      if (!lang || /\.(min|d)\.[jt]s$|\.(test|spec)\.|_test\.go$|[\\/](tests?|__tests__|migrations)[\\/]/i.test(file) || /secret|credential|\.env|private|\bkeys?\b/i.test(rel)) continue;
      let src;
      try { if (fs.statSync(file).size > 256 * 1024) continue; src = fs.readFileSync(file, 'utf8'); } catch { continue; }
      files++;
      const parts = rel.split(path.sep);
      const repo = parts.length > 1 ? parts[0] : path.basename(base), inRepo = parts.length > 1 ? parts.slice(1).join('/') : rel;
      for (const f of extract(src, lang)) {
        if (f.bodyLines < MIN_LINES || f.bodyLines > MAX_LINES) continue;
        if (looksSecret(f.code) || looksSecret(f.doc)) { skippedSecret++; continue; }
        if (!byRepo.has(repo)) byRepo.set(repo, []);
        byRepo.get(repo).push(toItems(f, lang, repo, inRepo));
      }
    }
  }
  const picked = [], queues = [...byRepo.values()];                     // round-robin across repos for variety
  for (let round = 0; picked.length < max && queues.some(q => q.length > round); round++)
    for (const q of queues) if (q[round] && picked.length < max) picked.push(q[round]);
  const items = picked.flat(), seen = new Set();
  const unique = items.filter(p => !seen.has(p.id) && seen.add(p.id));
  const out = path.join(ROOT, 'problems', 'catalog.js');
  fs.writeFileSync(out, `// Generated by scripts/catalog.mjs on ${new Date().toISOString().slice(0, 10)}. Contains code from your own repositories: keep it local.\n` +
    `Practice.add(...${JSON.stringify(unique, null, 1)});\n`);
  const langs = {};
  for (const p of unique) if (!p.kind) langs[p.langs[0]] = (langs[p.langs[0]] || 0) + 1;
  console.log(`Scanned ${files} source files in ${dirs.join(', ')}`);
  console.log(`Catalogued ${picked.length} functions from ${byRepo.size} repos → ${unique.length} problems/cards in problems/catalog.js`);
  console.log('Per language:', JSON.stringify(langs));
  if (skippedSecret) console.log(`Skipped ${skippedSecret} functions that looked like they handle secrets.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) main();
