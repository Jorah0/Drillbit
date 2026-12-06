/* Shared engine: problem registry, starter-code generation, test runners and result comparison.
   Loaded by index.html (browser) and scripts/verify.mjs (Node). No DOM access in this file. */
(function (root) {
  'use strict';

  const LANGS = {
    python:     { label: 'Python',     runner: 'python' },
    javascript: { label: 'JavaScript', runner: 'js' },
    typescript: { label: 'TypeScript', runner: 'ts' },
    java:       { label: 'Java' },
    cpp:        { label: 'C++' },
    csharp:     { label: 'C#' },
    go:         { label: 'Go' },
    sql:        { label: 'SQL',        runner: 'sql' },
  };
  // "core" problems (language-neutral algorithms) are offered in every general-purpose language.
  const CORE = ['python', 'javascript', 'typescript', 'java', 'cpp', 'csharp', 'go'];
  const problems = [];
  const add = (...ps) => { problems.push(...ps); };
  const langsOf = p => (p.langs === 'core' ? CORE : p.langs);
  const forLang = lang => problems.filter(p => langsOf(p).includes(lang));

  // ---------- type spellings: python, typescript, java, cpp, csharp, go ----------
  const TYPES = {
    'int':        ['int', 'number', 'int', 'int', 'int', 'int'],
    'double':     ['float', 'number', 'double', 'double', 'double', 'float64'],
    'bool':       ['bool', 'boolean', 'boolean', 'bool', 'bool', 'bool'],
    'string':     ['str', 'string', 'String', 'string', 'string', 'string'],
    'void':       ['None', 'void', 'void', 'void', 'void', ''],
    'int[]':      ['List[int]', 'number[]', 'int[]', 'vector<int>', 'int[]', '[]int'],
    'int[][]':    ['List[List[int]]', 'number[][]', 'int[][]', 'vector<vector<int>>', 'int[][]', '[][]int'],
    'string[]':   ['List[str]', 'string[]', 'String[]', 'vector<string>', 'string[]', '[]string'],
    'char[][]':   ['List[List[str]]', 'string[][]', 'char[][]', 'vector<vector<char>>', 'char[][]', '[][]byte'],
    'intLists':   ['List[List[int]]', 'number[][]', 'List<List<Integer>>', 'vector<vector<int>>', 'IList<IList<int>>', '[][]int'],
    'strList':    ['List[str]', 'string[]', 'List<String>', 'vector<string>', 'IList<string>', '[]string'],
    'strLists':   ['List[List[str]]', 'string[][]', 'List<List<String>>', 'vector<vector<string>>', 'IList<IList<string>>', '[][]string'],
    'ListNode':   ['Optional[ListNode]', 'ListNode | null', 'ListNode', 'ListNode*', 'ListNode', '*ListNode'],
    'ListNode[]': ['List[Optional[ListNode]]', 'Array<ListNode | null>', 'ListNode[]', 'vector<ListNode*>', 'ListNode[]', '[]*ListNode'],
    'TreeNode':   ['Optional[TreeNode]', 'TreeNode | null', 'TreeNode', 'TreeNode*', 'TreeNode', '*TreeNode'],
  };
  const COL = { python: 0, typescript: 1, java: 2, cpp: 3, csharp: 4, go: 5 };
  const ty = (t, lang) => {
    if (!TYPES[t]) throw new Error('unknown type ' + t);
    return TYPES[t][COL[lang]];
  };
  const cppParam = t => (/^(int|double|bool|ListNode|TreeNode)$/.test(t) ? ty(t, 'cpp') : ty(t, 'cpp') + '&');
  const goRet = t => (ty(t, 'go') ? ' ' + ty(t, 'go') : '');
  // topKFrequent → top_k_frequent, evalRPN → eval_rpn (kept identical to _pp_snake in the Python prelude)
  const snake = s => s.replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
  const pascal = s => s[0].toUpperCase() + s.slice(1);

  const NODE_NOTE = {
    python: '# Provided: class ListNode(val=0, next=None) and class TreeNode(val=0, left=None, right=None)',
    javascript: '// Provided: class ListNode { val, next } and class TreeNode { val, left, right }',
    typescript: '// Provided: class ListNode { val: number; next: ListNode | null } and class TreeNode { val: number; left, right: TreeNode | null }',
    java: '// Provided: class ListNode { int val; ListNode next; ListNode(int val) } and class TreeNode { int val; TreeNode left, right; TreeNode(int val) }',
    cpp: '// Provided: struct ListNode { int val; ListNode *next; ListNode(int x) }; struct TreeNode { int val; TreeNode *left, *right; TreeNode(int x) };',
    csharp: '// Provided: public class ListNode { public int val; public ListNode next; } and public class TreeNode { public int val; public TreeNode left, right; }',
    go: '// Provided: type ListNode struct { Val int; Next *ListNode } and type TreeNode struct { Val int; Left, Right *TreeNode }',
  };

  function fnStarter({ fn, params, ret }, lang) {
    const typed = sep => params.map(([n, t]) => `${n}${sep}${ty(t, lang)}`).join(', ');
    const names = params.map(x => x[0]).join(', ');
    switch (lang) {
      case 'python': return `def ${snake(fn)}(${typed(': ')}) -> ${ty(ret, lang)}:\n    pass`;
      case 'javascript': return `// ${fn}(${params.map(([n, t]) => `${n}: ${ty(t, 'typescript')}`).join(', ')}): ${ty(ret, 'typescript')}\nfunction ${fn}(${names}) {\n  \n}`;
      case 'typescript': return `function ${fn}(${typed(': ')}): ${ty(ret, lang)} {\n  \n}`;
      case 'java': return `class Solution {\n    public ${ty(ret, lang)} ${fn}(${params.map(([n, t]) => `${ty(t, lang)} ${n}`).join(', ')}) {\n        \n    }\n}`;
      case 'cpp': return `class Solution {\npublic:\n    ${ty(ret, lang)} ${fn}(${params.map(([n, t]) => `${cppParam(t)} ${n}`).join(', ')}) {\n        \n    }\n};`;
      case 'csharp': return `public class Solution {\n    public ${ty(ret, lang)} ${pascal(fn)}(${params.map(([n, t]) => `${ty(t, lang)} ${n}`).join(', ')}) {\n        \n    }\n}`;
      case 'go': return `func ${fn}(${typed(' ')})${goRet(ret)} {\n\t\n}`;
    }
  }

  function designStarter({ cls, ctor, methods }, lang) {
    const py = ps => ps.map(([n, t]) => `, ${n}: ${ty(t, 'python')}`).join('');
    const ts = ps => ps.map(([n, t]) => `${n}: ${ty(t, 'typescript')}`).join(', ');
    const cl = ps => ps.map(([n, t]) => `${ty(t, lang)} ${n}`).join(', ');
    const names = ps => ps.map(x => x[0]).join(', ');
    switch (lang) {
      case 'python': return `class ${cls}:\n    def __init__(self${py(ctor)}):\n        pass\n` +
        methods.map(([m, ps, r]) => `\n    def ${snake(m)}(self${py(ps)}) -> ${ty(r, lang)}:\n        pass\n`).join('');
      case 'javascript': return `class ${cls} {\n  constructor(${names(ctor)}) {\n    \n  }\n` +
        methods.map(([m, ps]) => `\n  ${m}(${names(ps)}) {\n    \n  }\n`).join('') + '}';
      case 'typescript': return `class ${cls} {\n  constructor(${ts(ctor)}) {\n    \n  }\n` +
        methods.map(([m, ps, r]) => `\n  ${m}(${ts(ps)}): ${ty(r, lang)} {\n    \n  }\n`).join('') + '}';
      case 'java': return `class ${cls} {\n    public ${cls}(${cl(ctor)}) {\n        \n    }\n` +
        methods.map(([m, ps, r]) => `\n    public ${ty(r, lang)} ${m}(${cl(ps)}) {\n        \n    }\n`).join('') + '}';
      case 'cpp': return `class ${cls} {\npublic:\n    ${cls}(${ctor.map(([n, t]) => `${cppParam(t)} ${n}`).join(', ')}) {\n        \n    }\n` +
        methods.map(([m, ps, r]) => `\n    ${ty(r, lang)} ${m}(${ps.map(([n, t]) => `${cppParam(t)} ${n}`).join(', ')}) {\n        \n    }\n`).join('') + '};';
      case 'csharp': return `public class ${cls} {\n    public ${cls}(${cl(ctor)}) {\n        \n    }\n` +
        methods.map(([m, ps, r]) => `\n    public ${ty(r, lang)} ${pascal(m)}(${cl(ps)}) {\n        \n    }\n`).join('') + '}';
      case 'go': return `type ${cls} struct {\n\t\n}\n\nfunc Constructor(${ctor.map(([n, t]) => `${n} ${ty(t, lang)}`).join(', ')}) ${cls} {\n\t\n}\n` +
        methods.map(([m, ps, r]) => `\nfunc (this *${cls}) ${pascal(m)}(${ps.map(([n, t]) => `${n} ${ty(t, lang)}`).join(', ')})${goRet(r)} {\n\t\n}\n`).join('');
    }
  }

  function starter(p, lang) {
    if (p.starter && p.starter[lang] != null) return p.starter[lang].trim() + '\n';
    if (lang === 'sql') return '-- Write one SELECT statement (SQLite dialect)\nSELECT ';
    if (!p.sig && !p.design) return '';
    const usesNodes = /ListNode|TreeNode/.test(JSON.stringify(p.sig || p.design));
    const body = p.design ? designStarter(p.design, lang) : fnStarter(p.sig, lang);
    return (usesNodes ? NODE_NOTE[lang] + '\n\n' : '') + body + '\n';
  }

  function solutionFor(p, lang) {
    const s = p.solutions || {};
    if (s[lang]) return { code: s[lang].trim(), note: '' };
    if (lang === 'typescript' && s.javascript) return { code: s.javascript.trim(), note: 'JavaScript reference (valid TypeScript as-is; add type annotations as practice).' };
    return null;
  }

  // ---------- scaffold: the reference with one key line taken out and marked, so you finish one line instead of a blank page.
  // "Fix the bug" problems get their buggy code with the broken line marked. Returns { code, line (1-based), hint } or null.
  const COMMENT = { python: '#', sql: '--' };
  const SKIP_LINE = /^(def|class|async|function|func|type|public|private|protected|internal|static|interface|struct|template|using|import|from|package|namespace|#include|@|else|elif|try|finally|except|catch|case|default|return;?$|pass$|break;?$|continue;?$|\/\/|#|--|\/\*|\*)/;
  // A nudge, not the answer: at most the first keyword(s), the call name, or the left side of an assignment.
  const KEYWORD = /^(if|for|foreach|while|return|yield|throw|await|SELECT|FROM|WHERE|JOIN|ON|AND|OR|GROUP|ORDER|HAVING|LIMIT|UNION|WITH|CASE)\b/i;
  function hintFor(t) {
    const two = t.match(/^(LEFT|RIGHT|INNER|OUTER|CROSS|GROUP|ORDER|UNION)\s+\w+/i);
    if (two) return two[0];
    if (KEYWORD.test(t)) return t.match(KEYWORD)[0];
    const assign = t.match(/^([^=]*?[^=!<>+\-*/%&|^:\s])\s*([+\-*/%:]?=)(?![=>])/);
    if (/\{/.test(t) && !(assign && !/[({]/.test(assign[1]))) return (t.match(/^[^(]*\(/) || [t.split(/\s+/)[0]])[0];   // one-line method: its name
    if (assign) {
      const lhs = assign[1].trim(), words = lhs.split(/\s+/);
      return `${words.length <= 3 ? lhs : words[words.length - 1]} ${assign[2]}`;
    }
    return (t.match(/^[\w.$]+\(?/) || [t.split(/\s+/)[0]])[0];
  }
  function scaffold(p, lang) {
    if (p.kind === 'concept') return null;
    const ref = solutionFor(p, lang), c = COMMENT[lang] || '//';
    if (!ref) return null;
    if (p.topic === 'Debugging' && p.starter && p.starter[lang]) {
      // The author marks the bug (p.bugLine): a line diff cannot find it when the fix is a rewrite.
      const bug = p.starter[lang].trim().split('\n'), i = ((p.bugLine || {})[lang] || 0) - 1;
      if (i < 0 || i >= bug.length) return null;
      bug.splice(i, 0, `${bug[i].match(/^\s*/)[0]}${c} FIX: the bug is on the next line`);
      return { code: bug.join('\n') + '\n', line: i + 1, hint: 'the line under the FIX comment' };
    }
    const lines = ref.code.split('\n');
    const bare = l => l.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""').replace(/\s(#|\/\/|--)\s.*$/, '');   // strings + trailing comments out
    // Never gap a line that touches a loop-condition variable: without it the loop never ends and the tab freezes.
    const loopVars = new Set();
    for (const l of lines) {
      // `while …` and Go's condition-only `for cond {`; counted for-loops advance in their header, so they are safe.
      const m = bare(l).match(/\bwhile\b(.*)/) || (lang === 'go' && bare(l).match(/^\s*for\s+([^;{]*\b(?!range\b)\w+\s*[<>!=]=?[^;{]*)\{\s*$/));
      if (m) for (const v of m[1].match(/[A-Za-z_$][\w$]*/g) || []) loopVars.add(v);
    }
    ['len', 'length', 'size', 'Count', 'Length', 'null', 'None', 'nil', 'true', 'false', 'True', 'False', 'not', 'and', 'or', 'is', 'in', 'let', 'var', 'int', 'const', 'range', 'auto'].forEach(k => loopVars.delete(k));
    const touchesLoop = t => (t.match(/[A-Za-z_$][\w$]*/g) || []).some(v => loopVars.has(v));
    // Lines inside a while-style loop body (found by indentation) may be its only exit: never gap them.
    const ind = l => l.match(/^\s*/)[0].length, inLoop = new Set();
    // Also protected: C-style loops with an empty step or a bound that can grow (`i < q.length`, BFS over a growing
    // queue), and Python `for x in q` when q is appended to.
    const grows = name => new RegExp(`\\b${name}\\.(push|push_back|add|Add|append|unshift|offer|enqueue|Enqueue|emplace_back)\\(`).test(ref.code);
    const growing = l => {
      const m = l.match(/^\s*for\s*\(([^;]*);([^;]*);([^)]*)\)/);
      return !!m && (!m[3].trim() || [...m[2].matchAll(/(\w+)\s*\.\s*(length|size\(\)|Count|Length)/g)].some(x => grows(x[1])));
    };
    const pyGrowing = l => { const m = lang === 'python' && l.match(/^\s*for\s+.+\s+in\s+(\w+)\s*:/); return !!m && ref.code.includes(`${m[1]}.append(`); };
    lines.forEach((l, i) => {
      if (!/^\s*(while\b|do\s*\{|for\s*\{|for\s*\([^;]*;\s*;)/.test(l) && !growing(l) && !pyGrowing(l) &&
        !(lang === 'go' && /^\s*for\s+[^;{]*\{\s*$/.test(l) && !/\brange\b/.test(l))) return;
      for (let j = i + 1; j < lines.length && (!lines[j].trim() || ind(lines[j]) > ind(l)); j++) inLoop.add(j);
    });
    // Inside docstrings and /* */ comments: never a candidate.
    const inText = new Set();
    for (let i = 0, open = null; i < lines.length; i++) {
      const l = lines[i];
      if (open) { inText.add(i); if (l.includes(open)) open = null; continue; }
      const q = (l.match(/"""|'''/g) || []).length;
      if (q % 2) { inText.add(i); open = l.match(/"""|'''/)[0]; }
      else if (/\/\*/.test(l) && !/\*\//.test(l)) { inText.add(i); open = '*/'; }
    }
    // ponytail: "longest line = most logic", with plain setup (`= new Map()`, `make(...)`, `= []`, `= 0`) ranked low.
    const score = t => t.length * (/(:?=)\s*(new\b|make\(|\[\]|\{\}|0;?$|-1;?$|dict\(\)|set\(\)|""|Counter\(\)|defaultdict\(|deque\()/.test(t) ? 0.3 : 1);
    const pick = strict => {
      let depth = 0, best = -1;
      lines.forEach((l, i) => {
        const t = bare(l).trim(), opens = (t.match(/[([]/g) || []).length, closes = (t.match(/[)\]]/g) || []).length;
        const indented = i + 1 < lines.length && ind(lines[i + 1]) > ind(l);
        const next = (lines.slice(i + 1).find(x => x.trim()) || '').trim();
        const prev = bare(lines.slice(0, i).reverse().find(x => x.trim()) || '').trim();
        const cont = lang === 'python' ? /(\band|\bor|[+\-*/,(\[=\\])$/
          : lang === 'sql' ? /(\b(AND|OR|ON|JOIN|WHERE|SELECT|FROM|BY|AS|WHEN|THEN|ELSE)|[,(=+\-*/])$/i
          : /(&&|\|\||[+\-*/?:=,(\[\\]|=>)$/;   // Python's `:` opens a block
        if (cont.test(prev) || inText.has(i)) { depth += opens - closes; return; }   // continuation of the line above
        // the whole body of a braceless `for (…)` / `if (…)` / `else`: the next statement would silently take its place
        // …and a braceless header itself: its body would then run unconditionally
        if (/^(if|for|foreach|while|else if)\b.*\)$|^else$/.test(prev) || /^(if|for|foreach|while|else if)\b.*\)$/.test(t)) { depth += opens - closes; return; }
        if (/^(else|elif|except|catch|finally)\b/.test(next) && !/^[}]/.test(next)) { depth += opens - closes; return; }   // `if … stmt` + `else`
        const ok = depth === 0 && opens === closes && t.length > 3 && !SKIP_LINE.test(t) && !/^(while|do|for\s*\{)\b/.test(t) && !inLoop.has(i) &&
          (t.match(/{/g) || []).length === (t.match(/}/g) || []).length && !/^[}\])]/.test(t) &&
          !/[:{([,+\-*/=&|?\\]$|=>$/.test(t) && !(lang === 'python' && (indented || /^("""|''')/.test(t))) && !(strict && touchesLoop(t));
        if (ok && (best < 0 || score(t) > score(lines[best].trim()))) best = i;
        depth += opens - closes;
      });
      return best;
    };
    let best = pick(true);
    if (best < 0) best = pick(false);   // e.g. only `return nums[lo]` after the loop is left: still safe to gap
    if (best < 0) return null;
    const indent = lines[best].match(/^\s*/)[0];
    const hint = hintFor(bare(lines[best]).trim());
    const note = `${c} TODO: write this line (it starts with ${JSON.stringify(hint)})`;
    lines[best] = indent + (lang === 'python' ? `pass  ${note}` : note);
    return { code: lines.join('\n') + '\n', line: best + 1, hint };
  }

  // ---------- linked list / tree conversion (tests are written as plain arrays) ----------
  class ListNode { constructor(val = 0, next = null) { this.val = val; this.next = next; } }
  class TreeNode { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right; } }
  const toList = a => { let h = null; for (let i = a.length - 1; i >= 0; i--) h = new ListNode(a[i], h); return h; };
  const fromList = n => { const out = []; while (n && out.length < 10000) { out.push(n.val); n = n.next; } return out; };
  function toTree(a) {
    if (!a.length || a[0] == null) return null;
    const rootNode = new TreeNode(a[0]), q = [rootNode];
    let i = 1;
    while (q.length && i < a.length) {
      const n = q.shift();
      if (i < a.length && a[i] != null) { n.left = new TreeNode(a[i]); q.push(n.left); }
      i++;
      if (i < a.length && a[i] != null) { n.right = new TreeNode(a[i]); q.push(n.right); }
      i++;
    }
    return rootNode;
  }
  function fromTree(r) {
    const out = [], q = [r];
    while (q.length && out.length < 10000) {
      const n = q.shift();
      if (n) { out.push(n.val); q.push(n.left, n.right); } else out.push(null);
    }
    while (out.length && out[out.length - 1] == null) out.pop();
    return out;
  }
  const IN = { 'ListNode': toList, 'ListNode[]': a => a.map(toList), 'TreeNode': toTree };
  const OUT = { 'ListNode': fromList, 'TreeNode': fromTree };
  const id = x => x;

  // ---------- comparison ----------
  const key = v => JSON.stringify(v);
  const sortAll = a => [...a].sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0));
  function normalize(v, mode) {
    if (!Array.isArray(v)) return v;
    if (mode === 'unordered') return sortAll(v);
    if (mode === 'unorderedDeep') return sortAll(v.map(x => (Array.isArray(x) ? sortAll(x) : x)));
    return v;
  }
  function same(got, exp, mode) {
    if (mode === 'float') return typeof got === 'number' && Math.abs(got - exp) < 1e-5;
    return got !== undefined && key(normalize(got, mode)) === key(normalize(exp, mode));
  }
  // Loose deep equality offered to JS/TS check snippets as eq(a, b).
  function eq(a, b) {
    if (a === b) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return Number.isNaN(a) && Number.isNaN(b);
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a), kb = Object.keys(b);
    return ka.length === kb.length && ka.every(k => eq(a[k], b[k]));
  }

  function describe(p, t) {
    if (p.design) return t.ops.map((op, i) => `${op}(${t.args[i].map(a => key(a)).join(', ')})`).join(' → ');
    return p.sig.params.map(([n], i) => `${n} = ${key(t.args[i])}`).join(', ');
  }
  const testResult = (p, t, got, error) => ({
    input: describe(p, t), expected: t.expected, got, error: error || null,
    pass: !error && same(got, t.expected, p.compare),
  });

  // ---------- JavaScript / TypeScript (in-process) ----------
  const fmt = v => { if (typeof v === 'string') return v; try { return JSON.stringify(v); } catch { return String(v); } };
  const timeout = (promise, ms) => Promise.race([promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error(`timed out after ${ms} ms (did a promise never settle?)`)), ms))]);

  function compileJS(code, lang) {
    if (lang !== 'typescript') return code;
    const ts = root.ts;
    if (!ts) throw new Error('TypeScript compiler is not loaded');
    return ts.transpile(code, { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None });
  }

  // ponytail: runs on the caller's thread, so a synchronous infinite loop freezes the tab; move into a Web Worker if that bites.
  async function runJS(p, code, lang) {
    const logs = [];
    const con = { log: (...a) => logs.push(a.map(fmt).join(' ')) };
    con.info = con.warn = con.error = con.debug = con.log;
    const src = compileJS(code, lang);
    const results = [];
    if (p.checks) {
      const make = new Function('console', 'eq', 'ListNode', 'TreeNode',
        `${src}\n;return [${p.checks.map(c => `async () => {\n${c.code}\n}`).join(',\n')}];`);
      const fns = make(con, eq, ListNode, TreeNode);
      for (let i = 0; i < fns.length; i++) {
        const c = p.checks[i];
        try {
          const r = await timeout(fns[i](), 4000);
          results.push({ input: c.name, code: c.code, pass: r === true, got: r, error: r === true ? null : 'check returned ' + fmt(r) });
        } catch (e) { results.push({ input: c.name, code: c.code, pass: false, error: String((e && e.message) || e) }); }
      }
      return { results, logs };
    }
    const name = p.design ? p.design.cls : p.sig.fn;
    const target = new Function('console', 'ListNode', 'TreeNode',
      `${src}\n;return typeof ${name} === 'undefined' ? undefined : ${name};`)(con, ListNode, TreeNode);
    if (typeof target !== 'function') throw new Error(`Define ${p.design ? 'class' : 'function'} ${name}`);
    for (const t of p.tests) {
      try {
        let got;
        if (p.design) {
          let obj; got = [];
          for (let i = 0; i < t.ops.length; i++) {
            const args = JSON.parse(key(t.args[i]));
            if (i === 0) { obj = new target(...args); got.push(null); continue; }
            if (typeof obj[t.ops[i]] !== 'function') throw new Error(`method ${t.ops[i]} is not defined`);
            const r = obj[t.ops[i]](...args);
            got.push(r === undefined ? null : r);
          }
        } else {
          const args = JSON.parse(key(t.args)).map((a, i) => (IN[p.sig.params[i][1]] || id)(a));
          got = (OUT[p.sig.ret] || id)(await timeout(Promise.resolve(target(...args)), 4000));
        }
        results.push(testResult(p, t, got));
      } catch (e) { results.push(testResult(p, t, undefined, String((e && e.message) || e))); }
    }
    return { results, logs };
  }

  // ---------- fresh random tests: inputs from p.gen(R), expected values from the verified JavaScript reference ----------
  function randomTools(seed) {
    let s = (seed >>> 0) || 1;
    const rand = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;   // ponytail: LCG, plenty for test inputs
    const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
    const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = int(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    return {
      rand, int, shuffle,
      bool: (p = 0.5) => rand() < p,
      pick: a => a[int(0, a.length - 1)],
      ints: (len, lo, hi) => Array.from({ length: len }, () => int(lo, hi)),
      str: (len, abc = 'abcdefghijklmnopqrstuvwxyz') => Array.from({ length: len }, () => abc[int(0, abc.length - 1)]).join(''),
      distinct: (len, lo, hi) => shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, len),
    };
  }
  async function freshTests(p, n = 5, seed = Date.now()) {
    const ref = solutionFor(p, 'javascript');
    if (!p.gen || !p.sig || !ref) return [];
    const R = randomTools(seed);
    const tests = Array.from({ length: n }, () => ({ args: p.gen(R), expected: null }));
    const { results } = await runJS({ ...p, tests, checks: null }, ref.code, 'javascript');
    return tests.flatMap((t, i) => (results[i].error ? [] : [{ args: t.args, expected: results[i].got, fresh: true }]));
  }

  // ---------- Python (driver source runs in Pyodide in the browser, in real python in verify) ----------
  const PY_PRELUDE = String.raw`
import json, sys, re, math, heapq, bisect, itertools, functools, collections, string, random
from typing import *
from collections import Counter, defaultdict, deque, OrderedDict
from functools import lru_cache, cache, reduce

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def _pp_to_list(a):
    head = None
    for v in reversed(a):
        head = ListNode(v, head)
    return head

def _pp_from_list(n):
    out = []
    while n is not None and len(out) < 10000:
        out.append(n.val)
        n = n.next
    return out

def _pp_to_tree(a):
    if not a or a[0] is None:
        return None
    root = TreeNode(a[0])
    q, i = deque([root]), 1
    while q and i < len(a):
        n = q.popleft()
        if i < len(a) and a[i] is not None:
            n.left = TreeNode(a[i])
            q.append(n.left)
        i += 1
        if i < len(a) and a[i] is not None:
            n.right = TreeNode(a[i])
            q.append(n.right)
        i += 1
    return root

def _pp_from_tree(r):
    out, q = [], deque([r])
    while q and len(out) < 10000:
        n = q.popleft()
        if n is None:
            out.append(None)
        else:
            out.append(n.val)
            q.append(n.left)
            q.append(n.right)
    while out and out[-1] is None:
        out.pop()
    return out

_PP_IN = {'ListNode': _pp_to_list, 'ListNode[]': lambda a: [_pp_to_list(x) for x in a], 'TreeNode': _pp_to_tree}
_PP_OUT = {'ListNode': _pp_from_list, 'TreeNode': _pp_from_tree}

def _pp_snake(s):
    s = re.sub(r'([A-Z]+)([A-Z][a-z])', r'\1_\2', s)
    return re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', s).lower()

def _pp_emit(d):
    print('\x1e' + json.dumps(d, default=lambda o: sorted(o) if isinstance(o, (set, frozenset)) else str(o)), flush=True)

def _pp_err(e):
    return type(e).__name__ + (': ' + str(e) if str(e) else '')

def _pp_main(spec_json):
    spec = json.loads(spec_json)
    g = globals()
    if spec['checks'] is not None:
        for c in spec['checks']:
            try:
                exec(c['code'], g)
                _pp_emit({'pass': True})
            except Exception as e:
                _pp_emit({'pass': False, 'error': _pp_err(e)})
        return
    name = spec['cls'] or spec['fn']
    target = g.get(name) if spec['cls'] else (g.get(_pp_snake(name)) or g.get(name))
    for t in spec['tests']:
        try:
            if target is None:
                raise NameError(('class ' + name) if spec['cls'] else ('function ' + _pp_snake(name)) + ' is not defined')
            if spec['cls']:
                obj, got = None, []
                for i, (op, args) in enumerate(zip(t['ops'], t['args'])):
                    if i == 0:
                        obj = target(*args)
                        got.append(None)
                    else:
                        m = getattr(obj, _pp_snake(op), None) or getattr(obj, op)
                        got.append(m(*args))
            else:
                args = [_PP_IN.get(ty, lambda x: x)(a) for ty, a in zip(spec['params'], t['args'])]
                got = _PP_OUT.get(spec['ret'], lambda x: x)(target(*args))
            _pp_emit({'got': got})
        except Exception as e:
            _pp_emit({'error': _pp_err(e)})
`;

  function pythonDriver(p, code) {
    const spec = {
      fn: p.sig ? p.sig.fn : null, cls: p.design ? p.design.cls : null,
      params: p.sig ? p.sig.params.map(x => x[1]) : [], ret: p.sig ? p.sig.ret : null,
      tests: p.tests || [], checks: p.checks || null,
    };
    return `${PY_PRELUDE}\n# ---- your code ----\n${code}\n\n_pp_main(${JSON.stringify(JSON.stringify(spec))})\n`;
  }

  function pythonResults(p, stdout, stderr) {
    const logs = [], outs = [];
    for (const line of stdout.split('\n')) {
      if (line.startsWith('\x1e')) outs.push(JSON.parse(line.slice(1)));
      else if (line.trim()) logs.push(line);
    }
    if (stderr && stderr.trim()) logs.push(stderr.trim());
    const missing = 'did not run (see console output)';
    const results = p.checks
      ? p.checks.map((c, i) => ({ input: c.name, code: c.code, pass: !!(outs[i] && outs[i].pass), error: outs[i] ? outs[i].error || null : missing }))
      : p.tests.map((t, i) => testResult(p, t, outs[i] ? outs[i].got : undefined, outs[i] ? outs[i].error : missing));
    return { results, logs };
  }

  // ---------- SQL (sql.js in the browser, sqlite3 in verify) ----------
  const cell = v => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
  function sqlResult(p, t, columns, rows, error) {
    const base = { input: t.name, expected: t.rows, got: rows, columns, error: error || null };
    if (error) return { ...base, pass: false };
    const g = rows.map(r => r.map(cell)), e = t.rows.map(r => r.map(cell));
    const width = p.columns ? p.columns.length : (e[0] || []).length;
    if (columns.length !== width) return { ...base, pass: false, error: `expected ${width} column(s)${p.columns ? ' (' + p.columns.join(', ') + ')' : ''}, got ${columns.length}` };
    return { ...base, pass: p.ordered ? key(g) === key(e) : key(sortAll(g)) === key(sortAll(e)) };
  }

  root.Practice = {
    LANGS, CORE, problems, add, langsOf, forLang, starter, solutionFor, scaffold, describe, freshTests, randomTools,
    runJS, pythonDriver, pythonResults, sqlResult, same, eq, snake, pascal,
  };
})(typeof window !== 'undefined' ? window : globalThis);
