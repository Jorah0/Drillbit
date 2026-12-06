// Random input generators for "fresh tests": every run of Practice.freshTests(p) makes new, never-seen inputs and
// computes the expected answers with the verified JavaScript reference. Each gen(R) returns the argument list.
// Only problems whose answer is unique for any input are listed (no "return any valid answer" problems).
(() => {
const toRoman = n => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  .reduce((s, [v, sym]) => { while (n >= v) { s += sym; n -= v; } return s; }, '');
const tree = R => { const len = R.int(0, 12); return Array.from({ length: len }, (_, i) => (i > 0 && R.bool(0.25) ? null : R.int(-9, 9))); };
function bst(values) {                                   // level-order array of the BST built by inserting values in order
  let root = null;
  const insert = (node, v) => (!node ? { v, l: null, r: null } : (v < node.v ? (node.l = insert(node.l, v)) : (node.r = insert(node.r, v)), node));
  for (const v of values) root = insert(root, v);
  const out = [], q = [root];
  while (q.length) { const n = q.shift(); out.push(n ? n.v : null); if (n) q.push(n.l, n.r); }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}
const matrix = (R, rows, cols, lo, hi) => Array.from({ length: rows }, () => R.ints(cols, lo, hi));
const sortedList = R => R.ints(R.int(0, 6), 0, 20).sort((a, b) => a - b);
const digits = R => { const d = R.ints(R.int(1, 5), 0, 9); if (d.length > 1 && d[d.length - 1] === 0) d[d.length - 1] = R.int(1, 9); return d; };
const rotated = R => { const a = R.distinct(R.int(1, 10), -20, 20).sort((x, y) => x - y), k = R.int(0, a.length - 1); return [...a.slice(k), ...a.slice(0, k)]; };

const G = {
  'two-sum': R => {
    for (;;) {
      const nums = R.ints(R.int(2, 9), -10, 10), [i, j] = R.distinct(2, 0, nums.length - 1), target = nums[i] + nums[j];
      let pairs = 0;
      for (let a = 0; a < nums.length; a++) for (let b = a + 1; b < nums.length; b++) if (nums[a] + nums[b] === target) pairs++;
      if (pairs === 1) return [nums, target];
    }
  },
  'contains-duplicate': R => [R.ints(R.int(1, 10), 0, 15)],
  'valid-anagram': R => { const s = R.str(R.int(0, 8), 'abcd'); return [s, R.bool() ? R.shuffle([...s]).join('') : R.str(R.int(0, 8), 'abcd')]; },
  'group-anagrams': R => [Array.from({ length: R.int(1, 7) }, () => R.str(R.int(1, 3), 'abc'))],
  'product-except-self': R => [R.ints(R.int(2, 8), -5, 5)],
  'longest-consecutive': R => [R.ints(R.int(0, 12), -10, 20)],
  'valid-palindrome': R => { const half = R.str(R.int(0, 5), 'ab ,.A'); return [R.bool() ? half + [...half].reverse().join('') : R.str(R.int(0, 10), 'ab ,.A')]; },
  'three-sum': R => [R.ints(R.int(0, 9), -4, 4)],
  'container-most-water': R => [R.ints(R.int(2, 12), 0, 20)],
  'trapping-rain-water': R => [R.ints(R.int(1, 15), 0, 6)],
  'best-time-stock': R => [R.ints(R.int(1, 12), 1, 20)],
  'longest-substring': R => [R.str(R.int(0, 15), 'abcde')],
  'valid-parentheses': R => [R.str(2 * R.int(0, 5), '()[]{}')],
  'daily-temperatures': R => [R.ints(R.int(1, 12), 30, 80)],
  'eval-rpn': R => {
    const build = depth => (depth === 0 || R.bool(0.3) ? [String(R.int(1, 9))] : [...build(depth - 1), ...build(depth - 1), R.pick(['+', '-', '*'])]);
    return [build(R.int(1, 3))];
  },
  'binary-search': R => { const a = R.distinct(R.int(1, 12), -20, 20).sort((x, y) => x - y); return [a, R.bool() ? R.pick(a) : R.int(-25, 25)]; },
  'search-rotated': R => { const a = rotated(R); return [a, R.bool() ? R.pick(a) : R.int(-25, 25)]; },
  'find-min-rotated': R => [rotated(R)],
  'reverse-linked-list': R => [R.ints(R.int(0, 8), 0, 9)],
  'merge-two-lists': R => [sortedList(R), sortedList(R)],
  'remove-nth': R => { const a = R.ints(R.int(1, 8), 0, 9); return [a, R.int(1, a.length)]; },
  'add-two-numbers': R => [digits(R), digits(R)],
  'merge-k-lists': R => [Array.from({ length: R.int(0, 4) }, () => sortedList(R))],
  'invert-tree': R => [tree(R)],
  'max-depth': R => [tree(R)],
  'same-tree': R => { const t = tree(R); return [t, R.bool() ? t : tree(R)]; },
  'level-order': R => [tree(R)],
  'validate-bst': R => { const v = R.distinct(R.int(1, 8), 0, 30); return [R.bool() ? bst(v) : tree(R)]; },
  'kth-smallest-bst': R => { const v = R.distinct(R.int(1, 10), 0, 50); return [bst(v), R.int(1, v.length)]; },
  'kth-largest': R => { const a = R.ints(R.int(1, 10), -10, 10); return [a, R.int(1, a.length)]; },
  'k-closest': R => {
    const seen = new Set(), pts = [], want = R.int(1, 7);   // distinct distances, so the k closest are unique
    while (pts.length < want) {
      const p = [R.int(-6, 6), R.int(-6, 6)], d = p[0] ** 2 + p[1] ** 2;
      if (!seen.has(d)) { seen.add(d); pts.push(p); }
    }
    return [pts, R.int(1, pts.length)];
  },
  'meeting-rooms-ii': R => [Array.from({ length: R.int(1, 7) }, () => { const s = R.int(0, 20); return [s, s + R.int(1, 8)]; })],
  'subsets': R => [R.distinct(R.int(0, 4), -5, 9)],
  'permutations': R => [R.distinct(R.int(1, 4), -5, 9)],
  'combination-sum': R => [R.distinct(R.int(1, 4), 2, 9), R.int(1, 14)],
  'generate-parentheses': R => [R.int(1, 5)],
  'word-search': R => { const rows = R.int(1, 4), cols = R.int(1, 4); return [Array.from({ length: rows }, () => [...R.str(cols, 'ABC')]), R.str(R.int(1, 5), 'ABC')]; },
  'num-islands': R => { const rows = R.int(1, 6), cols = R.int(1, 6); return [Array.from({ length: rows }, () => [...R.str(cols, '01')])]; },
  'course-schedule': R => { const n = R.int(1, 6); return [n, Array.from({ length: R.int(0, 7) }, () => R.distinct(2, 0, n - 1)).filter(e => e.length === 2)]; },
  'rotting-oranges': R => [matrix(R, R.int(1, 5), R.int(1, 5), 0, 2)],
  'climbing-stairs': R => [R.int(1, 40)],
  'house-robber': R => [R.ints(R.int(1, 12), 0, 50)],
  'coin-change': R => [R.distinct(R.int(1, 3), 1, 12), R.int(0, 60)],
  'lis': R => [R.ints(R.int(1, 12), -10, 20)],
  'word-break': R => [R.str(R.int(1, 10), 'ab'), [...new Set(Array.from({ length: R.int(1, 4) }, () => R.str(R.int(1, 3), 'ab')))]],
  'lcs': R => [R.str(R.int(0, 10), 'abcd'), R.str(R.int(0, 10), 'abcd')],
  'unique-paths': R => [R.int(1, 10), R.int(1, 10)],
  'max-subarray': R => [R.ints(R.int(1, 12), -10, 10)],
  'edit-distance': R => [R.str(R.int(0, 8), 'abc'), R.str(R.int(0, 8), 'abc')],
  'merge-intervals': R => [Array.from({ length: R.int(1, 6) }, () => { const s = R.int(0, 20); return [s, s + R.int(0, 5)]; })],
  'jump-game': R => [R.ints(R.int(1, 10), 0, 3)],
  'single-number': R => { const v = R.distinct(R.int(1, 5), -20, 20); return [R.shuffle([...v, ...v.slice(1)])]; },
  'missing-number': R => { const n = R.int(1, 12), drop = R.int(0, n); return [R.shuffle(Array.from({ length: n + 1 }, (_, i) => i).filter(x => x !== drop))]; },
  'fizz-buzz': R => [R.int(1, 30)],
  'roman-to-int': R => [toRoman(R.int(1, 3999))],
  'rotate-image': R => { const n = R.int(1, 5); return [matrix(R, n, n, 0, 9)]; },
  'spiral-matrix': R => [matrix(R, R.int(1, 5), R.int(1, 5), 0, 9)],
};
for (const p of Practice.problems) if (G[p.id]) p.gen = G[p.id];
})();
