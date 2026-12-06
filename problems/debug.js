// "Fix the bug" problems: the starter is realistic buggy code plus a bug report. The tests pass only once the root
// cause is fixed. Practises reading code, reproducing a failure and making the smallest correct fix.
(() => {
const r = String.raw;
const bug = (id, title, difficulty, langs, rest) => ({ id, title, difficulty, topic: 'Debugging', langs, ...rest });

Practice.add(
bug('debug-binary-search', 'Fix the Bug: Binary Search Misses Elements', 'Easy', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>findIndex([5], 5)</code> returns -1, and <code>findIndex([1, 3, 5, 7], 7)</code> also returns -1. Searching the middle of longer arrays works. Find and fix the root cause.`,
  hints: ['Trace the loop on a one-element array.', 'With hi = len − 1 the search range is inclusive — when lo == hi there is still one candidate left.'],
  approach: `Off-by-one in the loop condition: with an inclusive range <code>[lo, hi]</code> the loop must run while <code>lo &lt;= hi</code>.`,
  sig: { fn: 'findIndex', params: [['nums', 'int[]'], ['target', 'int']], ret: 'int' },
  tests: [
    { args: [[5], 5], expected: 0 },
    { args: [[1, 3, 5, 7], 7], expected: 3 },
    { args: [[1, 3, 5, 7], 1], expected: 0 },
    { args: [[1, 3, 5, 7], 4], expected: -1 },
    { args: [[], 1], expected: -1 },
  ],
  starter: {
    javascript: `function findIndex(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    python: `def find_index(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  },
  solutions: {
    javascript: r`
function findIndex(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
    python: r`
def find_index(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  },
}),
bug('debug-grid-aliasing', 'Fix the Bug: Every Row Changes', 'Easy', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>makeGrid(rows, cols)</code> should return a grid of zeros with a single 1 in the top-left corner, but <code>makeGrid(2, 3)</code> returns <code>[[1,0,0],[1,0,0]]</code>.`,
  hints: ['How many row objects actually exist?', 'Filling/repeating with the same inner array puts the same reference in every slot.'],
  approach: `Aliasing: every row is the same array. Create a new row per index — <code>Array.from({length: rows}, () =&gt; new Array(cols).fill(0))</code> / <code>[[0] * cols for _ in range(rows)]</code>.`,
  sig: { fn: 'makeGrid', params: [['rows', 'int'], ['cols', 'int']], ret: 'int[][]' },
  tests: [
    { args: [2, 3], expected: [[1, 0, 0], [0, 0, 0]] },
    { args: [3, 1], expected: [[1], [0], [0]] },
    { args: [1, 1], expected: [[1]] },
  ],
  starter: {
    javascript: `function makeGrid(rows, cols) {
  const grid = new Array(rows).fill(new Array(cols).fill(0));
  grid[0][0] = 1;
  return grid;
}`,
    python: `def make_grid(rows, cols):
    grid = [[0] * cols] * rows
    grid[0][0] = 1
    return grid`,
  },
  solutions: {
    javascript: r`
function makeGrid(rows, cols) {
  const grid = Array.from({ length: rows }, () => new Array(cols).fill(0));
  grid[0][0] = 1;
  return grid;
}`,
    python: r`
def make_grid(rows, cols):
    grid = [[0] * cols for _ in range(rows)]
    grid[0][0] = 1
    return grid`,
  },
}),
bug('debug-loop-closures', 'Fix the Bug: Callbacks All See the Last Value', 'Medium', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>loopCallbacks(3)</code> builds one callback per loop index and returns what each callback returns. Expected <code>[0, 1, 2]</code>, got <code>[3, 3, 3]</code> (JS) / <code>[2, 2, 2]</code> (Python).`,
  hints: ['When does each callback read i — when it is created, or when it is called?', 'JS: var has one binding for the whole loop. Python: closures look variables up late.'],
  approach: `Late binding. JS: use <code>let</code> (a fresh binding per iteration). Python: bind the current value as a default argument, <code>lambda i=i: i</code> (or use <code>functools.partial</code>).`,
  sig: { fn: 'loopCallbacks', params: [['n', 'int']], ret: 'int[]' },
  tests: [
    { args: [3], expected: [0, 1, 2] },
    { args: [1], expected: [0] },
    { args: [0], expected: [] },
  ],
  starter: {
    javascript: `function loopCallbacks(n) {
  const callbacks = [];
  for (var i = 0; i < n; i++) callbacks.push(() => i);
  return callbacks.map(cb => cb());
}`,
    python: `def loop_callbacks(n):
    callbacks = [lambda: i for i in range(n)]
    return [cb() for cb in callbacks]`,
  },
  solutions: {
    javascript: r`
function loopCallbacks(n) {
  const callbacks = [];
  for (let i = 0; i < n; i++) callbacks.push(() => i);
  return callbacks.map(cb => cb());
}`,
    python: r`
def loop_callbacks(n):
    callbacks = [lambda i=i: i for i in range(n)]
    return [cb() for cb in callbacks]`,
  },
}),
bug('debug-remove-while-iterating', 'Fix the Bug: Some Evens Survive', 'Easy', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>removeEvens([1, 2, 4, 5])</code> should return <code>[1, 5]</code> but returns <code>[1, 4, 5]</code>. It works when evens are never next to each other.`,
  hints: ['What happens to the index of the element after the one you remove?', 'Never change a list\'s length while iterating forward over it.'],
  approach: `Removing shifts the next element into the current index, which the loop then skips. Build a new list (<code>filter</code> / comprehension) or iterate backwards.`,
  sig: { fn: 'removeEvens', params: [['nums', 'int[]']], ret: 'int[]' },
  tests: [
    { args: [[1, 2, 4, 5]], expected: [1, 5] },
    { args: [[2, 2, 2]], expected: [] },
    { args: [[1, 3]], expected: [1, 3] },
    { args: [[]], expected: [] },
  ],
  starter: {
    javascript: `function removeEvens(nums) {
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] % 2 === 0) nums.splice(i, 1);
  }
  return nums;
}`,
    python: `def remove_evens(nums):
    for x in nums:
        if x % 2 == 0:
            nums.remove(x)
    return nums`,
  },
  solutions: {
    javascript: r`
function removeEvens(nums) {
  return nums.filter(x => x % 2 !== 0);
}`,
    python: r`
def remove_evens(nums):
    return [x for x in nums if x % 2 != 0]`,
  },
}),
bug('debug-sliding-window', 'Fix the Bug: Last Window Ignored', 'Easy', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>maxWindowSum(nums, k)</code> returns the largest sum of <code>k</code> consecutive numbers. <code>maxWindowSum([1, 2, 3, 4], 2)</code> returns 5 instead of 7.`,
  hints: ['Which windows does the second loop visit? Write them out for the failing input.'],
  approach: `Off-by-one: the slide loop stops one window early. It must run for every <code>i</code> from <code>k</code> to <code>len − 1</code> inclusive.`,
  sig: { fn: 'maxWindowSum', params: [['nums', 'int[]'], ['k', 'int']], ret: 'int' },
  tests: [
    { args: [[1, 2, 3, 4], 2], expected: 7 },
    { args: [[1, 1, 9], 1], expected: 9 },
    { args: [[5, 1, 1], 2], expected: 6 },
    { args: [[3], 1], expected: 3 },
  ],
  starter: {
    javascript: `function maxWindowSum(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length - 1; i++) {
    sum += nums[i] - nums[i - k];
    best = Math.max(best, sum);
  }
  return best;
}`,
    python: `def max_window_sum(nums, k):
    total = sum(nums[:k])
    best = total
    for i in range(k, len(nums) - 1):
        total += nums[i] - nums[i - k]
        best = max(best, total)
    return best`,
  },
  solutions: {
    javascript: r`
function maxWindowSum(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k];
    best = Math.max(best, sum);
  }
  return best;
}`,
    python: r`
def max_window_sum(nums, k):
    total = sum(nums[:k])
    best = total
    for i in range(k, len(nums)):
        total += nums[i] - nums[i - k]
        best = max(best, total)
    return best`,
  },
}),
bug('debug-fast-power', 'Fix the Bug: Fast Exponentiation Returns 1', 'Medium', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>power(base, exp)</code> computes base<sup>exp</sup> for exp ≥ 0 in O(log exp) steps. <code>power(2, 10)</code> returns 1 and <code>power(3, 3)</code> returns 1.`,
  hints: ['Trace power(2, 1). What happens to the odd factor?'],
  approach: `Exponentiation by squaring must multiply in one extra <code>base</code> when <code>exp</code> is odd: <code>half * half * (exp odd ? base : 1)</code>.`,
  sig: { fn: 'power', params: [['base', 'int'], ['exp', 'int']], ret: 'int' },
  tests: [
    { args: [2, 10], expected: 1024 },
    { args: [3, 3], expected: 27 },
    { args: [5, 0], expected: 1 },
    { args: [2, 1], expected: 2 },
    { args: [-2, 3], expected: -8 },
  ],
  starter: {
    javascript: `function power(base, exp) {
  if (exp === 0) return 1;
  const half = power(base, Math.floor(exp / 2));
  return half * half;
}`,
    python: `def power(base, exp):
    if exp == 0:
        return 1
    half = power(base, exp // 2)
    return half * half`,
  },
  solutions: {
    javascript: r`
function power(base, exp) {
  if (exp === 0) return 1;
  const half = power(base, Math.floor(exp / 2));
  return exp % 2 === 1 ? half * half * base : half * half;
}`,
    python: r`
def power(base, exp):
    if exp == 0:
        return 1
    half = power(base, exp // 2)
    return half * half * base if exp % 2 else half * half`,
  },
}),
bug('debug-aliasing-copy', 'Fix the Bug: The Original Changed Too', 'Easy', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>addAndCompare(nums, item)</code> should return <code>[original, updated]</code> where only the updated list has the new item. <code>addAndCompare([1, 2], 3)</code> returns <code>[[1,2,3],[1,2,3]]</code>.`,
  hints: ['Assignment copies the reference, not the list.'],
  approach: `Copy before mutating: <code>[...nums, item]</code> / <code>nums + [item]</code> (or <code>slice()</code> / <code>list(nums)</code>).`,
  sig: { fn: 'addAndCompare', params: [['nums', 'int[]'], ['item', 'int']], ret: 'intLists' },
  tests: [
    { args: [[1, 2], 3], expected: [[1, 2], [1, 2, 3]] },
    { args: [[], 1], expected: [[], [1]] },
  ],
  starter: {
    javascript: `function addAndCompare(nums, item) {
  const updated = nums;
  updated.push(item);
  return [nums, updated];
}`,
    python: `def add_and_compare(nums, item):
    updated = nums
    updated.append(item)
    return [nums, updated]`,
  },
  solutions: {
    javascript: r`
function addAndCompare(nums, item) {
  const updated = [...nums, item];
  return [nums, updated];
}`,
    python: r`
def add_and_compare(nums, item):
    updated = nums + [item]
    return [nums, updated]`,
  },
}),
bug('debug-float-money', 'Fix the Bug: Totals That Should Match Do Not', 'Medium', ['javascript', 'python'], {
  description: `<b>Bug report:</b> <code>isTotal(prices, total)</code> checks whether the prices add up to the expected total. <code>isTotal([0.1, 0.2], 0.3)</code> returns false.`,
  hints: ['Print 0.1 + 0.2.', 'Money should be compared in whole cents.'],
  approach: `Binary floating point cannot represent 0.1 exactly. Convert each amount to integer cents (<code>Math.round(p * 100)</code> / <code>round(p * 100)</code>) and compare integers — or store money as integer cents / Decimal in the first place.`,
  sig: { fn: 'isTotal', params: [['prices', 'double[]'], ['total', 'double']], ret: 'bool' },
  tests: [
    { args: [[0.1, 0.2], 0.3], expected: true },
    { args: [[1.5, 2.25], 3.75], expected: true },
    { args: [[0.1, 0.2], 0.31], expected: false },
    { args: [[19.99, 0.01], 20], expected: true },
  ],
  starter: {
    javascript: `function isTotal(prices, total) {
  return prices.reduce((sum, p) => sum + p, 0) === total;
}`,
    python: `def is_total(prices, total):
    return sum(prices) == total`,
  },
  solutions: {
    javascript: r`
function isTotal(prices, total) {
  const cents = x => Math.round(x * 100);
  return prices.reduce((sum, p) => sum + cents(p), 0) === cents(total);
}`,
    python: r`
def is_total(prices, total):
    return sum(round(p * 100) for p in prices) == round(total * 100)`,
  },
}),
bug('debug-async-foreach', 'Fix the Bug: Async Sum Returns 0', 'Medium', ['javascript'], {
  description: `<b>Bug report:</b> <code>sumAsync(nums)</code> fetches each value (simulated with a timer) and adds it up. It always resolves to 0.`,
  hints: ['What does forEach do with the promise your async callback returns?'],
  approach: `<code>forEach</code> ignores returned promises, so the function returns before any await finishes. Use <code>for...of</code> with <code>await</code> (sequential) or <code>await Promise.all(nums.map(fetchValue))</code> (concurrent).`,
  sig: { fn: 'sumAsync', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[1, 2, 3]], expected: 6 },
    { args: [[5]], expected: 5 },
    { args: [[]], expected: 0 },
  ],
  starter: {
    javascript: `const fetchValue = x => new Promise(resolve => setTimeout(() => resolve(x), 5));

async function sumAsync(nums) {
  let total = 0;
  nums.forEach(async x => {
    total += await fetchValue(x);
  });
  return total;
}`,
  },
  solutions: {
    javascript: r`
const fetchValue = x => new Promise(resolve => setTimeout(() => resolve(x), 5));

async function sumAsync(nums) {
  const values = await Promise.all(nums.map(fetchValue));
  return values.reduce((a, b) => a + b, 0);
}`,
  },
}),
bug('debug-mutable-default', 'Fix the Bug: Results Leak Between Calls', 'Easy', ['python'], {
  description: `<b>Bug report:</b> <code>append_to(item)</code> should return a new one-item list each call. The first call returns <code>[1]</code>, but the second returns <code>[1, 2]</code> and the third <code>[1, 2, 3]</code>.`,
  hints: ['When is a default argument value created?'],
  approach: `The default list is created once at definition time and shared by every call. Use <code>items=None</code> and create a fresh list inside the function.`,
  sig: { fn: 'appendTo', params: [['item', 'int']], ret: 'int[]' },
  tests: [
    { args: [1], expected: [1] },
    { args: [2], expected: [2] },
    { args: [3], expected: [3] },
  ],
  starter: {
    python: `def append_to(item, items=[]):
    items.append(item)
    return items`,
  },
  solutions: {
    python: r`
def append_to(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items`,
  },
}),
bug('debug-identity-compare', 'Fix the Bug: Counting Fails for Big Numbers', 'Easy', ['python'], {
  description: `<b>Bug report:</b> <code>count_equal(nums, target)</code> counts occurrences of <code>target</code>. It works for small numbers, but <code>count_equal([1000, 1000, 7], 1000)</code> returns 0.`,
  hints: ['Why would 5 work and 1000 not? Look up CPython\'s small-integer cache.'],
  approach: `<code>is</code> tests identity, not equality. CPython caches ints from −5 to 256, so identity happens to hold for small values only. Use <code>==</code> (or <code>nums.count(target)</code>).`,
  sig: { fn: 'countEqual', params: [['nums', 'int[]'], ['target', 'int']], ret: 'int' },
  tests: [
    { args: [[1000, 1000, 7], 1000], expected: 2 },
    { args: [[1, 2, 2], 2], expected: 2 },
    { args: [[300, 301], 300], expected: 1 },
  ],
  starter: {
    python: `def count_equal(nums, target):
    count = 0
    for x in nums:
        if x is target:
            count += 1
    return count`,
  },
  solutions: {
    python: r`
def count_equal(nums, target):
    return sum(1 for x in nums if x == target)`,
  },
}),
);

// Where each bug lives: 1-based line in the trimmed starter, per language. Scaffold puts its FIX marker above it.
const BUG_LINES = {
  'debug-binary-search': { javascript: 3, python: 3 },          // `lo < hi` skips the last candidate
  'debug-grid-aliasing': { javascript: 2, python: 2 },          // every row is the same array
  'debug-loop-closures': { javascript: 3, python: 2 },          // closures share one `i`
  'debug-remove-while-iterating': { javascript: 3, python: 4 }, // removing shifts the next element past the loop
  'debug-sliding-window': { javascript: 5, python: 4 },         // range stops one window early
  'debug-fast-power': { javascript: 4, python: 5 },             // odd exponents lose a factor
  'debug-aliasing-copy': { javascript: 2, python: 2 },          // assignment copies the reference, not the list
  'debug-float-money': { javascript: 2, python: 2 },            // exact float comparison
  'debug-async-foreach': { javascript: 5 },                     // forEach does not await
  'debug-mutable-default': { python: 1 },                       // default list is shared between calls
  'debug-identity-compare': { python: 4 },                      // `is` compares identity, not value
};
for (const p of Practice.problems) if (BUG_LINES[p.id]) p.bugLine = BUG_LINES[p.id];
})();
