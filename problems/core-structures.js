// Core problems, part 2: Linked List, Trees, Trie, Heap / Priority Queue, and design problems.
(() => {
const r = String.raw;
Practice.add(
{
  id: 'reverse-linked-list', title: 'Reverse Linked List', difficulty: 'Easy', topic: 'Linked List', langs: 'core',
  description: `Reverse a singly linked list and return the new head. (Tests show lists as arrays.)`,
  hints: ['Walk the list once, re-pointing each node at the previous one.', 'You need three references: prev, current, next.'],
  approach: `Iterate with <code>prev</code> and <code>cur</code>: save <code>next</code>, point <code>cur.next</code> to <code>prev</code>, advance. <b>O(n) time, O(1) space.</b> (A recursive version uses O(n) stack.)`,
  sig: { fn: 'reverseList', params: [['head', 'ListNode']], ret: 'ListNode' },
  tests: [
    { args: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
    { args: [[1, 2]], expected: [2, 1] },
    { args: [[]], expected: [] },
  ],
  solutions: {
    python: r`
def reverse_list(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev, head = head, nxt
    return prev`,
    javascript: r`
function reverseList(head) {
  let prev = null;
  while (head) {
    const next = head.next;
    head.next = prev;
    prev = head;
    head = next;
  }
  return prev;
}`,
    java: r`
class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        while (head != null) {
            ListNode next = head.next;
            head.next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }
}`,
    cpp: r`
class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        while (head) {
            ListNode* next = head->next;
            head->next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }
};`,
    csharp: r`
public class Solution {
    public ListNode ReverseList(ListNode head) {
        ListNode prev = null;
        while (head != null) {
            var next = head.next;
            head.next = prev;
            prev = head;
            head = next;
        }
        return prev;
    }
}`,
    go: r`
func reverseList(head *ListNode) *ListNode {
	var prev *ListNode
	for head != nil {
		head.Next, prev, head = prev, head, head.Next
	}
	return prev
}`,
  },
},
{
  id: 'merge-two-lists', title: 'Merge Two Sorted Lists', difficulty: 'Easy', topic: 'Linked List', langs: 'core',
  description: `Merge two sorted linked lists into one sorted list by splicing their nodes together, and return its head.`,
  hints: ['A dummy head node removes the special case for the first node.'],
  approach: `Dummy node + tail pointer; repeatedly attach the smaller head, then append whatever remains. <b>O(n + m) time, O(1) space.</b>`,
  sig: { fn: 'mergeTwoLists', params: [['list1', 'ListNode'], ['list2', 'ListNode']], ret: 'ListNode' },
  tests: [
    { args: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
    { args: [[], []], expected: [] },
    { args: [[], [0]], expected: [0] },
    { args: [[5], [1, 2, 3]], expected: [1, 2, 3, 5] },
  ],
  solutions: {
    python: r`
def merge_two_lists(list1, list2):
    dummy = tail = ListNode()
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next, list1 = list1, list1.next
        else:
            tail.next, list2 = list2, list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next`,
    javascript: r`
function mergeTwoLists(list1, list2) {
  const dummy = new ListNode();
  let tail = dummy;
  while (list1 && list2) {
    if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
    else { tail.next = list2; list2 = list2.next; }
    tail = tail.next;
  }
  tail.next = list1 || list2;
  return dummy.next;
}`,
    java: r`
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
            else { tail.next = list2; list2 = list2.next; }
            tail = tail.next;
        }
        tail.next = list1 != null ? list1 : list2;
        return dummy.next;
    }
}`,
    cpp: r`
class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (list1 && list2) {
            if (list1->val <= list2->val) { tail->next = list1; list1 = list1->next; }
            else { tail->next = list2; list2 = list2->next; }
            tail = tail->next;
        }
        tail->next = list1 ? list1 : list2;
        return dummy.next;
    }
};`,
    csharp: r`
public class Solution {
    public ListNode MergeTwoLists(ListNode list1, ListNode list2) {
        var dummy = new ListNode(0);
        var tail = dummy;
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) { tail.next = list1; list1 = list1.next; }
            else { tail.next = list2; list2 = list2.next; }
            tail = tail.next;
        }
        tail.next = list1 ?? list2;
        return dummy.next;
    }
}`,
    go: r`
func mergeTwoLists(list1 *ListNode, list2 *ListNode) *ListNode {
	dummy := &ListNode{}
	tail := dummy
	for list1 != nil && list2 != nil {
		if list1.Val <= list2.Val {
			tail.Next, list1 = list1, list1.Next
		} else {
			tail.Next, list2 = list2, list2.Next
		}
		tail = tail.Next
	}
	if list1 != nil {
		tail.Next = list1
	} else {
		tail.Next = list2
	}
	return dummy.Next
}`,
  },
},
{
  id: 'remove-nth', title: 'Remove Nth Node From End of List', difficulty: 'Medium', topic: 'Linked List', langs: 'core',
  description: `Remove the <code>n</code>-th node from the end of the list and return its head. Try to do it in one pass.`,
  hints: ['Move a "fast" pointer n steps ahead, then move both pointers until fast reaches the end.', 'Start both pointers at a dummy node so removing the head is not a special case.'],
  approach: `Dummy node; advance <code>fast</code> n+1 steps, then move <code>fast</code> and <code>slow</code> together; <code>slow.next</code> is the node to unlink. <b>O(n) time, O(1) space.</b>`,
  sig: { fn: 'removeNthFromEnd', params: [['head', 'ListNode'], ['n', 'int']], ret: 'ListNode' },
  tests: [
    { args: [[1, 2, 3, 4, 5], 2], expected: [1, 2, 3, 5] },
    { args: [[1], 1], expected: [] },
    { args: [[1, 2], 1], expected: [1] },
    { args: [[1, 2], 2], expected: [2] },
  ],
  solutions: {
    python: r`
def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    fast = slow = dummy
    for _ in range(n + 1):
        fast = fast.next
    while fast:
        fast, slow = fast.next, slow.next
    slow.next = slow.next.next
    return dummy.next`,
    javascript: r`
function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let fast = dummy, slow = dummy;
  for (let i = 0; i <= n; i++) fast = fast.next;
  while (fast) { fast = fast.next; slow = slow.next; }
  slow.next = slow.next.next;
  return dummy.next;
}`,
    java: r`
class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        ListNode dummy = new ListNode(0, head), fast = dummy, slow = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) { fast = fast.next; slow = slow.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}`,
    cpp: r`
class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0);
        dummy.next = head;
        ListNode *fast = &dummy, *slow = &dummy;
        for (int i = 0; i <= n; i++) fast = fast->next;
        while (fast) { fast = fast->next; slow = slow->next; }
        ListNode* gone = slow->next;
        slow->next = gone->next;
        delete gone;
        return dummy.next;
    }
};`,
    csharp: r`
public class Solution {
    public ListNode RemoveNthFromEnd(ListNode head, int n) {
        var dummy = new ListNode(0, head);
        ListNode fast = dummy, slow = dummy;
        for (int i = 0; i <= n; i++) fast = fast.next;
        while (fast != null) { fast = fast.next; slow = slow.next; }
        slow.next = slow.next.next;
        return dummy.next;
    }
}`,
    go: r`
func removeNthFromEnd(head *ListNode, n int) *ListNode {
	dummy := &ListNode{Next: head}
	fast, slow := dummy, dummy
	for i := 0; i <= n; i++ {
		fast = fast.Next
	}
	for fast != nil {
		fast, slow = fast.Next, slow.Next
	}
	slow.Next = slow.Next.Next
	return dummy.Next
}`,
  },
},
{
  id: 'add-two-numbers', title: 'Add Two Numbers', difficulty: 'Medium', topic: 'Linked List', langs: 'core',
  description: `Two non-negative integers are stored as linked lists with their digits in <b>reverse</b> order (ones digit first). Return their sum as a linked list in the same format.`,
  hints: ['Add digit by digit like on paper, carrying into the next node.', 'Keep looping while either list has nodes OR there is a carry.'],
  approach: `Walk both lists with a <code>carry</code>; each step appends <code>(a + b + carry) % 10</code>. <b>O(max(n, m)) time.</b>`,
  sig: { fn: 'addTwoNumbers', params: [['l1', 'ListNode'], ['l2', 'ListNode']], ret: 'ListNode' },
  tests: [
    { args: [[2, 4, 3], [5, 6, 4]], expected: [7, 0, 8] },
    { args: [[0], [0]], expected: [0] },
    { args: [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], expected: [8, 9, 9, 9, 0, 0, 0, 1] },
  ],
  solutions: {
    python: r`
def add_two_numbers(l1, l2):
    dummy = tail = ListNode()
    carry = 0
    while l1 or l2 or carry:
        total = carry + (l1.val if l1 else 0) + (l2.val if l2 else 0)
        carry, digit = divmod(total, 10)
        tail.next = ListNode(digit)
        tail = tail.next
        l1 = l1.next if l1 else None
        l2 = l2.next if l2 else None
    return dummy.next`,
    javascript: r`
function addTwoNumbers(l1, l2) {
  const dummy = new ListNode();
  let tail = dummy, carry = 0;
  while (l1 || l2 || carry) {
    const total = carry + (l1 ? l1.val : 0) + (l2 ? l2.val : 0);
    carry = Math.floor(total / 10);
    tail = tail.next = new ListNode(total % 10);
    l1 = l1 && l1.next;
    l2 = l2 && l2.next;
  }
  return dummy.next;
}`,
    java: r`
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        ListNode dummy = new ListNode(0), tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int total = carry + (l1 != null ? l1.val : 0) + (l2 != null ? l2.val : 0);
            carry = total / 10;
            tail = tail.next = new ListNode(total % 10);
            if (l1 != null) l1 = l1.next;
            if (l2 != null) l2 = l2.next;
        }
        return dummy.next;
    }
}`,
    cpp: r`
class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        ListNode dummy(0);
        ListNode* tail = &dummy;
        int carry = 0;
        while (l1 || l2 || carry) {
            int total = carry + (l1 ? l1->val : 0) + (l2 ? l2->val : 0);
            carry = total / 10;
            tail = tail->next = new ListNode(total % 10);
            if (l1) l1 = l1->next;
            if (l2) l2 = l2->next;
        }
        return dummy.next;
    }
};`,
    csharp: r`
public class Solution {
    public ListNode AddTwoNumbers(ListNode l1, ListNode l2) {
        var dummy = new ListNode(0);
        var tail = dummy;
        int carry = 0;
        while (l1 != null || l2 != null || carry != 0) {
            int total = carry + (l1?.val ?? 0) + (l2?.val ?? 0);
            carry = total / 10;
            tail = tail.next = new ListNode(total % 10);
            l1 = l1?.next;
            l2 = l2?.next;
        }
        return dummy.next;
    }
}`,
    go: r`
func addTwoNumbers(l1 *ListNode, l2 *ListNode) *ListNode {
	dummy := &ListNode{}
	tail, carry := dummy, 0
	for l1 != nil || l2 != nil || carry != 0 {
		total := carry
		if l1 != nil {
			total += l1.Val
			l1 = l1.Next
		}
		if l2 != nil {
			total += l2.Val
			l2 = l2.Next
		}
		carry = total / 10
		tail.Next = &ListNode{Val: total % 10}
		tail = tail.Next
	}
	return dummy.Next
}`,
  },
},
{
  id: 'lru-cache', title: 'LRU Cache', difficulty: 'Medium', topic: 'Design', langs: 'core',
  description: `Design a Least-Recently-Used cache with a fixed <code>capacity</code>. <code>get(key)</code> returns the value or -1; <code>put(key, value)</code> inserts/updates and, when over capacity, evicts the least recently used key. Both must be O(1).`,
  hints: ['A hash map gives O(1) lookup; you also need O(1) "move to most recent" and "remove oldest".', 'A doubly linked list ordered by recency does both. Many languages ship an ordered map that does it for you — know both versions.'],
  approach: `Hash map <code>key → list node</code> + doubly linked list in recency order. <code>get</code> moves the node to the front; <code>put</code> inserts at the front and evicts from the back. <b>O(1) per operation.</b>`,
  design: { cls: 'LRUCache', ctor: [['capacity', 'int']], methods: [['get', [['key', 'int']], 'int'], ['put', [['key', 'int'], ['value', 'int']], 'void']] },
  tests: [
    { ops: ['LRUCache', 'put', 'put', 'get', 'put', 'get', 'put', 'get', 'get', 'get'], args: [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]], expected: [null, null, null, 1, null, -1, null, -1, 3, 4] },
    { ops: ['LRUCache', 'put', 'put', 'put', 'get', 'get'], args: [[1], [1, 1], [1, 2], [2, 3], [1], [2]], expected: [null, null, null, null, -1, 3] },
  ],
  solutions: {
    python: r`
class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)`,
    javascript: r`
// A JS Map iterates in insertion order, so delete + set moves a key to the "most recent" end.
class LRUCache {
  constructor(capacity) { this.capacity = capacity; this.map = new Map(); }
  get(key) {
    if (!this.map.has(key)) return -1;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  put(key, value) {
    this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
  }
}`,
    java: r`
class LRUCache {
    private final int capacity;
    private final LinkedHashMap<Integer, Integer> map;

    public LRUCache(int capacity) {
        this.capacity = capacity;
        // accessOrder = true keeps entries ordered by recency; removeEldestEntry does the eviction.
        this.map = new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
                return size() > LRUCache.this.capacity;
            }
        };
    }

    public int get(int key) { return map.getOrDefault(key, -1); }

    public void put(int key, int value) { map.put(key, value); }
}`,
    cpp: r`
class LRUCache {
    int cap;
    list<pair<int, int>> items;  // front = most recently used
    unordered_map<int, list<pair<int, int>>::iterator> pos;
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        auto it = pos.find(key);
        if (it == pos.end()) return -1;
        items.splice(items.begin(), items, it->second);
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = pos.find(key);
        if (it != pos.end()) {
            it->second->second = value;
            items.splice(items.begin(), items, it->second);
            return;
        }
        items.emplace_front(key, value);
        pos[key] = items.begin();
        if ((int)items.size() > cap) {
            pos.erase(items.back().first);
            items.pop_back();
        }
    }
};`,
    csharp: r`
public class LRUCache {
    private readonly int capacity;
    private readonly Dictionary<int, LinkedListNode<(int Key, int Val)>> map = new();
    private readonly LinkedList<(int Key, int Val)> order = new();

    public LRUCache(int capacity) { this.capacity = capacity; }

    public int Get(int key) {
        if (!map.TryGetValue(key, out var node)) return -1;
        order.Remove(node);
        order.AddFirst(node);
        return node.Value.Val;
    }

    public void Put(int key, int value) {
        if (map.TryGetValue(key, out var node)) order.Remove(node);
        map[key] = order.AddFirst((key, value));
        if (map.Count > capacity) {
            map.Remove(order.Last.Value.Key);
            order.RemoveLast();
        }
    }
}`,
    go: r`
import "container/list"

type entry struct{ key, val int }

type LRUCache struct {
	cap   int
	order *list.List
	items map[int]*list.Element
}

func Constructor(capacity int) LRUCache {
	return LRUCache{cap: capacity, order: list.New(), items: map[int]*list.Element{}}
}

func (this *LRUCache) Get(key int) int {
	if el, ok := this.items[key]; ok {
		this.order.MoveToFront(el)
		return el.Value.(*entry).val
	}
	return -1
}

func (this *LRUCache) Put(key int, value int) {
	if el, ok := this.items[key]; ok {
		el.Value.(*entry).val = value
		this.order.MoveToFront(el)
		return
	}
	this.items[key] = this.order.PushFront(&entry{key, value})
	if this.order.Len() > this.cap {
		last := this.order.Back()
		this.order.Remove(last)
		delete(this.items, last.Value.(*entry).key)
	}
}`,
  },
},
{
  id: 'merge-k-lists', title: 'Merge k Sorted Lists', difficulty: 'Hard', topic: 'Heap / Priority Queue', langs: 'core',
  description: `Merge <code>k</code> sorted linked lists into one sorted list and return its head.`,
  hints: ['At every step you need the smallest head among k lists — a min-heap gives it in O(log k).', 'Alternative: merge the lists pairwise (divide and conquer), also O(N log k).'],
  approach: `Min-heap of the current heads; pop the smallest, append it, push its successor. <b>O(N log k) time</b> for N total nodes. Languages without a built-in heap can merge pairwise instead.`,
  sig: { fn: 'mergeKLists', params: [['lists', 'ListNode[]']], ret: 'ListNode' },
  tests: [
    { args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6] },
    { args: [[]], expected: [] },
    { args: [[[]]], expected: [] },
    { args: [[[2], [], [1]]], expected: [1, 2] },
  ],
  solutions: {
    python: r`
def merge_k_lists(lists):
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)   # i breaks ties so nodes are never compared
        tail.next = node
        tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
    javascript: r`
// JavaScript has no built-in heap, so merge pairwise (divide and conquer): also O(N log k).
function mergeKLists(lists) {
  const merge = (a, b) => {
    const dummy = new ListNode();
    let t = dummy;
    while (a && b) {
      if (a.val <= b.val) { t.next = a; a = a.next; } else { t.next = b; b = b.next; }
      t = t.next;
    }
    t.next = a || b;
    return dummy.next;
  };
  if (!lists.length) return null;
  while (lists.length > 1) {
    const next = [];
    for (let i = 0; i < lists.length; i += 2) next.push(i + 1 < lists.length ? merge(lists[i], lists[i + 1]) : lists[i]);
    lists = next;
  }
  return lists[0];
}`,
    java: r`
class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> heap = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode l : lists) if (l != null) heap.add(l);
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!heap.isEmpty()) {
            ListNode node = heap.poll();
            tail = tail.next = node;
            if (node.next != null) heap.add(node.next);
        }
        return dummy.next;
    }
}`,
    cpp: r`
class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
        priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> heap(cmp);
        for (ListNode* l : lists) if (l) heap.push(l);
        ListNode dummy(0);
        ListNode* tail = &dummy;
        while (!heap.empty()) {
            ListNode* node = heap.top();
            heap.pop();
            tail = tail->next = node;
            if (node->next) heap.push(node->next);
        }
        return dummy.next;
    }
};`,
    csharp: r`
public class Solution {
    public ListNode MergeKLists(ListNode[] lists) {
        var heap = new PriorityQueue<ListNode, int>();
        foreach (var l in lists) if (l != null) heap.Enqueue(l, l.val);
        var dummy = new ListNode(0);
        var tail = dummy;
        while (heap.TryDequeue(out var node, out _)) {
            tail = tail.next = node;
            if (node.next != null) heap.Enqueue(node.next, node.next.val);
        }
        return dummy.next;
    }
}`,
    go: r`
// Pairwise merging avoids implementing container/heap's interface; still O(N log k).
func mergeKLists(lists []*ListNode) *ListNode {
	if len(lists) == 0 {
		return nil
	}
	merge := func(a, b *ListNode) *ListNode {
		dummy := &ListNode{}
		t := dummy
		for a != nil && b != nil {
			if a.Val <= b.Val {
				t.Next, a = a, a.Next
			} else {
				t.Next, b = b, b.Next
			}
			t = t.Next
		}
		if a != nil {
			t.Next = a
		} else {
			t.Next = b
		}
		return dummy.Next
	}
	for len(lists) > 1 {
		next := []*ListNode{}
		for i := 0; i < len(lists); i += 2 {
			if i+1 < len(lists) {
				next = append(next, merge(lists[i], lists[i+1]))
			} else {
				next = append(next, lists[i])
			}
		}
		lists = next
	}
	return lists[0]
}`,
  },
},
{
  id: 'invert-tree', title: 'Invert Binary Tree', difficulty: 'Easy', topic: 'Trees', langs: 'core',
  description: `Mirror a binary tree (swap every node's left and right children) and return its root. Trees are shown in level order with <code>null</code> for gaps.`,
  hints: ['Swap the children of the root, then invert each subtree.'],
  approach: `Recursive DFS: swap <code>left</code>/<code>right</code>, recurse on both. <b>O(n) time, O(h) space.</b>`,
  sig: { fn: 'invertTree', params: [['root', 'TreeNode']], ret: 'TreeNode' },
  tests: [
    { args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
    { args: [[2, 1, 3]], expected: [2, 3, 1] },
    { args: [[]], expected: [] },
  ],
  solutions: {
    python: r`
def invert_tree(root):
    if root:
        root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root`,
    javascript: r`
function invertTree(root) {
  if (root) [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}`,
    java: r`
class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode left = invertTree(root.left);
        root.left = invertTree(root.right);
        root.right = left;
        return root;
    }
}`,
    cpp: r`
class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (!root) return nullptr;
        swap(root->left, root->right);
        invertTree(root->left);
        invertTree(root->right);
        return root;
    }
};`,
    csharp: r`
public class Solution {
    public TreeNode InvertTree(TreeNode root) {
        if (root == null) return null;
        (root.left, root.right) = (InvertTree(root.right), InvertTree(root.left));
        return root;
    }
}`,
    go: r`
func invertTree(root *TreeNode) *TreeNode {
	if root != nil {
		root.Left, root.Right = invertTree(root.Right), invertTree(root.Left)
	}
	return root
}`,
  },
},
{
  id: 'max-depth', title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', topic: 'Trees', langs: 'core',
  description: `Return the number of nodes along the longest path from the root down to the farthest leaf.`,
  hints: ['depth(node) = 1 + max(depth(left), depth(right)).'],
  approach: `Recursive DFS (or BFS counting levels). <b>O(n) time, O(h) space.</b>`,
  sig: { fn: 'maxDepth', params: [['root', 'TreeNode']], ret: 'int' },
  tests: [
    { args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
    { args: [[1, null, 2]], expected: 2 },
    { args: [[]], expected: 0 },
  ],
  solutions: {
    python: r`
def max_depth(root):
    return 1 + max(max_depth(root.left), max_depth(root.right)) if root else 0`,
    javascript: r`
function maxDepth(root) {
  return root ? 1 + Math.max(maxDepth(root.left), maxDepth(root.right)) : 0;
}`,
    java: r`
class Solution {
    public int maxDepth(TreeNode root) {
        return root == null ? 0 : 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}`,
    cpp: r`
class Solution {
public:
    int maxDepth(TreeNode* root) {
        return root ? 1 + max(maxDepth(root->left), maxDepth(root->right)) : 0;
    }
};`,
    csharp: r`
public class Solution {
    public int MaxDepth(TreeNode root) =>
        root == null ? 0 : 1 + Math.Max(MaxDepth(root.left), MaxDepth(root.right));
}`,
    go: r`
func maxDepth(root *TreeNode) int {
	if root == nil {
		return 0
	}
	return 1 + max(maxDepth(root.Left), maxDepth(root.Right))
}`,
  },
},
{
  id: 'same-tree', title: 'Same Tree', difficulty: 'Easy', topic: 'Trees', langs: 'core',
  description: `Return whether two binary trees are structurally identical with equal node values.`,
  hints: ['Both null → same. One null → different. Otherwise compare values and recurse.'],
  approach: `Simultaneous DFS comparing node by node. <b>O(n) time, O(h) space.</b>`,
  sig: { fn: 'isSameTree', params: [['p', 'TreeNode'], ['q', 'TreeNode']], ret: 'bool' },
  tests: [
    { args: [[1, 2, 3], [1, 2, 3]], expected: true },
    { args: [[1, 2], [1, null, 2]], expected: false },
    { args: [[1, 2, 1], [1, 1, 2]], expected: false },
    { args: [[], []], expected: true },
  ],
  solutions: {
    python: r`
def is_same_tree(p, q):
    if not p or not q:
        return p is q
    return p.val == q.val and is_same_tree(p.left, q.left) and is_same_tree(p.right, q.right)`,
    javascript: r`
function isSameTree(p, q) {
  if (!p || !q) return p === q;
  return p.val === q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`,
    java: r`
class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null || q == null) return p == q;
        return p.val == q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`,
    cpp: r`
class Solution {
public:
    bool isSameTree(TreeNode* p, TreeNode* q) {
        if (!p || !q) return p == q;
        return p->val == q->val && isSameTree(p->left, q->left) && isSameTree(p->right, q->right);
    }
};`,
    csharp: r`
public class Solution {
    public bool IsSameTree(TreeNode p, TreeNode q) {
        if (p == null || q == null) return p == q;
        return p.val == q.val && IsSameTree(p.left, q.left) && IsSameTree(p.right, q.right);
    }
}`,
    go: r`
func isSameTree(p *TreeNode, q *TreeNode) bool {
	if p == nil || q == nil {
		return p == q
	}
	return p.Val == q.Val && isSameTree(p.Left, q.Left) && isSameTree(p.Right, q.Right)
}`,
  },
},
{
  id: 'level-order', title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', topic: 'Trees', langs: 'core',
  description: `Return the values of a binary tree level by level, left to right, as a list of lists.`,
  hints: ['Breadth-first search with a queue.', 'Process the queue one level at a time: record its current size before looping.'],
  approach: `BFS; for each level, pop exactly <code>queue.size()</code> nodes and collect their values. <b>O(n) time, O(n) space.</b>`,
  sig: { fn: 'levelOrder', params: [['root', 'TreeNode']], ret: 'intLists' },
  tests: [
    { args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
    { args: [[1]], expected: [[1]] },
    { args: [[]], expected: [] },
  ],
  solutions: {
    python: r`
def level_order(root):
    out, queue = [], deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            queue.extend(c for c in (node.left, node.right) if c)
        out.append(level)
    return out`,
    javascript: r`
function levelOrder(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level.map(n => n.val));
    level = level.flatMap(n => [n.left, n.right]).filter(Boolean);
  }
  return out;
}`,
    java: r`
class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> out = new ArrayList<>();
        Deque<TreeNode> queue = new ArrayDeque<>();
        if (root != null) queue.add(root);
        while (!queue.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int i = queue.size(); i > 0; i--) {
                TreeNode node = queue.poll();
                level.add(node.val);
                if (node.left != null) queue.add(node.left);
                if (node.right != null) queue.add(node.right);
            }
            out.add(level);
        }
        return out;
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        vector<vector<int>> out;
        queue<TreeNode*> q;
        if (root) q.push(root);
        while (!q.empty()) {
            vector<int> level;
            for (int i = q.size(); i > 0; i--) {
                TreeNode* node = q.front();
                q.pop();
                level.push_back(node->val);
                if (node->left) q.push(node->left);
                if (node->right) q.push(node->right);
            }
            out.push_back(level);
        }
        return out;
    }
};`,
    csharp: r`
public class Solution {
    public IList<IList<int>> LevelOrder(TreeNode root) {
        var output = new List<IList<int>>();
        var queue = new Queue<TreeNode>();
        if (root != null) queue.Enqueue(root);
        while (queue.Count > 0) {
            var level = new List<int>();
            for (int i = queue.Count; i > 0; i--) {
                var node = queue.Dequeue();
                level.Add(node.val);
                if (node.left != null) queue.Enqueue(node.left);
                if (node.right != null) queue.Enqueue(node.right);
            }
            output.Add(level);
        }
        return output;
    }
}`,
    go: r`
func levelOrder(root *TreeNode) [][]int {
	out := [][]int{}
	level := []*TreeNode{}
	if root != nil {
		level = append(level, root)
	}
	for len(level) > 0 {
		vals, next := []int{}, []*TreeNode{}
		for _, n := range level {
			vals = append(vals, n.Val)
			if n.Left != nil {
				next = append(next, n.Left)
			}
			if n.Right != nil {
				next = append(next, n.Right)
			}
		}
		out = append(out, vals)
		level = next
	}
	return out
}`,
  },
},
{
  id: 'validate-bst', title: 'Validate Binary Search Tree', difficulty: 'Medium', topic: 'Trees', langs: 'core',
  description: `Return whether a binary tree is a valid BST: every node's left subtree holds only smaller values and its right subtree only larger values (strictly).`,
  hints: ['Checking only a node against its direct children is not enough — the whole subtree must fit.', 'Pass down an allowed (low, high) range; or check that an in-order traversal is strictly increasing.'],
  approach: `DFS carrying exclusive bounds <code>(low, high)</code>; going left tightens <code>high</code>, going right tightens <code>low</code>. <b>O(n) time, O(h) space.</b>`,
  sig: { fn: 'isValidBST', params: [['root', 'TreeNode']], ret: 'bool' },
  tests: [
    { args: [[2, 1, 3]], expected: true },
    { args: [[5, 1, 4, null, null, 3, 6]], expected: false },
    { args: [[5, 4, 6, null, null, 3, 7]], expected: false },
    { args: [[2, 2, 2]], expected: false },
    { args: [[]], expected: true },
  ],
  solutions: {
    python: r`
def is_valid_bst(root, low=float('-inf'), high=float('inf')):
    if not root:
        return True
    if not low < root.val < high:
        return False
    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)`,
    javascript: r`
function isValidBST(root, low = -Infinity, high = Infinity) {
  if (!root) return true;
  if (root.val <= low || root.val >= high) return false;
  return isValidBST(root.left, low, root.val) && isValidBST(root.right, root.val, high);
}`,
    java: r`
class Solution {
    public boolean isValidBST(TreeNode root) { return valid(root, null, null); }

    private boolean valid(TreeNode n, Integer low, Integer high) {
        if (n == null) return true;
        if ((low != null && n.val <= low) || (high != null && n.val >= high)) return false;
        return valid(n.left, low, n.val) && valid(n.right, n.val, high);
    }
}`,
    cpp: r`
class Solution {
    bool valid(TreeNode* n, long long low, long long high) {
        if (!n) return true;
        if (n->val <= low || n->val >= high) return false;
        return valid(n->left, low, n->val) && valid(n->right, n->val, high);
    }
public:
    bool isValidBST(TreeNode* root) { return valid(root, LLONG_MIN, LLONG_MAX); }
};`,
    csharp: r`
public class Solution {
    public bool IsValidBST(TreeNode root) => Valid(root, long.MinValue, long.MaxValue);

    private bool Valid(TreeNode n, long low, long high) {
        if (n == null) return true;
        if (n.val <= low || n.val >= high) return false;
        return Valid(n.left, low, n.val) && Valid(n.right, n.val, high);
    }
}`,
    go: r`
import "math"

func isValidBST(root *TreeNode) bool {
	var valid func(n *TreeNode, low, high int) bool
	valid = func(n *TreeNode, low, high int) bool {
		if n == nil {
			return true
		}
		if n.Val <= low || n.Val >= high {
			return false
		}
		return valid(n.Left, low, n.Val) && valid(n.Right, n.Val, high)
	}
	return valid(root, math.MinInt, math.MaxInt)
}`,
  },
},
{
  id: 'kth-smallest-bst', title: 'Kth Smallest Element in a BST', difficulty: 'Medium', topic: 'Trees', langs: 'core',
  description: `Return the <code>k</code>-th smallest value (1-indexed) in a binary search tree.`,
  hints: ['An in-order traversal of a BST visits values in sorted order.', 'Do it iteratively with an explicit stack and stop at the k-th node.'],
  approach: `Iterative in-order traversal with a stack; count visited nodes and return at <code>k</code>. <b>O(h + k) time, O(h) space.</b>`,
  sig: { fn: 'kthSmallest', params: [['root', 'TreeNode'], ['k', 'int']], ret: 'int' },
  tests: [
    { args: [[3, 1, 4, null, 2], 1], expected: 1 },
    { args: [[5, 3, 6, 2, 4, null, null, 1], 3], expected: 3 },
    { args: [[5, 3, 6, 2, 4, null, null, 1], 6], expected: 6 },
  ],
  solutions: {
    python: r`
def kth_smallest(root, k):
    stack, node = [], root
    while True:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right`,
    javascript: r`
function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (true) {
    while (node) { stack.push(node); node = node.left; }
    node = stack.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
}`,
    java: r`
class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> stack = new ArrayDeque<>();
        TreeNode node = root;
        while (true) {
            while (node != null) { stack.push(node); node = node.left; }
            node = stack.pop();
            if (--k == 0) return node.val;
            node = node.right;
        }
    }
}`,
    cpp: r`
class Solution {
public:
    int kthSmallest(TreeNode* root, int k) {
        vector<TreeNode*> stack;
        TreeNode* node = root;
        while (true) {
            while (node) { stack.push_back(node); node = node->left; }
            node = stack.back();
            stack.pop_back();
            if (--k == 0) return node->val;
            node = node->right;
        }
    }
};`,
    csharp: r`
public class Solution {
    public int KthSmallest(TreeNode root, int k) {
        var stack = new Stack<TreeNode>();
        var node = root;
        while (true) {
            while (node != null) { stack.Push(node); node = node.left; }
            node = stack.Pop();
            if (--k == 0) return node.val;
            node = node.right;
        }
    }
}`,
    go: r`
func kthSmallest(root *TreeNode, k int) int {
	stack := []*TreeNode{}
	node := root
	for {
		for node != nil {
			stack = append(stack, node)
			node = node.Left
		}
		node = stack[len(stack)-1]
		stack = stack[:len(stack)-1]
		k--
		if k == 0 {
			return node.Val
		}
		node = node.Right
	}
}`,
  },
},
{
  id: 'trie', title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', topic: 'Design', langs: 'core',
  description: `Implement a trie with <code>insert(word)</code>, <code>search(word)</code> (exact match) and <code>startsWith(prefix)</code>. Words use lowercase a–z.`,
  hints: ['Each node holds up to 26 children and a flag marking the end of a word.', 'search and startsWith walk the same path; they differ only in whether the end flag must be set.'],
  approach: `Tree of nodes with a child map/array and an <code>isEnd</code> flag. Every operation is <b>O(L)</b> for a word of length L.`,
  design: { cls: 'Trie', ctor: [], methods: [['insert', [['word', 'string']], 'void'], ['search', [['word', 'string']], 'bool'], ['startsWith', [['prefix', 'string']], 'bool']] },
  tests: [
    { ops: ['Trie', 'insert', 'search', 'search', 'startsWith', 'insert', 'search'], args: [[], ['apple'], ['apple'], ['app'], ['app'], ['app'], ['app']], expected: [null, null, true, false, true, null, true] },
    { ops: ['Trie', 'insert', 'startsWith', 'search', 'startsWith'], args: [[], ['cat'], ['dog'], ['ca'], ['cat']], expected: [null, null, false, false, true] },
  ],
  solutions: {
    python: r`
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word):
        node = self.root
        for c in word:
            node = node.setdefault(c, {})
        node['$'] = True  # end-of-word marker

    def _find(self, s):
        node = self.root
        for c in s:
            if c not in node:
                return None
            node = node[c]
        return node

    def search(self, word):
        node = self._find(word)
        return node is not None and '$' in node

    def starts_with(self, prefix):
        return self._find(prefix) is not None`,
    javascript: r`
class Trie {
  constructor() { this.root = {}; }
  insert(word) {
    let node = this.root;
    for (const c of word) node = node[c] || (node[c] = {});
    node.end = true;
  }
  find(s) {
    let node = this.root;
    for (const c of s) { node = node[c]; if (!node) return null; }
    return node;
  }
  search(word) { const n = this.find(word); return !!(n && n.end); }
  startsWith(prefix) { return this.find(prefix) !== null; }
}`,
    java: r`
class Trie {
    private final Trie[] children = new Trie[26];
    private boolean end;

    public Trie() {}

    public void insert(String word) {
        Trie node = this;
        for (char c : word.toCharArray()) {
            if (node.children[c - 'a'] == null) node.children[c - 'a'] = new Trie();
            node = node.children[c - 'a'];
        }
        node.end = true;
    }

    private Trie find(String s) {
        Trie node = this;
        for (char c : s.toCharArray()) {
            node = node.children[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }

    public boolean search(String word) { Trie n = find(word); return n != null && n.end; }

    public boolean startsWith(String prefix) { return find(prefix) != null; }
}`,
    cpp: r`
class Trie {
    array<unique_ptr<Trie>, 26> children;
    bool end = false;

    Trie* find(const string& s) {
        Trie* node = this;
        for (char c : s) {
            node = node->children[c - 'a'].get();
            if (!node) return nullptr;
        }
        return node;
    }
public:
    Trie() {}

    void insert(string word) {
        Trie* node = this;
        for (char c : word) {
            auto& child = node->children[c - 'a'];
            if (!child) child = make_unique<Trie>();
            node = child.get();
        }
        node->end = true;
    }

    bool search(string word) { Trie* n = find(word); return n && n->end; }

    bool startsWith(string prefix) { return find(prefix) != nullptr; }
};`,
    csharp: r`
public class Trie {
    private readonly Trie[] children = new Trie[26];
    private bool end;

    public Trie() {}

    public void Insert(string word) {
        var node = this;
        foreach (var c in word) node = node.children[c - 'a'] ??= new Trie();
        node.end = true;
    }

    private Trie Find(string s) {
        var node = this;
        foreach (var c in s) {
            node = node.children[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }

    public bool Search(string word) => Find(word)?.end == true;

    public bool StartsWith(string prefix) => Find(prefix) != null;
}`,
    go: r`
type Trie struct {
	children [26]*Trie
	end      bool
}

func Constructor() Trie {
	return Trie{}
}

func (this *Trie) Insert(word string) {
	node := this
	for i := 0; i < len(word); i++ {
		c := word[i] - 'a'
		if node.children[c] == nil {
			node.children[c] = &Trie{}
		}
		node = node.children[c]
	}
	node.end = true
}

func (this *Trie) find(s string) *Trie {
	node := this
	for i := 0; i < len(s) && node != nil; i++ {
		node = node.children[s[i]-'a']
	}
	return node
}

func (this *Trie) Search(word string) bool {
	n := this.find(word)
	return n != nil && n.end
}

func (this *Trie) StartsWith(prefix string) bool {
	return this.find(prefix) != nil
}`,
  },
},
{
  id: 'kth-largest', title: 'Kth Largest Element in an Array', difficulty: 'Medium', topic: 'Heap / Priority Queue', langs: 'core',
  description: `Return the <code>k</code>-th largest element of <code>nums</code> (in sorted order, not the k-th distinct). Can you beat sorting?`,
  hints: ['Keep a min-heap of the k largest values seen so far; its top is the answer.', 'Quickselect finds it in average O(n).'],
  approach: `Min-heap of size k: <b>O(n log k)</b>. Quickselect (partition around a random pivot, recurse into one side): <b>O(n) average</b>, O(n²) worst case.`,
  sig: { fn: 'findKthLargest', params: [['nums', 'int[]'], ['k', 'int']], ret: 'int' },
  tests: [
    { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
    { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
    { args: [[1], 1], expected: 1 },
    { args: [[7, 7, 7], 2], expected: 7 },
  ],
  solutions: {
    python: r`
def find_kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    javascript: r`
// Quickselect with a random pivot (JavaScript has no built-in heap).
function findKthLargest(nums, k) {
  const target = nums.length - k;
  let lo = 0, hi = nums.length - 1;
  while (true) {
    const r = lo + Math.floor(Math.random() * (hi - lo + 1));
    [nums[r], nums[hi]] = [nums[hi], nums[r]];
    let p = lo;
    for (let i = lo; i < hi; i++) {
      if (nums[i] < nums[hi]) { [nums[i], nums[p]] = [nums[p], nums[i]]; p++; }
    }
    [nums[p], nums[hi]] = [nums[hi], nums[p]];
    if (p === target) return nums[p];
    if (p < target) lo = p + 1; else hi = p - 1;
  }
}`,
    java: r`
class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : nums) {
            heap.add(x);
            if (heap.size() > k) heap.poll();
        }
        return heap.peek();
    }
}`,
    cpp: r`
class Solution {
public:
    int findKthLargest(vector<int>& nums, int k) {
        priority_queue<int, vector<int>, greater<int>> heap;
        for (int x : nums) {
            heap.push(x);
            if ((int)heap.size() > k) heap.pop();
        }
        return heap.top();
    }
};`,
    csharp: r`
public class Solution {
    public int FindKthLargest(int[] nums, int k) {
        var heap = new PriorityQueue<int, int>();
        foreach (var x in nums) {
            heap.Enqueue(x, x);
            if (heap.Count > k) heap.Dequeue();
        }
        return heap.Peek();
    }
}`,
    go: r`
import "sort"

// Simple O(n log n) version; implement container/heap or quickselect to beat it.
func findKthLargest(nums []int, k int) int {
	sort.Sort(sort.Reverse(sort.IntSlice(nums)))
	return nums[k-1]
}`,
  },
},
{
  id: 'k-closest', title: 'K Closest Points to Origin', difficulty: 'Medium', topic: 'Heap / Priority Queue', langs: 'core', compare: 'unordered',
  description: `Given points <code>[x, y]</code>, return the <code>k</code> closest to the origin (Euclidean distance), in any order. The answer is unique.`,
  hints: ['Compare squared distances — no square root needed.', 'A max-heap of size k keeps the k closest seen so far: O(n log k).'],
  approach: `Max-heap of size k keyed by <code>x² + y²</code> (or sort: O(n log n); or quickselect: O(n) average).`,
  sig: { fn: 'kClosest', params: [['points', 'int[][]'], ['k', 'int']], ret: 'int[][]' },
  tests: [
    { args: [[[1, 3], [-2, 2]], 1], expected: [[-2, 2]] },
    { args: [[[3, 3], [5, -1], [-2, 4]], 2], expected: [[3, 3], [-2, 4]] },
    { args: [[[0, 1], [1, 0]], 2], expected: [[0, 1], [1, 0]] },
  ],
  solutions: {
    python: r`
def k_closest(points, k):
    return heapq.nsmallest(k, points, key=lambda p: p[0] * p[0] + p[1] * p[1])`,
    javascript: r`
function kClosest(points, k) {
  const d = p => p[0] * p[0] + p[1] * p[1];
  return [...points].sort((a, b) => d(a) - d(b)).slice(0, k);
}`,
    java: r`
class Solution {
    public int[][] kClosest(int[][] points, int k) {
        // max-heap by distance; evict the farthest when it grows past k
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(b[0] * b[0] + b[1] * b[1], a[0] * a[0] + a[1] * a[1]));
        for (int[] p : points) {
            heap.add(p);
            if (heap.size() > k) heap.poll();
        }
        return heap.toArray(new int[0][]);
    }
}`,
    cpp: r`
class Solution {
public:
    vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
        auto d = [](const vector<int>& p) { return p[0] * p[0] + p[1] * p[1]; };
        partial_sort(points.begin(), points.begin() + k, points.end(),
                     [&](const vector<int>& a, const vector<int>& b) { return d(a) < d(b); });
        return vector<vector<int>>(points.begin(), points.begin() + k);
    }
};`,
    csharp: r`
public class Solution {
    public int[][] KClosest(int[][] points, int k) =>
        points.OrderBy(p => p[0] * p[0] + p[1] * p[1]).Take(k).ToArray();
}`,
    go: r`
import "sort"

func kClosest(points [][]int, k int) [][]int {
	d := func(p []int) int { return p[0]*p[0] + p[1]*p[1] }
	sort.Slice(points, func(i, j int) bool { return d(points[i]) < d(points[j]) })
	return points[:k]
}`,
  },
},
{
  id: 'meeting-rooms-ii', title: 'Meeting Rooms II', difficulty: 'Medium', topic: 'Intervals', langs: 'core',
  description: `Given meeting time intervals <code>[start, end]</code>, return the minimum number of conference rooms required. A meeting ending at t frees its room for one starting at t.`,
  hints: ['Rooms needed = the maximum number of meetings overlapping at any moment.', 'Sort start times and end times separately and sweep with two pointers.'],
  approach: `Sort starts and ends; for each start, if it is ≥ the earliest unfinished end, reuse that room (advance the end pointer), otherwise open a new room. <b>O(n log n) time.</b> (A min-heap of end times works too.)`,
  sig: { fn: 'minMeetingRooms', params: [['intervals', 'int[][]']], ret: 'int' },
  tests: [
    { args: [[[0, 30], [5, 10], [15, 20]]], expected: 2 },
    { args: [[[7, 10], [2, 4]]], expected: 1 },
    { args: [[[1, 5], [5, 10]]], expected: 1 },
    { args: [[[1, 10], [2, 7], [3, 19], [8, 12], [10, 20], [11, 30]]], expected: 4 },
  ],
  solutions: {
    python: r`
def min_meeting_rooms(intervals):
    starts = sorted(s for s, _ in intervals)
    ends = sorted(e for _, e in intervals)
    rooms = e = 0
    for s in starts:
        if s >= ends[e]:
            e += 1          # a meeting finished: reuse its room
        else:
            rooms += 1
    return rooms`,
    javascript: r`
function minMeetingRooms(intervals) {
  const starts = intervals.map(i => i[0]).sort((a, b) => a - b);
  const ends = intervals.map(i => i[1]).sort((a, b) => a - b);
  let rooms = 0, e = 0;
  for (const s of starts) {
    if (s >= ends[e]) e++; else rooms++;
  }
  return rooms;
}`,
    java: r`
class Solution {
    public int minMeetingRooms(int[][] intervals) {
        int n = intervals.length;
        int[] starts = new int[n], ends = new int[n];
        for (int i = 0; i < n; i++) { starts[i] = intervals[i][0]; ends[i] = intervals[i][1]; }
        Arrays.sort(starts);
        Arrays.sort(ends);
        int rooms = 0, e = 0;
        for (int s : starts) {
            if (s >= ends[e]) e++; else rooms++;
        }
        return rooms;
    }
}`,
    cpp: r`
class Solution {
public:
    int minMeetingRooms(vector<vector<int>>& intervals) {
        vector<int> starts, ends;
        for (auto& iv : intervals) { starts.push_back(iv[0]); ends.push_back(iv[1]); }
        sort(starts.begin(), starts.end());
        sort(ends.begin(), ends.end());
        int rooms = 0, e = 0;
        for (int s : starts) {
            if (s >= ends[e]) e++; else rooms++;
        }
        return rooms;
    }
};`,
    csharp: r`
public class Solution {
    public int MinMeetingRooms(int[][] intervals) {
        var starts = intervals.Select(i => i[0]).OrderBy(x => x).ToArray();
        var ends = intervals.Select(i => i[1]).OrderBy(x => x).ToArray();
        int rooms = 0, e = 0;
        foreach (var s in starts) {
            if (s >= ends[e]) e++; else rooms++;
        }
        return rooms;
    }
}`,
    go: r`
import "sort"

func minMeetingRooms(intervals [][]int) int {
	starts, ends := []int{}, []int{}
	for _, iv := range intervals {
		starts = append(starts, iv[0])
		ends = append(ends, iv[1])
	}
	sort.Ints(starts)
	sort.Ints(ends)
	rooms, e := 0, 0
	for _, s := range starts {
		if s >= ends[e] {
			e++
		} else {
			rooms++
		}
	}
	return rooms
}`,
  },
},
);
})();
