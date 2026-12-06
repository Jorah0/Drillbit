// Core problems, part 3: Backtracking, Graphs, Dynamic Programming, Intervals, Greedy, Bit Manipulation, Math & Matrix.
(() => {
const r = String.raw;
Practice.add(
{
  id: 'subsets', title: 'Subsets', difficulty: 'Medium', topic: 'Backtracking', langs: 'core', compare: 'unorderedDeep',
  description: `Return every subset (the power set) of the distinct integers in <code>nums</code>, in any order.`,
  hints: ['Each element is either in or out: 2ⁿ subsets.', 'Iteratively: start from [[]] and, for each number, add it to a copy of every subset so far.'],
  approach: `Iterative doubling (or backtracking with include/exclude). <b>O(n·2ⁿ) time and output.</b>`,
  sig: { fn: 'subsets', params: [['nums', 'int[]']], ret: 'intLists' },
  tests: [
    { args: [[1, 2, 3]], expected: [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]] },
    { args: [[0]], expected: [[], [0]] },
  ],
  solutions: {
    python: r`
def subsets(nums):
    out = [[]]
    for x in nums:
        out += [s + [x] for s in out]
    return out`,
    javascript: r`
function subsets(nums) {
  let out = [[]];
  for (const x of nums) out = out.concat(out.map(s => [...s, x]));
  return out;
}`,
    java: r`
class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> out = new ArrayList<>();
        out.add(new ArrayList<>());
        for (int x : nums) {
            int size = out.size();
            for (int i = 0; i < size; i++) {
                List<Integer> s = new ArrayList<>(out.get(i));
                s.add(x);
                out.add(s);
            }
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<int>> subsets(vector<int>& nums) {
        vector<vector<int>> out = {{}};
        for (int x : nums) {
            int size = out.size();
            for (int i = 0; i < size; i++) {
                auto s = out[i];
                s.push_back(x);
                out.push_back(s);
            }
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<IList<int>> Subsets(int[] nums) {
        var output = new List<IList<int>> { new List<int>() };
        foreach (var x in nums) {
            int size = output.Count;
            for (int i = 0; i < size; i++) output.Add(new List<int>(output[i]) { x });
        }
        return output;
    }
}`,
    go: r`
func subsets(nums []int) [][]int {
	out := [][]int{{}}
	for _, x := range nums {
		size := len(out)
		for i := 0; i < size; i++ {
			s := append(append([]int{}, out[i]...), x)
			out = append(out, s)
		}
	}
	return out
}`,
  },
},
{
  id: 'permutations', title: 'Permutations', difficulty: 'Medium', topic: 'Backtracking', langs: 'core', compare: 'unordered',
  description: `Return all permutations of the distinct integers in <code>nums</code>, in any order.`,
  hints: ['Build a permutation position by position, choosing any unused number each time.', 'Backtrack: choose → recurse → un-choose.'],
  approach: `Backtracking with a <code>used</code> array (or in-place swapping). <b>O(n·n!) time.</b>`,
  sig: { fn: 'permute', params: [['nums', 'int[]']], ret: 'intLists' },
  tests: [
    { args: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
    { args: [[0, 1]], expected: [[0, 1], [1, 0]] },
    { args: [[1]], expected: [[1]] },
  ],
  solutions: {
    python: r`
def permute(nums):
    out, path, used = [], [], [False] * len(nums)

    def backtrack():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True
                path.append(x)
                backtrack()
                path.pop()
                used[i] = False

    backtrack()
    return out`,
    javascript: r`
function permute(nums) {
  const out = [], path = [], used = new Array(nums.length).fill(false);
  const backtrack = () => {
    if (path.length === nums.length) { out.push([...path]); return; }
    nums.forEach((x, i) => {
      if (used[i]) return;
      used[i] = true; path.push(x);
      backtrack();
      path.pop(); used[i] = false;
    });
  };
  backtrack();
  return out;
}`,
    java: r`
class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> out = new ArrayList<>();
        backtrack(nums, new boolean[nums.length], new ArrayList<>(), out);
        return out;
    }

    private void backtrack(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> out) {
        if (path.size() == nums.length) { out.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.add(nums[i]);
            backtrack(nums, used, path, out);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
}`,
    cpp: r`
class Solution {
    void backtrack(vector<int>& nums, int start, vector<vector<int>>& out) {
        if (start == (int)nums.size()) { out.push_back(nums); return; }
        for (int i = start; i < (int)nums.size(); i++) {
            swap(nums[start], nums[i]);
            backtrack(nums, start + 1, out);
            swap(nums[start], nums[i]);
        }
    }
public:
    vector<vector<int>> permute(vector<int>& nums) {
        vector<vector<int>> out;
        backtrack(nums, 0, out);
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<IList<int>> Permute(int[] nums) {
        var output = new List<IList<int>>();
        var path = new List<int>();
        var used = new bool[nums.Length];
        void Backtrack() {
            if (path.Count == nums.Length) { output.Add(new List<int>(path)); return; }
            for (int i = 0; i < nums.Length; i++) {
                if (used[i]) continue;
                used[i] = true;
                path.Add(nums[i]);
                Backtrack();
                path.RemoveAt(path.Count - 1);
                used[i] = false;
            }
        }
        Backtrack();
        return output;
    }
}`,
    go: r`
func permute(nums []int) [][]int {
	out := [][]int{}
	var backtrack func(start int)
	backtrack = func(start int) {
		if start == len(nums) {
			out = append(out, append([]int{}, nums...))
			return
		}
		for i := start; i < len(nums); i++ {
			nums[start], nums[i] = nums[i], nums[start]
			backtrack(start + 1)
			nums[start], nums[i] = nums[i], nums[start]
		}
	}
	backtrack(0)
	return out
}`,
  },
},
{
  id: 'combination-sum', title: 'Combination Sum', difficulty: 'Medium', topic: 'Backtracking', langs: 'core', compare: 'unorderedDeep',
  description: `Given distinct positive <code>candidates</code> and a <code>target</code>, return every unique combination that sums to <code>target</code>. Each candidate may be used any number of times.`,
  hints: ['Backtrack with a start index so combinations are generated in non-decreasing index order (no duplicates).', 'Passing the same index again allows reuse of a candidate.'],
  approach: `DFS(start, remaining): for <code>i ≥ start</code>, take <code>candidates[i]</code> and recurse with the same <code>i</code>. Sorting lets you break early. <b>Exponential in the worst case.</b>`,
  sig: { fn: 'combinationSum', params: [['candidates', 'int[]'], ['target', 'int']], ret: 'intLists' },
  tests: [
    { args: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
    { args: [[2, 3, 5], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] },
    { args: [[2], 1], expected: [] },
  ],
  solutions: {
    python: r`
def combination_sum(candidates, target):
    candidates.sort()
    out, path = [], []

    def dfs(start, remaining):
        if remaining == 0:
            out.append(path[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break
            path.append(candidates[i])
            dfs(i, remaining - candidates[i])
            path.pop()

    dfs(0, target)
    return out`,
    javascript: r`
function combinationSum(candidates, target) {
  candidates.sort((a, b) => a - b);
  const out = [], path = [];
  const dfs = (start, remaining) => {
    if (remaining === 0) { out.push([...path]); return; }
    for (let i = start; i < candidates.length && candidates[i] <= remaining; i++) {
      path.push(candidates[i]);
      dfs(i, remaining - candidates[i]);
      path.pop();
    }
  };
  dfs(0, target);
  return out;
}`,
    java: r`
class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> out = new ArrayList<>();
        dfs(candidates, 0, target, new ArrayList<>(), out);
        return out;
    }

    private void dfs(int[] c, int start, int remaining, List<Integer> path, List<List<Integer>> out) {
        if (remaining == 0) { out.add(new ArrayList<>(path)); return; }
        for (int i = start; i < c.length && c[i] <= remaining; i++) {
            path.add(c[i]);
            dfs(c, i, remaining - c[i], path, out);
            path.remove(path.size() - 1);
        }
    }
}`,
    cpp: r`
class Solution {
    void dfs(vector<int>& c, int start, int remaining, vector<int>& path, vector<vector<int>>& out) {
        if (remaining == 0) { out.push_back(path); return; }
        for (int i = start; i < (int)c.size() && c[i] <= remaining; i++) {
            path.push_back(c[i]);
            dfs(c, i, remaining - c[i], path, out);
            path.pop_back();
        }
    }
public:
    vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
        sort(candidates.begin(), candidates.end());
        vector<vector<int>> out;
        vector<int> path;
        dfs(candidates, 0, target, path, out);
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<IList<int>> CombinationSum(int[] candidates, int target) {
        Array.Sort(candidates);
        var output = new List<IList<int>>();
        var path = new List<int>();
        void Dfs(int start, int remaining) {
            if (remaining == 0) { output.Add(new List<int>(path)); return; }
            for (int i = start; i < candidates.Length && candidates[i] <= remaining; i++) {
                path.Add(candidates[i]);
                Dfs(i, remaining - candidates[i]);
                path.RemoveAt(path.Count - 1);
            }
        }
        Dfs(0, target);
        return output;
    }
}`,
    go: r`
import "sort"

func combinationSum(candidates []int, target int) [][]int {
	sort.Ints(candidates)
	out, path := [][]int{}, []int{}
	var dfs func(start, remaining int)
	dfs = func(start, remaining int) {
		if remaining == 0 {
			out = append(out, append([]int{}, path...))
			return
		}
		for i := start; i < len(candidates) && candidates[i] <= remaining; i++ {
			path = append(path, candidates[i])
			dfs(i, remaining-candidates[i])
			path = path[:len(path)-1]
		}
	}
	dfs(0, target)
	return out
}`,
  },
},
{
  id: 'generate-parentheses', title: 'Generate Parentheses', difficulty: 'Medium', topic: 'Backtracking', langs: 'core', compare: 'unordered',
  description: `Return every well-formed combination of <code>n</code> pairs of parentheses, in any order.`,
  hints: ['You may add "(" while open < n, and ")" while close < open.'],
  approach: `Backtracking on counts of open and close brackets; only valid prefixes are ever built. <b>O(4ⁿ/√n)</b> results (Catalan number).`,
  sig: { fn: 'generateParenthesis', params: [['n', 'int']], ret: 'strList' },
  tests: [
    { args: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
    { args: [1], expected: ['()'] },
    { args: [2], expected: ['(())', '()()'] },
  ],
  solutions: {
    python: r`
def generate_parenthesis(n):
    out = []

    def build(s, open_, close):
        if len(s) == 2 * n:
            out.append(s)
            return
        if open_ < n:
            build(s + '(', open_ + 1, close)
        if close < open_:
            build(s + ')', open_, close + 1)

    build('', 0, 0)
    return out`,
    javascript: r`
function generateParenthesis(n) {
  const out = [];
  const build = (s, open, close) => {
    if (s.length === 2 * n) { out.push(s); return; }
    if (open < n) build(s + '(', open + 1, close);
    if (close < open) build(s + ')', open, close + 1);
  };
  build('', 0, 0);
  return out;
}`,
    java: r`
class Solution {
    public List<String> generateParenthesis(int n) {
        List<String> out = new ArrayList<>();
        build(new StringBuilder(), 0, 0, n, out);
        return out;
    }

    private void build(StringBuilder s, int open, int close, int n, List<String> out) {
        if (s.length() == 2 * n) { out.add(s.toString()); return; }
        if (open < n) { s.append('('); build(s, open + 1, close, n, out); s.deleteCharAt(s.length() - 1); }
        if (close < open) { s.append(')'); build(s, open, close + 1, n, out); s.deleteCharAt(s.length() - 1); }
    }
}`,
    cpp: r`
class Solution {
    void build(string& s, int open, int close, int n, vector<string>& out) {
        if ((int)s.size() == 2 * n) { out.push_back(s); return; }
        if (open < n) { s.push_back('('); build(s, open + 1, close, n, out); s.pop_back(); }
        if (close < open) { s.push_back(')'); build(s, open, close + 1, n, out); s.pop_back(); }
    }
public:
    vector<string> generateParenthesis(int n) {
        vector<string> out;
        string s;
        build(s, 0, 0, n, out);
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<string> GenerateParenthesis(int n) {
        var output = new List<string>();
        void Build(string s, int open, int close) {
            if (s.Length == 2 * n) { output.Add(s); return; }
            if (open < n) Build(s + "(", open + 1, close);
            if (close < open) Build(s + ")", open, close + 1);
        }
        Build("", 0, 0);
        return output;
    }
}`,
    go: r`
func generateParenthesis(n int) []string {
	out := []string{}
	var build func(s string, open, close int)
	build = func(s string, open, close int) {
		if len(s) == 2*n {
			out = append(out, s)
			return
		}
		if open < n {
			build(s+"(", open+1, close)
		}
		if close < open {
			build(s+")", open, close+1)
		}
	}
	build("", 0, 0)
	return out
}`,
  },
},
{
  id: 'word-search', title: 'Word Search', difficulty: 'Medium', topic: 'Backtracking', langs: 'core',
  description: `Return whether <code>word</code> can be traced in the letter grid <code>board</code> through horizontally/vertically adjacent cells, using each cell at most once.`,
  hints: ['Try every cell as a starting point and DFS in four directions.', 'Mark a cell as visited (e.g. overwrite it with "#") and restore it when backtracking.'],
  approach: `DFS from each cell matching <code>word[0]</code>; mark cells in place while on the path. <b>O(m·n·4^L) time</b> worst case, O(L) recursion depth.`,
  sig: { fn: 'exist', params: [['board', 'char[][]'], ['word', 'string']], ret: 'bool' },
  tests: [
    { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], expected: true },
    { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'SEE'], expected: true },
    { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], expected: false },
    { args: [[['a']], 'a'], expected: true },
  ],
  solutions: {
    python: r`
def exist(board, word):
    rows, cols = len(board), len(board[0])

    def dfs(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < rows and 0 <= c < cols) or board[r][c] != word[i]:
            return False
        board[r][c] = '#'
        found = dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
        board[r][c] = word[i]
        return found

    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))`,
    javascript: r`
function exist(board, word) {
  const rows = board.length, cols = board[0].length;
  const dfs = (r, c, i) => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
    board[r][c] = '#';
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = word[i];
    return found;
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (dfs(r, c, 0)) return true;
  return false;
}`,
    java: r`
class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }

    private boolean dfs(char[][] b, String w, int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i)) return false;
        b[r][c] = '#';
        boolean found = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1) || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = w.charAt(i);
        return found;
    }
}`,
    cpp: r`
class Solution {
    bool dfs(vector<vector<char>>& b, const string& w, int r, int c, int i) {
        if (i == (int)w.size()) return true;
        if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size() || b[r][c] != w[i]) return false;
        b[r][c] = '#';
        bool found = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1) || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = w[i];
        return found;
    }
public:
    bool exist(vector<vector<char>>& board, string& word) {
        for (int r = 0; r < (int)board.size(); r++)
            for (int c = 0; c < (int)board[0].size(); c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
};`,
    csharp: r`
public class Solution {
    public bool Exist(char[][] board, string word) {
        bool Dfs(int r, int c, int i) {
            if (i == word.Length) return true;
            if (r < 0 || c < 0 || r >= board.Length || c >= board[0].Length || board[r][c] != word[i]) return false;
            board[r][c] = '#';
            bool found = Dfs(r + 1, c, i + 1) || Dfs(r - 1, c, i + 1) || Dfs(r, c + 1, i + 1) || Dfs(r, c - 1, i + 1);
            board[r][c] = word[i];
            return found;
        }
        for (int r = 0; r < board.Length; r++)
            for (int c = 0; c < board[0].Length; c++)
                if (Dfs(r, c, 0)) return true;
        return false;
    }
}`,
    go: r`
func exist(board [][]byte, word string) bool {
	var dfs func(r, c, i int) bool
	dfs = func(r, c, i int) bool {
		if i == len(word) {
			return true
		}
		if r < 0 || c < 0 || r >= len(board) || c >= len(board[0]) || board[r][c] != word[i] {
			return false
		}
		board[r][c] = '#'
		found := dfs(r+1, c, i+1) || dfs(r-1, c, i+1) || dfs(r, c+1, i+1) || dfs(r, c-1, i+1)
		board[r][c] = word[i]
		return found
	}
	for r := range board {
		for c := range board[0] {
			if dfs(r, c, 0) {
				return true
			}
		}
	}
	return false
}`,
  },
},
{
  id: 'num-islands', title: 'Number of Islands', difficulty: 'Medium', topic: 'Graphs', langs: 'core',
  description: `In a grid of <code>"1"</code> (land) and <code>"0"</code> (water), count the islands — groups of land connected horizontally or vertically.`,
  hints: ['Each time you find unvisited land, you found a new island.', 'Flood-fill (DFS/BFS) that island so it is not counted again.'],
  approach: `Scan cells; on <code>"1"</code>, increment the count and DFS-sink the whole island to <code>"0"</code>. <b>O(m·n) time.</b> Union-Find also works.`,
  sig: { fn: 'numIslands', params: [['grid', 'char[][]']], ret: 'int' },
  tests: [
    { args: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]], expected: 1 },
    { args: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]], expected: 3 },
    { args: [[['0']]], expected: 0 },
  ],
  solutions: {
    python: r`
def num_islands(grid):
    rows, cols = len(grid), len(grid[0])

    def sink(r, c):
        if 0 <= r < rows and 0 <= c < cols and grid[r][c] == '1':
            grid[r][c] = '0'
            sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                sink(r, c)
    return count`,
    javascript: r`
function numIslands(grid) {
  const rows = grid.length, cols = grid[0].length;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== '1') return;
    grid[r][c] = '0';
    sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);
  };
  let count = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (grid[r][c] === '1') { count++; sink(r, c); }
  }
  return count;
}`,
    java: r`
class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++)
            for (int c = 0; c < grid[0].length; c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }
        return count;
    }

    private void sink(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
        g[r][c] = '0';
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
}`,
    cpp: r`
class Solution {
    void sink(vector<vector<char>>& g, int r, int c) {
        if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
        g[r][c] = '0';
        sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
    }
public:
    int numIslands(vector<vector<char>>& grid) {
        int count = 0;
        for (int r = 0; r < (int)grid.size(); r++)
            for (int c = 0; c < (int)grid[0].size(); c++)
                if (grid[r][c] == '1') { count++; sink(grid, r, c); }
        return count;
    }
};`,
    csharp: r`
public class Solution {
    public int NumIslands(char[][] grid) {
        void Sink(int r, int c) {
            if (r < 0 || c < 0 || r >= grid.Length || c >= grid[0].Length || grid[r][c] != '1') return;
            grid[r][c] = '0';
            Sink(r + 1, c); Sink(r - 1, c); Sink(r, c + 1); Sink(r, c - 1);
        }
        int count = 0;
        for (int r = 0; r < grid.Length; r++)
            for (int c = 0; c < grid[0].Length; c++)
                if (grid[r][c] == '1') { count++; Sink(r, c); }
        return count;
    }
}`,
    go: r`
func numIslands(grid [][]byte) int {
	var sink func(r, c int)
	sink = func(r, c int) {
		if r < 0 || c < 0 || r >= len(grid) || c >= len(grid[0]) || grid[r][c] != '1' {
			return
		}
		grid[r][c] = '0'
		sink(r+1, c)
		sink(r-1, c)
		sink(r, c+1)
		sink(r, c-1)
	}
	count := 0
	for r := range grid {
		for c := range grid[0] {
			if grid[r][c] == '1' {
				count++
				sink(r, c)
			}
		}
	}
	return count
}`,
  },
},
{
  id: 'course-schedule', title: 'Course Schedule', difficulty: 'Medium', topic: 'Graphs', langs: 'core',
  description: `There are <code>numCourses</code> courses; <code>[a, b]</code> in <code>prerequisites</code> means b must be taken before a. Return whether all courses can be finished (i.e. the dependency graph has no cycle).`,
  hints: ['Model courses as a directed graph and look for a cycle.', "Kahn's algorithm: repeatedly take courses with no remaining prerequisites (in-degree 0)."],
  approach: `Topological sort (Kahn): queue all in-degree-0 nodes, pop, decrement neighbours. Finishable iff every course gets popped. <b>O(V + E) time.</b>`,
  sig: { fn: 'canFinish', params: [['numCourses', 'int'], ['prerequisites', 'int[][]']], ret: 'bool' },
  tests: [
    { args: [2, [[1, 0]]], expected: true },
    { args: [2, [[1, 0], [0, 1]]], expected: false },
    { args: [3, [[1, 0], [2, 1]]], expected: true },
    { args: [4, [[1, 0], [2, 1], [3, 2], [1, 3]]], expected: false },
  ],
  solutions: {
    python: r`
def can_finish(num_courses, prerequisites):
    graph = [[] for _ in range(num_courses)]
    indegree = [0] * num_courses
    for course, pre in prerequisites:
        graph[pre].append(course)
        indegree[course] += 1
    queue = deque(i for i in range(num_courses) if indegree[i] == 0)
    taken = 0
    while queue:
        node = queue.popleft()
        taken += 1
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return taken == num_courses`,
    javascript: r`
function canFinish(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  const indegree = new Array(numCourses).fill(0);
  for (const [course, pre] of prerequisites) { graph[pre].push(course); indegree[course]++; }
  const queue = [];
  indegree.forEach((d, i) => { if (d === 0) queue.push(i); });
  let taken = 0;
  while (queue.length) {
    const node = queue.shift();
    taken++;
    for (const next of graph[node]) if (--indegree[next] === 0) queue.push(next);
  }
  return taken === numCourses;
}`,
    java: r`
class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> graph = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) graph.add(new ArrayList<>());
        int[] indegree = new int[numCourses];
        for (int[] p : prerequisites) { graph.get(p[1]).add(p[0]); indegree[p[0]]++; }
        Deque<Integer> queue = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indegree[i] == 0) queue.add(i);
        int taken = 0;
        while (!queue.isEmpty()) {
            int node = queue.poll();
            taken++;
            for (int next : graph.get(node)) if (--indegree[next] == 0) queue.add(next);
        }
        return taken == numCourses;
    }
}`,
    cpp: r`
class Solution {
public:
    bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
        vector<vector<int>> graph(numCourses);
        vector<int> indegree(numCourses, 0);
        for (auto& p : prerequisites) { graph[p[1]].push_back(p[0]); indegree[p[0]]++; }
        queue<int> q;
        for (int i = 0; i < numCourses; i++) if (indegree[i] == 0) q.push(i);
        int taken = 0;
        while (!q.empty()) {
            int node = q.front();
            q.pop();
            taken++;
            for (int next : graph[node]) if (--indegree[next] == 0) q.push(next);
        }
        return taken == numCourses;
    }
};`,
    csharp: r`
public class Solution {
    public bool CanFinish(int numCourses, int[][] prerequisites) {
        var graph = new List<int>[numCourses];
        for (int i = 0; i < numCourses; i++) graph[i] = new List<int>();
        var indegree = new int[numCourses];
        foreach (var p in prerequisites) { graph[p[1]].Add(p[0]); indegree[p[0]]++; }
        var queue = new Queue<int>(Enumerable.Range(0, numCourses).Where(i => indegree[i] == 0));
        int taken = 0;
        while (queue.Count > 0) {
            int node = queue.Dequeue();
            taken++;
            foreach (var next in graph[node]) if (--indegree[next] == 0) queue.Enqueue(next);
        }
        return taken == numCourses;
    }
}`,
    go: r`
func canFinish(numCourses int, prerequisites [][]int) bool {
	graph := make([][]int, numCourses)
	indegree := make([]int, numCourses)
	for _, p := range prerequisites {
		graph[p[1]] = append(graph[p[1]], p[0])
		indegree[p[0]]++
	}
	queue := []int{}
	for i, d := range indegree {
		if d == 0 {
			queue = append(queue, i)
		}
	}
	taken := 0
	for len(queue) > 0 {
		node := queue[0]
		queue = queue[1:]
		taken++
		for _, next := range graph[node] {
			indegree[next]--
			if indegree[next] == 0 {
				queue = append(queue, next)
			}
		}
	}
	return taken == numCourses
}`,
  },
},
{
  id: 'rotting-oranges', title: 'Rotting Oranges', difficulty: 'Medium', topic: 'Graphs', langs: 'core',
  description: `In a grid, 0 = empty, 1 = fresh orange, 2 = rotten orange. Each minute, fresh oranges next to (4-directionally) a rotten one become rotten. Return the minutes until no fresh orange remains, or -1 if impossible.`,
  hints: ['All rotten oranges spread at the same time: multi-source BFS.', 'Process the queue level by level; each level is one minute.'],
  approach: `Seed a queue with every rotten orange, count fresh ones, BFS level by level decrementing the fresh count. <b>O(m·n) time.</b>`,
  sig: { fn: 'orangesRotting', params: [['grid', 'int[][]']], ret: 'int' },
  tests: [
    { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], expected: 4 },
    { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], expected: -1 },
    { args: [[[0, 2]]], expected: 0 },
  ],
  solutions: {
    python: r`
def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    queue = deque((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2)
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while queue and fresh:
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    queue.append((nr, nc))
        minutes += 1
    return -1 if fresh else minutes`,
    javascript: r`
function orangesRotting(grid) {
  const rows = grid.length, cols = grid[0].length;
  let queue = [], fresh = 0, minutes = 0;
  grid.forEach((row, r) => row.forEach((v, c) => { if (v === 2) queue.push([r, c]); if (v === 1) fresh++; }));
  while (queue.length && fresh) {
    const next = [];
    for (const [r, c] of queue) {
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] === 1) {
          grid[nr][nc] = 2; fresh--; next.push([nr, nc]);
        }
      }
    }
    queue = next;
    minutes++;
  }
  return fresh ? -1 : minutes;
}`,
    java: r`
class Solution {
    public int orangesRotting(int[][] grid) {
        int rows = grid.length, cols = grid[0].length, fresh = 0, minutes = 0;
        Deque<int[]> queue = new ArrayDeque<>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) queue.add(new int[]{r, c});
                if (grid[r][c] == 1) fresh++;
            }
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!queue.isEmpty() && fresh > 0) {
            for (int i = queue.size(); i > 0; i--) {
                int[] cell = queue.poll();
                for (int[] d : dirs) {
                    int nr = cell[0] + d[0], nc = cell[1] + d[1];
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        queue.add(new int[]{nr, nc});
                    }
                }
            }
            minutes++;
        }
        return fresh > 0 ? -1 : minutes;
    }
}`,
    cpp: r`
class Solution {
public:
    int orangesRotting(vector<vector<int>>& grid) {
        int rows = grid.size(), cols = grid[0].size(), fresh = 0, minutes = 0;
        queue<pair<int, int>> q;
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) q.push({r, c});
                if (grid[r][c] == 1) fresh++;
            }
        int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!q.empty() && fresh > 0) {
            for (int i = q.size(); i > 0; i--) {
                auto [r, c] = q.front();
                q.pop();
                for (auto& d : dirs) {
                    int nr = r + d[0], nc = c + d[1];
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        q.push({nr, nc});
                    }
                }
            }
            minutes++;
        }
        return fresh > 0 ? -1 : minutes;
    }
};`,
    csharp: r`
public class Solution {
    public int OrangesRotting(int[][] grid) {
        int rows = grid.Length, cols = grid[0].Length, fresh = 0, minutes = 0;
        var queue = new Queue<(int R, int C)>();
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] == 2) queue.Enqueue((r, c));
                if (grid[r][c] == 1) fresh++;
            }
        var dirs = new[] { (1, 0), (-1, 0), (0, 1), (0, -1) };
        while (queue.Count > 0 && fresh > 0) {
            for (int i = queue.Count; i > 0; i--) {
                var (r, c) = queue.Dequeue();
                foreach (var (dr, dc) in dirs) {
                    int nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2;
                        fresh--;
                        queue.Enqueue((nr, nc));
                    }
                }
            }
            minutes++;
        }
        return fresh > 0 ? -1 : minutes;
    }
}`,
    go: r`
func orangesRotting(grid [][]int) int {
	rows, cols := len(grid), len(grid[0])
	queue, fresh, minutes := [][2]int{}, 0, 0
	for r := range grid {
		for c := range grid[r] {
			if grid[r][c] == 2 {
				queue = append(queue, [2]int{r, c})
			} else if grid[r][c] == 1 {
				fresh++
			}
		}
	}
	dirs := [][2]int{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
	for len(queue) > 0 && fresh > 0 {
		next := [][2]int{}
		for _, cell := range queue {
			for _, d := range dirs {
				nr, nc := cell[0]+d[0], cell[1]+d[1]
				if nr >= 0 && nc >= 0 && nr < rows && nc < cols && grid[nr][nc] == 1 {
					grid[nr][nc] = 2
					fresh--
					next = append(next, [2]int{nr, nc})
				}
			}
		}
		queue = next
		minutes++
	}
	if fresh > 0 {
		return -1
	}
	return minutes
}`,
  },
},
{
  id: 'climbing-stairs', title: 'Climbing Stairs', difficulty: 'Easy', topic: 'Dynamic Programming', langs: 'core',
  description: `You can climb 1 or 2 steps at a time. In how many distinct ways can you climb a staircase of <code>n</code> steps?`,
  hints: ['ways(n) = ways(n − 1) + ways(n − 2). Look familiar?', 'You only need the previous two values.'],
  approach: `Fibonacci recurrence with two rolling variables. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'climbStairs', params: [['n', 'int']], ret: 'int' },
  tests: [
    { args: [2], expected: 2 },
    { args: [3], expected: 3 },
    { args: [5], expected: 8 },
    { args: [1], expected: 1 },
    { args: [30], expected: 1346269 },
  ],
  solutions: {
    python: r`
def climb_stairs(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
    javascript: r`
function climbStairs(n) {
  let a = 1, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
    java: r`
class Solution {
    public int climbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 0; i < n; i++) { int t = a + b; a = b; b = t; }
        return a;
    }
}`,
    cpp: r`
class Solution {
public:
    int climbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 0; i < n; i++) { int t = a + b; a = b; b = t; }
        return a;
    }
};`,
    csharp: r`
public class Solution {
    public int ClimbStairs(int n) {
        int a = 1, b = 1;
        for (int i = 0; i < n; i++) (a, b) = (b, a + b);
        return a;
    }
}`,
    go: r`
func climbStairs(n int) int {
	a, b := 1, 1
	for i := 0; i < n; i++ {
		a, b = b, a+b
	}
	return a
}`,
  },
},
{
  id: 'house-robber', title: 'House Robber', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `<code>nums[i]</code> is the money in house i. You cannot rob two adjacent houses. Return the maximum amount you can rob.`,
  hints: ['At house i: either skip it (best up to i − 1) or rob it (nums[i] + best up to i − 2).'],
  approach: `<code>dp[i] = max(dp[i−1], dp[i−2] + nums[i])</code> with two rolling variables. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'rob', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[1, 2, 3, 1]], expected: 4 },
    { args: [[2, 7, 9, 3, 1]], expected: 12 },
    { args: [[2, 1, 1, 2]], expected: 4 },
    { args: [[5]], expected: 5 },
  ],
  solutions: {
    python: r`
def rob(nums):
    prev, cur = 0, 0
    for x in nums:
        prev, cur = cur, max(cur, prev + x)
    return cur`,
    javascript: r`
function rob(nums) {
  let prev = 0, cur = 0;
  for (const x of nums) [prev, cur] = [cur, Math.max(cur, prev + x)];
  return cur;
}`,
    java: r`
class Solution {
    public int rob(int[] nums) {
        int prev = 0, cur = 0;
        for (int x : nums) { int next = Math.max(cur, prev + x); prev = cur; cur = next; }
        return cur;
    }
}`,
    cpp: r`
class Solution {
public:
    int rob(vector<int>& nums) {
        int prev = 0, cur = 0;
        for (int x : nums) { int next = max(cur, prev + x); prev = cur; cur = next; }
        return cur;
    }
};`,
    csharp: r`
public class Solution {
    public int Rob(int[] nums) {
        int prev = 0, cur = 0;
        foreach (var x in nums) (prev, cur) = (cur, Math.Max(cur, prev + x));
        return cur;
    }
}`,
    go: r`
func rob(nums []int) int {
	prev, cur := 0, 0
	for _, x := range nums {
		prev, cur = cur, max(cur, prev+x)
	}
	return cur
}`,
  },
},
{
  id: 'coin-change', title: 'Coin Change', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `Given coin denominations <code>coins</code> (unlimited supply) and an <code>amount</code>, return the fewest coins that make up the amount, or -1 if impossible.`,
  hints: ['Greedy (largest coin first) fails, e.g. coins [1, 3, 4], amount 6.', 'dp[a] = 1 + min(dp[a − c]) over every coin c ≤ a.'],
  approach: `Bottom-up DP over amounts 0..amount, initialised to "infinity". <b>O(amount · coins) time, O(amount) space.</b>`,
  sig: { fn: 'coinChange', params: [['coins', 'int[]'], ['amount', 'int']], ret: 'int' },
  tests: [
    { args: [[1, 2, 5], 11], expected: 3 },
    { args: [[2], 3], expected: -1 },
    { args: [[1], 0], expected: 0 },
    { args: [[1, 3, 4], 6], expected: 2 },
    { args: [[186, 419, 83, 408], 6249], expected: 20 },
  ],
  solutions: {
    python: r`
def coin_change(coins, amount):
    dp = [0] + [amount + 1] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] <= amount else -1`,
    javascript: r`
function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(amount + 1);
  dp[0] = 0;
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
  }
  return dp[amount] > amount ? -1 : dp[amount];
}`,
    java: r`
class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    cpp: r`
class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        vector<int> dp(amount + 1, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            for (int c : coins) if (c <= a) dp[a] = min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
};`,
    csharp: r`
public class Solution {
    public int CoinChange(int[] coins, int amount) {
        var dp = Enumerable.Repeat(amount + 1, amount + 1).ToArray();
        dp[0] = 0;
        for (int a = 1; a <= amount; a++)
            foreach (var c in coins) if (c <= a) dp[a] = Math.Min(dp[a], dp[a - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    go: r`
func coinChange(coins []int, amount int) int {
	dp := make([]int, amount+1)
	for a := 1; a <= amount; a++ {
		dp[a] = amount + 1
		for _, c := range coins {
			if c <= a && dp[a-c]+1 < dp[a] {
				dp[a] = dp[a-c] + 1
			}
		}
	}
	if dp[amount] > amount {
		return -1
	}
	return dp[amount]
}`,
  },
},
{
  id: 'lis', title: 'Longest Increasing Subsequence', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `Return the length of the longest strictly increasing subsequence of <code>nums</code>.`,
  hints: ['O(n²) DP: dp[i] = 1 + max(dp[j]) for j < i with nums[j] < nums[i].', 'O(n log n): keep tails[k] = smallest possible tail of an increasing subsequence of length k + 1, and binary-search where each number goes.'],
  approach: `"Patience sorting": maintain <code>tails</code>; for each x replace the first tail ≥ x (lower bound) or append. The answer is <code>tails.length</code>. <b>O(n log n) time.</b>`,
  sig: { fn: 'lengthOfLIS', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
    { args: [[0, 1, 0, 3, 2, 3]], expected: 4 },
    { args: [[7, 7, 7, 7, 7]], expected: 1 },
  ],
  solutions: {
    python: r`
def length_of_lis(nums):
    tails = []
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`,
    javascript: r`
function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < x) lo = mid + 1; else hi = mid;
    }
    tails[lo] = x;
  }
  return tails.length;
}`,
    java: r`
class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] tails = new int[nums.length];
        int size = 0;
        for (int x : nums) {
            int lo = 0, hi = size;
            while (lo < hi) {
                int mid = (lo + hi) / 2;
                if (tails[mid] < x) lo = mid + 1; else hi = mid;
            }
            tails[lo] = x;
            if (lo == size) size++;
        }
        return size;
    }
}`,
    cpp: r`
class Solution {
public:
    int lengthOfLIS(vector<int>& nums) {
        vector<int> tails;
        for (int x : nums) {
            auto it = lower_bound(tails.begin(), tails.end(), x);
            if (it == tails.end()) tails.push_back(x); else *it = x;
        }
        return tails.size();
    }
};`,
    csharp: r`
public class Solution {
    public int LengthOfLIS(int[] nums) {
        var tails = new List<int>();
        foreach (var x in nums) {
            int i = tails.BinarySearch(x);
            if (i < 0) i = ~i;          // insertion point = lower bound for missing values
            if (i == tails.Count) tails.Add(x); else tails[i] = x;
        }
        return tails.Count;
    }
}`,
    go: r`
import "sort"

func lengthOfLIS(nums []int) int {
	tails := []int{}
	for _, x := range nums {
		i := sort.SearchInts(tails, x)
		if i == len(tails) {
			tails = append(tails, x)
		} else {
			tails[i] = x
		}
	}
	return len(tails)
}`,
  },
},
{
  id: 'word-break', title: 'Word Break', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `Return whether <code>s</code> can be split into a sequence of one or more words from <code>wordDict</code> (words may be reused).`,
  hints: ['dp[i] = true if the prefix s[0:i] can be segmented.', 'dp[i] is true when some j < i has dp[j] true and s[j:i] in the dictionary.'],
  approach: `Boolean DP over prefix lengths with a hash set of words. <b>O(n² ) time</b> (times substring cost), O(n) space.`,
  sig: { fn: 'wordBreak', params: [['s', 'string'], ['wordDict', 'string[]']], ret: 'bool' },
  tests: [
    { args: ['leetcode', ['leet', 'code']], expected: true },
    { args: ['applepenapple', ['apple', 'pen']], expected: true },
    { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expected: false },
    { args: ['aaaaaaa', ['aaaa', 'aaa']], expected: true },
  ],
  solutions: {
    python: r`
def word_break(s, word_dict):
    words = set(word_dict)
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        dp[i] = any(dp[j] and s[j:i] in words for j in range(i))
    return dp[len(s)]`,
    javascript: r`
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const dp = [true, ...new Array(s.length).fill(false)];
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i && !dp[i]; j++) if (dp[j] && words.has(s.slice(j, i))) dp[i] = true;
  }
  return dp[s.length];
}`,
    java: r`
class Solution {
    public boolean wordBreak(String s, String[] wordDict) {
        Set<String> words = new HashSet<>(Arrays.asList(wordDict));
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int j = 0; j < i && !dp[i]; j++)
                if (dp[j] && words.contains(s.substring(j, i))) dp[i] = true;
        return dp[s.length()];
    }
}`,
    cpp: r`
class Solution {
public:
    bool wordBreak(string& s, vector<string>& wordDict) {
        unordered_set<string> words(wordDict.begin(), wordDict.end());
        vector<bool> dp(s.size() + 1, false);
        dp[0] = true;
        for (size_t i = 1; i <= s.size(); i++)
            for (size_t j = 0; j < i && !dp[i]; j++)
                if (dp[j] && words.count(s.substr(j, i - j))) dp[i] = true;
        return dp[s.size()];
    }
};`,
    csharp: r`
public class Solution {
    public bool WordBreak(string s, string[] wordDict) {
        var words = new HashSet<string>(wordDict);
        var dp = new bool[s.Length + 1];
        dp[0] = true;
        for (int i = 1; i <= s.Length; i++)
            for (int j = 0; j < i && !dp[i]; j++)
                if (dp[j] && words.Contains(s.Substring(j, i - j))) dp[i] = true;
        return dp[s.Length];
    }
}`,
    go: r`
func wordBreak(s string, wordDict []string) bool {
	words := map[string]bool{}
	for _, w := range wordDict {
		words[w] = true
	}
	dp := make([]bool, len(s)+1)
	dp[0] = true
	for i := 1; i <= len(s); i++ {
		for j := 0; j < i && !dp[i]; j++ {
			if dp[j] && words[s[j:i]] {
				dp[i] = true
			}
		}
	}
	return dp[len(s)]
}`,
  },
},
{
  id: 'lcs', title: 'Longest Common Subsequence', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `Return the length of the longest subsequence common to <code>text1</code> and <code>text2</code> (characters in order, not necessarily contiguous).`,
  hints: ['dp[i][j] = LCS of text1[:i] and text2[:j].', 'If the last characters match: dp[i−1][j−1] + 1; otherwise max(dp[i−1][j], dp[i][j−1]).'],
  approach: `Classic 2-D DP table (can be reduced to two rows). <b>O(n·m) time, O(n·m) or O(m) space.</b>`,
  sig: { fn: 'longestCommonSubsequence', params: [['text1', 'string'], ['text2', 'string']], ret: 'int' },
  tests: [
    { args: ['abcde', 'ace'], expected: 3 },
    { args: ['abc', 'abc'], expected: 3 },
    { args: ['abc', 'def'], expected: 0 },
    { args: ['bsbininm', 'jmjkbkjkv'], expected: 1 },
  ],
  solutions: {
    python: r`
def longest_common_subsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
    javascript: r`
function longestCommonSubsequence(text1, text2) {
  const m = text1.length, n = text2.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = text1[i - 1] === text2[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}`,
    java: r`
class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int m = text1.length(), n = text2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = text1.charAt(i - 1) == text2.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
}`,
    cpp: r`
class Solution {
public:
    int longestCommonSubsequence(string& text1, string& text2) {
        int m = text1.size(), n = text2.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = text1[i - 1] == text2[j - 1] ? dp[i - 1][j - 1] + 1 : max(dp[i - 1][j], dp[i][j - 1]);
        return dp[m][n];
    }
};`,
    csharp: r`
public class Solution {
    public int LongestCommonSubsequence(string text1, string text2) {
        int m = text1.Length, n = text2.Length;
        var dp = new int[m + 1, n + 1];
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i, j] = text1[i - 1] == text2[j - 1] ? dp[i - 1, j - 1] + 1 : Math.Max(dp[i - 1, j], dp[i, j - 1]);
        return dp[m, n];
    }
}`,
    go: r`
func longestCommonSubsequence(text1 string, text2 string) int {
	m, n := len(text1), len(text2)
	dp := make([][]int, m+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
	}
	for i := 1; i <= m; i++ {
		for j := 1; j <= n; j++ {
			if text1[i-1] == text2[j-1] {
				dp[i][j] = dp[i-1][j-1] + 1
			} else {
				dp[i][j] = max(dp[i-1][j], dp[i][j-1])
			}
		}
	}
	return dp[m][n]
}`,
  },
},
{
  id: 'unique-paths', title: 'Unique Paths', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `A robot starts at the top-left of an <code>m × n</code> grid and can only move right or down. How many distinct paths reach the bottom-right corner?`,
  hints: ['paths(r, c) = paths(r − 1, c) + paths(r, c − 1).', 'One row of the table is enough.'],
  approach: `1-D DP row updated left to right: <code>row[c] += row[c − 1]</code>. <b>O(m·n) time, O(n) space.</b> (Closed form: C(m+n−2, m−1).)`,
  sig: { fn: 'uniquePaths', params: [['m', 'int'], ['n', 'int']], ret: 'int' },
  tests: [
    { args: [3, 7], expected: 28 },
    { args: [3, 2], expected: 3 },
    { args: [1, 1], expected: 1 },
    { args: [10, 10], expected: 48620 },
  ],
  solutions: {
    python: r`
def unique_paths(m, n):
    row = [1] * n
    for _ in range(1, m):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]`,
    javascript: r`
function uniquePaths(m, n) {
  const row = new Array(n).fill(1);
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) row[c] += row[c - 1];
  return row[n - 1];
}`,
    java: r`
class Solution {
    public int uniquePaths(int m, int n) {
        int[] row = new int[n];
        Arrays.fill(row, 1);
        for (int r = 1; r < m; r++) for (int c = 1; c < n; c++) row[c] += row[c - 1];
        return row[n - 1];
    }
}`,
    cpp: r`
class Solution {
public:
    int uniquePaths(int m, int n) {
        vector<int> row(n, 1);
        for (int r = 1; r < m; r++) for (int c = 1; c < n; c++) row[c] += row[c - 1];
        return row[n - 1];
    }
};`,
    csharp: r`
public class Solution {
    public int UniquePaths(int m, int n) {
        var row = Enumerable.Repeat(1, n).ToArray();
        for (int r = 1; r < m; r++) for (int c = 1; c < n; c++) row[c] += row[c - 1];
        return row[n - 1];
    }
}`,
    go: r`
func uniquePaths(m int, n int) int {
	row := make([]int, n)
	for c := range row {
		row[c] = 1
	}
	for r := 1; r < m; r++ {
		for c := 1; c < n; c++ {
			row[c] += row[c-1]
		}
	}
	return row[n-1]
}`,
  },
},
{
  id: 'max-subarray', title: 'Maximum Subarray', difficulty: 'Medium', topic: 'Dynamic Programming', langs: 'core',
  description: `Return the largest sum of a non-empty contiguous subarray of <code>nums</code>.`,
  hints: ['At each index, either extend the previous subarray or start fresh here.', "That's Kadane's algorithm."],
  approach: `Kadane: <code>cur = max(x, cur + x)</code>, <code>best = max(best, cur)</code>. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'maxSubArray', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
    { args: [[1]], expected: 1 },
    { args: [[5, 4, -1, 7, 8]], expected: 23 },
    { args: [[-3, -1, -2]], expected: -1 },
  ],
  solutions: {
    python: r`
def max_sub_array(nums):
    best = cur = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
    javascript: r`
function maxSubArray(nums) {
  let best = nums[0], cur = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);
    best = Math.max(best, cur);
  }
  return best;
}`,
    java: r`
class Solution {
    public int maxSubArray(int[] nums) {
        int best = nums[0], cur = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
    cpp: r`
class Solution {
public:
    int maxSubArray(vector<int>& nums) {
        int best = nums[0], cur = nums[0];
        for (size_t i = 1; i < nums.size(); i++) {
            cur = max(nums[i], cur + nums[i]);
            best = max(best, cur);
        }
        return best;
    }
};`,
    csharp: r`
public class Solution {
    public int MaxSubArray(int[] nums) {
        int best = nums[0], cur = nums[0];
        for (int i = 1; i < nums.Length; i++) {
            cur = Math.Max(nums[i], cur + nums[i]);
            best = Math.Max(best, cur);
        }
        return best;
    }
}`,
    go: r`
func maxSubArray(nums []int) int {
	best, cur := nums[0], nums[0]
	for _, x := range nums[1:] {
		cur = max(x, cur+x)
		best = max(best, cur)
	}
	return best
}`,
  },
},
{
  id: 'edit-distance', title: 'Edit Distance', difficulty: 'Hard', topic: 'Dynamic Programming', langs: 'core',
  description: `Return the minimum number of single-character insertions, deletions or replacements needed to turn <code>word1</code> into <code>word2</code> (Levenshtein distance).`,
  hints: ['dp[i][j] = distance between word1[:i] and word2[:j]. Base cases: dp[i][0] = i, dp[0][j] = j.', 'Equal last chars: dp[i−1][j−1]. Otherwise 1 + min(delete, insert, replace).'],
  approach: `2-D DP: <code>dp[i][j] = dp[i−1][j−1]</code> if chars match, else <code>1 + min(dp[i−1][j], dp[i][j−1], dp[i−1][j−1])</code>. <b>O(n·m) time.</b>`,
  sig: { fn: 'minDistance', params: [['word1', 'string'], ['word2', 'string']], ret: 'int' },
  tests: [
    { args: ['horse', 'ros'], expected: 3 },
    { args: ['intention', 'execution'], expected: 5 },
    { args: ['', 'a'], expected: 1 },
    { args: ['same', 'same'], expected: 0 },
  ],
  solutions: {
    python: r`
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
    javascript: r`
function minDistance(word1, word2) {
  const m = word1.length, n = word2.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = word1[i - 1] === word2[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}`,
    java: r`
class Solution {
    public int minDistance(String word1, String word2) {
        int m = word1.length(), n = word2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = word1.charAt(i - 1) == word2.charAt(j - 1)
                    ? dp[i - 1][j - 1]
                    : 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
        return dp[m][n];
    }
}`,
    cpp: r`
class Solution {
public:
    int minDistance(string& word1, string& word2) {
        int m = word1.size(), n = word2.size();
        vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i][j] = word1[i - 1] == word2[j - 1] ? dp[i - 1][j - 1]
                         : 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
        return dp[m][n];
    }
};`,
    csharp: r`
public class Solution {
    public int MinDistance(string word1, string word2) {
        int m = word1.Length, n = word2.Length;
        var dp = new int[m + 1, n + 1];
        for (int i = 0; i <= m; i++) dp[i, 0] = i;
        for (int j = 0; j <= n; j++) dp[0, j] = j;
        for (int i = 1; i <= m; i++)
            for (int j = 1; j <= n; j++)
                dp[i, j] = word1[i - 1] == word2[j - 1]
                    ? dp[i - 1, j - 1]
                    : 1 + Math.Min(dp[i - 1, j - 1], Math.Min(dp[i - 1, j], dp[i, j - 1]));
        return dp[m, n];
    }
}`,
    go: r`
func minDistance(word1 string, word2 string) int {
	m, n := len(word1), len(word2)
	dp := make([][]int, m+1)
	for i := range dp {
		dp[i] = make([]int, n+1)
		dp[i][0] = i
	}
	for j := 0; j <= n; j++ {
		dp[0][j] = j
	}
	for i := 1; i <= m; i++ {
		for j := 1; j <= n; j++ {
			if word1[i-1] == word2[j-1] {
				dp[i][j] = dp[i-1][j-1]
			} else {
				dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
			}
		}
	}
	return dp[m][n]
}`,
  },
},
{
  id: 'merge-intervals', title: 'Merge Intervals', difficulty: 'Medium', topic: 'Intervals', langs: 'core',
  description: `Merge all overlapping intervals and return the non-overlapping result sorted by start. Touching intervals (<code>[1,4]</code>, <code>[4,5]</code>) overlap.`,
  hints: ['Sort by start time first.', 'Then each interval either extends the last merged one or starts a new one.'],
  approach: `Sort by start; if the current start ≤ last end, extend <code>last.end = max(last.end, end)</code>, else append. <b>O(n log n) time.</b>`,
  sig: { fn: 'merge', params: [['intervals', 'int[][]']], ret: 'int[][]' },
  tests: [
    { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
    { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
    { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
    { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
  ],
  solutions: {
    python: r`
def merge(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
    javascript: r`
function merge(intervals) {
  const out = [];
  for (const [start, end] of [...intervals].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}`,
    java: r`
class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] iv : intervals) {
            if (!out.isEmpty() && iv[0] <= out.get(out.size() - 1)[1]) {
                int[] last = out.get(out.size() - 1);
                last[1] = Math.max(last[1], iv[1]);
            } else out.add(new int[]{iv[0], iv[1]});
        }
        return out.toArray(new int[0][]);
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end());
        vector<vector<int>> out;
        for (auto& iv : intervals) {
            if (!out.empty() && iv[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], iv[1]);
            else out.push_back(iv);
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public int[][] Merge(int[][] intervals) {
        var output = new List<int[]>();
        foreach (var iv in intervals.OrderBy(i => i[0])) {
            if (output.Count > 0 && iv[0] <= output[^1][1]) output[^1][1] = Math.Max(output[^1][1], iv[1]);
            else output.Add(new[] { iv[0], iv[1] });
        }
        return output.ToArray();
    }
}`,
    go: r`
import "sort"

func merge(intervals [][]int) [][]int {
	sort.Slice(intervals, func(i, j int) bool { return intervals[i][0] < intervals[j][0] })
	out := [][]int{}
	for _, iv := range intervals {
		if n := len(out); n > 0 && iv[0] <= out[n-1][1] {
			out[n-1][1] = max(out[n-1][1], iv[1])
		} else {
			out = append(out, []int{iv[0], iv[1]})
		}
	}
	return out
}`,
  },
},
{
  id: 'jump-game', title: 'Jump Game', difficulty: 'Medium', topic: 'Greedy', langs: 'core',
  description: `You start at index 0; <code>nums[i]</code> is your maximum jump length from i. Return whether you can reach the last index.`,
  hints: ['Track the farthest index reachable so far.', 'If you ever stand on an index beyond that, you are stuck.'],
  approach: `Greedy sweep keeping <code>reach = max(reach, i + nums[i])</code>; fail if <code>i &gt; reach</code>. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'canJump', params: [['nums', 'int[]']], ret: 'bool' },
  tests: [
    { args: [[2, 3, 1, 1, 4]], expected: true },
    { args: [[3, 2, 1, 0, 4]], expected: false },
    { args: [[0]], expected: true },
    { args: [[2, 0, 0]], expected: true },
  ],
  solutions: {
    python: r`
def can_jump(nums):
    reach = 0
    for i, x in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + x)
    return True`,
    javascript: r`
function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`,
    java: r`
class Solution {
    public boolean canJump(int[] nums) {
        int reach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > reach) return false;
            reach = Math.max(reach, i + nums[i]);
        }
        return true;
    }
}`,
    cpp: r`
class Solution {
public:
    bool canJump(vector<int>& nums) {
        int reach = 0;
        for (int i = 0; i < (int)nums.size(); i++) {
            if (i > reach) return false;
            reach = max(reach, i + nums[i]);
        }
        return true;
    }
};`,
    csharp: r`
public class Solution {
    public bool CanJump(int[] nums) {
        int reach = 0;
        for (int i = 0; i < nums.Length; i++) {
            if (i > reach) return false;
            reach = Math.Max(reach, i + nums[i]);
        }
        return true;
    }
}`,
    go: r`
func canJump(nums []int) bool {
	reach := 0
	for i, x := range nums {
		if i > reach {
			return false
		}
		reach = max(reach, i+x)
	}
	return true
}`,
  },
},
{
  id: 'single-number', title: 'Single Number', difficulty: 'Easy', topic: 'Bit Manipulation', langs: 'core',
  description: `Every element of <code>nums</code> appears twice except one. Find it in O(n) time and O(1) extra space.`,
  hints: ['x ^ x = 0 and x ^ 0 = x.'],
  approach: `XOR all numbers together; pairs cancel out. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'singleNumber', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[2, 2, 1]], expected: 1 },
    { args: [[4, 1, 2, 1, 2]], expected: 4 },
    { args: [[1]], expected: 1 },
    { args: [[-3, 7, 7]], expected: -3 },
  ],
  solutions: {
    python: r`
def single_number(nums):
    return reduce(lambda a, b: a ^ b, nums)`,
    javascript: r`
function singleNumber(nums) {
  return nums.reduce((a, b) => a ^ b, 0);
}`,
    java: r`
class Solution {
    public int singleNumber(int[] nums) {
        int x = 0;
        for (int n : nums) x ^= n;
        return x;
    }
}`,
    cpp: r`
class Solution {
public:
    int singleNumber(vector<int>& nums) {
        int x = 0;
        for (int n : nums) x ^= n;
        return x;
    }
};`,
    csharp: r`
public class Solution {
    public int SingleNumber(int[] nums) => nums.Aggregate(0, (a, b) => a ^ b);
}`,
    go: r`
func singleNumber(nums []int) int {
	x := 0
	for _, n := range nums {
		x ^= n
	}
	return x
}`,
  },
},
{
  id: 'missing-number', title: 'Missing Number', difficulty: 'Easy', topic: 'Bit Manipulation', langs: 'core',
  description: `<code>nums</code> contains n distinct numbers from the range [0, n]. Return the one number in the range that is missing.`,
  hints: ['The sum 0 + 1 + … + n is n(n + 1)/2.', 'XOR of all indices and values also works (and cannot overflow).'],
  approach: `Expected sum minus actual sum (or XOR of indices 0..n with all values). <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'missingNumber', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[3, 0, 1]], expected: 2 },
    { args: [[0, 1]], expected: 2 },
    { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
    { args: [[1]], expected: 0 },
  ],
  solutions: {
    python: r`
def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)`,
    javascript: r`
function missingNumber(nums) {
  const n = nums.length;
  return n * (n + 1) / 2 - nums.reduce((a, b) => a + b, 0);
}`,
    java: r`
class Solution {
    public int missingNumber(int[] nums) {
        int x = nums.length;
        for (int i = 0; i < nums.length; i++) x ^= i ^ nums[i];
        return x;
    }
}`,
    cpp: r`
class Solution {
public:
    int missingNumber(vector<int>& nums) {
        int x = nums.size();
        for (int i = 0; i < (int)nums.size(); i++) x ^= i ^ nums[i];
        return x;
    }
};`,
    csharp: r`
public class Solution {
    public int MissingNumber(int[] nums) {
        int n = nums.Length;
        return n * (n + 1) / 2 - nums.Sum();
    }
}`,
    go: r`
func missingNumber(nums []int) int {
	x := len(nums)
	for i, v := range nums {
		x ^= i ^ v
	}
	return x
}`,
  },
},
{
  id: 'fizz-buzz', title: 'Fizz Buzz', difficulty: 'Easy', topic: 'Math & Strings', langs: 'core',
  description: `Return strings for 1..n: <code>"FizzBuzz"</code> for multiples of 15, <code>"Fizz"</code> for 3, <code>"Buzz"</code> for 5, otherwise the number itself. A classic warm-up — get it right quickly and cleanly.`,
  hints: ['Check 15 (or both conditions) before 3 and 5.'],
  approach: `Single loop with modulo checks, most specific first. <b>O(n) time.</b>`,
  sig: { fn: 'fizzBuzz', params: [['n', 'int']], ret: 'strList' },
  tests: [
    { args: [3], expected: ['1', '2', 'Fizz'] },
    { args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
    { args: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
  ],
  solutions: {
    python: r`
def fizz_buzz(n):
    return ['Fizz' * (i % 3 == 0) + 'Buzz' * (i % 5 == 0) or str(i) for i in range(1, n + 1)]`,
    javascript: r`
function fizzBuzz(n) {
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1;
    return (i % 3 === 0 ? 'Fizz' : '') + (i % 5 === 0 ? 'Buzz' : '') || String(i);
  });
}`,
    java: r`
class Solution {
    public List<String> fizzBuzz(int n) {
        List<String> out = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) out.add("FizzBuzz");
            else if (i % 3 == 0) out.add("Fizz");
            else if (i % 5 == 0) out.add("Buzz");
            else out.add(String.valueOf(i));
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<string> fizzBuzz(int n) {
        vector<string> out;
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) out.push_back("FizzBuzz");
            else if (i % 3 == 0) out.push_back("Fizz");
            else if (i % 5 == 0) out.push_back("Buzz");
            else out.push_back(to_string(i));
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<string> FizzBuzz(int n) =>
        Enumerable.Range(1, n)
                  .Select(i => i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : i.ToString())
                  .ToList();
}`,
    go: r`
import "strconv"

func fizzBuzz(n int) []string {
	out := make([]string, 0, n)
	for i := 1; i <= n; i++ {
		switch {
		case i%15 == 0:
			out = append(out, "FizzBuzz")
		case i%3 == 0:
			out = append(out, "Fizz")
		case i%5 == 0:
			out = append(out, "Buzz")
		default:
			out = append(out, strconv.Itoa(i))
		}
	}
	return out
}`,
  },
},
{
  id: 'roman-to-int', title: 'Roman to Integer', difficulty: 'Easy', topic: 'Math & Strings', langs: 'core',
  description: `Convert a valid Roman numeral (I=1, V=5, X=10, L=50, C=100, D=500, M=1000) to an integer. A smaller symbol before a larger one is subtracted (IV = 4, CM = 900).`,
  hints: ['Scan left to right: if a symbol is smaller than the one after it, subtract it; otherwise add it.'],
  approach: `Single pass with a value map and a one-symbol look-ahead. <b>O(n) time.</b>`,
  sig: { fn: 'romanToInt', params: [['s', 'string']], ret: 'int' },
  tests: [
    { args: ['III'], expected: 3 },
    { args: ['LVIII'], expected: 58 },
    { args: ['MCMXCIV'], expected: 1994 },
    { args: ['IV'], expected: 4 },
  ],
  solutions: {
    python: r`
def roman_to_int(s):
    value = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    total = 0
    for i, c in enumerate(s):
        if i + 1 < len(s) and value[c] < value[s[i + 1]]:
            total -= value[c]
        else:
            total += value[c]
    return total`,
    javascript: r`
function romanToInt(s) {
  const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    total += value[s[i]] < (value[s[i + 1]] || 0) ? -value[s[i]] : value[s[i]];
  }
  return total;
}`,
    java: r`
class Solution {
    public int romanToInt(String s) {
        Map<Character, Integer> value = Map.of('I', 1, 'V', 5, 'X', 10, 'L', 50, 'C', 100, 'D', 500, 'M', 1000);
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int v = value.get(s.charAt(i));
            if (i + 1 < s.length() && v < value.get(s.charAt(i + 1))) total -= v; else total += v;
        }
        return total;
    }
}`,
    cpp: r`
class Solution {
public:
    int romanToInt(string& s) {
        unordered_map<char, int> value = {{'I', 1}, {'V', 5}, {'X', 10}, {'L', 50}, {'C', 100}, {'D', 500}, {'M', 1000}};
        int total = 0;
        for (size_t i = 0; i < s.size(); i++) {
            if (i + 1 < s.size() && value[s[i]] < value[s[i + 1]]) total -= value[s[i]];
            else total += value[s[i]];
        }
        return total;
    }
};`,
    csharp: r`
public class Solution {
    public int RomanToInt(string s) {
        var value = new Dictionary<char, int> { ['I'] = 1, ['V'] = 5, ['X'] = 10, ['L'] = 50, ['C'] = 100, ['D'] = 500, ['M'] = 1000 };
        int total = 0;
        for (int i = 0; i < s.Length; i++) {
            if (i + 1 < s.Length && value[s[i]] < value[s[i + 1]]) total -= value[s[i]];
            else total += value[s[i]];
        }
        return total;
    }
}`,
    go: r`
func romanToInt(s string) int {
	value := map[byte]int{'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
	total := 0
	for i := 0; i < len(s); i++ {
		if i+1 < len(s) && value[s[i]] < value[s[i+1]] {
			total -= value[s[i]]
		} else {
			total += value[s[i]]
		}
	}
	return total
}`,
  },
},
{
  id: 'rotate-image', title: 'Rotate Image', difficulty: 'Medium', topic: 'Matrix', langs: 'core',
  description: `Rotate an n × n matrix 90° clockwise <b>in place</b>, then return it (returned only so the tests can check it).`,
  hints: ['A clockwise rotation = transpose, then reverse each row.'],
  approach: `Transpose across the main diagonal, then reverse every row. <b>O(n²) time, O(1) extra space.</b>`,
  sig: { fn: 'rotate', params: [['matrix', 'int[][]']], ret: 'int[][]' },
  tests: [
    { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
    { args: [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]], expected: [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]] },
    { args: [[[1]]], expected: [[1]] },
  ],
  solutions: {
    python: r`
def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()
    return matrix`,
    javascript: r`
function rotate(matrix) {
  const n = matrix.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]];
  }
  matrix.forEach(row => row.reverse());
  return matrix;
}`,
    java: r`
class Solution {
    public int[][] rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) { int t = matrix[i][j]; matrix[i][j] = matrix[j][i]; matrix[j][i] = t; }
        for (int[] row : matrix)
            for (int l = 0, r = n - 1; l < r; l++, r--) { int t = row[l]; row[l] = row[r]; row[r] = t; }
        return matrix;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<int>> rotate(vector<vector<int>>& matrix) {
        int n = matrix.size();
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) swap(matrix[i][j], matrix[j][i]);
        for (auto& row : matrix) reverse(row.begin(), row.end());
        return matrix;
    }
};`,
    csharp: r`
public class Solution {
    public int[][] Rotate(int[][] matrix) {
        int n = matrix.Length;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) (matrix[i][j], matrix[j][i]) = (matrix[j][i], matrix[i][j]);
        foreach (var row in matrix) Array.Reverse(row);
        return matrix;
    }
}`,
    go: r`
func rotate(matrix [][]int) [][]int {
	n := len(matrix)
	for i := 0; i < n; i++ {
		for j := i + 1; j < n; j++ {
			matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
		}
	}
	for _, row := range matrix {
		for l, r := 0, n-1; l < r; l, r = l+1, r-1 {
			row[l], row[r] = row[r], row[l]
		}
	}
	return matrix
}`,
  },
},
{
  id: 'spiral-matrix', title: 'Spiral Matrix', difficulty: 'Medium', topic: 'Matrix', langs: 'core',
  description: `Return all elements of an m × n matrix in clockwise spiral order, starting top-left.`,
  hints: ['Keep four boundaries: top, bottom, left, right. Walk one edge, then shrink that boundary.', 'Re-check the boundaries before walking the bottom row and the left column (single row / column cases).'],
  approach: `Layer-by-layer walk with shrinking boundaries. <b>O(m·n) time, O(1) extra space.</b>`,
  sig: { fn: 'spiralOrder', params: [['matrix', 'int[][]']], ret: 'int[]' },
  tests: [
    { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
    { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
    { args: [[[1], [2], [3]]], expected: [1, 2, 3] },
  ],
  solutions: {
    python: r`
def spiral_order(matrix):
    out = []
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        out += [matrix[top][c] for c in range(left, right + 1)]
        top += 1
        out += [matrix[r][right] for r in range(top, bottom + 1)]
        right -= 1
        if top <= bottom:
            out += [matrix[bottom][c] for c in range(right, left - 1, -1)]
            bottom -= 1
        if left <= right:
            out += [matrix[r][left] for r in range(bottom, top - 1, -1)]
            left += 1
    return out`,
    javascript: r`
function spiralOrder(matrix) {
  const out = [];
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(matrix[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(matrix[r][left]); left++; }
  }
  return out;
}`,
    java: r`
class Solution {
    public int[] spiralOrder(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length, k = 0;
        int[] out = new int[m * n];
        int top = 0, bottom = m - 1, left = 0, right = n - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out[k++] = matrix[top][c];
            top++;
            for (int r = top; r <= bottom; r++) out[k++] = matrix[r][right];
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) out[k++] = matrix[bottom][c]; bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) out[k++] = matrix[r][left]; left++; }
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<int> spiralOrder(vector<vector<int>>& matrix) {
        vector<int> out;
        int top = 0, bottom = matrix.size() - 1, left = 0, right = matrix[0].size() - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) out.push_back(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) out.push_back(matrix[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) out.push_back(matrix[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) out.push_back(matrix[r][left]); left++; }
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public int[] SpiralOrder(int[][] matrix) {
        var output = new List<int>();
        int top = 0, bottom = matrix.Length - 1, left = 0, right = matrix[0].Length - 1;
        while (top <= bottom && left <= right) {
            for (int c = left; c <= right; c++) output.Add(matrix[top][c]);
            top++;
            for (int r = top; r <= bottom; r++) output.Add(matrix[r][right]);
            right--;
            if (top <= bottom) { for (int c = right; c >= left; c--) output.Add(matrix[bottom][c]); bottom--; }
            if (left <= right) { for (int r = bottom; r >= top; r--) output.Add(matrix[r][left]); left++; }
        }
        return output.ToArray();
    }
}`,
    go: r`
func spiralOrder(matrix [][]int) []int {
	out := []int{}
	top, bottom, left, right := 0, len(matrix)-1, 0, len(matrix[0])-1
	for top <= bottom && left <= right {
		for c := left; c <= right; c++ {
			out = append(out, matrix[top][c])
		}
		top++
		for r := top; r <= bottom; r++ {
			out = append(out, matrix[r][right])
		}
		right--
		if top <= bottom {
			for c := right; c >= left; c-- {
				out = append(out, matrix[bottom][c])
			}
			bottom--
		}
		if left <= right {
			for r := bottom; r >= top; r-- {
				out = append(out, matrix[r][left])
			}
			left++
		}
	}
	return out
}`,
  },
},
{
  id: 'longest-palindrome', title: 'Longest Palindromic Substring', difficulty: 'Medium', topic: 'Math & Strings', langs: 'core',
  description: `Return the longest palindromic substring of <code>s</code>. (Test inputs have a unique answer.)`,
  hints: ['Every palindrome mirrors around a center — and there are 2n − 1 centers (characters and gaps).', 'Expand outward from each center while the ends match.'],
  approach: `Expand around each of the 2n − 1 centers, keeping the longest. <b>O(n²) time, O(1) space.</b> (Manacher's algorithm is O(n) but rarely expected.)`,
  sig: { fn: 'longestPalindrome', params: [['s', 'string']], ret: 'string' },
  tests: [
    { args: ['cbbd'], expected: 'bb' },
    { args: ['a'], expected: 'a' },
    { args: ['racecar'], expected: 'racecar' },
    { args: ['forgeeksskeegfor'], expected: 'geeksskeeg' },
  ],
  solutions: {
    python: r`
def longest_palindrome(s):
    best = ''
    for center in range(2 * len(s) - 1):
        lo, hi = center // 2, center // 2 + center % 2
        while lo >= 0 and hi < len(s) and s[lo] == s[hi]:
            lo, hi = lo - 1, hi + 1
        if hi - lo - 1 > len(best):
            best = s[lo + 1:hi]
    return best`,
    javascript: r`
function longestPalindrome(s) {
  let start = 0, len = 0;
  for (let center = 0; center < 2 * s.length - 1; center++) {
    let lo = center >> 1, hi = lo + (center % 2);
    while (lo >= 0 && hi < s.length && s[lo] === s[hi]) { lo--; hi++; }
    if (hi - lo - 1 > len) { start = lo + 1; len = hi - lo - 1; }
  }
  return s.slice(start, start + len);
}`,
    java: r`
class Solution {
    public String longestPalindrome(String s) {
        int start = 0, len = 0;
        for (int center = 0; center < 2 * s.length() - 1; center++) {
            int lo = center / 2, hi = lo + center % 2;
            while (lo >= 0 && hi < s.length() && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }
            if (hi - lo - 1 > len) { start = lo + 1; len = hi - lo - 1; }
        }
        return s.substring(start, start + len);
    }
}`,
    cpp: r`
class Solution {
public:
    string longestPalindrome(string& s) {
        int start = 0, len = 0, n = s.size();
        for (int center = 0; center < 2 * n - 1; center++) {
            int lo = center / 2, hi = lo + center % 2;
            while (lo >= 0 && hi < n && s[lo] == s[hi]) { lo--; hi++; }
            if (hi - lo - 1 > len) { start = lo + 1; len = hi - lo - 1; }
        }
        return s.substr(start, len);
    }
};`,
    csharp: r`
public class Solution {
    public string LongestPalindrome(string s) {
        int start = 0, len = 0;
        for (int center = 0; center < 2 * s.Length - 1; center++) {
            int lo = center / 2, hi = lo + center % 2;
            while (lo >= 0 && hi < s.Length && s[lo] == s[hi]) { lo--; hi++; }
            if (hi - lo - 1 > len) { start = lo + 1; len = hi - lo - 1; }
        }
        return s.Substring(start, len);
    }
}`,
    go: r`
func longestPalindrome(s string) string {
	start, length := 0, 0
	for center := 0; center < 2*len(s)-1; center++ {
		lo, hi := center/2, center/2+center%2
		for lo >= 0 && hi < len(s) && s[lo] == s[hi] {
			lo--
			hi++
		}
		if hi-lo-1 > length {
			start, length = lo+1, hi-lo-1
		}
	}
	return s[start : start+length]
}`,
  },
},
);
})();
