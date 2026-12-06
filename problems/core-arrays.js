// Core problems, part 1: Arrays & Hashing, Two Pointers, Sliding Window, Stack, Binary Search.
// Selection follows the Blind 75 / Grind 75 / NeetCode 150 overlap (see README.md, "Research").
(() => {
const r = String.raw;
Practice.add(
{
  id: 'two-sum', title: 'Two Sum', difficulty: 'Easy', topic: 'Arrays & Hashing', langs: 'core',
  description: `Given an integer array <code>nums</code> and an integer <code>target</code>, return the indices of the two numbers that add up to <code>target</code>, in increasing order. Exactly one answer exists and you may not use the same element twice.`,
  hints: ['Brute force checks every pair in O(n²). What would let you find the partner of each number in O(1)?', 'For each x you need target − x. Remember the numbers you have already seen.'],
  approach: `One pass with a hash map <code>value → index</code>. For each <code>x</code>, if <code>target − x</code> is already in the map, return both indices. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'twoSum', params: [['nums', 'int[]'], ['target', 'int']], ret: 'int[]' },
  tests: [
    { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
    { args: [[3, 2, 4], 6], expected: [1, 2] },
    { args: [[3, 3], 6], expected: [0, 1] },
    { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
  ],
  solutions: {
    python: r`
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    javascript: r`
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    java: r`
class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            seen.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    cpp: r`
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        for (int i = 0; i < (int)nums.size(); i++) {
            auto it = seen.find(target - nums[i]);
            if (it != seen.end()) return {it->second, i};
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
    csharp: r`
public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            if (seen.TryGetValue(target - nums[i], out int j)) return new[] { j, i };
            seen[nums[i]] = i;
        }
        return Array.Empty<int>();
    }
}`,
    go: r`
func twoSum(nums []int, target int) []int {
	seen := map[int]int{}
	for i, x := range nums {
		if j, ok := seen[target-x]; ok {
			return []int{j, i}
		}
		seen[x] = i
	}
	return nil
}`,
  },
},
{
  id: 'contains-duplicate', title: 'Contains Duplicate', difficulty: 'Easy', topic: 'Arrays & Hashing', langs: 'core',
  description: `Return <code>true</code> if any value appears at least twice in <code>nums</code>, and <code>false</code> if every element is distinct.`,
  hints: ['Sorting works in O(n log n). Can a set do it in one pass?'],
  approach: `Insert each value into a hash set; if it is already present, you found a duplicate. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'containsDuplicate', params: [['nums', 'int[]']], ret: 'bool' },
  tests: [
    { args: [[1, 2, 3, 1]], expected: true },
    { args: [[1, 2, 3, 4]], expected: false },
    { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
    { args: [[]], expected: false },
  ],
  solutions: {
    python: r`
def contains_duplicate(nums):
    return len(set(nums)) != len(nums)`,
    javascript: r`
function containsDuplicate(nums) {
  return new Set(nums).size !== nums.length;
}`,
    java: r`
class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) if (!seen.add(x)) return true;
        return false;
    }
}`,
    cpp: r`
class Solution {
public:
    bool containsDuplicate(vector<int>& nums) {
        unordered_set<int> seen;
        for (int x : nums) if (!seen.insert(x).second) return true;
        return false;
    }
};`,
    csharp: r`
public class Solution {
    public bool ContainsDuplicate(int[] nums) {
        var seen = new HashSet<int>();
        foreach (var x in nums) if (!seen.Add(x)) return true;
        return false;
    }
}`,
    go: r`
func containsDuplicate(nums []int) bool {
	seen := map[int]bool{}
	for _, x := range nums {
		if seen[x] {
			return true
		}
		seen[x] = true
	}
	return false
}`,
  },
},
{
  id: 'valid-anagram', title: 'Valid Anagram', difficulty: 'Easy', topic: 'Arrays & Hashing', langs: 'core',
  description: `Given two strings <code>s</code> and <code>t</code> of lowercase English letters, return <code>true</code> if <code>t</code> is an anagram of <code>s</code> (same letters, same counts).`,
  hints: ['Different lengths can never be anagrams.', 'Count letters of s, then subtract letters of t.'],
  approach: `Count characters with a 26-slot array (or hash map), increment for <code>s</code>, decrement for <code>t</code>, and check every slot is zero. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'isAnagram', params: [['s', 'string'], ['t', 'string']], ret: 'bool' },
  tests: [
    { args: ['anagram', 'nagaram'], expected: true },
    { args: ['rat', 'car'], expected: false },
    { args: ['a', 'ab'], expected: false },
    { args: ['', ''], expected: true },
  ],
  solutions: {
    python: r`
def is_anagram(s, t):
    return Counter(s) == Counter(t)`,
    javascript: r`
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = {};
  for (const c of s) count[c] = (count[c] || 0) + 1;
  for (const c of t) {
    if (!count[c]) return false;
    count[c]--;
  }
  return true;
}`,
    java: r`
class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i) - 'a']++;
            count[t.charAt(i) - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }
}`,
    cpp: r`
class Solution {
public:
    bool isAnagram(string& s, string& t) {
        if (s.size() != t.size()) return false;
        int count[26] = {0};
        for (size_t i = 0; i < s.size(); i++) {
            count[s[i] - 'a']++;
            count[t[i] - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }
};`,
    csharp: r`
public class Solution {
    public bool IsAnagram(string s, string t) {
        if (s.Length != t.Length) return false;
        var count = new int[26];
        for (int i = 0; i < s.Length; i++) {
            count[s[i] - 'a']++;
            count[t[i] - 'a']--;
        }
        return count.All(c => c == 0);
    }
}`,
    go: r`
func isAnagram(s string, t string) bool {
	if len(s) != len(t) {
		return false
	}
	var count [26]int
	for i := 0; i < len(s); i++ {
		count[s[i]-'a']++
		count[t[i]-'a']--
	}
	for _, c := range count {
		if c != 0 {
			return false
		}
	}
	return true
}`,
  },
},
{
  id: 'group-anagrams', title: 'Group Anagrams', difficulty: 'Medium', topic: 'Arrays & Hashing', langs: 'core', compare: 'unorderedDeep',
  description: `Group the strings in <code>strs</code> that are anagrams of each other. Groups and the words inside them may be returned in any order.`,
  hints: ['Two words are anagrams when they have the same "signature". What signature is easy to compute?', 'Sorted letters, or a 26-count tuple, both work as a hash-map key.'],
  approach: `Map each word to a canonical key (its sorted letters) and append it to <code>groups[key]</code>. <b>O(n·k log k) time</b> for n words of length k (O(n·k) with a count key).`,
  sig: { fn: 'groupAnagrams', params: [['strs', 'string[]']], ret: 'strLists' },
  tests: [
    { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] },
    { args: [['']], expected: [['']] },
    { args: [['a']], expected: [['a']] },
    { args: [['abc', 'bca', 'xyz', 'cab', 'zyx', 'q']], expected: [['abc', 'bca', 'cab'], ['xyz', 'zyx'], ['q']] },
  ],
  solutions: {
    python: r`
def group_anagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        groups[''.join(sorted(s))].append(s)
    return list(groups.values())`,
    javascript: r`
function groupAnagrams(strs) {
  const groups = new Map();
  for (const s of strs) {
    const key = [...s].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  return [...groups.values()];
}`,
    java: r`
class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String s : strs) {
            char[] chars = s.toCharArray();
            Arrays.sort(chars);
            groups.computeIfAbsent(new String(chars), k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(groups.values());
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> groups;
        for (const string& s : strs) {
            string key = s;
            sort(key.begin(), key.end());
            groups[key].push_back(s);
        }
        vector<vector<string>> out;
        for (auto& [key, words] : groups) out.push_back(words);
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<IList<string>> GroupAnagrams(string[] strs) {
        var groups = new Dictionary<string, List<string>>();
        foreach (var s in strs) {
            var key = new string(s.OrderBy(c => c).ToArray());
            if (!groups.TryGetValue(key, out var list)) groups[key] = list = new List<string>();
            list.Add(s);
        }
        return groups.Values.Select(g => (IList<string>)g).ToList();
    }
}`,
    go: r`
import "sort"

func groupAnagrams(strs []string) [][]string {
	groups := map[string][]string{}
	for _, s := range strs {
		b := []byte(s)
		sort.Slice(b, func(i, j int) bool { return b[i] < b[j] })
		groups[string(b)] = append(groups[string(b)], s)
	}
	out := make([][]string, 0, len(groups))
	for _, g := range groups {
		out = append(out, g)
	}
	return out
}`,
  },
},
{
  id: 'top-k-frequent', title: 'Top K Frequent Elements', difficulty: 'Medium', topic: 'Arrays & Hashing', langs: 'core', compare: 'unordered',
  description: `Return the <code>k</code> most frequent elements of <code>nums</code>, in any order. The answer is guaranteed to be unique.`,
  hints: ['Count first. Then: sort by count (O(n log n)), a heap of size k (O(n log k)), or…', 'A count can be at most n. Bucket the values by their count.'],
  approach: `Count frequencies, then <b>bucket sort</b>: <code>buckets[count]</code> holds the values with that count; walk buckets from high to low until you have k. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'topKFrequent', params: [['nums', 'int[]'], ['k', 'int']], ret: 'int[]' },
  tests: [
    { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
    { args: [[1], 1], expected: [1] },
    { args: [[4, 4, 4, 5, 5, 6, 6, 6, 6], 2], expected: [6, 4] },
  ],
  solutions: {
    python: r`
def top_k_frequent(nums, k):
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in Counter(nums).items():
        buckets[c].append(x)
    out = []
    for c in range(len(nums), 0, -1):
        for x in buckets[c]:
            out.append(x)
            if len(out) == k:
                return out
    return out`,
    javascript: r`
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [x, c] of count) buckets[c].push(x);
  const out = [];
  for (let c = nums.length; c > 0 && out.length < k; c--) {
    for (const x of buckets[c]) if (out.length < k) out.push(x);
  }
  return out;
}`,
    java: r`
class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int x : nums) count.merge(x, 1, Integer::sum);
        List<List<Integer>> buckets = new ArrayList<>();
        for (int i = 0; i <= nums.length; i++) buckets.add(new ArrayList<>());
        for (Map.Entry<Integer, Integer> e : count.entrySet()) buckets.get(e.getValue()).add(e.getKey());
        int[] out = new int[k];
        int n = 0;
        for (int c = nums.length; c > 0 && n < k; c--)
            for (int x : buckets.get(c)) if (n < k) out[n++] = x;
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<int> topKFrequent(vector<int>& nums, int k) {
        unordered_map<int, int> count;
        for (int x : nums) count[x]++;
        vector<vector<int>> buckets(nums.size() + 1);
        for (auto& [x, c] : count) buckets[c].push_back(x);
        vector<int> out;
        for (int c = nums.size(); c > 0 && (int)out.size() < k; c--)
            for (int x : buckets[c]) if ((int)out.size() < k) out.push_back(x);
        return out;
    }
};`,
    csharp: r`
public class Solution {
    // LINQ version: O(n log n) because of the sort; the bucket idea (see other languages) is O(n).
    public int[] TopKFrequent(int[] nums, int k) {
        return nums.GroupBy(x => x)
                   .OrderByDescending(g => g.Count())
                   .Take(k)
                   .Select(g => g.Key)
                   .ToArray();
    }
}`,
    go: r`
func topKFrequent(nums []int, k int) []int {
	count := map[int]int{}
	for _, x := range nums {
		count[x]++
	}
	buckets := make([][]int, len(nums)+1)
	for x, c := range count {
		buckets[c] = append(buckets[c], x)
	}
	out := []int{}
	for c := len(nums); c > 0 && len(out) < k; c-- {
		for _, x := range buckets[c] {
			if len(out) < k {
				out = append(out, x)
			}
		}
	}
	return out
}`,
  },
},
{
  id: 'product-except-self', title: 'Product of Array Except Self', difficulty: 'Medium', topic: 'Arrays & Hashing', langs: 'core',
  description: `Return an array <code>answer</code> where <code>answer[i]</code> is the product of every element of <code>nums</code> except <code>nums[i]</code>. Do it in O(n) <b>without using division</b>.`,
  hints: ['answer[i] = (product of everything left of i) × (product of everything right of i).', 'Fill prefix products in one pass, then multiply in suffix products in a second pass from the right.'],
  approach: `Prefix pass writes the product of all elements to the left; a suffix pass multiplies in the running product from the right. <b>O(n) time, O(1) extra space</b> (output excluded).`,
  sig: { fn: 'productExceptSelf', params: [['nums', 'int[]']], ret: 'int[]' },
  tests: [
    { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
    { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
    { args: [[2, 3]], expected: [3, 2] },
  ],
  solutions: {
    python: r`
def product_except_self(nums):
    n = len(nums)
    out = [1] * n
    for i in range(1, n):
        out[i] = out[i - 1] * nums[i - 1]
    suffix = 1
    for i in range(n - 1, -1, -1):
        out[i] *= suffix
        suffix *= nums[i]
    return out`,
    javascript: r`
function productExceptSelf(nums) {
  const n = nums.length, out = new Array(n).fill(1);
  for (let i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= suffix;
    suffix *= nums[i];
  }
  return out;
}`,
    java: r`
class Solution {
    public int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] out = new int[n];
        out[0] = 1;
        for (int i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            out[i] *= suffix;
            suffix *= nums[i];
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<int> productExceptSelf(vector<int>& nums) {
        int n = nums.size();
        vector<int> out(n, 1);
        for (int i = 1; i < n; i++) out[i] = out[i - 1] * nums[i - 1];
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            out[i] *= suffix;
            suffix *= nums[i];
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public int[] ProductExceptSelf(int[] nums) {
        int n = nums.Length;
        var output = new int[n];
        output[0] = 1;
        for (int i = 1; i < n; i++) output[i] = output[i - 1] * nums[i - 1];
        int suffix = 1;
        for (int i = n - 1; i >= 0; i--) {
            output[i] *= suffix;
            suffix *= nums[i];
        }
        return output;
    }
}`,
    go: r`
func productExceptSelf(nums []int) []int {
	n := len(nums)
	out := make([]int, n)
	out[0] = 1
	for i := 1; i < n; i++ {
		out[i] = out[i-1] * nums[i-1]
	}
	suffix := 1
	for i := n - 1; i >= 0; i-- {
		out[i] *= suffix
		suffix *= nums[i]
	}
	return out
}`,
  },
},
{
  id: 'longest-consecutive', title: 'Longest Consecutive Sequence', difficulty: 'Medium', topic: 'Arrays & Hashing', langs: 'core',
  description: `Return the length of the longest run of consecutive integers that can be formed from the values in the unsorted array <code>nums</code>. Must run in O(n).`,
  hints: ['Put everything in a set for O(1) lookups.', 'Only start counting from x when x − 1 is NOT in the set — that makes each run counted once.'],
  approach: `Hash set of all values; for each value that starts a run (<code>x−1</code> absent), count upward. Every element is visited at most twice. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'longestConsecutive', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
    { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
    { args: [[]], expected: 0 },
    { args: [[1, 2, 0, 1]], expected: 3 },
  ],
  solutions: {
    python: r`
def longest_consecutive(nums):
    values = set(nums)
    best = 0
    for x in values:
        if x - 1 not in values:
            length = 1
            while x + length in values:
                length += 1
            best = max(best, length)
    return best`,
    javascript: r`
function longestConsecutive(nums) {
  const values = new Set(nums);
  let best = 0;
  for (const x of values) {
    if (values.has(x - 1)) continue;
    let length = 1;
    while (values.has(x + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}`,
    java: r`
class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> values = new HashSet<>();
        for (int x : nums) values.add(x);
        int best = 0;
        for (int x : values) {
            if (values.contains(x - 1)) continue;
            int length = 1;
            while (values.contains(x + length)) length++;
            best = Math.max(best, length);
        }
        return best;
    }
}`,
    cpp: r`
class Solution {
public:
    int longestConsecutive(vector<int>& nums) {
        unordered_set<int> values(nums.begin(), nums.end());
        int best = 0;
        for (int x : values) {
            if (values.count(x - 1)) continue;
            int length = 1;
            while (values.count(x + length)) length++;
            best = max(best, length);
        }
        return best;
    }
};`,
    csharp: r`
public class Solution {
    public int LongestConsecutive(int[] nums) {
        var values = new HashSet<int>(nums);
        int best = 0;
        foreach (var x in values) {
            if (values.Contains(x - 1)) continue;
            int length = 1;
            while (values.Contains(x + length)) length++;
            best = Math.Max(best, length);
        }
        return best;
    }
}`,
    go: r`
func longestConsecutive(nums []int) int {
	values := map[int]bool{}
	for _, x := range nums {
		values[x] = true
	}
	best := 0
	for x := range values {
		if values[x-1] {
			continue
		}
		length := 1
		for values[x+length] {
			length++
		}
		if length > best {
			best = length
		}
	}
	return best
}`,
  },
},
{
  id: 'valid-palindrome', title: 'Valid Palindrome', difficulty: 'Easy', topic: 'Two Pointers', langs: 'core',
  description: `A phrase is a palindrome if, after lower-casing it and removing every non-alphanumeric character, it reads the same forwards and backwards. Return whether <code>s</code> is a palindrome.`,
  hints: ['Use one pointer at each end and move them toward each other.', 'Skip characters that are not letters or digits.'],
  approach: `Two pointers from both ends, skipping non-alphanumerics and comparing case-insensitively. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'isPalindrome', params: [['s', 'string']], ret: 'bool' },
  tests: [
    { args: ['A man, a plan, a canal: Panama'], expected: true },
    { args: ['race a car'], expected: false },
    { args: [' '], expected: true },
    { args: ['0P'], expected: false },
  ],
  solutions: {
    python: r`
def is_palindrome(s):
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            return False
        else:
            i, j = i + 1, j - 1
    return True`,
    javascript: r`
function isPalindrome(s) {
  const ok = c => /[a-z0-9]/i.test(c);
  let i = 0, j = s.length - 1;
  while (i < j) {
    if (!ok(s[i])) i++;
    else if (!ok(s[j])) j--;
    else if (s[i].toLowerCase() !== s[j].toLowerCase()) return false;
    else { i++; j--; }
  }
  return true;
}`,
    java: r`
class Solution {
    public boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            char a = s.charAt(i), b = s.charAt(j);
            if (!Character.isLetterOrDigit(a)) i++;
            else if (!Character.isLetterOrDigit(b)) j--;
            else if (Character.toLowerCase(a) != Character.toLowerCase(b)) return false;
            else { i++; j--; }
        }
        return true;
    }
}`,
    cpp: r`
class Solution {
public:
    bool isPalindrome(string& s) {
        int i = 0, j = (int)s.size() - 1;
        while (i < j) {
            unsigned char a = s[i], b = s[j];
            if (!isalnum(a)) i++;
            else if (!isalnum(b)) j--;
            else if (tolower(a) != tolower(b)) return false;
            else { i++; j--; }
        }
        return true;
    }
};`,
    csharp: r`
public class Solution {
    public bool IsPalindrome(string s) {
        int i = 0, j = s.Length - 1;
        while (i < j) {
            if (!char.IsLetterOrDigit(s[i])) i++;
            else if (!char.IsLetterOrDigit(s[j])) j--;
            else if (char.ToLower(s[i]) != char.ToLower(s[j])) return false;
            else { i++; j--; }
        }
        return true;
    }
}`,
    go: r`
func isPalindrome(s string) bool {
	norm := func(c byte) (byte, bool) {
		if c >= 'A' && c <= 'Z' {
			return c + 32, true
		}
		return c, (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9')
	}
	i, j := 0, len(s)-1
	for i < j {
		a, okA := norm(s[i])
		b, okB := norm(s[j])
		switch {
		case !okA:
			i++
		case !okB:
			j--
		case a != b:
			return false
		default:
			i++
			j--
		}
	}
	return true
}`,
  },
},
{
  id: 'three-sum', title: '3Sum', difficulty: 'Medium', topic: 'Two Pointers', langs: 'core', compare: 'unorderedDeep',
  description: `Return all unique triplets <code>[a, b, c]</code> from <code>nums</code> with <code>a + b + c == 0</code>. The answer must not contain duplicate triplets; order does not matter.`,
  hints: ['Sort first. Fix the first number, then the rest is Two Sum on a sorted array.', 'Skip equal neighbours to avoid duplicate triplets.'],
  approach: `Sort; for each index <code>i</code> (skipping duplicates), run two pointers on the suffix looking for <code>−nums[i]</code>. <b>O(n²) time, O(1) extra space</b> (besides the sort).`,
  sig: { fn: 'threeSum', params: [['nums', 'int[]']], ret: 'intLists' },
  tests: [
    { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
    { args: [[0, 1, 1]], expected: [] },
    { args: [[0, 0, 0]], expected: [[0, 0, 0]] },
    { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
  ],
  solutions: {
    python: r`
def three_sum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            s = nums[i] + nums[lo] + nums[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
    return out`,
    javascript: r`
function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let lo = i + 1, hi = nums.length - 1;
    while (lo < hi) {
      const s = nums[i] + nums[lo] + nums[hi];
      if (s < 0) lo++;
      else if (s > 0) hi--;
      else {
        out.push([nums[i], nums[lo], nums[hi]]);
        lo++; hi--;
        while (lo < hi && nums[lo] === nums[lo - 1]) lo++;
      }
    }
  }
  return out;
}`,
    java: r`
class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> out = new ArrayList<>();
        for (int i = 0; i < nums.length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int lo = i + 1, hi = nums.length - 1;
            while (lo < hi) {
                int s = nums[i] + nums[lo] + nums[hi];
                if (s < 0) lo++;
                else if (s > 0) hi--;
                else {
                    out.add(Arrays.asList(nums[i], nums[lo], nums[hi]));
                    lo++; hi--;
                    while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
                }
            }
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        sort(nums.begin(), nums.end());
        vector<vector<int>> out;
        int n = nums.size();
        for (int i = 0; i < n - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int lo = i + 1, hi = n - 1;
            while (lo < hi) {
                int s = nums[i] + nums[lo] + nums[hi];
                if (s < 0) lo++;
                else if (s > 0) hi--;
                else {
                    out.push_back({nums[i], nums[lo], nums[hi]});
                    lo++; hi--;
                    while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
                }
            }
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<IList<int>> ThreeSum(int[] nums) {
        Array.Sort(nums);
        var output = new List<IList<int>>();
        for (int i = 0; i < nums.Length - 2; i++) {
            if (i > 0 && nums[i] == nums[i - 1]) continue;
            int lo = i + 1, hi = nums.Length - 1;
            while (lo < hi) {
                int s = nums[i] + nums[lo] + nums[hi];
                if (s < 0) lo++;
                else if (s > 0) hi--;
                else {
                    output.Add(new List<int> { nums[i], nums[lo], nums[hi] });
                    lo++; hi--;
                    while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
                }
            }
        }
        return output;
    }
}`,
    go: r`
import "sort"

func threeSum(nums []int) [][]int {
	sort.Ints(nums)
	out := [][]int{}
	for i := 0; i < len(nums)-2; i++ {
		if i > 0 && nums[i] == nums[i-1] {
			continue
		}
		lo, hi := i+1, len(nums)-1
		for lo < hi {
			s := nums[i] + nums[lo] + nums[hi]
			if s < 0 {
				lo++
			} else if s > 0 {
				hi--
			} else {
				out = append(out, []int{nums[i], nums[lo], nums[hi]})
				lo++
				hi--
				for lo < hi && nums[lo] == nums[lo-1] {
					lo++
				}
			}
		}
	}
	return out
}`,
  },
},
{
  id: 'container-most-water', title: 'Container With Most Water', difficulty: 'Medium', topic: 'Two Pointers', langs: 'core',
  description: `<code>height[i]</code> is the height of a vertical line at x = i. Pick two lines that, with the x-axis, hold the most water and return that amount (width × shorter height).`,
  hints: ['Start with the widest container (both ends).', 'Moving the taller side inward can never help. Move the shorter one.'],
  approach: `Two pointers at both ends; record the area, then move the pointer at the shorter line inward. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'maxArea', params: [['height', 'int[]']], ret: 'int' },
  tests: [
    { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
    { args: [[1, 1]], expected: 1 },
    { args: [[4, 3, 2, 1, 4]], expected: 16 },
  ],
  solutions: {
    python: r`
def max_area(height):
    i, j, best = 0, len(height) - 1, 0
    while i < j:
        best = max(best, (j - i) * min(height[i], height[j]))
        if height[i] < height[j]:
            i += 1
        else:
            j -= 1
    return best`,
    javascript: r`
function maxArea(height) {
  let i = 0, j = height.length - 1, best = 0;
  while (i < j) {
    best = Math.max(best, (j - i) * Math.min(height[i], height[j]));
    if (height[i] < height[j]) i++; else j--;
  }
  return best;
}`,
    java: r`
class Solution {
    public int maxArea(int[] height) {
        int i = 0, j = height.length - 1, best = 0;
        while (i < j) {
            best = Math.max(best, (j - i) * Math.min(height[i], height[j]));
            if (height[i] < height[j]) i++; else j--;
        }
        return best;
    }
}`,
    cpp: r`
class Solution {
public:
    int maxArea(vector<int>& height) {
        int i = 0, j = (int)height.size() - 1, best = 0;
        while (i < j) {
            best = max(best, (j - i) * min(height[i], height[j]));
            if (height[i] < height[j]) i++; else j--;
        }
        return best;
    }
};`,
    csharp: r`
public class Solution {
    public int MaxArea(int[] height) {
        int i = 0, j = height.Length - 1, best = 0;
        while (i < j) {
            best = Math.Max(best, (j - i) * Math.Min(height[i], height[j]));
            if (height[i] < height[j]) i++; else j--;
        }
        return best;
    }
}`,
    go: r`
func maxArea(height []int) int {
	i, j, best := 0, len(height)-1, 0
	for i < j {
		best = max(best, (j-i)*min(height[i], height[j]))
		if height[i] < height[j] {
			i++
		} else {
			j--
		}
	}
	return best
}`,
  },
},
{
  id: 'trapping-rain-water', title: 'Trapping Rain Water', difficulty: 'Hard', topic: 'Two Pointers', langs: 'core',
  description: `Given an elevation map <code>height</code> (bar width 1), compute how much rain water it can trap.`,
  hints: ['Water above bar i = min(max height to the left, max height to the right) − height[i].', 'With two pointers, the side with the smaller max is the one whose answer you already know.'],
  approach: `Two pointers keep <code>leftMax</code> and <code>rightMax</code>. Advance the side with the lower bar: its trapped water is bounded by its own max. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'trap', params: [['height', 'int[]']], ret: 'int' },
  tests: [
    { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
    { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
    { args: [[5]], expected: 0 },
    { args: [[]], expected: 0 },
  ],
  solutions: {
    python: r`
def trap(height):
    l, r = 0, len(height) - 1
    left_max = right_max = water = 0
    while l < r:
        if height[l] < height[r]:
            left_max = max(left_max, height[l])
            water += left_max - height[l]
            l += 1
        else:
            right_max = max(right_max, height[r])
            water += right_max - height[r]
            r -= 1
    return water`,
    javascript: r`
function trap(height) {
  let l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l]);
      water += leftMax - height[l++];
    } else {
      rightMax = Math.max(rightMax, height[r]);
      water += rightMax - height[r--];
    }
  }
  return water;
}`,
    java: r`
class Solution {
    public int trap(int[] height) {
        int l = 0, r = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {
                leftMax = Math.max(leftMax, height[l]);
                water += leftMax - height[l++];
            } else {
                rightMax = Math.max(rightMax, height[r]);
                water += rightMax - height[r--];
            }
        }
        return water;
    }
}`,
    cpp: r`
class Solution {
public:
    int trap(vector<int>& height) {
        int l = 0, r = (int)height.size() - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {
                leftMax = max(leftMax, height[l]);
                water += leftMax - height[l++];
            } else {
                rightMax = max(rightMax, height[r]);
                water += rightMax - height[r--];
            }
        }
        return water;
    }
};`,
    csharp: r`
public class Solution {
    public int Trap(int[] height) {
        int l = 0, r = height.Length - 1, leftMax = 0, rightMax = 0, water = 0;
        while (l < r) {
            if (height[l] < height[r]) {
                leftMax = Math.Max(leftMax, height[l]);
                water += leftMax - height[l++];
            } else {
                rightMax = Math.Max(rightMax, height[r]);
                water += rightMax - height[r--];
            }
        }
        return water;
    }
}`,
    go: r`
func trap(height []int) int {
	l, r := 0, len(height)-1
	leftMax, rightMax, water := 0, 0, 0
	for l < r {
		if height[l] < height[r] {
			leftMax = max(leftMax, height[l])
			water += leftMax - height[l]
			l++
		} else {
			rightMax = max(rightMax, height[r])
			water += rightMax - height[r]
			r--
		}
	}
	return water
}`,
  },
},
{
  id: 'best-time-stock', title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', topic: 'Sliding Window', langs: 'core',
  description: `<code>prices[i]</code> is a stock price on day i. Choose one day to buy and a later day to sell. Return the maximum profit, or 0 if no profit is possible.`,
  hints: ['For each day, the best buy is the cheapest price seen so far.'],
  approach: `Track the minimum price so far and the best <code>price − min</code>. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'maxProfit', params: [['prices', 'int[]']], ret: 'int' },
  tests: [
    { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
    { args: [[7, 6, 4, 3, 1]], expected: 0 },
    { args: [[2, 4, 1]], expected: 2 },
  ],
  solutions: {
    python: r`
def max_profit(prices):
    lowest, best = float('inf'), 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best`,
    javascript: r`
function maxProfit(prices) {
  let lowest = Infinity, best = 0;
  for (const p of prices) {
    lowest = Math.min(lowest, p);
    best = Math.max(best, p - lowest);
  }
  return best;
}`,
    java: r`
class Solution {
    public int maxProfit(int[] prices) {
        int lowest = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            lowest = Math.min(lowest, p);
            best = Math.max(best, p - lowest);
        }
        return best;
    }
}`,
    cpp: r`
class Solution {
public:
    int maxProfit(vector<int>& prices) {
        int lowest = INT_MAX, best = 0;
        for (int p : prices) {
            lowest = min(lowest, p);
            best = max(best, p - lowest);
        }
        return best;
    }
};`,
    csharp: r`
public class Solution {
    public int MaxProfit(int[] prices) {
        int lowest = int.MaxValue, best = 0;
        foreach (var p in prices) {
            lowest = Math.Min(lowest, p);
            best = Math.Max(best, p - lowest);
        }
        return best;
    }
}`,
    go: r`
import "math"

func maxProfit(prices []int) int {
	lowest, best := math.MaxInt, 0
	for _, p := range prices {
		lowest = min(lowest, p)
		best = max(best, p-lowest)
	}
	return best
}`,
  },
},
{
  id: 'longest-substring', title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', topic: 'Sliding Window', langs: 'core',
  description: `Return the length of the longest substring of <code>s</code> that contains no repeated characters.`,
  hints: ['Keep a window [start, i] with no repeats.', 'Remember the last index of every character; on a repeat inside the window, jump start past it.'],
  approach: `Sliding window with a <code>char → last index</code> map. When <code>s[i]</code> was seen at or after <code>start</code>, move <code>start</code> to that index + 1. <b>O(n) time, O(alphabet) space.</b>`,
  sig: { fn: 'lengthOfLongestSubstring', params: [['s', 'string']], ret: 'int' },
  tests: [
    { args: ['abcabcbb'], expected: 3 },
    { args: ['bbbbb'], expected: 1 },
    { args: ['pwwkew'], expected: 3 },
    { args: [''], expected: 0 },
    { args: ['abba'], expected: 2 },
  ],
  solutions: {
    python: r`
def length_of_longest_substring(s):
    last, start, best = {}, 0, 0
    for i, c in enumerate(s):
        if last.get(c, -1) >= start:
            start = last[c] + 1
        last[c] = i
        best = max(best, i - start + 1)
    return best`,
    javascript: r`
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let start = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    if (last.has(s[i]) && last.get(s[i]) >= start) start = last.get(s[i]) + 1;
    last.set(s[i], i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}`,
    java: r`
class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int start = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            Integer j = last.get(s.charAt(i));
            if (j != null && j >= start) start = j + 1;
            last.put(s.charAt(i), i);
            best = Math.max(best, i - start + 1);
        }
        return best;
    }
}`,
    cpp: r`
class Solution {
public:
    int lengthOfLongestSubstring(string& s) {
        vector<int> last(256, -1);
        int start = 0, best = 0;
        for (int i = 0; i < (int)s.size(); i++) {
            unsigned char c = s[i];
            if (last[c] >= start) start = last[c] + 1;
            last[c] = i;
            best = max(best, i - start + 1);
        }
        return best;
    }
};`,
    csharp: r`
public class Solution {
    public int LengthOfLongestSubstring(string s) {
        var last = new Dictionary<char, int>();
        int start = 0, best = 0;
        for (int i = 0; i < s.Length; i++) {
            if (last.TryGetValue(s[i], out int j) && j >= start) start = j + 1;
            last[s[i]] = i;
            best = Math.Max(best, i - start + 1);
        }
        return best;
    }
}`,
    go: r`
func lengthOfLongestSubstring(s string) int {
	last := map[byte]int{}
	start, best := 0, 0
	for i := 0; i < len(s); i++ {
		if j, ok := last[s[i]]; ok && j >= start {
			start = j + 1
		}
		last[s[i]] = i
		best = max(best, i-start+1)
	}
	return best
}`,
  },
},
{
  id: 'min-window-substring', title: 'Minimum Window Substring', difficulty: 'Hard', topic: 'Sliding Window', langs: 'core',
  description: `Return the shortest substring of <code>s</code> that contains every character of <code>t</code> (including duplicates). Return <code>""</code> if there is none. The answer is unique.`,
  hints: ['Expand the right edge until the window is valid, then shrink the left edge while it stays valid.', 'Track how many characters of t are still "missing" so the validity check is O(1).'],
  approach: `Count needed chars; expand <code>right</code>, decrementing <code>missing</code> when a needed char is covered. While <code>missing == 0</code>, record the window and shrink from the left. <b>O(|s| + |t|) time.</b>`,
  sig: { fn: 'minWindow', params: [['s', 'string'], ['t', 'string']], ret: 'string' },
  tests: [
    { args: ['ADOBECODEBANC', 'ABC'], expected: 'BANC' },
    { args: ['a', 'a'], expected: 'a' },
    { args: ['a', 'aa'], expected: '' },
    { args: ['aaflslflsldkalskaaa', 'aaa'], expected: 'aaa' },
  ],
  solutions: {
    python: r`
def min_window(s, t):
    need = Counter(t)
    missing = len(t)
    left = best_start = 0
    best_len = float('inf')
    for right, c in enumerate(s):
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return '' if best_len == float('inf') else s[best_start:best_start + best_len]`,
    javascript: r`
function minWindow(s, t) {
  const need = new Array(128).fill(0);
  for (const c of t) need[c.charCodeAt(0)]++;
  let missing = t.length, left = 0, bestStart = 0, bestLen = Infinity;
  for (let right = 0; right < s.length; right++) {
    if (need[s.charCodeAt(right)]-- > 0) missing--;
    while (missing === 0) {
      if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
      if (++need[s.charCodeAt(left++)] > 0) missing++;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,
    java: r`
class Solution {
    public String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char c : t.toCharArray()) need[c]++;
        int missing = t.length(), left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
                if (++need[s.charAt(left++)] > 0) missing++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}`,
    cpp: r`
class Solution {
public:
    string minWindow(string& s, string& t) {
        vector<int> need(128, 0);
        for (char c : t) need[c]++;
        int missing = t.size(), left = 0, bestStart = 0, bestLen = INT_MAX;
        for (int right = 0; right < (int)s.size(); right++) {
            if (need[s[right]]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
                if (++need[s[left++]] > 0) missing++;
            }
        }
        return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
    }
};`,
    csharp: r`
public class Solution {
    public string MinWindow(string s, string t) {
        var need = new int[128];
        foreach (var c in t) need[c]++;
        int missing = t.Length, left = 0, bestStart = 0, bestLen = int.MaxValue;
        for (int right = 0; right < s.Length; right++) {
            if (need[s[right]]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
                if (++need[s[left++]] > 0) missing++;
            }
        }
        return bestLen == int.MaxValue ? "" : s.Substring(bestStart, bestLen);
    }
}`,
    go: r`
func minWindow(s string, t string) string {
	var need [128]int
	for i := 0; i < len(t); i++ {
		need[t[i]]++
	}
	missing, left, bestStart, bestLen := len(t), 0, 0, -1
	for right := 0; right < len(s); right++ {
		if need[s[right]] > 0 {
			missing--
		}
		need[s[right]]--
		for missing == 0 {
			if bestLen == -1 || right-left+1 < bestLen {
				bestStart, bestLen = left, right-left+1
			}
			need[s[left]]++
			if need[s[left]] > 0 {
				missing++
			}
			left++
		}
	}
	if bestLen == -1 {
		return ""
	}
	return s[bestStart : bestStart+bestLen]
}`,
  },
},
{
  id: 'valid-parentheses', title: 'Valid Parentheses', difficulty: 'Easy', topic: 'Stack', langs: 'core',
  description: `Given a string of the characters <code>()[]{}</code>, return whether every bracket is closed by the same type in the correct order.`,
  hints: ['The most recent unclosed opener must be closed first — that is a stack.'],
  approach: `Push openers; on a closer, the stack top must be its matching opener. Valid when the stack ends empty. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'isValid', params: [['s', 'string']], ret: 'bool' },
  tests: [
    { args: ['()'], expected: true },
    { args: ['()[]{}'], expected: true },
    { args: ['(]'], expected: false },
    { args: ['([)]'], expected: false },
    { args: ['{[]}'], expected: true },
    { args: ['('], expected: false },
  ],
  solutions: {
    python: r`
def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for c in s:
        if c in pairs:
            if not stack or stack.pop() != pairs[c]:
                return False
        else:
            stack.append(c)
    return not stack`,
    javascript: r`
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const c of s) {
    if (c in pairs) {
      if (stack.pop() !== pairs[c]) return false;
    } else stack.push(c);
  }
  return stack.length === 0;
}`,
    java: r`
class Solution {
    public boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') stack.push(c);
            else {
                if (stack.isEmpty()) return false;
                char open = stack.pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
            }
        }
        return stack.isEmpty();
    }
}`,
    cpp: r`
class Solution {
public:
    bool isValid(string& s) {
        unordered_map<char, char> pairs = {{')', '('}, {']', '['}, {'}', '{'}};
        vector<char> stack;
        for (char c : s) {
            if (pairs.count(c)) {
                if (stack.empty() || stack.back() != pairs[c]) return false;
                stack.pop_back();
            } else stack.push_back(c);
        }
        return stack.empty();
    }
};`,
    csharp: r`
public class Solution {
    public bool IsValid(string s) {
        var pairs = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };
        var stack = new Stack<char>();
        foreach (var c in s) {
            if (pairs.TryGetValue(c, out var open)) {
                if (stack.Count == 0 || stack.Pop() != open) return false;
            } else stack.Push(c);
        }
        return stack.Count == 0;
    }
}`,
    go: r`
func isValid(s string) bool {
	pairs := map[rune]rune{')': '(', ']': '[', '}': '{'}
	stack := []rune{}
	for _, c := range s {
		if open, ok := pairs[c]; ok {
			if len(stack) == 0 || stack[len(stack)-1] != open {
				return false
			}
			stack = stack[:len(stack)-1]
		} else {
			stack = append(stack, c)
		}
	}
	return len(stack) == 0
}`,
  },
},
{
  id: 'min-stack', title: 'Min Stack', difficulty: 'Medium', topic: 'Stack', langs: 'core',
  description: `Design a stack that supports <code>push</code>, <code>pop</code>, <code>top</code> and <code>getMin</code> (smallest element) — all in O(1). Methods are called only on non-empty stacks when needed.`,
  hints: ['Store, next to each element, the minimum of the stack at the moment it was pushed.'],
  approach: `Each stack entry is a pair <code>(value, minSoFar)</code>; <code>getMin</code> reads the top pair. <b>O(1) per operation, O(n) space.</b>`,
  design: { cls: 'MinStack', ctor: [], methods: [['push', [['val', 'int']], 'void'], ['pop', [], 'void'], ['top', [], 'int'], ['getMin', [], 'int']] },
  tests: [
    { ops: ['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'top', 'getMin'], args: [[], [-2], [0], [-3], [], [], [], []], expected: [null, null, null, null, -3, null, 0, -2] },
    { ops: ['MinStack', 'push', 'push', 'getMin', 'pop', 'getMin'], args: [[], [1], [1], [], [], []], expected: [null, null, null, 1, null, 1] },
  ],
  solutions: {
    python: r`
class MinStack:
    def __init__(self):
        self.stack = []  # (value, min so far)

    def push(self, val):
        self.stack.append((val, min(val, self.stack[-1][1]) if self.stack else val))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]`,
    javascript: r`
class MinStack {
  constructor() { this.stack = []; }
  push(val) {
    const min = this.stack.length ? Math.min(val, this.stack[this.stack.length - 1][1]) : val;
    this.stack.push([val, min]);
  }
  pop() { this.stack.pop(); }
  top() { return this.stack[this.stack.length - 1][0]; }
  getMin() { return this.stack[this.stack.length - 1][1]; }
}`,
    java: r`
class MinStack {
    private final Deque<int[]> stack = new ArrayDeque<>();

    public MinStack() {}

    public void push(int val) {
        stack.push(new int[]{val, stack.isEmpty() ? val : Math.min(val, stack.peek()[1])});
    }

    public void pop() { stack.pop(); }

    public int top() { return stack.peek()[0]; }

    public int getMin() { return stack.peek()[1]; }
}`,
    cpp: r`
class MinStack {
    vector<pair<int, int>> st;
public:
    MinStack() {}
    void push(int val) { st.push_back({val, st.empty() ? val : min(val, st.back().second)}); }
    void pop() { st.pop_back(); }
    int top() { return st.back().first; }
    int getMin() { return st.back().second; }
};`,
    csharp: r`
public class MinStack {
    private readonly Stack<(int Val, int Min)> stack = new();

    public MinStack() {}

    public void Push(int val) => stack.Push((val, stack.Count == 0 ? val : Math.Min(val, stack.Peek().Min)));

    public void Pop() => stack.Pop();

    public int Top() => stack.Peek().Val;

    public int GetMin() => stack.Peek().Min;
}`,
    go: r`
type MinStack struct {
	vals, mins []int
}

func Constructor() MinStack {
	return MinStack{}
}

func (this *MinStack) Push(val int) {
	m := val
	if n := len(this.mins); n > 0 && this.mins[n-1] < m {
		m = this.mins[n-1]
	}
	this.vals = append(this.vals, val)
	this.mins = append(this.mins, m)
}

func (this *MinStack) Pop() {
	this.vals = this.vals[:len(this.vals)-1]
	this.mins = this.mins[:len(this.mins)-1]
}

func (this *MinStack) Top() int {
	return this.vals[len(this.vals)-1]
}

func (this *MinStack) GetMin() int {
	return this.mins[len(this.mins)-1]
}`,
  },
},
{
  id: 'daily-temperatures', title: 'Daily Temperatures', difficulty: 'Medium', topic: 'Stack', langs: 'core',
  description: `For each day in <code>temperatures</code>, return how many days you must wait for a warmer temperature (0 if never).`,
  hints: ['Keep a stack of days still waiting for a warmer day.', 'Temperatures on that stack are decreasing — a monotonic stack.'],
  approach: `Monotonic decreasing stack of indices. A warmer day pops every colder waiting day and fills its answer. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'dailyTemperatures', params: [['temperatures', 'int[]']], ret: 'int[]' },
  tests: [
    { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
    { args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
    { args: [[30, 60, 90]], expected: [1, 1, 0] },
  ],
  solutions: {
    python: r`
def daily_temperatures(temperatures):
    out = [0] * len(temperatures)
    stack = []
    for i, t in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < t:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out`,
    javascript: r`
function dailyTemperatures(temperatures) {
  const out = new Array(temperatures.length).fill(0), stack = [];
  temperatures.forEach((t, i) => {
    while (stack.length && temperatures[stack[stack.length - 1]] < t) {
      const j = stack.pop();
      out[j] = i - j;
    }
    stack.push(i);
  });
  return out;
}`,
    java: r`
class Solution {
    public int[] dailyTemperatures(int[] temperatures) {
        int[] out = new int[temperatures.length];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < temperatures.length; i++) {
            while (!stack.isEmpty() && temperatures[stack.peek()] < temperatures[i]) {
                int j = stack.pop();
                out[j] = i - j;
            }
            stack.push(i);
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        vector<int> out(temperatures.size(), 0), stack;
        for (int i = 0; i < (int)temperatures.size(); i++) {
            while (!stack.empty() && temperatures[stack.back()] < temperatures[i]) {
                out[stack.back()] = i - stack.back();
                stack.pop_back();
            }
            stack.push_back(i);
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public int[] DailyTemperatures(int[] temperatures) {
        var output = new int[temperatures.Length];
        var stack = new Stack<int>();
        for (int i = 0; i < temperatures.Length; i++) {
            while (stack.Count > 0 && temperatures[stack.Peek()] < temperatures[i]) {
                int j = stack.Pop();
                output[j] = i - j;
            }
            stack.Push(i);
        }
        return output;
    }
}`,
    go: r`
func dailyTemperatures(temperatures []int) []int {
	out := make([]int, len(temperatures))
	stack := []int{}
	for i, t := range temperatures {
		for len(stack) > 0 && temperatures[stack[len(stack)-1]] < t {
			j := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			out[j] = i - j
		}
		stack = append(stack, i)
	}
	return out
}`,
  },
},
{
  id: 'eval-rpn', title: 'Evaluate Reverse Polish Notation', difficulty: 'Medium', topic: 'Stack', langs: 'core',
  description: `Evaluate an arithmetic expression given in Reverse Polish Notation as an array of tokens (<code>+ - * /</code> and integers). Division truncates toward zero.`,
  hints: ['Numbers go on a stack; an operator pops two operands (careful with the order!) and pushes the result.', 'Python: int(a / b) truncates toward zero; a // b floors.'],
  approach: `Stack of numbers; on an operator pop <code>b</code> then <code>a</code>, push <code>a op b</code>. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'evalRPN', params: [['tokens', 'string[]']], ret: 'int' },
  tests: [
    { args: [['2', '1', '+', '3', '*']], expected: 9 },
    { args: [['4', '13', '5', '/', '+']], expected: 6 },
    { args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], expected: 22 },
  ],
  solutions: {
    python: r`
def eval_rpn(tokens):
    stack = []
    for tok in tokens:
        if tok in ('+', '-', '*', '/'):
            b, a = stack.pop(), stack.pop()
            if tok == '+':
                stack.append(a + b)
            elif tok == '-':
                stack.append(a - b)
            elif tok == '*':
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[0]`,
    javascript: r`
function evalRPN(tokens) {
  const stack = [];
  const ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b) };
  for (const tok of tokens) {
    if (tok in ops) {
      const b = stack.pop(), a = stack.pop();
      stack.push(ops[tok](a, b));
    } else stack.push(Number(tok));
  }
  return stack[0];
}`,
    java: r`
class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> stack = new ArrayDeque<>();
        for (String tok : tokens) {
            switch (tok) {
                case "+" -> stack.push(stack.pop() + stack.pop());
                case "*" -> stack.push(stack.pop() * stack.pop());
                case "-" -> { int b = stack.pop(), a = stack.pop(); stack.push(a - b); }
                case "/" -> { int b = stack.pop(), a = stack.pop(); stack.push(a / b); }
                default -> stack.push(Integer.parseInt(tok));
            }
        }
        return stack.pop();
    }
}`,
    cpp: r`
class Solution {
public:
    int evalRPN(vector<string>& tokens) {
        vector<long long> st;
        for (const string& tok : tokens) {
            if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
                long long b = st.back(); st.pop_back();
                long long a = st.back(); st.pop_back();
                if (tok == "+") st.push_back(a + b);
                else if (tok == "-") st.push_back(a - b);
                else if (tok == "*") st.push_back(a * b);
                else st.push_back(a / b);
            } else st.push_back(stoll(tok));
        }
        return (int)st.back();
    }
};`,
    csharp: r`
public class Solution {
    public int EvalRPN(string[] tokens) {
        var stack = new Stack<int>();
        foreach (var tok in tokens) {
            if (tok is "+" or "-" or "*" or "/") {
                int b = stack.Pop(), a = stack.Pop();
                stack.Push(tok switch { "+" => a + b, "-" => a - b, "*" => a * b, _ => a / b });
            } else stack.Push(int.Parse(tok));
        }
        return stack.Pop();
    }
}`,
    go: r`
import "strconv"

func evalRPN(tokens []string) int {
	stack := []int{}
	for _, tok := range tokens {
		switch tok {
		case "+", "-", "*", "/":
			a, b := stack[len(stack)-2], stack[len(stack)-1]
			stack = stack[:len(stack)-2]
			switch tok {
			case "+":
				stack = append(stack, a+b)
			case "-":
				stack = append(stack, a-b)
			case "*":
				stack = append(stack, a*b)
			default:
				stack = append(stack, a/b)
			}
		default:
			n, _ := strconv.Atoi(tok)
			stack = append(stack, n)
		}
	}
	return stack[0]
}`,
  },
},
{
  id: 'binary-search', title: 'Binary Search', difficulty: 'Easy', topic: 'Binary Search', langs: 'core',
  description: `Given a sorted array of distinct integers <code>nums</code>, return the index of <code>target</code>, or -1 if absent. Must run in O(log n).`,
  hints: ['Keep an inclusive range [lo, hi] that could still hold the target.', 'Use lo + (hi − lo) / 2 to avoid integer overflow in fixed-width languages.'],
  approach: `Classic binary search on <code>[lo, hi]</code>, discarding the half that cannot contain the target. <b>O(log n) time, O(1) space.</b>`,
  sig: { fn: 'search', params: [['nums', 'int[]'], ['target', 'int']], ret: 'int' },
  tests: [
    { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
    { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
    { args: [[5], 5], expected: 0 },
    { args: [[1, 3], 1], expected: 0 },
  ],
  solutions: {
    python: r`
def search(nums, target):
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
    javascript: r`
function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}`,
    java: r`
class Solution {
    public int search(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
}`,
    cpp: r`
class Solution {
public:
    int search(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
};`,
    csharp: r`
public class Solution {
    public int Search(int[] nums, int target) {
        int lo = 0, hi = nums.Length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
    }
}`,
    go: r`
func search(nums []int, target int) int {
	lo, hi := 0, len(nums)-1
	for lo <= hi {
		mid := lo + (hi-lo)/2
		switch {
		case nums[mid] == target:
			return mid
		case nums[mid] < target:
			lo = mid + 1
		default:
			hi = mid - 1
		}
	}
	return -1
}`,
  },
},
{
  id: 'search-rotated', title: 'Search in Rotated Sorted Array', difficulty: 'Medium', topic: 'Binary Search', langs: 'core',
  description: `A sorted array of distinct integers was rotated at an unknown pivot (e.g. <code>[4,5,6,7,0,1,2]</code>). Return the index of <code>target</code> or -1, in O(log n).`,
  hints: ['At any mid, at least one half — [lo, mid] or [mid, hi] — is sorted.', 'Check whether the target lies inside the sorted half; if not, it must be in the other half.'],
  approach: `Binary search; decide which half is sorted by comparing <code>nums[lo]</code> with <code>nums[mid]</code>, then keep the half that can contain the target. <b>O(log n) time.</b>`,
  sig: { fn: 'searchRotated', params: [['nums', 'int[]'], ['target', 'int']], ret: 'int' },
  tests: [
    { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
    { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
    { args: [[1], 0], expected: -1 },
    { args: [[3, 1], 1], expected: 1 },
    { args: [[5, 1, 3], 5], expected: 0 },
  ],
  solutions: {
    python: r`
def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:          # left half is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                              # right half is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
    javascript: r`
function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
    }
  }
  return -1;
}`,
    java: r`
class Solution {
    public int searchRotated(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }
}`,
    cpp: r`
class Solution {
public:
    int searchRotated(vector<int>& nums, int target) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }
};`,
    csharp: r`
public class Solution {
    public int SearchRotated(int[] nums, int target) {
        int lo = 0, hi = nums.Length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        return -1;
    }
}`,
    go: r`
func searchRotated(nums []int, target int) int {
	lo, hi := 0, len(nums)-1
	for lo <= hi {
		mid := lo + (hi-lo)/2
		if nums[mid] == target {
			return mid
		}
		if nums[lo] <= nums[mid] {
			if nums[lo] <= target && target < nums[mid] {
				hi = mid - 1
			} else {
				lo = mid + 1
			}
		} else {
			if nums[mid] < target && target <= nums[hi] {
				lo = mid + 1
			} else {
				hi = mid - 1
			}
		}
	}
	return -1
}`,
  },
},
{
  id: 'find-min-rotated', title: 'Find Minimum in Rotated Sorted Array', difficulty: 'Medium', topic: 'Binary Search', langs: 'core',
  description: `Return the minimum element of a rotated sorted array of distinct integers, in O(log n).`,
  hints: ['Compare nums[mid] with nums[hi]. If nums[mid] > nums[hi], the minimum is to the right of mid.'],
  approach: `Binary search with <code>lo &lt; hi</code>: if <code>nums[mid] &gt; nums[hi]</code> move <code>lo = mid + 1</code>, otherwise <code>hi = mid</code>. <b>O(log n) time.</b>`,
  sig: { fn: 'findMin', params: [['nums', 'int[]']], ret: 'int' },
  tests: [
    { args: [[3, 4, 5, 1, 2]], expected: 1 },
    { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 },
    { args: [[11, 13, 15, 17]], expected: 11 },
    { args: [[2, 1]], expected: 1 },
  ],
  solutions: {
    python: r`
def find_min(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
    javascript: r`
function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
  }
  return nums[lo];
}`,
    java: r`
class Solution {
    public int findMin(int[] nums) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        return nums[lo];
    }
}`,
    cpp: r`
class Solution {
public:
    int findMin(vector<int>& nums) {
        int lo = 0, hi = (int)nums.size() - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        return nums[lo];
    }
};`,
    csharp: r`
public class Solution {
    public int FindMin(int[] nums) {
        int lo = 0, hi = nums.Length - 1;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] > nums[hi]) lo = mid + 1; else hi = mid;
        }
        return nums[lo];
    }
}`,
    go: r`
func findMin(nums []int) int {
	lo, hi := 0, len(nums)-1
	for lo < hi {
		mid := lo + (hi-lo)/2
		if nums[mid] > nums[hi] {
			lo = mid + 1
		} else {
			hi = mid
		}
	}
	return nums[lo]
}`,
  },
},
);
})();
