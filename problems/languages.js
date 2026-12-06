// Language-specific interview problems for the runnable languages: JavaScript, TypeScript and Python.
// Each is graded by `checks`: JS/TS check bodies return true to pass (eq() = deep equality); Python checks are asserts.
(() => {
const r = String.raw;
const SLEEP = 'const sleep = ms => new Promise(res => setTimeout(res, ms));\n';
const js = (id, title, difficulty, topic, rest) => ({ id, title, difficulty, topic, langs: ['javascript'], ...rest });
const ts = (id, title, difficulty, topic, rest) => ({ id, title, difficulty, topic, langs: ['typescript'], ...rest });
const py = (id, title, difficulty, topic, rest) => ({ id, title, difficulty, topic, langs: ['python'], ...rest });

Practice.add(
// ======================= JavaScript =======================
js('js-debounce', 'Debounce', 'Medium', 'Async & Timers', {
  description: `Implement <code>debounce(fn, wait)</code>: return a function that delays calling <code>fn</code> until <code>wait</code> ms have passed since the <i>last</i> call. It must call <code>fn</code> with the latest arguments and the caller's <code>this</code>. (Front-end interview favourite: search-as-you-type.)`,
  hints: ['Keep one timer in a closure; every call clears it and starts a new one.', 'Use a regular function (not an arrow) for the returned wrapper so `this` is the caller\'s.'],
  approach: `Closure over a timer id: <code>clearTimeout(timer); timer = setTimeout(() =&gt; fn.apply(this, args), wait)</code>.`,
  starter: { javascript: 'function debounce(fn, wait) {\n  \n}' },
  checks: [
    { name: 'a burst of calls runs fn once', code: SLEEP + 'let n = 0;\nconst d = debounce(() => n++, 30);\nd(); d(); d();\nawait sleep(90);\nreturn n === 1;' },
    { name: 'uses the last call\'s arguments', code: SLEEP + 'let got;\nconst d = debounce(x => { got = x; }, 20);\nd(1); d(2); d(3);\nawait sleep(70);\nreturn got === 3;' },
    { name: 'each call restarts the wait', code: SLEEP + 'let n = 0;\nconst d = debounce(() => n++, 60);\nd(); await sleep(35); d(); await sleep(35);\nconst early = n;\nawait sleep(90);\nreturn early === 0 && n === 1;' },
    { name: 'keeps `this`', code: SLEEP + 'const obj = { v: 7, f: debounce(function () { this.out = this.v; }, 10) };\nobj.f();\nawait sleep(50);\nreturn obj.out === 7;' },
  ],
  solutions: { javascript: r`
function debounce(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}` },
}),
js('js-throttle', 'Throttle', 'Medium', 'Async & Timers', {
  description: `Implement <code>throttle(fn, wait)</code>: the first call runs <code>fn</code> immediately; further calls are ignored until <code>wait</code> ms have passed since the last run. Return <code>fn</code>'s result when it runs.`,
  hints: ['Remember the timestamp of the last run.', 'Date.now() - last >= wait decides whether to run.'],
  approach: `Leading-edge throttle with a timestamp in a closure. (A trailing-edge variant also schedules one final call — a good follow-up question.)`,
  starter: { javascript: 'function throttle(fn, wait) {\n  \n}' },
  checks: [
    { name: 'first call runs immediately', code: 'let n = 0;\nconst t = throttle(() => n++, 50);\nt();\nreturn n === 1;' },
    { name: 'calls inside the window are dropped', code: 'let n = 0;\nconst t = throttle(() => n++, 50);\nt(); t(); t();\nreturn n === 1;' },
    { name: 'runs again after the window', code: SLEEP + 'let n = 0;\nconst t = throttle(() => n++, 40);\nt();\nawait sleep(80);\nt();\nreturn n === 2;' },
    { name: 'passes arguments and returns the result', code: 'const t = throttle(x => x * 2, 50);\nreturn t(5) === 10;' },
  ],
  solutions: { javascript: r`
function throttle(fn, wait) {
  let last = -Infinity;
  return function (...args) {
    const now = Date.now();
    if (now - last >= wait) {
      last = now;
      return fn.apply(this, args);
    }
  };
}` },
}),
js('js-promise-all', 'Implement Promise.all', 'Medium', 'Promises', {
  description: `Implement <code>promiseAll(items)</code> without using <code>Promise.all</code>. It resolves to an array of results <b>in input order</b>, rejects as soon as any item rejects, accepts plain values, and resolves <code>[]</code> for an empty input.`,
  hints: ['Wrap each item with Promise.resolve so plain values work.', 'Count how many are still pending; resolve when the count reaches zero.', 'Store each result at its own index — completion order differs from input order.'],
  approach: `New Promise; for each item <code>Promise.resolve(item).then(v =&gt; { out[i] = v; if (--left === 0) resolve(out); }, reject)</code>.`,
  starter: { javascript: 'function promiseAll(items) {\n  \n}' },
  checks: [
    { name: 'keeps input order, not finish order', code: "const later = (v, ms) => new Promise(res => setTimeout(() => res(v), ms));\nreturn eq(await promiseAll([later('a', 40), later('b', 10), 'c']), ['a', 'b', 'c']);" },
    { name: 'rejects with the first error', code: "try {\n  await promiseAll([Promise.resolve(1), Promise.reject(new Error('boom')), new Promise(() => {})]);\n  return false;\n} catch (e) { return e.message === 'boom'; }" },
    { name: 'empty input resolves to []', code: 'return eq(await promiseAll([]), []);' },
    { name: 'returns a real Promise', code: 'return promiseAll([1]) instanceof Promise;' },
  ],
  solutions: { javascript: r`
function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const out = new Array(items.length);
    let left = items.length;
    if (left === 0) return resolve(out);
    items.forEach((item, i) => {
      Promise.resolve(item).then(v => {
        out[i] = v;
        if (--left === 0) resolve(out);
      }, reject);
    });
  });
}` },
}),
js('js-deep-clone', 'Deep Clone', 'Medium', 'Objects', {
  description: `Implement <code>deepClone(value)</code> for plain objects, arrays, <code>Date</code>s and primitives. The copy shares no nested references with the original, and <b>circular references</b> must not cause infinite recursion.`,
  hints: ['Primitives (and null) are returned as-is.', 'A WeakMap from original → copy handles cycles: check it before recursing.'],
  approach: `Recursive copy with a <code>WeakMap</code> of already-copied objects. Mention <code>structuredClone()</code> as the built-in answer in modern runtimes.`,
  starter: { javascript: 'function deepClone(value) {\n  \n}' },
  checks: [
    { name: 'copies nested values without sharing references', code: 'const src = { a: 1, b: { c: [1, 2, { d: 3 }] } };\nconst c = deepClone(src);\nreturn eq(c, src) && c !== src && c.b !== src.b && c.b.c !== src.b.c && c.b.c[2] !== src.b.c[2];' },
    { name: 'mutating the copy leaves the original alone', code: 'const src = { list: [1, 2] };\nconst c = deepClone(src);\nc.list.push(3);\nreturn src.list.length === 2;' },
    { name: 'Dates become new Dates', code: 'const d = new Date(2020, 0, 1);\nconst c = deepClone({ d });\nreturn c.d instanceof Date && c.d !== d && c.d.getTime() === d.getTime();' },
    { name: 'handles circular references', code: "const a = { name: 'a' };\na.self = a;\nconst c = deepClone(a);\nreturn c !== a && c.self === c && c.name === 'a';" },
    { name: 'primitives pass through', code: "return deepClone(5) === 5 && deepClone(null) === null && deepClone('x') === 'x';" },
  ],
  solutions: { javascript: r`
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (seen.has(value)) return seen.get(value);
  const copy = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy);
  for (const key of Reflect.ownKeys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}` },
}),
js('js-flatten', 'Flatten an Array', 'Easy', 'Arrays', {
  description: `Implement <code>flatten(arr, depth = Infinity)</code> without <code>Array.prototype.flat</code>. It flattens nested arrays up to <code>depth</code> levels and does not modify the input.`,
  hints: ['Recursion: an element that is an array is flattened with depth − 1.', 'depth 0 means "return a shallow copy".'],
  approach: `<code>reduce</code> + recursion (or an explicit stack for very deep input). <b>O(total elements).</b>`,
  starter: { javascript: 'function flatten(arr, depth = Infinity) {\n  \n}' },
  checks: [
    { name: 'flattens fully by default', code: 'return eq(flatten([1, [2, [3, [4]], 5]]), [1, 2, 3, 4, 5]);' },
    { name: 'respects depth', code: 'return eq(flatten([1, [2, [3, [4]]]], 1), [1, 2, [3, [4]]]);' },
    { name: 'empty input', code: 'return eq(flatten([]), []);' },
    { name: 'does not modify the input', code: 'const a = [1, [2]];\nflatten(a);\nreturn eq(a, [1, [2]]);' },
  ],
  solutions: { javascript: r`
function flatten(arr, depth = Infinity) {
  if (depth < 1) return arr.slice();
  return arr.reduce((out, x) => out.concat(Array.isArray(x) ? flatten(x, depth - 1) : [x]), []);
}` },
}),
js('js-curry', 'Curry', 'Medium', 'Functions & Closures', {
  description: `Implement <code>curry(fn)</code>: the result can be called with any grouping of arguments, and calls <code>fn</code> once it has received <code>fn.length</code> arguments. <code>curry(add3)(1)(2)(3)</code>, <code>(1, 2)(3)</code> and <code>(1)(2, 3)</code> all work.`,
  hints: ['fn.length is the number of declared parameters.', 'Collect arguments in a closure; once you have enough, call fn.'],
  approach: `<code>curried(...args)</code> returns <code>fn(...args)</code> if <code>args.length &gt;= fn.length</code>, else a function that calls <code>curried(...args, ...more)</code>.`,
  starter: { javascript: 'function curry(fn) {\n  \n}' },
  checks: [
    { name: 'one argument at a time', code: 'const add3 = (a, b, c) => a + b + c;\nreturn curry(add3)(1)(2)(3) === 6;' },
    { name: 'mixed groupings', code: 'const add3 = (a, b, c) => a + b + c;\nconst c = curry(add3);\nreturn c(1, 2)(3) === 6 && c(1)(2, 3) === 6 && c(1, 2, 3) === 6;' },
    { name: 'partial applications are reusable', code: 'const mul = (a, b) => a * b;\nconst double = curry(mul)(2);\nreturn double(5) === 10 && double(7) === 14;' },
  ],
  solutions: { javascript: r`
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => curried.apply(this, [...args, ...more]);
  };
}` },
}),
js('js-memoize', 'Memoize', 'Easy', 'Functions & Closures', {
  description: `Implement <code>memoize(fn, resolver?)</code>: repeated calls with the same arguments return the cached result without calling <code>fn</code> again. The cache key is <code>resolver(...args)</code> if given, else <code>JSON.stringify(args)</code>. Results that are <code>undefined</code> are cached too.`,
  hints: ['A Map in the closure is the cache.', 'Use cache.has(key), not a truthiness check, so falsy results are cached.'],
  approach: `Closure over a <code>Map</code>; compute the key, fill on miss, return the stored value.`,
  starter: { javascript: 'function memoize(fn, resolver) {\n  \n}' },
  checks: [
    { name: 'same arguments call fn once', code: 'let calls = 0;\nconst sq = memoize(x => { calls++; return x * x; });\nreturn sq(4) === 16 && sq(4) === 16 && calls === 1;' },
    { name: 'different arguments recompute', code: 'let calls = 0;\nconst add = memoize((a, b) => { calls++; return a + b; });\nadd(1, 2); add(2, 1); add(1, 2);\nreturn calls === 2;' },
    { name: 'uses the resolver for the key', code: 'let calls = 0;\nconst f = memoize(o => { calls++; return o.id; }, o => o.id);\nf({ id: 1, x: 1 }); f({ id: 1, x: 2 });\nreturn calls === 1;' },
    { name: 'caches undefined results', code: 'let calls = 0;\nconst f = memoize(() => { calls++; });\nf(); f();\nreturn calls === 1;' },
  ],
  solutions: { javascript: r`
function memoize(fn, resolver = (...args) => JSON.stringify(args)) {
  const cache = new Map();
  return function (...args) {
    const key = resolver(...args);
    if (!cache.has(key)) cache.set(key, fn.apply(this, args));
    return cache.get(key);
  };
}` },
}),
js('js-event-emitter', 'Event Emitter', 'Medium', 'Classes', {
  description: `Implement <code>class EventEmitter</code> with <code>on(event, fn)</code>, <code>off(event, fn)</code>, <code>once(event, fn)</code> and <code>emit(event, ...args)</code>. Listeners run in subscription order; <code>emit</code> returns whether any listener ran. Removing a listener during an emit must not skip the others.`,
  hints: ['Map from event name → array of listeners.', 'once wraps fn in a function that removes itself first.', 'Iterate over a copy of the listener array in emit.'],
  approach: `<code>Map&lt;string, Function[]&gt;</code>; <code>once</code> = self-removing wrapper; <code>emit</code> loops over <code>[...listeners]</code>.`,
  starter: { javascript: 'class EventEmitter {\n  on(event, fn) {\n  }\n\n  off(event, fn) {\n  }\n\n  once(event, fn) {\n  }\n\n  emit(event, ...args) {\n  }\n}' },
  checks: [
    { name: 'on + emit pass arguments', code: "const e = new EventEmitter();\nlet got;\ne.on('x', (a, b) => { got = a + b; });\nreturn e.emit('x', 2, 3) === true && got === 5;" },
    { name: 'listeners run in order', code: "const e = new EventEmitter(), log = [];\ne.on('x', () => log.push(1));\ne.on('x', () => log.push(2));\ne.emit('x');\nreturn eq(log, [1, 2]);" },
    { name: 'off removes a listener', code: "const e = new EventEmitter();\nlet n = 0;\nconst f = () => n++;\ne.on('x', f);\ne.off('x', f);\nreturn e.emit('x') === false && n === 0;" },
    { name: 'once fires only once', code: "const e = new EventEmitter();\nlet n = 0;\ne.once('x', () => n++);\ne.emit('x'); e.emit('x');\nreturn n === 1;" },
    { name: 'removing during emit skips nobody', code: "const e = new EventEmitter(), log = [];\ne.once('x', () => log.push('a'));\ne.on('x', () => log.push('b'));\ne.emit('x');\nreturn eq(log, ['a', 'b']);" },
  ],
  solutions: { javascript: r`
class EventEmitter {
  constructor() { this.listeners = new Map(); }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(fn);
    return this;
  }

  off(event, fn) {
    const list = this.listeners.get(event);
    if (list) {
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    }
    return this;
  }

  once(event, fn) {
    const wrapper = (...args) => { this.off(event, wrapper); fn.apply(this, args); };
    return this.on(event, wrapper);
  }

  emit(event, ...args) {
    const list = this.listeners.get(event);
    if (!list || list.length === 0) return false;
    [...list].forEach(fn => fn.apply(this, args));
    return true;
  }
}` },
}),
js('js-deep-equal', 'Deep Equal', 'Medium', 'Objects', {
  description: `Implement <code>deepEqual(a, b)</code> for primitives, arrays and plain objects. Key order does not matter, arrays and objects are never equal to each other, and <code>NaN</code> equals <code>NaN</code>.`,
  hints: ['Object.is handles NaN and the identical-reference case.', 'Compare key counts, then recurse on every key.'],
  approach: `Recursive structural compare: <code>Object.is</code> fast path, type/array checks, equal key sets, recurse.`,
  starter: { javascript: 'function deepEqual(a, b) {\n  \n}' },
  checks: [
    { name: 'primitives and NaN', code: "return deepEqual(1, 1) && !deepEqual(1, '1') && deepEqual(NaN, NaN) && deepEqual('a', 'a');" },
    { name: 'nested structures, any key order', code: 'return deepEqual({ a: [1, { b: 2 }], c: 3 }, { c: 3, a: [1, { b: 2 }] });' },
    { name: 'detects differences', code: 'return !deepEqual({ a: [1, 2] }, { a: [1, 3] }) && !deepEqual([1, 2], [1, 2, 3]) && !deepEqual({ a: 1 }, { a: 1, b: undefined });' },
    { name: 'array vs object, null vs object', code: "return !deepEqual([], {}) && !deepEqual({ 0: 'x' }, ['x']) && !deepEqual(null, {}) && deepEqual(null, null);" },
  ],
  solutions: { javascript: r`
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a), keysB = Object.keys(b);
  return keysA.length === keysB.length &&
    keysA.every(k => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
}` },
}),
js('js-promisify', 'Promisify', 'Easy', 'Promises', {
  description: `Implement <code>promisify(fn)</code>: <code>fn</code> takes a Node-style callback <code>(err, value)</code> as its last argument. Return a function that returns a Promise instead, resolving with <code>value</code> or rejecting with <code>err</code>.`,
  hints: ['Call fn with the original arguments plus your own callback.', 'Keep `this` by using fn.call(this, ...).'],
  approach: `<code>new Promise((resolve, reject) =&gt; fn.call(this, ...args, (err, v) =&gt; err ? reject(err) : resolve(v)))</code>.`,
  starter: { javascript: 'function promisify(fn) {\n  \n}' },
  checks: [
    { name: 'resolves with the value', code: 'const add = (a, b, cb) => setTimeout(() => cb(null, a + b), 5);\nreturn (await promisify(add)(2, 3)) === 5;' },
    { name: 'rejects with the error', code: "const fail = cb => cb(new Error('nope'));\ntry { await promisify(fail)(); return false; } catch (e) { return e.message === 'nope'; }" },
    { name: 'keeps `this`', code: "const obj = { v: 4, get(cb) { cb(null, this.v); } };\nobj.getAsync = promisify(obj.get);\nreturn (await obj.getAsync()) === 4;" },
  ],
  solutions: { javascript: r`
function promisify(fn) {
  return function (...args) {
    return new Promise((resolve, reject) => {
      fn.call(this, ...args, (err, value) => (err ? reject(err) : resolve(value)));
    });
  };
}` },
}),
js('js-retry', 'Retry an Async Function', 'Medium', 'Promises', {
  description: `Implement <code>async retry(fn, retries)</code>: call <code>fn()</code> (which may return a Promise); if it throws/rejects, try again, up to <code>retries</code> extra attempts. Resolve with the first success, or reject with the <b>last</b> error.`,
  hints: ['A for-loop with try/await/catch is all you need.', 'Rethrow only when there are no attempts left.'],
  approach: `<code>for (attempt = 0; ; attempt++) try { return await fn(); } catch (e) { if (attempt &gt;= retries) throw e; }</code>. Follow-ups: exponential backoff, only retrying some errors.`,
  starter: { javascript: 'async function retry(fn, retries) {\n  \n}' },
  checks: [
    { name: 'first success, one call', code: 'let calls = 0;\nconst v = await retry(async () => { calls++; return 42; }, 3);\nreturn v === 42 && calls === 1;' },
    { name: 'succeeds after failures', code: "let calls = 0;\nconst v = await retry(async () => { if (++calls < 3) throw new Error('flaky'); return 'ok'; }, 3);\nreturn v === 'ok' && calls === 3;" },
    { name: 'rejects with the last error after retries + 1 calls', code: "let calls = 0;\ntry {\n  await retry(async () => { calls++; throw new Error('fail ' + calls); }, 2);\n  return false;\n} catch (e) { return e.message === 'fail 3' && calls === 3; }" },
    { name: 'works with sync functions', code: 'return (await retry(() => 7, 0)) === 7;' },
  ],
  solutions: { javascript: r`
async function retry(fn, retries) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (e) {
      if (attempt >= retries) throw e;
    }
  }
}` },
}),
js('js-pipe-compose', 'Pipe and Compose', 'Easy', 'Functions & Closures', {
  description: `Implement <code>pipe(...fns)</code> (apply left to right) and <code>compose(...fns)</code> (apply right to left). Both return a one-argument function; with no functions they return the input unchanged.`,
  hints: ['Array.prototype.reduce threads a value through a list of functions.', 'compose is pipe with reduceRight.'],
  approach: `<code>pipe = (...fns) =&gt; x =&gt; fns.reduce((v, f) =&gt; f(v), x)</code>; compose uses <code>reduceRight</code>.`,
  starter: { javascript: 'function pipe(...fns) {\n  \n}\n\nfunction compose(...fns) {\n  \n}' },
  checks: [
    { name: 'pipe applies left to right', code: 'const inc = x => x + 1, dbl = x => x * 2;\nreturn pipe(inc, dbl)(3) === 8;' },
    { name: 'compose applies right to left', code: 'const inc = x => x + 1, dbl = x => x * 2;\nreturn compose(inc, dbl)(3) === 7;' },
    { name: 'no functions = identity', code: 'return pipe()(5) === 5 && compose()(5) === 5;' },
  ],
  solutions: { javascript: r`
const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);
const compose = (...fns) => x => fns.reduceRight((v, f) => f(v), x);` },
}),
js('js-once', 'Once', 'Easy', 'Functions & Closures', {
  description: `Implement <code>once(fn)</code>: the returned function calls <code>fn</code> the first time only and returns that first result on every later call.`,
  hints: ['Two closure variables: a "called" flag and the stored result.'],
  approach: `Closure with <code>done</code> and <code>result</code>. Classic closure warm-up, often followed by "now write memoize".`,
  starter: { javascript: 'function once(fn) {\n  \n}' },
  checks: [
    { name: 'calls fn only once', code: 'let n = 0;\nconst f = once(() => ++n);\nf(); f(); f();\nreturn n === 1;' },
    { name: 'returns the first result every time', code: 'const f = once(x => x * 10);\nreturn f(1) === 10 && f(2) === 10;' },
  ],
  solutions: { javascript: r`
function once(fn) {
  let done = false, result;
  return function (...args) {
    if (!done) {
      done = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}` },
}),

// ======================= TypeScript =======================
ts('ts-group-by', 'Typed groupBy', 'Easy', 'Generics', {
  description: `Implement <code>groupBy&lt;T, K extends PropertyKey&gt;(items: T[], keyOf: (item: T) =&gt; K): Record&lt;K, T[]&gt;</code>. Items keep their original order within each group.`,
  hints: ['K extends PropertyKey (string | number | symbol) makes K usable as an object key.', 'Start with `{} as Record<K, T[]>`.'],
  approach: `One pass, pushing into <code>out[key] ??= []</code>. The interview point is the generic signature, not the loop.`,
  starter: { typescript: 'function groupBy<T, K extends PropertyKey>(items: T[], keyOf: (item: T) => K): Record<K, T[]> {\n  \n}' },
  checks: [
    { name: 'groups by key, keeping order', code: "const g = groupBy([{ n: 'a', t: 'x' }, { n: 'b', t: 'y' }, { n: 'c', t: 'x' }], o => o.t);\nreturn eq(g, { x: [{ n: 'a', t: 'x' }, { n: 'c', t: 'x' }], y: [{ n: 'b', t: 'y' }] });" },
    { name: 'numeric keys', code: "return eq(groupBy([1, 2, 3, 4], n => n % 2), { 0: [2, 4], 1: [1, 3] });" },
    { name: 'empty input', code: 'return eq(groupBy([], x => x), {});' },
  ],
  solutions: { typescript: r`
function groupBy<T, K extends PropertyKey>(items: T[], keyOf: (item: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const item of items) (out[keyOf(item)] ??= []).push(item);
  return out;
}` },
}),
ts('ts-result-type', 'Result Type & Safe JSON Parse', 'Easy', 'Type Modeling', {
  description: `Define <code>type Result&lt;T, E&gt; = { ok: true; value: T } | { ok: false; error: E }</code>. Implement <code>parseJsonSafe(text: string): Result&lt;unknown, string&gt;</code> (never throws; the error is the message) and <code>unwrapOr&lt;T&gt;(r: Result&lt;T, unknown&gt;, fallback: T): T</code>.`,
  hints: ['A discriminated union: checking r.ok narrows the type.', 'catch (e) gives `unknown` — narrow with instanceof Error.'],
  approach: `try/catch around <code>JSON.parse</code> returning one of the two union members; <code>unwrapOr</code> narrows on <code>ok</code>.`,
  starter: { typescript: 'type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n\nfunction parseJsonSafe(text: string): Result<unknown, string> {\n  \n}\n\nfunction unwrapOr<T>(r: Result<T, unknown>, fallback: T): T {\n  \n}' },
  checks: [
    { name: 'valid JSON', code: "const r = parseJsonSafe('{\"a\":[1,2]}');\nreturn r.ok === true && eq(r.value, { a: [1, 2] });" },
    { name: 'invalid JSON returns an error, never throws', code: "const r = parseJsonSafe('{oops');\nreturn r.ok === false && typeof r.error === 'string' && r.error.length > 0;" },
    { name: 'unwrapOr', code: "return unwrapOr({ ok: true, value: 3 }, 0) === 3 && unwrapOr({ ok: false, error: 'x' }, 0) === 0;" },
  ],
  solutions: { typescript: r`
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

function parseJsonSafe(text: string): Result<unknown, string> {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

function unwrapOr<T>(r: Result<T, unknown>, fallback: T): T {
  return r.ok ? r.value : fallback;
}` },
}),
ts('ts-exhaustive-switch', 'Discriminated Union: Shape Area', 'Easy', 'Type Modeling', {
  description: `Given <code>Shape</code> = circle <code>{ kind, radius }</code> | square <code>{ kind, side }</code> | rect <code>{ kind, width, height }</code>, implement <code>area(shape)</code> with a <code>switch</code> on <code>kind</code> that the compiler proves exhaustive (assign to <code>never</code> in <code>default</code>) and that throws on unknown input at runtime.`,
  hints: ['In the default branch, `const unreachable: never = shape;` fails to compile if a case is missing.'],
  approach: `Switch on the discriminant; the <code>never</code> assignment turns "forgot a case" into a compile error when a new shape is added.`,
  starter: { typescript: "type Shape =\n  | { kind: 'circle'; radius: number }\n  | { kind: 'square'; side: number }\n  | { kind: 'rect'; width: number; height: number };\n\nfunction area(shape: Shape): number {\n  \n}" },
  checks: [
    { name: 'computes each area', code: "return Math.abs(area({ kind: 'circle', radius: 1 }) - Math.PI) < 1e-9 && area({ kind: 'square', side: 3 }) === 9 && area({ kind: 'rect', width: 2, height: 5 }) === 10;" },
    { name: 'throws on an unknown kind', code: "try { area({ kind: 'hexagon' }); return false; } catch { return true; }" },
  ],
  solutions: { typescript: r`
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rect'; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2;
    case 'square': return shape.side ** 2;
    case 'rect': return shape.width * shape.height;
    default: {
      const unreachable: never = shape;
      throw new Error('unknown shape: ' + JSON.stringify(unreachable));
    }
  }
}` },
}),
ts('ts-typed-event-bus', 'Typed Event Bus', 'Medium', 'Generics', {
  description: `Implement <code>class TypedEventBus&lt;Events extends Record&lt;string, unknown&gt;&gt;</code> where <code>Events</code> maps event names to payload types. <code>on(event, handler)</code> returns an unsubscribe function; <code>emit(event, payload)</code> calls that event's handlers. With <code>Events = { login: { user: string } }</code>, <code>emit('login', 42)</code> must be a compile error.`,
  hints: ['Use `K extends keyof Events` on each method so the payload type is Events[K].', 'Store handlers in `{ [K in keyof Events]?: Array<(p: Events[K]) => void> }`.'],
  approach: `Mapped type for storage, generic methods keyed by <code>K extends keyof Events</code>; unsubscribe closes over the handler.`,
  starter: { typescript: 'class TypedEventBus<Events extends Record<string, unknown>> {\n  on<K extends keyof Events>(event: K, handler: (payload: Events[K]) => void): () => void {\n    \n  }\n\n  emit<K extends keyof Events>(event: K, payload: Events[K]): void {\n    \n  }\n}' },
  checks: [
    { name: 'emit delivers the payload', code: "const bus = new TypedEventBus();\nlet got;\nbus.on('login', p => { got = p.user; });\nbus.emit('login', { user: 'ada' });\nreturn got === 'ada';" },
    { name: 'unsubscribe stops delivery', code: "const bus = new TypedEventBus();\nlet n = 0;\nconst off = bus.on('tick', () => n++);\nbus.emit('tick', 1);\noff();\nbus.emit('tick', 2);\nreturn n === 1;" },
    { name: 'events are independent', code: "const bus = new TypedEventBus();\nlet a = 0, b = 0;\nbus.on('a', () => a++);\nbus.on('b', () => b++);\nbus.emit('a', null);\nreturn a === 1 && b === 0;" },
  ],
  solutions: { typescript: r`
type Handler<T> = (payload: T) => void;

class TypedEventBus<Events extends Record<string, unknown>> {
  private handlers: { [K in keyof Events]?: Handler<Events[K]>[] } = {};

  on<K extends keyof Events>(event: K, handler: Handler<Events[K]>): () => void {
    (this.handlers[event] ??= []).push(handler);
    return () => {
      this.handlers[event] = this.handlers[event]?.filter(h => h !== handler);
    };
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    this.handlers[event]?.forEach(h => h(payload));
  }
}` },
}),
ts('ts-generic-lru', 'Generic LRU with Map', 'Medium', 'Generics', {
  description: `Implement <code>class LRU&lt;K, V&gt;</code> with <code>constructor(capacity)</code>, <code>get(key): V | undefined</code>, <code>set(key, value)</code> and a <code>size</code> getter. Both <code>get</code> and <code>set</code> mark a key as most recently used; going over capacity evicts the least recently used key.`,
  hints: ['A JS Map remembers insertion order — delete and re-insert a key to move it to the end.', 'map.keys().next().value is the oldest key.'],
  approach: `A single <code>Map</code> used as an ordered dictionary: every access re-inserts; eviction removes the first key. O(1) per operation.`,
  starter: { typescript: 'class LRU<K, V> {\n  constructor(private capacity: number) {}\n\n  get(key: K): V | undefined {\n    \n  }\n\n  set(key: K, value: V): void {\n    \n  }\n\n  get size(): number {\n    \n  }\n}' },
  checks: [
    { name: 'evicts the least recently used key', code: "const c = new LRU(2);\nc.set('a', 1); c.set('b', 2);\nc.get('a');\nc.set('c', 3);\nreturn c.get('b') === undefined && c.get('a') === 1 && c.get('c') === 3 && c.size === 2;" },
    { name: 'updating a key refreshes it', code: "const c = new LRU(2);\nc.set('a', 1); c.set('b', 2); c.set('a', 10); c.set('c', 3);\nreturn c.get('a') === 10 && c.get('b') === undefined;" },
    { name: 'non-string keys work', code: 'const k = {};\nconst c = new LRU(1);\nc.set(k, 5);\nreturn c.get(k) === 5 && c.get({}) === undefined;' },
  ],
  solutions: { typescript: r`
class LRU<K, V> {
  private map = new Map<K, V>();

  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key) as V;
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  set(key: K, value: V): void {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value as K);
  }

  get size(): number {
    return this.map.size;
  }
}` },
}),
ts('ts-pick', 'Typed pick()', 'Easy', 'Generics', {
  description: `Implement <code>pick&lt;T extends object, K extends keyof T&gt;(obj: T, keys: K[]): Pick&lt;T, K&gt;</code>, returning a new object with only those keys (keys missing from <code>obj</code> are skipped). <code>pick(user, ['nmae'])</code> must be a compile error.`,
  hints: ['`K extends keyof T` restricts keys to real property names.', 'Pick<T, K> is the built-in mapped type for the result.'],
  approach: `Loop over keys copying <code>obj[k]</code>. The interview point: <code>keyof</code>, indexed access types and <code>Pick</code>.`,
  starter: { typescript: 'function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {\n  \n}' },
  checks: [
    { name: 'keeps only the chosen keys', code: "return eq(pick({ a: 1, b: 2, c: 3 }, ['a', 'c']), { a: 1, c: 3 });" },
    { name: 'does not modify the input', code: "const o = { a: 1, b: 2 };\nconst p = pick(o, ['a']);\nreturn p !== o && eq(o, { a: 1, b: 2 });" },
    { name: 'skips missing keys', code: "return eq(pick({ a: 1 }, ['a', 'zzz']), { a: 1 });" },
  ],
  solutions: { typescript: r`
function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out;
}` },
}),
ts('ts-generic-stack', 'Generic Stack<T>', 'Easy', 'Generics', {
  description: `Implement <code>class Stack&lt;T&gt;</code> with <code>push(item: T)</code>, <code>pop(): T | undefined</code>, <code>peek(): T | undefined</code>, <code>size</code> (getter) and <code>isEmpty()</code>. Keep the storage <code>private</code>.`,
  hints: ['A private array field does all the work.'],
  approach: `Wrap a private <code>T[]</code>. Talking points: <code>private</code> vs <code>#private</code>, why <code>T | undefined</code> beats throwing.`,
  starter: { typescript: 'class Stack<T> {\n  push(item: T): void {\n  }\n\n  pop(): T | undefined {\n  }\n\n  peek(): T | undefined {\n  }\n\n  get size(): number {\n  }\n\n  isEmpty(): boolean {\n  }\n}' },
  checks: [
    { name: 'LIFO order', code: 'const s = new Stack();\ns.push(1); s.push(2); s.push(3);\nreturn s.pop() === 3 && s.pop() === 2 && s.size === 1;' },
    { name: 'peek does not remove', code: "const s = new Stack();\ns.push('a');\nreturn s.peek() === 'a' && s.size === 1;" },
    { name: 'empty stack', code: 'const s = new Stack();\nreturn s.isEmpty() && s.pop() === undefined && s.peek() === undefined && s.size === 0;' },
  ],
  solutions: { typescript: r`
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  get size(): number {
    return this.items.length;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}` },
}),
ts('ts-deep-freeze', 'deepFreeze with DeepReadonly<T>', 'Medium', 'Type Modeling', {
  description: `Define a recursive <code>DeepReadonly&lt;T&gt;</code> type and implement <code>deepFreeze&lt;T&gt;(obj: T): DeepReadonly&lt;T&gt;</code>, which <code>Object.freeze</code>s the object and every nested object/array, returning the same object.`,
  hints: ['Mapped type: `{ readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K] }`.', 'Recurse into Object.values before or after freezing — either works.'],
  approach: `Recursive mapped + conditional type for compile time, recursive <code>Object.freeze</code> for run time.`,
  starter: { typescript: 'type DeepReadonly<T> = T; // TODO: make every nested property readonly\n\nfunction deepFreeze<T>(obj: T): DeepReadonly<T> {\n  \n}' },
  checks: [
    { name: 'freezes nested objects and arrays', code: 'const o = deepFreeze({ a: { b: { c: 1 } }, list: [{ x: 1 }] });\nreturn Object.isFrozen(o) && Object.isFrozen(o.a) && Object.isFrozen(o.a.b) && Object.isFrozen(o.list) && Object.isFrozen(o.list[0]);' },
    { name: 'returns the same object', code: 'const o = { a: 1 };\nreturn deepFreeze(o) === o;' },
    { name: 'primitives pass through', code: "return deepFreeze(5) === 5 && deepFreeze(null) === null;" },
  ],
  solutions: { typescript: r`
type DeepReadonly<T> = { readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K] };

function deepFreeze<T>(obj: T): DeepReadonly<T> {
  if (obj !== null && typeof obj === 'object' && !Object.isFrozen(obj)) {
    Object.freeze(obj);
    for (const value of Object.values(obj)) deepFreeze(value);
  }
  return obj as DeepReadonly<T>;
}` },
}),

// ======================= Python =======================
py('py-memoize-decorator', 'Memoize Decorator', 'Easy', 'Decorators', {
  description: `Write a decorator <code>memoize</code> that caches results by positional arguments. The wrapped function keeps its <code>__name__</code> and <code>__doc__</code>. (Then mention that <code>functools.lru_cache</code>/<code>cache</code> is the standard answer.)`,
  hints: ['A dict in the enclosing scope, keyed by the args tuple.', '@functools.wraps(fn) copies the name and docstring.'],
  approach: `Closure + dict + <code>functools.wraps</code>. Arguments must be hashable — a good follow-up question.`,
  starter: { python: 'def memoize(fn):\n    pass' },
  checks: [
    { name: 'repeated calls hit the cache', code: 'calls = []\n\n@memoize\ndef sq(x):\n    calls.append(x)\n    return x * x\n\nassert sq(4) == 16 and sq(4) == 16\nassert calls == [4], calls' },
    { name: 'keeps __name__ and __doc__', code: '@memoize\ndef named(x):\n    """doc"""\n    return x\n\nassert named.__name__ == "named", named.__name__\nassert named.__doc__ == "doc"' },
    { name: 'makes naive recursion fast', code: '@memoize\ndef fib_m(n):\n    return n if n < 2 else fib_m(n - 1) + fib_m(n - 2)\n\nassert fib_m(80) == 23416728348467685' },
  ],
  solutions: { python: r`
import functools


def memoize(fn):
    cache = {}

    @functools.wraps(fn)
    def wrapper(*args):
        if args not in cache:
            cache[args] = fn(*args)
        return cache[args]

    return wrapper` },
}),
py('py-fib-generator', 'Fibonacci Generator', 'Easy', 'Generators', {
  description: `Write a generator function <code>fibonacci()</code> that yields 0, 1, 1, 2, 3, 5, … forever. Callers take as many as they need with <code>itertools.islice</code>.`,
  hints: ['Two variables and an infinite while loop with yield.'],
  approach: `<code>a, b = 0, 1; while True: yield a; a, b = b, a + b</code>. Talking points: laziness, O(1) memory, generators vs lists.`,
  starter: { python: 'def fibonacci():\n    pass' },
  checks: [
    { name: 'first ten values', code: 'assert list(itertools.islice(fibonacci(), 10)) == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]' },
    { name: 'is a generator', code: 'import types\nassert isinstance(fibonacci(), types.GeneratorType)' },
    { name: 'generators are independent', code: 'a, b = fibonacci(), fibonacci()\nnext(a); next(a); next(a)\nassert next(b) == 0' },
  ],
  solutions: { python: r`
def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b` },
}),
py('py-chunked', 'Chunk an Iterable', 'Easy', 'Generators', {
  description: `Write a generator <code>chunked(iterable, n)</code> that yields lists of <code>n</code> items (the last may be shorter). It must work lazily on infinite iterators.`,
  hints: ['itertools.islice(it, n) takes up to n items from an iterator.', 'Call iter() once, up front.'],
  approach: `<code>it = iter(iterable); while chunk := list(islice(it, n)): yield chunk</code>. (Python 3.12 ships <code>itertools.batched</code>.)`,
  starter: { python: 'def chunked(iterable, n):\n    pass' },
  checks: [
    { name: 'splits into chunks', code: 'assert list(chunked(range(7), 3)) == [[0, 1, 2], [3, 4, 5], [6]]' },
    { name: 'lazy on an infinite iterator', code: 'assert next(chunked(itertools.count(), 2)) == [0, 1]' },
    { name: 'empty input yields nothing', code: 'assert list(chunked([], 3)) == []' },
  ],
  solutions: { python: r`
def chunked(iterable, n):
    it = iter(iterable)
    while chunk := list(itertools.islice(it, n)):
        yield chunk` },
}),
py('py-flatten-generator', 'Flatten Nested Lists', 'Easy', 'Generators', {
  description: `Write a generator <code>flatten(items)</code> that yields every non-list value from arbitrarily nested lists and tuples, in order. Strings are values, not sequences to split.`,
  hints: ['`yield from` delegates to the recursive call.', 'Only recurse into list and tuple.'],
  approach: `Recursive generator with <code>yield from</code>. Follow-up: recursion depth limits → explicit stack.`,
  starter: { python: 'def flatten(items):\n    pass' },
  checks: [
    { name: 'flattens deeply', code: 'assert list(flatten([1, [2, [3, (4, 5)]], 6])) == [1, 2, 3, 4, 5, 6]' },
    { name: 'strings stay whole', code: 'assert list(flatten(["ab", ["cd"]])) == ["ab", "cd"]' },
    { name: 'is lazy', code: 'import types\nassert isinstance(flatten([]), types.GeneratorType)' },
  ],
  solutions: { python: r`
def flatten(items):
    for x in items:
        if isinstance(x, (list, tuple)):
            yield from flatten(x)
        else:
            yield x` },
}),
py('py-retry-decorator', 'Retry Decorator Factory', 'Medium', 'Decorators', {
  description: `Write <code>retry(times, exceptions=(Exception,))</code>, a decorator <i>factory</i>: the decorated function is re-called up to <code>times</code> extra times when it raises one of <code>exceptions</code>; after that the last exception propagates. Other exception types are not retried.`,
  hints: ['Three levels: retry(...) returns a decorator, which returns the wrapper.', '`except exceptions:` accepts a tuple of types.'],
  approach: `Nested closures + <code>functools.wraps</code>; loop <code>times + 1</code> attempts and re-raise on the last.`,
  starter: { python: 'def retry(times, exceptions=(Exception,)):\n    pass' },
  checks: [
    { name: 'succeeds after failures', code: 'state = {"n": 0}\n\n@retry(3)\ndef flaky():\n    state["n"] += 1\n    if state["n"] < 3:\n        raise ValueError("not yet")\n    return "ok"\n\nassert flaky() == "ok" and state["n"] == 3' },
    { name: 'gives up after times + 1 attempts', code: 'state = {"n": 0}\n\n@retry(2)\ndef always():\n    state["n"] += 1\n    raise ValueError("no")\n\ntry:\n    always()\n    raise AssertionError("should have raised")\nexcept ValueError:\n    pass\nassert state["n"] == 3, state' },
    { name: 'does not retry other exception types', code: 'state = {"n": 0}\n\n@retry(5, exceptions=(ValueError,))\ndef wrong():\n    state["n"] += 1\n    raise KeyError("k")\n\ntry:\n    wrong()\nexcept KeyError:\n    pass\nassert state["n"] == 1, state' },
  ],
  solutions: { python: r`
import functools


def retry(times, exceptions=(Exception,)):
    def decorate(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(times + 1):
                try:
                    return fn(*args, **kwargs)
                except exceptions:
                    if attempt == times:
                        raise
        return wrapper
    return decorate` },
}),
py('py-dataclass-point', 'Dataclass: Immutable Point', 'Easy', 'Classes', {
  description: `Define <code>Point</code> with float fields <code>x</code> and <code>y</code> using <code>@dataclass</code> so that points are immutable, hashable, comparable (ordered by x then y), and have a <code>distance_to(other)</code> method.`,
  hints: ['@dataclass(frozen=True, order=True) generates __eq__, __hash__ and ordering.', 'math.hypot computes the distance.'],
  approach: `Let the decorator generate the boilerplate; talk about <code>frozen</code> → hashable, <code>order</code> → field-tuple ordering.`,
  starter: { python: 'from dataclasses import dataclass\n\n\nclass Point:\n    pass' },
  checks: [
    { name: 'value equality', code: 'assert Point(1, 2) == Point(1, 2) and Point(1, 2) != Point(2, 1)' },
    { name: 'ordered by x then y', code: 'assert sorted([Point(2, 0), Point(1, 5), Point(1, 2)]) == [Point(1, 2), Point(1, 5), Point(2, 0)]' },
    { name: 'immutable and hashable', code: 'import dataclasses\np = Point(1, 2)\ntry:\n    p.x = 9\n    raise AssertionError("assignment should fail")\nexcept dataclasses.FrozenInstanceError:\n    pass\nassert len({Point(1, 2), Point(1, 2)}) == 1' },
    { name: 'distance_to', code: 'assert Point(0, 0).distance_to(Point(3, 4)) == 5' },
  ],
  solutions: { python: r`
from dataclasses import dataclass


@dataclass(frozen=True, order=True)
class Point:
    x: float
    y: float

    def distance_to(self, other):
        return math.hypot(self.x - other.x, self.y - other.y)` },
}),
py('py-top-words', 'Top K Words with Counter', 'Easy', 'Collections', {
  description: `Write <code>top_words(text, k)</code> returning the <code>k</code> most common words as <code>(word, count)</code> tuples. Words are lower-cased runs of letters and apostrophes; ties are broken alphabetically.`,
  hints: ["re.findall(r\"[a-z']+\", text.lower()) extracts words.", 'collections.Counter counts; sort by (-count, word).'],
  approach: `<code>Counter</code> + <code>sorted(items, key=lambda kv: (-kv[1], kv[0]))[:k]</code>. (<code>most_common</code> keeps first-seen order on ties, so it does not meet the tie rule.)`,
  starter: { python: 'def top_words(text, k):\n    pass' },
  checks: [
    { name: 'counts and orders', code: 'assert top_words("the cat and the hat and the bat", 2) == [("the", 3), ("and", 2)]' },
    { name: 'case-insensitive, punctuation ignored', code: 'assert top_words("Go, go! GO.", 1) == [("go", 3)]' },
    { name: 'ties broken alphabetically', code: 'assert top_words("b a c", 2) == [("a", 1), ("b", 1)]' },
  ],
  solutions: { python: r`
def top_words(text, k):
    counts = Counter(re.findall(r"[a-z']+", text.lower()))
    return sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))[:k]` },
}),
py('py-iterator-class', 'Iterator Protocol: Countdown', 'Easy', 'Classes', {
  description: `Write a class <code>Countdown(start)</code> that is its own iterator: iterating yields <code>start, start − 1, …, 1</code> and then stops. Implement <code>__iter__</code> and <code>__next__</code> by hand (no generators).`,
  hints: ['__iter__ returns self.', '__next__ raises StopIteration when done.'],
  approach: `The iterator protocol made explicit. Talking point: an <i>iterable</i> whose <code>__iter__</code> returns a fresh iterator can be looped over twice; this one cannot.`,
  starter: { python: 'class Countdown:\n    def __init__(self, start):\n        pass\n\n    def __iter__(self):\n        pass\n\n    def __next__(self):\n        pass' },
  checks: [
    { name: 'counts down to 1', code: 'assert list(Countdown(3)) == [3, 2, 1]' },
    { name: 'is its own iterator', code: 'c = Countdown(2)\nassert iter(c) is c' },
    { name: 'exhausted after one pass', code: 'c = Countdown(2)\nlist(c)\nassert list(c) == []' },
    { name: 'zero yields nothing', code: 'assert list(Countdown(0)) == []' },
  ],
  solutions: { python: r`
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1` },
}),
py('py-context-manager', 'Context Manager: temp_attr', 'Medium', 'Context Managers', {
  description: `Write a context manager <code>temp_attr(obj, name, value)</code> that sets <code>obj.name = value</code> inside the <code>with</code> block and restores the previous state afterwards — <b>even if the block raises</b>. If the attribute did not exist before, remove it.`,
  hints: ['@contextlib.contextmanager turns a generator into a context manager.', 'Put the restore in a finally block.', 'Use a unique sentinel object to remember "was missing".'],
  approach: `<code>@contextmanager</code> generator: save, set, <code>try: yield</code>, <code>finally:</code> restore or <code>delattr</code>. Class-based alternative: <code>__enter__</code>/<code>__exit__</code>.`,
  starter: { python: 'from contextlib import contextmanager\n\n\ndef temp_attr(obj, name, value):\n    pass' },
  checks: [
    { name: 'sets inside, restores after', code: 'class C:\n    pass\n\nc = C()\nc.mode = "a"\nwith temp_attr(c, "mode", "b"):\n    assert c.mode == "b"\nassert c.mode == "a"' },
    { name: 'restores when the block raises', code: 'class C:\n    pass\n\nc = C()\nc.mode = "a"\ntry:\n    with temp_attr(c, "mode", "b"):\n        raise RuntimeError("boom")\nexcept RuntimeError:\n    pass\nassert c.mode == "a"' },
    { name: 'removes an attribute that did not exist', code: 'class C:\n    pass\n\nc = C()\nwith temp_attr(c, "extra", 1):\n    assert c.extra == 1\nassert not hasattr(c, "extra")' },
  ],
  solutions: { python: r`
from contextlib import contextmanager


@contextmanager
def temp_attr(obj, name, value):
    missing = object()
    old = getattr(obj, name, missing)
    setattr(obj, name, value)
    try:
        yield obj
    finally:
        if old is missing:
            delattr(obj, name)
        else:
            setattr(obj, name, old)` },
}),
py('py-deep-merge', 'Deep Merge Dicts', 'Medium', 'Collections', {
  description: `Write <code>merge_dicts(a, b)</code> returning a new dict: keys from both, where <code>b</code> wins on conflicts — except when both values are dicts, which are merged recursively. Neither input may be modified.`,
  hints: ['Start from a shallow copy of a.', 'Recurse only when both sides are dicts.'],
  approach: `Copy <code>a</code>, then for each key of <code>b</code> recurse or overwrite. Typical use: layering config files.`,
  starter: { python: 'def merge_dicts(a, b):\n    pass' },
  checks: [
    { name: 'merges nested dicts', code: 'assert merge_dicts({"db": {"host": "x", "port": 1}}, {"db": {"port": 2}}) == {"db": {"host": "x", "port": 2}}' },
    { name: 'b wins on non-dict conflicts', code: 'assert merge_dicts({"a": {"x": 1}, "b": 1}, {"a": 5, "c": 3}) == {"a": 5, "b": 1, "c": 3}' },
    { name: 'inputs are not modified', code: 'a = {"k": {"x": 1}}\nb = {"k": {"y": 2}}\nmerge_dicts(a, b)\nassert a == {"k": {"x": 1}} and b == {"k": {"y": 2}}' },
  ],
  solutions: { python: r`
def merge_dicts(a, b):
    out = dict(a)
    for key, value in b.items():
        if isinstance(out.get(key), dict) and isinstance(value, dict):
            out[key] = merge_dicts(out[key], value)
        else:
            out[key] = value
    return out` },
}),
py('py-singleton', 'Singleton Decorator', 'Medium', 'Decorators', {
  description: `Write a class decorator <code>singleton</code>: every call to the decorated class returns the same instance, and <code>__init__</code> runs only once. Two different decorated classes each get their own instance.`,
  hints: ['The decorator can return a function that creates the instance on first call.', 'Keep the instance in the closure (or a dict keyed by class).'],
  approach: `Closure-held instance behind a factory function. Discuss alternatives: module-level instance (the Pythonic answer), a metaclass, or <code>__new__</code>.`,
  starter: { python: 'def singleton(cls):\n    pass' },
  checks: [
    { name: 'returns the same instance', code: '@singleton\nclass Config:\n    pass\n\nassert Config() is Config()' },
    { name: '__init__ runs once', code: 'inits = []\n\n@singleton\nclass Db:\n    def __init__(self):\n        inits.append(1)\n\nDb(); Db(); Db()\nassert len(inits) == 1' },
    { name: 'separate classes stay separate', code: '@singleton\nclass A:\n    pass\n\n@singleton\nclass B:\n    pass\n\nassert A() is not B()' },
  ],
  solutions: { python: r`
import functools


def singleton(cls):
    instance = None

    @functools.wraps(cls)
    def get(*args, **kwargs):
        nonlocal instance
        if instance is None:
            instance = cls(*args, **kwargs)
        return instance

    return get` },
}),
);
})();
