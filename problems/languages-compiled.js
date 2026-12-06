// Language-specific interview problems for the compiled languages (Java, C++, C#, Go).
// These run nowhere in the browser: you write the code, compare with the reference, and self-grade against `tasks`.
// verify.mjs compiles the references (javac / dotnet / g++ / go when installed).
(() => {
const r = String.raw;
const sr = (lang, id, title, difficulty, topic, rest, starter, solution) =>
  ({ id, title, difficulty, topic, langs: [lang], ...rest, starter: { [lang]: starter }, solutions: { [lang]: solution } });

Practice.add(
// ======================= Java =======================
sr('java', 'java-immutable-class', 'Immutable Value Class', 'Easy', 'Classes & Immutability', {
  description: `Write an immutable <code>Money</code> class with a 3-letter <code>currency</code>, a <code>long cents</code> amount and a <code>List&lt;String&gt; tags</code>. Add <code>plus(Money other)</code> (same currency only). Callers must not be able to change a <code>Money</code> in any way after construction.`,
  hints: ['final class, private final fields, no setters.', 'A List passed in can still be changed by the caller: copy it (List.copyOf).', 'Operations return a new instance.'],
  approach: `final class + private final fields + validation in the constructor + defensive copies in and out. Mention that a <code>record</code> gives most of this for free (but still needs the defensive copy).`,
  tasks: ['Class is final (no subclass can add mutable state)', 'All fields are private final; there are no setters', 'Constructor validates its input (e.g. currency length)', 'The tags list is defensively copied (List.copyOf or Collections.unmodifiableList(new ArrayList<>(...)))', 'plus() returns a new Money and rejects a currency mismatch'],
}, 'final class Money {\n    // currency (String), cents (long), tags (List<String>)\n\n    Money plus(Money other) {\n        return null;\n    }\n}', r`
final class Money {
    private final String currency;
    private final long cents;
    private final List<String> tags;

    Money(String currency, long cents, List<String> tags) {
        if (currency == null || currency.length() != 3) throw new IllegalArgumentException("currency must be a 3-letter code");
        this.currency = currency;
        this.cents = cents;
        this.tags = List.copyOf(tags);            // defensive copy, already unmodifiable
    }

    String currency() { return currency; }
    long cents() { return cents; }
    List<String> tags() { return tags; }

    Money plus(Money other) {
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("currency mismatch");
        return new Money(currency, cents + other.cents, tags);
    }
}`),
sr('java', 'java-equals-hashcode', 'equals() and hashCode()', 'Easy', 'Object Contracts', {
  description: `Give <code>Point(int x, int y)</code> correct <code>equals</code>, <code>hashCode</code> and <code>toString</code> so that two points with the same coordinates are equal and work as <code>HashMap</code> keys / <code>HashSet</code> members.`,
  hints: ['equals takes Object, not Point — otherwise you overload instead of override.', 'Equal objects must have equal hash codes: Objects.hash(x, y).'],
  approach: `Reflexive/symmetric/transitive equals with an <code>instanceof</code> check, and a <code>hashCode</code> built from the same fields. A <code>record Point(int x, int y)</code> generates all three.`,
  tasks: ['equals(Object o) is annotated @Override and takes Object', 'Handles this == o, null and other types', 'hashCode uses exactly the fields equals compares', 'Fields are final, so the hash cannot change while the object is in a HashSet', 'Can explain what breaks in a HashMap if only equals is overridden'],
}, 'final class Point {\n    private final int x, y;\n\n    Point(int x, int y) { this.x = x; this.y = y; }\n}', r`
final class Point {
    private final int x, y;

    Point(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Point)) return false;
        Point p = (Point) o;
        return x == p.x && y == p.y;
    }

    @Override
    public int hashCode() { return Objects.hash(x, y); }

    @Override
    public String toString() { return "Point(" + x + ", " + y + ")"; }
}`),
sr('java', 'java-singleton', 'Thread-Safe Lazy Singleton', 'Medium', 'Concurrency', {
  description: `Implement a lazily created, thread-safe singleton <code>Registry</code> two ways: the <b>initialization-on-demand holder</b> idiom and <b>double-checked locking</b>. Be ready to explain why the second needs <code>volatile</code>.`,
  hints: ['A static nested class is only loaded the first time it is used — the JVM guarantees safe initialization.', 'Without volatile, another thread may see a non-null reference to a partly constructed object.'],
  approach: `Holder idiom (simplest, lock-free) or DCL with a <code>volatile</code> field and a local copy. An <code>enum</code> singleton is the third classic answer.`,
  tasks: ['Constructor is private', 'Holder version: static nested class holds a static final INSTANCE', 'DCL version: field is volatile, checked before and inside synchronized', 'No synchronization on the fast path once initialized', 'Can name the enum singleton and when you would use it'],
}, 'final class Registry {\n    private Registry() {}\n\n    static Registry getInstance() {\n        return null;\n    }\n}', r`
final class Registry {
    private Registry() {}

    private static class Holder {
        static final Registry INSTANCE = new Registry();
    }

    static Registry getInstance() { return Holder.INSTANCE; }
}

final class LazyRegistry {
    private static volatile LazyRegistry instance;

    private LazyRegistry() {}

    static LazyRegistry getInstance() {
        LazyRegistry local = instance;
        if (local == null) {
            synchronized (LazyRegistry.class) {
                local = instance;
                if (local == null) instance = local = new LazyRegistry();
            }
        }
        return local;
    }
}`),
sr('java', 'java-producer-consumer', 'Producer–Consumer with BlockingQueue', 'Medium', 'Concurrency', {
  description: `Write <code>static long sumViaQueue(List&lt;Integer&gt; items, int capacity)</code>: a producer thread puts every item on a bounded <code>BlockingQueue</code> followed by an end marker; the calling thread consumes until the marker and returns the sum.`,
  hints: ['ArrayBlockingQueue(capacity): put() blocks when full, take() blocks when empty.', 'A "poison pill" value tells the consumer to stop.', 'Restore the interrupt flag when you catch InterruptedException.'],
  approach: `Bounded queue gives back-pressure for free; a sentinel ends the stream; <code>join()</code> the producer before returning.`,
  tasks: ['Uses a bounded BlockingQueue with put/take (no busy-waiting)', 'Producer sends an end marker; consumer stops on it', 'InterruptedException is either propagated or the interrupt flag is restored', 'Producer thread is joined before returning', 'Can name the poison-pill caveat (the marker must not be a real value)'],
}, 'class Pipeline {\n    static long sumViaQueue(List<Integer> items, int capacity) throws InterruptedException {\n        return 0;\n    }\n}', r`
class Pipeline {
    private static final int POISON = Integer.MIN_VALUE;   // must never appear as a real item

    static long sumViaQueue(List<Integer> items, int capacity) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(capacity);
        Thread producer = new Thread(() -> {
            try {
                for (int item : items) queue.put(item);
                queue.put(POISON);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        producer.start();
        long sum = 0;
        for (int item = queue.take(); item != POISON; item = queue.take()) sum += item;
        producer.join();
        return sum;
    }
}`),
sr('java', 'java-streams-grouping', 'Streams: groupingBy', 'Medium', 'Streams', {
  description: `Given <code>Employee(name, department, salary)</code>, write <code>averageSalaryByDepartment(list)</code> returning a department → average map sorted by department name, and <code>topEarners(list, n)</code> returning the names of the <code>n</code> highest-paid employees.`,
  hints: ['Collectors.groupingBy(classifier, mapFactory, downstream).', 'Collectors.averagingDouble is a downstream collector.', 'Comparator.comparingDouble(...).reversed() for descending order.'],
  approach: `<code>groupingBy(e -&gt; e.department, TreeMap::new, averagingDouble(...))</code>; <code>sorted(...).limit(n).map(...)</code>.`,
  tasks: ['Uses groupingBy with a downstream collector (no manual map loops)', 'Result map is ordered by department (TreeMap factory)', 'topEarners sorts descending and limits to n', 'No mutation of shared state inside the stream'],
}, 'class Employee {\n    final String name, department;\n    final double salary;\n\n    Employee(String name, String department, double salary) {\n        this.name = name; this.department = department; this.salary = salary;\n    }\n}\n\nclass Reports {\n    static Map<String, Double> averageSalaryByDepartment(List<Employee> employees) {\n        return null;\n    }\n\n    static List<String> topEarners(List<Employee> employees, int n) {\n        return null;\n    }\n}', r`
class Employee {
    final String name, department;
    final double salary;

    Employee(String name, String department, double salary) {
        this.name = name;
        this.department = department;
        this.salary = salary;
    }
}

class Reports {
    static Map<String, Double> averageSalaryByDepartment(List<Employee> employees) {
        return employees.stream()
            .collect(Collectors.groupingBy(e -> e.department, TreeMap::new, Collectors.averagingDouble(e -> e.salary)));
    }

    static List<String> topEarners(List<Employee> employees, int n) {
        return employees.stream()
            .sorted(Comparator.comparingDouble((Employee e) -> e.salary).reversed())
            .limit(n)
            .map(e -> e.name)
            .collect(Collectors.toList());
    }
}`),
sr('java', 'java-generics-bounded', 'Generics: Bounds and Wildcards', 'Medium', 'Generics', {
  description: `Write <code>max(Collection)</code> for any element type that can compare itself, <code>sum(List)</code> that accepts a list of any <code>Number</code> subtype, and <code>fillWithZeros(List, count)</code> that accepts <code>List&lt;Integer&gt;</code>, <code>List&lt;Number&gt;</code> or <code>List&lt;Object&gt;</code>. Then a generic immutable <code>Pair&lt;A, B&gt;</code>.`,
  hints: ['PECS: Producer Extends, Consumer Super.', 'max: <T extends Comparable<? super T>> so subclasses of a Comparable type work.'],
  approach: `Upper bounds for reading (<code>? extends</code>), lower bounds for writing (<code>? super</code>), recursive bound for <code>max</code>.`,
  tasks: ['max signature is <T extends Comparable<? super T>> T max(Collection<? extends T>)', 'max throws on an empty collection instead of returning null', 'sum takes List<? extends Number>', 'fillWithZeros takes List<? super Integer>', 'Pair is immutable and generic in both components'],
}, 'class Generics {\n    // static <T ...> T max(...)\n    // static double sum(...)\n    // static void fillWithZeros(...)\n}\n\nfinal class Pair<A, B> {\n}', r`
class Generics {
    static <T extends Comparable<? super T>> T max(Collection<? extends T> items) {
        Iterator<? extends T> it = items.iterator();
        if (!it.hasNext()) throw new NoSuchElementException("empty collection");
        T best = it.next();
        while (it.hasNext()) {
            T next = it.next();
            if (next.compareTo(best) > 0) best = next;
        }
        return best;
    }

    static double sum(List<? extends Number> numbers) {
        double total = 0;
        for (Number n : numbers) total += n.doubleValue();
        return total;
    }

    static void fillWithZeros(List<? super Integer> target, int count) {
        for (int i = 0; i < count; i++) target.add(0);
    }
}

final class Pair<A, B> {
    private final A first;
    private final B second;

    Pair(A first, B second) {
        this.first = first;
        this.second = second;
    }

    A first() { return first; }
    B second() { return second; }

    <C> Pair<A, C> withSecond(C value) { return new Pair<>(first, value); }
}`),
sr('java', 'java-comparator', 'Comparator Chaining', 'Easy', 'Collections', {
  description: `Sort a <code>List&lt;Person&gt;</code> in place by last name (case-insensitive, A→Z), then by age (oldest first).`,
  hints: ['Comparator.comparing(keyExtractor, keyComparator).', 'thenComparing(...) adds a tie-breaker; .reversed() flips one comparator only.'],
  approach: `<code>comparing(p -&gt; p.last, CASE_INSENSITIVE_ORDER).thenComparing(comparingInt(p -&gt; p.age).reversed())</code>.`,
  tasks: ['Uses Comparator combinators, not a hand-written compare with nested ifs', 'Case-insensitive last-name comparison', 'Only the age comparison is reversed', 'Sort is in place (List.sort) and stable'],
}, 'class Person {\n    final String first, last;\n    final int age;\n\n    Person(String first, String last, int age) { this.first = first; this.last = last; this.age = age; }\n}\n\nclass Sorting {\n    static void sortPeople(List<Person> people) {\n    }\n}', r`
class Person {
    final String first, last;
    final int age;

    Person(String first, String last, int age) {
        this.first = first;
        this.last = last;
        this.age = age;
    }
}

class Sorting {
    static void sortPeople(List<Person> people) {
        people.sort(Comparator.comparing((Person p) -> p.last, String.CASE_INSENSITIVE_ORDER)
            .thenComparing(Comparator.comparingInt((Person p) -> p.age).reversed()));
    }
}`),
sr('java', 'java-2d-iterator', 'Iterator over a 2D Array', 'Medium', 'Collections', {
  description: `Implement <code>Flatten2D implements Iterator&lt;Integer&gt;</code> over a jagged <code>int[][]</code> (rows may be empty). <code>next()</code> must throw <code>NoSuchElementException</code> when exhausted.`,
  hints: ['Keep a row and a column index.', 'Do the "skip empty rows" work in hasNext(), and have next() call hasNext().'],
  approach: `Two cursors; <code>hasNext</code> advances past exhausted/empty rows; <code>next</code> returns <code>data[row][col++]</code>. O(1) amortised.`,
  tasks: ['Handles empty rows anywhere (including first and last)', 'hasNext() is idempotent (calling it twice changes nothing visible)', 'next() throws NoSuchElementException when exhausted', 'Does not copy the whole array up front'],
}, 'class Flatten2D implements Iterator<Integer> {\n    Flatten2D(int[][] data) {\n    }\n\n    @Override\n    public boolean hasNext() {\n        return false;\n    }\n\n    @Override\n    public Integer next() {\n        return null;\n    }\n}', r`
class Flatten2D implements Iterator<Integer> {
    private final int[][] data;
    private int row, col;

    Flatten2D(int[][] data) { this.data = data; }

    @Override
    public boolean hasNext() {
        while (row < data.length && col >= data[row].length) {
            row++;
            col = 0;
        }
        return row < data.length;
    }

    @Override
    public Integer next() {
        if (!hasNext()) throw new NoSuchElementException();
        return data[row][col++];
    }
}`),
sr('java', 'java-concurrent-word-count', 'Concurrent Word Count', 'Medium', 'Concurrency', {
  description: `Write <code>static Map&lt;String, Integer&gt; count(List&lt;String&gt; lines, int threads)</code> that counts lower-cased words across all lines using a fixed thread pool, one task per line.`,
  hints: ['ConcurrentHashMap.merge(word, 1, Integer::sum) is an atomic read-modify-write.', 'shutdown() then awaitTermination() waits for the tasks.'],
  approach: `<code>ExecutorService</code> + <code>ConcurrentHashMap.merge</code>. The classic bug to name: <code>map.put(w, map.get(w) + 1)</code> is a race even on a concurrent map.`,
  tasks: ['Uses ExecutorService with a fixed pool, not raw threads per line', 'Counting uses an atomic operation (merge/compute), not get-then-put', 'Pool is shut down in a finally block', 'Waits for completion before returning', 'Can explain why HashMap + synchronized blocks is the slower alternative'],
}, 'class WordCount {\n    static Map<String, Integer> count(List<String> lines, int threads) throws InterruptedException {\n        return null;\n    }\n}', r`
class WordCount {
    static Map<String, Integer> count(List<String> lines, int threads) throws InterruptedException {
        ConcurrentHashMap<String, Integer> counts = new ConcurrentHashMap<>();
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        try {
            for (String line : lines) {
                pool.submit(() -> {
                    for (String word : line.toLowerCase().split("\\W+"))
                        if (!word.isEmpty()) counts.merge(word, 1, Integer::sum);
                });
            }
        } finally {
            pool.shutdown();
        }
        pool.awaitTermination(1, TimeUnit.MINUTES);
        return counts;
    }
}`),
sr('java', 'java-checked-exceptions', 'Checked Exceptions & try-with-resources', 'Easy', 'Exceptions', {
  description: `Create a checked <code>InsufficientFundsException</code> carrying the shortfall, an <code>Account.withdraw</code> that throws it, and an <code>AuditLog implements AutoCloseable</code>. Then write <code>withdrawAndLog(account, amount)</code> that uses the log in a try-with-resources block and returns <code>"ok"</code> or <code>"declined: short by N"</code>.`,
  hints: ['Checked = extends Exception (not RuntimeException).', 'Resources declared in try (...) are closed automatically, even when an exception is thrown.'],
  approach: `Domain-specific checked exception with extra data; <code>AutoCloseable</code> resource; catch the specific type, never bare <code>Exception</code>.`,
  tasks: ['Exception extends Exception and keeps the shortfall as a field', 'withdraw declares throws InsufficientFundsException', 'AuditLog is closed by try-with-resources (no manual finally)', 'Catches the specific exception type', 'Can explain checked vs unchecked and when to choose each'],
}, 'class InsufficientFundsException extends Exception {\n}\n\nclass Account {\n    private long balance;\n\n    Account(long balance) { this.balance = balance; }\n}\n\nclass AuditLog implements AutoCloseable {\n    @Override\n    public void close() {}\n}\n\nclass Bank {\n    static String withdrawAndLog(Account account, long amount) {\n        return null;\n    }\n}', r`
class InsufficientFundsException extends Exception {
    private final long shortfall;

    InsufficientFundsException(long shortfall) {
        super("insufficient funds: short by " + shortfall);
        this.shortfall = shortfall;
    }

    long shortfall() { return shortfall; }
}

class Account {
    private long balance;

    Account(long balance) { this.balance = balance; }

    void withdraw(long amount) throws InsufficientFundsException {
        if (amount > balance) throw new InsufficientFundsException(amount - balance);
        balance -= amount;
    }

    long balance() { return balance; }
}

class AuditLog implements AutoCloseable {
    private final List<String> lines = new ArrayList<>();
    private boolean closed;

    void write(String line) {
        if (closed) throw new IllegalStateException("log is closed");
        lines.add(line);
    }

    boolean isClosed() { return closed; }

    @Override
    public void close() { closed = true; }
}

class Bank {
    static String withdrawAndLog(Account account, long amount) {
        try (AuditLog log = new AuditLog()) {
            account.withdraw(amount);
            log.write("withdrew " + amount);
            return "ok";
        } catch (InsufficientFundsException e) {
            return "declined: short by " + e.shortfall();
        }
    }
}`),

// ======================= C++ =======================
sr('cpp', 'cpp-rule-of-five', 'Rule of Five', 'Medium', 'Resource Management', {
  description: `Write <code>class Buffer</code> that owns a heap array of <code>int</code> (<code>new int[size]</code>). Implement the destructor, copy constructor, copy assignment, move constructor and move assignment, plus <code>size()</code> and <code>operator[]</code>.`,
  hints: ['Copy = allocate and copy the elements (deep copy).', 'Move = steal the pointer and leave the source empty (nullptr, size 0).', 'Copy-and-swap gives strong exception safety for copy assignment.'],
  approach: `Rule of five with copy-and-swap; moves are <code>noexcept</code> so <code>std::vector&lt;Buffer&gt;</code> moves instead of copying when it grows. Then say: prefer <code>std::vector&lt;int&gt;</code> and the rule of zero.`,
  tasks: ['Destructor uses delete[] (matching new[])', 'Copy constructor and copy assignment make a deep copy', 'Self-assignment is safe', 'Move operations are noexcept and leave the source valid but empty', 'operator[] has const and non-const overloads', 'Can explain the rule of zero'],
}, 'class Buffer {\npublic:\n    explicit Buffer(size_t size);\n    // destructor, copy ctor, copy assignment, move ctor, move assignment\n    size_t size() const;\n    int& operator[](size_t i);\n};', r`
class Buffer {
    size_t size_;
    int* data_;

public:
    explicit Buffer(size_t size) : size_(size), data_(new int[size]()) {}
    ~Buffer() { delete[] data_; }

    Buffer(const Buffer& other) : size_(other.size_), data_(new int[other.size_]) {
        std::copy(other.data_, other.data_ + size_, data_);
    }

    Buffer& operator=(const Buffer& other) {
        if (this != &other) {
            Buffer copy(other);      // copy-and-swap: if the copy throws, *this is untouched
            swap(copy);
        }
        return *this;
    }

    Buffer(Buffer&& other) noexcept : size_(other.size_), data_(other.data_) {
        other.size_ = 0;
        other.data_ = nullptr;
    }

    Buffer& operator=(Buffer&& other) noexcept {
        if (this != &other) {
            delete[] data_;
            size_ = other.size_;
            data_ = other.data_;
            other.size_ = 0;
            other.data_ = nullptr;
        }
        return *this;
    }

    void swap(Buffer& other) noexcept {
        std::swap(size_, other.size_);
        std::swap(data_, other.data_);
    }

    size_t size() const { return size_; }
    int& operator[](size_t i) { return data_[i]; }
    const int& operator[](size_t i) const { return data_[i]; }
};`),
sr('cpp', 'cpp-unique-ptr', 'Write a Minimal unique_ptr', 'Hard', 'Resource Management', {
  description: `Implement <code>template &lt;typename T&gt; class UniquePtr</code>: owns one heap object, is move-only, and provides <code>get</code>, <code>release</code>, <code>reset</code>, <code>operator*</code>, <code>operator-&gt;</code> and <code>explicit operator bool</code>. Add a <code>makeUnique&lt;T&gt;(args...)</code> factory.`,
  hints: ['Delete the copy constructor and copy assignment.', 'Move = take the other pointer via release().', 'reset: store the new pointer first, then delete the old one.'],
  approach: `RAII wrapper: destructor deletes, copies are <code>= delete</code>, moves transfer ownership. The factory uses perfect forwarding (<code>std::forward&lt;Args&gt;(args)...</code>).`,
  tasks: ['Copy operations are = delete', 'Move constructor/assignment are noexcept and null out the source', 'reset() handles self-reset safely (assign before delete)', 'operator bool is explicit', 'makeUnique perfect-forwards its arguments', 'Can name what std::unique_ptr adds: custom deleters, array form'],
}, 'template <typename T>\nclass UniquePtr {\npublic:\n    explicit UniquePtr(T* p = nullptr);\n    ~UniquePtr();\n    // move-only; get, release, reset, operator*, operator->, operator bool\n};', r`
template <typename T>
class UniquePtr {
    T* ptr_ = nullptr;

public:
    UniquePtr() = default;
    explicit UniquePtr(T* p) : ptr_(p) {}
    ~UniquePtr() { delete ptr_; }

    UniquePtr(const UniquePtr&) = delete;
    UniquePtr& operator=(const UniquePtr&) = delete;

    UniquePtr(UniquePtr&& other) noexcept : ptr_(other.release()) {}
    UniquePtr& operator=(UniquePtr&& other) noexcept {
        if (this != &other) reset(other.release());
        return *this;
    }

    T* get() const { return ptr_; }
    T& operator*() const { return *ptr_; }
    T* operator->() const { return ptr_; }
    explicit operator bool() const { return ptr_ != nullptr; }

    T* release() {
        T* p = ptr_;
        ptr_ = nullptr;
        return p;
    }

    void reset(T* p = nullptr) {
        T* old = ptr_;
        ptr_ = p;
        delete old;
    }
};

template <typename T, typename... Args>
UniquePtr<T> makeUnique(Args&&... args) {
    return UniquePtr<T>(new T(std::forward<Args>(args)...));
}`),
sr('cpp', 'cpp-scope-guard', 'RAII Scope Guard', 'Medium', 'Resource Management', {
  description: `Write <code>template &lt;typename F&gt; class ScopeGuard</code> that runs a callable when it goes out of scope (normal exit or exception), unless <code>dismiss()</code> was called. It must be non-copyable but movable.`,
  hints: ['Store the callable and an "active" flag.', 'A moved-from guard must not run the callable.', 'C++17 class template argument deduction lets you write ScopeGuard g([&]{ ... });'],
  approach: `RAII: the destructor is the cleanup hook. <code>dismiss()</code> supports the commit/rollback pattern (roll back unless the work succeeded).`,
  tasks: ['Callable runs in the destructor while active', 'dismiss() prevents it from running', 'Copying is deleted; moving transfers responsibility and deactivates the source', 'Can explain why throwing from a destructor during unwinding calls std::terminate'],
}, 'template <typename F>\nclass ScopeGuard {\npublic:\n    explicit ScopeGuard(F fn);\n    ~ScopeGuard();\n    void dismiss() noexcept;\n};', r`
template <typename F>
class ScopeGuard {
    F fn_;
    bool active_ = true;

public:
    explicit ScopeGuard(F fn) : fn_(std::move(fn)) {}
    ~ScopeGuard() {
        if (active_) fn_();
    }

    ScopeGuard(const ScopeGuard&) = delete;
    ScopeGuard& operator=(const ScopeGuard&) = delete;

    ScopeGuard(ScopeGuard&& other) noexcept : fn_(std::move(other.fn_)), active_(other.active_) {
        other.active_ = false;
    }

    void dismiss() noexcept { active_ = false; }
};`),
sr('cpp', 'cpp-variadic-templates', 'Variadic Templates & Fold Expressions', 'Medium', 'Templates', {
  description: `Write <code>sumAll(args...)</code> that adds any number of numeric arguments (0 for none) and <code>join(sep, first, rest...)</code> that streams every argument into a string separated by <code>sep</code> — both with C++17 fold expressions, no recursion.`,
  hints: ['Binary fold with an initial value: (values + ... + 0).', 'A comma fold runs an expression per pack element: ((out << sep << rest), ...);'],
  approach: `Fold expressions replace the old recursive "head + tail" templates. <code>sizeof...(Ts)</code> gives the pack size.`,
  tasks: ['sumAll uses a fold expression and handles zero arguments', 'join uses an ostringstream and a comma fold', 'Arguments are taken by const reference where they may be large', 'Can explain unary vs binary folds'],
}, 'template <typename... Ts>\nauto sumAll(Ts... values);\n\ntemplate <typename First, typename... Rest>\nstd::string join(const std::string& sep, const First& first, const Rest&... rest);', r`
template <typename... Ts>
auto sumAll(Ts... values) {
    return (values + ... + 0);
}

template <typename First, typename... Rest>
std::string join(const std::string& sep, const First& first, const Rest&... rest) {
    std::ostringstream out;
    out << first;
    ((out << sep << rest), ...);
    return out.str();
}`),
sr('cpp', 'cpp-thread-safe-queue', 'Thread-Safe Queue', 'Hard', 'Concurrency', {
  description: `Implement <code>template &lt;typename T&gt; class ThreadSafeQueue</code> with <code>push(T)</code>, a blocking <code>pop()</code>, a non-blocking <code>tryPop()</code> returning <code>std::optional&lt;T&gt;</code>, and <code>empty()</code>.`,
  hints: ['A std::mutex guards the std::queue; a std::condition_variable wakes waiting poppers.', 'Always wait with a predicate to survive spurious wake-ups.', 'Notify after releasing the lock.'],
  approach: `mutex + condition_variable + <code>wait(lock, pred)</code>. The mutex is <code>mutable</code> so <code>empty() const</code> can lock it.`,
  tasks: ['Every access to the queue holds the mutex', 'pop() waits with a predicate (handles spurious wake-ups)', 'push notifies one waiter', 'Values are moved, not copied', 'tryPop returns std::nullopt when empty', 'Can explain why front() + pop() must happen under one lock'],
}, 'template <typename T>\nclass ThreadSafeQueue {\npublic:\n    void push(T value);\n    T pop();\n    std::optional<T> tryPop();\n    bool empty() const;\n};', r`
template <typename T>
class ThreadSafeQueue {
    std::queue<T> items_;
    mutable std::mutex mutex_;
    std::condition_variable ready_;

public:
    void push(T value) {
        {
            std::lock_guard<std::mutex> lock(mutex_);
            items_.push(std::move(value));
        }
        ready_.notify_one();
    }

    T pop() {
        std::unique_lock<std::mutex> lock(mutex_);
        ready_.wait(lock, [this] { return !items_.empty(); });
        T value = std::move(items_.front());
        items_.pop();
        return value;
    }

    std::optional<T> tryPop() {
        std::lock_guard<std::mutex> lock(mutex_);
        if (items_.empty()) return std::nullopt;
        T value = std::move(items_.front());
        items_.pop();
        return value;
    }

    bool empty() const {
        std::lock_guard<std::mutex> lock(mutex_);
        return items_.empty();
    }
};`),
sr('cpp', 'cpp-reverse-words', 'Reverse Words with String Streams', 'Easy', 'Strings', {
  description: `Write <code>std::string reverseWords(const std::string&amp; s)</code>: the words of <code>s</code> in reverse order, separated by single spaces, with no leading or trailing spaces (<code>"  the sky  is blue "</code> → <code>"blue is sky the"</code>).`,
  hints: ['std::istringstream >> word skips any amount of whitespace.', 'Collect words in a vector, then join from the back.'],
  approach: `<code>istringstream</code> tokenising + reverse join. O(n). Follow-up: in place with O(1) extra space (reverse whole string, then each word).`,
  tasks: ['Uses istringstream (or equivalent) to split on any whitespace', 'No leading/trailing/double spaces in the output', 'Takes the input by const reference', 'Handles an empty or all-space string'],
}, 'std::string reverseWords(const std::string& s) {\n    \n}', r`
std::string reverseWords(const std::string& s) {
    std::istringstream in(s);
    std::vector<std::string> words;
    for (std::string w; in >> w;) words.push_back(w);
    std::string out;
    for (auto it = words.rbegin(); it != words.rend(); ++it) {
        if (!out.empty()) out += ' ';
        out += *it;
    }
    return out;
}`),
sr('cpp', 'cpp-operator-overloading', 'Operator Overloading: Vec2', 'Easy', 'Classes', {
  description: `Write <code>struct Vec2 { double x, y; }</code> with <code>+=</code>, binary <code>+</code> and <code>-</code>, scalar <code>*</code> on both sides, <code>==</code>/<code>!=</code>, <code>length()</code> and stream output <code>&lt;&lt;</code> printing <code>(x, y)</code>.`,
  hints: ['Implement + in terms of += (take the left operand by value).', 'Symmetric operators are free functions so 2.0 * v works.', 'operator<< returns the stream so calls chain.'],
  approach: `Member compound assignment, non-member symmetric operators, <code>const</code> everywhere it applies.`,
  tasks: ['operator+= is a member returning *this by reference', 'Binary operators are non-members (symmetric conversions work)', 'Both v * k and k * v compile', 'Read-only members are const', 'operator<< takes and returns std::ostream&'],
}, 'struct Vec2 {\n    double x = 0, y = 0;\n};', r`
struct Vec2 {
    double x = 0, y = 0;

    Vec2& operator+=(const Vec2& o) {
        x += o.x;
        y += o.y;
        return *this;
    }

    double length() const { return std::sqrt(x * x + y * y); }
};

inline Vec2 operator+(Vec2 a, const Vec2& b) { return a += b; }
inline Vec2 operator-(const Vec2& a, const Vec2& b) { return {a.x - b.x, a.y - b.y}; }
inline Vec2 operator*(const Vec2& v, double k) { return {v.x * k, v.y * k}; }
inline Vec2 operator*(double k, const Vec2& v) { return v * k; }
inline bool operator==(const Vec2& a, const Vec2& b) { return a.x == b.x && a.y == b.y; }
inline bool operator!=(const Vec2& a, const Vec2& b) { return !(a == b); }
inline std::ostream& operator<<(std::ostream& os, const Vec2& v) { return os << '(' << v.x << ", " << v.y << ')'; }`),
sr('cpp', 'cpp-word-frequency', 'Word Frequency with unordered_map', 'Easy', 'STL', {
  description: `Write <code>wordFrequency(text)</code> returning <code>vector&lt;pair&lt;string, int&gt;&gt;</code> of lower-cased words (runs of letters) and their counts, most frequent first, ties alphabetical.`,
  hints: ['std::unordered_map<std::string, int> counts; ++counts[word];', 'Copy into a vector and std::sort with a lambda comparator.', 'Cast to unsigned char before std::isalpha / std::tolower.'],
  approach: `Hash-map counting, then sort pairs by (count desc, word asc). O(n + k log k).`,
  tasks: ['Uses unordered_map for counting', 'Sort comparator orders by count desc, then word asc', 'Characters are cast to unsigned char before <cctype> calls', 'Handles a word at the very end of the text'],
}, 'std::vector<std::pair<std::string, int>> wordFrequency(const std::string& text) {\n    \n}', r`
std::vector<std::pair<std::string, int>> wordFrequency(const std::string& text) {
    std::unordered_map<std::string, int> counts;
    std::string word;
    for (char ch : text) {
        unsigned char c = static_cast<unsigned char>(ch);
        if (std::isalpha(c)) {
            word += static_cast<char>(std::tolower(c));
        } else if (!word.empty()) {
            ++counts[word];
            word.clear();
        }
    }
    if (!word.empty()) ++counts[word];
    std::vector<std::pair<std::string, int>> result(counts.begin(), counts.end());
    std::sort(result.begin(), result.end(), [](const auto& a, const auto& b) {
        return a.second != b.second ? a.second > b.second : a.first < b.first;
    });
    return result;
}`),

// ======================= C# =======================
sr('csharp', 'cs-linq-grouping', 'LINQ: Group, Sum, Order', 'Easy', 'LINQ', {
  description: `Given <code>record Order(string Customer, string Product, decimal Amount)</code>, write <code>TotalsByCustomer(orders)</code> → list of <code>(Customer, Total)</code> sorted by total descending then name, and <code>TopProducts(orders, n)</code> → the <code>n</code> most frequently ordered product names (ties alphabetical).`,
  hints: ['GroupBy → Select into a tuple → OrderByDescending → ThenBy.', 'g.Count() and g.Sum(...) work on each group.'],
  approach: `Pure LINQ pipelines. Talking points: deferred execution (nothing runs until <code>ToList</code>), and <code>decimal</code> for money.`,
  tasks: ['Uses GroupBy with aggregate per group', 'Sorting uses OrderByDescending + ThenBy (not a custom comparer)', 'Materialises with ToList so the caller does not re-run the query', 'Uses decimal for money, not double'],
}, 'public record Order(string Customer, string Product, decimal Amount);\n\npublic static class OrderReports {\n    public static List<(string Customer, decimal Total)> TotalsByCustomer(IEnumerable<Order> orders) {\n        throw new NotImplementedException();\n    }\n\n    public static List<string> TopProducts(IEnumerable<Order> orders, int n) {\n        throw new NotImplementedException();\n    }\n}', r`
public record Order(string Customer, string Product, decimal Amount);

public static class OrderReports {
    public static List<(string Customer, decimal Total)> TotalsByCustomer(IEnumerable<Order> orders) =>
        orders.GroupBy(o => o.Customer)
              .Select(g => (Customer: g.Key, Total: g.Sum(o => o.Amount)))
              .OrderByDescending(t => t.Total)
              .ThenBy(t => t.Customer)
              .ToList();

    public static List<string> TopProducts(IEnumerable<Order> orders, int n) =>
        orders.GroupBy(o => o.Product)
              .OrderByDescending(g => g.Count())
              .ThenBy(g => g.Key)
              .Take(n)
              .Select(g => g.Key)
              .ToList();
}`),
sr('csharp', 'cs-async-whenall', 'async/await with Task.WhenAll', 'Medium', 'Async', {
  description: `<code>FetchPriceAsync(item, token)</code> simulates a 50 ms call. Write <code>TotalAsync(items, token)</code> that fetches all prices <b>concurrently</b> (total time ≈ one call, not N calls) and returns their sum, honouring cancellation.`,
  hints: ['Start all tasks first (Select), then await Task.WhenAll once.', 'Pass the CancellationToken down to every call.'],
  approach: `<code>await Task.WhenAll(items.Select(i =&gt; FetchPriceAsync(i, token)))</code>. The bug to name: <code>foreach (...) total += await Fetch(...)</code> runs them one after another.`,
  tasks: ['All calls start before any await (concurrent, not sequential)', 'Uses Task.WhenAll', 'CancellationToken is passed through', 'No .Result / .Wait() (no sync-over-async)', 'Can explain what happens to exceptions from several failed tasks'],
}, 'public static class PriceFetcher {\n    public static async Task<int> FetchPriceAsync(string item, CancellationToken token = default) {\n        await Task.Delay(50, token);\n        return item.Length * 10;\n    }\n\n    public static async Task<int> TotalAsync(IEnumerable<string> items, CancellationToken token = default) {\n        throw new NotImplementedException();\n    }\n}', r`
public static class PriceFetcher {
    public static async Task<int> FetchPriceAsync(string item, CancellationToken token = default) {
        await Task.Delay(50, token);
        return item.Length * 10;
    }

    public static async Task<int> TotalAsync(IEnumerable<string> items, CancellationToken token = default) {
        int[] prices = await Task.WhenAll(items.Select(i => FetchPriceAsync(i, token)));
        return prices.Sum();
    }
}`),
sr('csharp', 'cs-idisposable', 'IDisposable', 'Medium', 'Resource Management', {
  description: `Write <code>sealed class TempFile : IDisposable</code> that creates a temp file with given contents, exposes <code>Path</code> and <code>Read()</code>, deletes the file on <code>Dispose()</code>, tolerates double-dispose, and throws <code>ObjectDisposedException</code> from <code>Read()</code> after disposal. Show how a caller uses it.`,
  hints: ['A disposed flag makes Dispose idempotent.', 'Callers write `using var file = new TempFile("...");`.', 'A sealed class with only managed resources needs no finalizer.'],
  approach: `Simple dispose pattern for a sealed class; mention the full <code>Dispose(bool)</code> + finalizer pattern for unsealed classes that own unmanaged handles.`,
  tasks: ['Implements IDisposable; Dispose is idempotent', 'Methods throw ObjectDisposedException after Dispose', 'Callers use a using statement/declaration', 'No finalizer (only managed resources) — and you can say when one is needed'],
}, 'public sealed class TempFile : IDisposable {\n    public string Path { get; }\n\n    public TempFile(string contents) {\n        throw new NotImplementedException();\n    }\n\n    public string Read() => throw new NotImplementedException();\n\n    public void Dispose() {\n    }\n}', r`
public sealed class TempFile : IDisposable {
    private bool disposed;

    public string Path { get; }

    public TempFile(string contents) {
        Path = System.IO.Path.GetTempFileName();
        File.WriteAllText(Path, contents);
    }

    public string Read() {
        if (disposed) throw new ObjectDisposedException(nameof(TempFile));
        return File.ReadAllText(Path);
    }

    public void Dispose() {
        if (disposed) return;
        disposed = true;
        File.Delete(Path);
    }
}

public static class TempFileDemo {
    public static string RoundTrip(string text) {
        using var file = new TempFile(text);
        return file.Read();
    }   // file.Dispose() runs here, even if Read throws
}`),
sr('csharp', 'cs-events', 'Events and Delegates', 'Easy', 'Events', {
  description: `Write a <code>Thermostat</code> with a <code>Temperature</code> property that raises <code>event EventHandler&lt;TemperatureChangedEventArgs&gt; TemperatureChanged</code> (with old and new values) only when the value actually changes.`,
  hints: ['Custom EventArgs subclass carries the data.', 'Raise through a protected virtual OnX method using ?.Invoke.'],
  approach: `Standard .NET event pattern: <code>EventHandler&lt;T&gt;</code>, <code>OnTemperatureChanged</code>, null-conditional invoke (thread-safe snapshot of the delegate).`,
  tasks: ['Uses the event keyword (outsiders can only += / -=)', 'EventArgs subclass with read-only Old/New', 'Raised via ?.Invoke(this, e)', 'Not raised when the value is unchanged', 'Can explain the memory leak from subscribers that never unsubscribe'],
}, 'public class TemperatureChangedEventArgs : EventArgs {\n}\n\npublic class Thermostat {\n    public double Temperature { get; set; }\n}', r`
public class TemperatureChangedEventArgs : EventArgs {
    public double Old { get; }
    public double New { get; }

    public TemperatureChangedEventArgs(double oldValue, double newValue) {
        Old = oldValue;
        New = newValue;
    }
}

public class Thermostat {
    private double temperature;

    public event EventHandler<TemperatureChangedEventArgs> TemperatureChanged;

    public double Temperature {
        get => temperature;
        set {
            if (value == temperature) return;
            var old = temperature;
            temperature = value;
            OnTemperatureChanged(new TemperatureChangedEventArgs(old, value));
        }
    }

    protected virtual void OnTemperatureChanged(TemperatureChangedEventArgs e) => TemperatureChanged?.Invoke(this, e);
}`),
sr('csharp', 'cs-generic-constraints', 'Generic Constraints', 'Medium', 'Generics', {
  description: `Write <code>Stats.Max&lt;T&gt;(IEnumerable&lt;T&gt;)</code> for any <code>T</code> that can compare itself (throw on empty input), and <code>Repository&lt;T&gt;</code> whose <code>Create()</code> makes a new <code>T</code> with its parameterless constructor and stores it.`,
  hints: ['where T : IComparable<T>', 'where T : class, new() allows `new T()`.', 'Use the enumerator directly to detect "empty" without enumerating twice.'],
  approach: `Constraints unlock members on <code>T</code>: <code>CompareTo</code> via <code>IComparable&lt;T&gt;</code>, <code>new T()</code> via <code>new()</code>.`,
  tasks: ['Max uses where T : IComparable<T>', 'Max enumerates the input only once and throws InvalidOperationException when empty', 'Repository uses where T : class, new()', 'Can explain why `T : IComparable` (non-generic) causes boxing for value types'],
}, 'public static class Stats {\n    // public static T Max<T>(IEnumerable<T> items) where ...\n}\n\npublic class Repository<T> {\n    public T Create() => throw new NotImplementedException();\n}', r`
public static class Stats {
    public static T Max<T>(IEnumerable<T> items) where T : IComparable<T> {
        using var e = items.GetEnumerator();
        if (!e.MoveNext()) throw new InvalidOperationException("empty sequence");
        T best = e.Current;
        while (e.MoveNext()) {
            if (e.Current.CompareTo(best) > 0) best = e.Current;
        }
        return best;
    }
}

public class Repository<T> where T : class, new() {
    private readonly List<T> items = new();

    public T Create() {
        var item = new T();
        items.Add(item);
        return item;
    }

    public int Count => items.Count;
}`),
sr('csharp', 'cs-extension-methods', 'Extension Methods & Iterators', 'Easy', 'Language Features', {
  description: `Write extension methods <code>"some text".WordCount()</code> and <code>source.Batch(size)</code>, which lazily yields consecutive lists of <code>size</code> items (last one may be shorter) using <code>yield return</code>.`,
  hints: ['Extension methods live in a static class; the first parameter has `this`.', 'yield return makes the method a lazy iterator.'],
  approach: `Static class + <code>this</code> parameter. Gotcha to mention: argument checks inside an iterator run only when enumeration starts. (.NET 6+ ships <code>Enumerable.Chunk</code>.)`,
  tasks: ['Extensions are in a non-generic static class', 'WordCount ignores repeated whitespace', 'Batch is lazy (yield return) and handles a short final batch', 'Each batch is a new list (callers can keep them)', 'Can explain deferred argument validation in iterators'],
}, 'public static class Extensions {\n    // public static int WordCount(this string text)\n    // public static IEnumerable<List<T>> Batch<T>(this IEnumerable<T> source, int size)\n}', r`
public static class Extensions {
    public static int WordCount(this string text) =>
        text.Split((char[])null, StringSplitOptions.RemoveEmptyEntries).Length;

    public static IEnumerable<List<T>> Batch<T>(this IEnumerable<T> source, int size) {
        if (size <= 0) throw new ArgumentOutOfRangeException(nameof(size));   // deferred until enumeration starts
        var batch = new List<T>(size);
        foreach (var item in source) {
            batch.Add(item);
            if (batch.Count == size) {
                yield return batch;
                batch = new List<T>(size);
            }
        }
        if (batch.Count > 0) yield return batch;
    }
}`),
sr('csharp', 'cs-records', 'Records and with-Expressions', 'Easy', 'Language Features', {
  description: `Model <code>Address(City, Zip)</code> and <code>Customer(Name, Address, Tags)</code> as records, with a <code>Rename(name)</code> method that returns a changed copy using a <code>with</code> expression. Add a <code>readonly record struct Money(decimal Amount, string Currency)</code>.`,
  hints: ['Positional records generate constructor, properties, Deconstruct, value equality and ToString.', '`this with { Name = name }` copies and changes one property.'],
  approach: `Records for immutable data with value equality. Gotcha: equality on a collection property compares references, not contents.`,
  tasks: ['Uses positional record syntax', 'Rename uses a with-expression (non-destructive mutation)', 'Money is a readonly record struct', 'Can explain why two Customers with equal-content but different Tags lists are not equal'],
}, '// public record Address(...)\n// public record Customer(...)\n// public readonly record struct Money(...)', r`
public record Address(string City, string Zip);

public record Customer(string Name, Address Address, IReadOnlyList<string> Tags) {
    public Customer Rename(string name) => this with { Name = name };
}

public readonly record struct Money(decimal Amount, string Currency);`),
sr('csharp', 'cs-lazy-singleton', 'Lazy<T> Singleton & ConcurrentDictionary', 'Medium', 'Concurrency', {
  description: `Write a thread-safe lazy singleton <code>Settings</code> using <code>Lazy&lt;T&gt;</code>, and an <code>ExpensiveCache</code> whose <code>Get(key)</code> computes each key's value <b>exactly once</b> even when many threads ask for the same key at the same time.`,
  hints: ['Lazy<T> is thread-safe by default (ExecutionAndPublication).', 'ConcurrentDictionary.GetOrAdd may run the factory more than once under contention — store Lazy<int> values so only one runs the real work.'],
  approach: `<code>static readonly Lazy&lt;Settings&gt;</code>; <code>GetOrAdd(key, k =&gt; new Lazy&lt;int&gt;(() =&gt; Compute(k))).Value</code>.`,
  tasks: ['Singleton has a private constructor and a static readonly Lazy<T>', 'Cache stores Lazy<TValue> inside ConcurrentDictionary', 'Can explain why plain GetOrAdd(key, factory) may compute twice', 'Counter updates use Interlocked'],
}, 'public sealed class Settings {\n    public static Settings Instance => throw new NotImplementedException();\n}\n\npublic class ExpensiveCache {\n    public int Get(string key) => throw new NotImplementedException();\n}', r`
public sealed class Settings {
    private static readonly Lazy<Settings> instance = new(() => new Settings());

    public static Settings Instance => instance.Value;

    private Settings() { }
}

public class ExpensiveCache {
    private readonly ConcurrentDictionary<string, Lazy<int>> cache = new();
    private int computations;

    public int Computations => computations;

    public int Get(string key) => cache.GetOrAdd(key, k => new Lazy<int>(() => Compute(k))).Value;

    private int Compute(string key) {
        Interlocked.Increment(ref computations);
        return key.Length;
    }
}`),

// ======================= Go =======================
sr('go', 'go-worker-pool', 'Worker Pool', 'Medium', 'Concurrency', {
  description: `Write <code>SquareAll(nums []int, workers int) []int</code> that squares every number using exactly <code>workers</code> goroutines reading jobs from a channel. <code>result[i]</code> must correspond to <code>nums[i]</code>.`,
  hints: ['Send (index, value) jobs on a channel; close it when done sending.', 'Workers range over the jobs channel; a sync.WaitGroup tells you when all have finished.', 'Each job writes a different index, so no mutex is needed.'],
  approach: `Fixed pool of goroutines + jobs channel + WaitGroup. Writing to distinct slice indices from different goroutines is race-free.`,
  tasks: ['Starts exactly `workers` goroutines', 'Jobs channel is closed by the sender so workers exit', 'WaitGroup Add happens before the goroutine starts; Done is deferred', 'Results keep input order', 'Passes go test -race (no shared writes)'],
}, 'func SquareAll(nums []int, workers int) []int {\n\treturn nil\n}', r`
import "sync"

func SquareAll(nums []int, workers int) []int {
	type job struct{ index, value int }
	jobs := make(chan job)
	results := make([]int, len(nums))
	var wg sync.WaitGroup
	for w := 0; w < workers; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range jobs {
				results[j.index] = j.value * j.value
			}
		}()
	}
	for i, n := range nums {
		jobs <- job{i, n}
	}
	close(jobs)
	wg.Wait()
	return results
}`),
sr('go', 'go-fan-in', 'Fan-In: Merge Channels', 'Medium', 'Concurrency', {
  description: `Write <code>Merge(inputs ...&lt;-chan int) &lt;-chan int</code> that forwards every value from every input channel to one output channel and closes the output once all inputs are closed. Also write a <code>Generate(values ...int)</code> source.`,
  hints: ['One goroutine per input copies values to the output.', 'A separate goroutine waits on a WaitGroup and then closes the output.'],
  approach: `Fan-in pattern: forwarders + a closer goroutine. Only the sender side closes a channel.`,
  tasks: ['Output is closed exactly once, after all inputs are drained', 'Receive-only / send-only channel types in signatures', 'No goroutine leaks when inputs close', 'Generate closes its channel with defer'],
}, 'func Merge(inputs ...<-chan int) <-chan int {\n\treturn nil\n}\n\nfunc Generate(values ...int) <-chan int {\n\treturn nil\n}', r`
import "sync"

func Merge(inputs ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	wg.Add(len(inputs))
	for _, in := range inputs {
		go func(c <-chan int) {
			defer wg.Done()
			for v := range c {
				out <- v
			}
		}(in)
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}

func Generate(values ...int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for _, v := range values {
			out <- v
		}
	}()
	return out
}`),
sr('go', 'go-context-timeout', 'Context Timeouts', 'Medium', 'Concurrency', {
  description: `<code>SlowSquare(ctx, n, delay)</code> returns <code>n*n</code> after <code>delay</code>, or <code>ctx.Err()</code> if the context ends first. Write it, then <code>SquareWithin(n, delay, limit)</code> which gives up after <code>limit</code> and wraps the deadline error with context.`,
  hints: ['select between time.After(delay) and ctx.Done().', 'context.WithTimeout returns a cancel func — always defer it.', 'errors.Is(err, context.DeadlineExceeded) still works through %w wrapping.'],
  approach: `<code>select</code> on the work and <code>ctx.Done()</code>; <code>defer cancel()</code> to release the timer; wrap with <code>%w</code>.`,
  tasks: ['ctx is the first parameter', 'select includes <-ctx.Done() and returns ctx.Err()', 'cancel is deferred', 'Error is wrapped with %w so errors.Is still matches', 'Can explain why time.After in a long-lived loop leaks timers (use time.NewTimer)'],
}, 'import (\n\t"context"\n\t"time"\n)\n\nfunc SlowSquare(ctx context.Context, n int, delay time.Duration) (int, error) {\n\treturn 0, nil\n}\n\nfunc SquareWithin(n int, delay, limit time.Duration) (int, error) {\n\treturn 0, nil\n}', r`
import (
	"context"
	"errors"
	"fmt"
	"time"
)

func SlowSquare(ctx context.Context, n int, delay time.Duration) (int, error) {
	select {
	case <-time.After(delay):
		return n * n, nil
	case <-ctx.Done():
		return 0, ctx.Err()
	}
}

func SquareWithin(n int, delay, limit time.Duration) (int, error) {
	ctx, cancel := context.WithTimeout(context.Background(), limit)
	defer cancel()
	v, err := SlowSquare(ctx, n, delay)
	if errors.Is(err, context.DeadlineExceeded) {
		return 0, fmt.Errorf("square %d: %w", n, err)
	}
	return v, err
}`),
sr('go', 'go-mutex-counter', 'Mutex-Protected Counter', 'Easy', 'Concurrency', {
  description: `Write <code>SafeCounter</code> (a <code>map[string]int</code> guarded by a <code>sync.Mutex</code>) with <code>Inc(key)</code> and <code>Value(key)</code>, and <code>CountConcurrently(keys)</code> that increments each key from its own goroutine.`,
  hints: ['Lock, then defer Unlock.', 'Methods need pointer receivers — copying a struct copies its mutex.', 'Pass the loop variable into the goroutine (or rely on Go 1.22 per-iteration variables).'],
  approach: `Mutex embedded next to the data it guards; pointer receivers; WaitGroup for completion. <code>sync.RWMutex</code> if reads dominate.`,
  tasks: ['Every map access holds the mutex', 'Pointer receivers on all methods', 'Constructor initialises the map', 'WaitGroup waits for all goroutines', 'Can explain why `go vet` warns about copying a sync.Mutex'],
}, 'type SafeCounter struct {\n}\n\nfunc (c *SafeCounter) Inc(key string) {\n}\n\nfunc (c *SafeCounter) Value(key string) int {\n\treturn 0\n}', r`
import "sync"

type SafeCounter struct {
	mu     sync.Mutex
	counts map[string]int
}

func NewSafeCounter() *SafeCounter {
	return &SafeCounter{counts: make(map[string]int)}
}

func (c *SafeCounter) Inc(key string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.counts[key]++
}

func (c *SafeCounter) Value(key string) int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.counts[key]
}

func CountConcurrently(keys []string) *SafeCounter {
	c := NewSafeCounter()
	var wg sync.WaitGroup
	for _, k := range keys {
		wg.Add(1)
		go func(key string) {
			defer wg.Done()
			c.Inc(key)
		}(k)
	}
	wg.Wait()
	return c
}`),
sr('go', 'go-error-wrapping', 'Errors: Sentinel, Custom, Wrapping', 'Easy', 'Errors', {
  description: `Define a sentinel <code>ErrNotFound</code> and a custom <code>*ValidationError{Field}</code>. <code>FindUser(id)</code> returns a validation error for <code>id &lt;= 0</code>, a <i>wrapped</i> <code>ErrNotFound</code> for unknown ids, and <code>"ada"</code> for id 1. <code>Describe(err)</code> classifies errors with <code>errors.Is</code> / <code>errors.As</code>.`,
  hints: ['fmt.Errorf("...: %w", err) wraps while adding context.', 'errors.Is matches sentinels through wrapping; errors.As extracts a typed error.'],
  approach: `Sentinel for "what happened", typed error for "with details", <code>%w</code> for context. Never compare wrapped errors with <code>==</code>.`,
  tasks: ['Sentinel created once with errors.New at package level', 'Custom error type implements Error() on a pointer receiver', 'Wrapping uses %w (not %v)', 'Describe uses errors.Is and errors.As, not == or type assertions', 'Can explain the typed-nil-interface gotcha when returning a nil *ValidationError as error'],
}, 'import "errors"\n\nvar ErrNotFound = errors.New("not found")\n\nfunc FindUser(id int) (string, error) {\n\treturn "", nil\n}\n\nfunc Describe(err error) string {\n\treturn ""\n}', r`
import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

type ValidationError struct {
	Field string
}

func (e *ValidationError) Error() string { return "invalid " + e.Field }

func FindUser(id int) (string, error) {
	if id <= 0 {
		return "", &ValidationError{Field: "id"}
	}
	if id != 1 {
		return "", fmt.Errorf("find user %d: %w", id, ErrNotFound)
	}
	return "ada", nil
}

func Describe(err error) string {
	var ve *ValidationError
	switch {
	case err == nil:
		return "ok"
	case errors.Is(err, ErrNotFound):
		return "missing"
	case errors.As(err, &ve):
		return "bad field " + ve.Field
	default:
		return "unknown"
	}
}`),
sr('go', 'go-generics', 'Generics: Map, Filter, Reduce, Sum', 'Easy', 'Generics', {
  description: `Write generic <code>Map</code>, <code>Filter</code> and <code>Reduce</code> over slices, plus <code>Sum[T Number]</code> where <code>Number</code> is a type-set constraint allowing <code>int</code>, <code>int64</code>, <code>float64</code> and types derived from them.`,
  hints: ['func Map[T, U any](items []T, fn func(T) U) []U', 'type Number interface { ~int | ~int64 | ~float64 } — ~ includes named types like `type Celsius float64`.'],
  approach: `Type parameters + a union constraint. Preallocate with <code>make([]U, 0, len(items))</code>.`,
  tasks: ['Map/Filter/Reduce are generic with `any` constraints', 'Number uses ~ to admit derived types', 'Map preallocates capacity', 'Zero value of T used as Sum’s start (var total T)'],
}, 'func Map[T, U any](items []T, fn func(T) U) []U {\n\treturn nil\n}\n\nfunc Filter[T any](items []T, keep func(T) bool) []T {\n\treturn nil\n}', r`
func Map[T, U any](items []T, fn func(T) U) []U {
	out := make([]U, 0, len(items))
	for _, item := range items {
		out = append(out, fn(item))
	}
	return out
}

func Filter[T any](items []T, keep func(T) bool) []T {
	var out []T
	for _, item := range items {
		if keep(item) {
			out = append(out, item)
		}
	}
	return out
}

func Reduce[T, A any](items []T, initial A, fn func(A, T) A) A {
	acc := initial
	for _, item := range items {
		acc = fn(acc, item)
	}
	return acc
}

type Number interface {
	~int | ~int64 | ~float64
}

func Sum[T Number](items []T) T {
	var total T
	for _, v := range items {
		total += v
	}
	return total
}`),
sr('go', 'go-rate-limiter', 'Rate Limiting with time.Ticker', 'Medium', 'Concurrency', {
  description: `Write <code>Process(requests, interval, handle)</code> that calls <code>handle</code> for each request at most once per <code>interval</code>, and <code>Bursty(requests, burst, interval, handle)</code> that allows up to <code>burst</code> requests immediately and then refills one token per <code>interval</code> (token bucket).`,
  hints: ['Receive from ticker.C before each request.', 'A buffered channel of size burst is a token bucket; a goroutine refills it on each tick.', 'Stop tickers and the refill goroutine when done.'],
  approach: `Ticker = steady rate; buffered channel = bucket capacity. Production code would use <code>golang.org/x/time/rate</code>.`,
  tasks: ['ticker.Stop() is deferred', 'Bursty pre-fills the bucket with `burst` tokens', 'Refill never blocks (select with default when full)', 'Refill goroutine exits when processing ends (no leak)'],
}, 'import "time"\n\nfunc Process(requests []int, interval time.Duration, handle func(int)) {\n}\n\nfunc Bursty(requests []int, burst int, interval time.Duration, handle func(int)) {\n}', r`
import "time"

func Process(requests []int, interval time.Duration, handle func(int)) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	for _, r := range requests {
		<-ticker.C
		handle(r)
	}
}

func Bursty(requests []int, burst int, interval time.Duration, handle func(int)) {
	tokens := make(chan struct{}, burst)
	for i := 0; i < burst; i++ {
		tokens <- struct{}{}
	}
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	done := make(chan struct{})
	defer close(done)
	go func() {
		for {
			select {
			case <-ticker.C:
				select {
				case tokens <- struct{}{}:
				default: // bucket full
				}
			case <-done:
				return
			}
		}
	}()
	for _, r := range requests {
		<-tokens
		handle(r)
	}
}`),
sr('go', 'go-interfaces-sort', 'Interfaces: Stringer and sort', 'Easy', 'Interfaces', {
  description: `Give <code>Person{Name, Age}</code> a <code>String()</code> method (so <code>fmt.Println</code> prints <code>Ada (36)</code>), implement <code>sort.Interface</code> on <code>ByAge</code>, and write <code>SortByAge</code> (stable) and <code>SortByName</code> (with <code>sort.Slice</code>).`,
  hints: ['Interfaces are satisfied implicitly — just define the methods.', 'sort.Interface = Len, Less, Swap.', 'sort.Stable keeps equal elements in their original order.'],
  approach: `Implicit interface satisfaction; a named slice type for <code>sort.Interface</code>; <code>sort.Slice</code> for one-off orders (or <code>slices.SortFunc</code> in Go 1.21+).`,
  tasks: ['String() has a value receiver so both Person and *Person print nicely', 'ByAge implements Len/Less/Swap', 'SortByAge is stable', 'SortByName uses sort.Slice with a closure', 'Can explain implicit interface satisfaction'],
}, 'type Person struct {\n\tName string\n\tAge  int\n}', r`
import (
	"fmt"
	"sort"
)

type Person struct {
	Name string
	Age  int
}

func (p Person) String() string { return fmt.Sprintf("%s (%d)", p.Name, p.Age) }

type ByAge []Person

func (a ByAge) Len() int           { return len(a) }
func (a ByAge) Swap(i, j int)      { a[i], a[j] = a[j], a[i] }
func (a ByAge) Less(i, j int) bool { return a[i].Age < a[j].Age }

func SortByAge(people []Person) {
	sort.Stable(ByAge(people))
}

func SortByName(people []Person) {
	sort.Slice(people, func(i, j int) bool { return people[i].Name < people[j].Name })
}`),
);
})();
