# DrillBit

A local, offline-first practice tool for coding interviews and language review. Pick a language, solve problems in the
browser, run them against tests, and grade yourself: everything you grade comes back on a spaced-review schedule.

Open `index.html` in a browser (double-click works). Nothing to install. The first Python, TypeScript or SQL run
downloads that runtime from jsDelivr once; JavaScript runs with no download at all.

## What is in it

| Language | Coding problems | Concept cards | How answers are checked |
|---|---|---|---|
| Python | 84 | 18 | Runs in the browser (Pyodide 0.29.3) against tests |
| JavaScript | 85 | 18 | Runs in the browser against tests |
| TypeScript | 71 | 18 | Transpiled in the browser (typescript 5.9.3), then run against tests |
| SQL | 19 | 8 | Runs in SQLite in the browser (sql.js 1.13.0) against seeded tables |
| Java, C++, C#, Go | 71–73 each | 18 each | Self-review: a task checklist plus a reference solution |

- **Core interview set** (64 problems, in all seven general-purpose languages): arrays and hashing, two pointers, sliding
  window, stack, binary search, linked lists, trees, heaps, intervals, backtracking, graphs, dynamic programming, greedy,
  bit manipulation, matrix and design problems: the Blind 75 / Grind 75 style canon.
- **Language-specific problems**: debounce, throttle, Promise.all and event emitters in JS; generics and type modeling in
  TS; decorators, generators and context managers in Python; immutability, equals/hashCode and concurrency in Java; rule of
  five and RAII in C++; LINQ, async and IDisposable in C#; worker pools, context and errors in Go.
- **Fix the bug**: buggy code with a failing test suite (off-by-one, aliasing, closures in loops, float money, mutable
  defaults…).
- **Concept cards**: short questions with model answers (complexity, memory, concurrency, ACID, CAP, plus 8 per language).
- **Fresh tests**: 57 problems have input generators. *Fresh tests* runs your code on 5 never-seen random inputs whose
  answers come from the verified reference, so you cannot pass by memorising the examples.
- **From your code** (optional): problems built from your own repositories; see below.

## Using it

- **Dashboard**: problems solved, streak, what is due today, progress per language, review queue, topic mastery and a
  26-week activity map.
- **Workspace** (`#/python/two-sum`): filter by search, difficulty, status, kind and topic. Tab indents (Escape then Tab
  leaves the editor), Enter keeps the indent, Ctrl+Enter runs the tests. Your code is saved per problem and language in
  the browser.
- **Scaffold**: stuck on a blank page? *Scaffold* loads the reference with one key line left out and marked
  `TODO: write this line (it starts with "…")`, and selects that line for you. On "fix the bug" problems it marks the line
  with the bug instead. Lines inside `while` loops are never left out (a missing loop exit would freeze the tab). Using a
  scaffold counts as viewing the reference. A few very short references have no line that can safely be left out, so they
  have no Scaffold button.
- **Grading**: *Again / Hard / Good / Easy* move the problem between Leitner boxes that come back after 1, 3, 7, 14 and
  30 days. Opening the reference keeps a problem in its current box.
- **Timer**: 15, 25 or 40 minutes. *Mock interview* picks an unsolved Medium problem, starts 40 minutes and locks the
  hints and the reference until time is up.

Progress lives in `localStorage` for the page. Opening it from a different folder or browser starts fresh.

## Problems from your own code

```
node scripts/catalog.mjs                 # scans the folder that contains this repo (e.g. ~/source/repos)
node scripts/catalog.mjs D:/work --max 300
```

It walks the folders (skipping `node_modules`, `.git`, build output, virtualenvs, tests and files over 256 KB), finds
documented functions of 3–60 lines in Python, JS/TS, Java, C#, Go and C++, and writes `problems/catalog.js` with two items
per function:

- **Rebuild f()**: you get the doc comment and signature, write the body, then compare with your original.
- **What does f() do?**: you get the code without its docs and explain it; the doc comment is the answer.

Functions whose code or docs mention keys, tokens, passwords, credentials or private keys are skipped. Everything stays on
your machine: the script makes no network requests, and `problems/catalog.js` is git-ignored. **Do not publish it**, because it
contains your code. Delete the file to remove the section.

## How it was designed

Research that shaped the problem list and the runtime choice:

- Problem selection: the Tech Interview Handbook's Grind 75 and "best practice questions" lists, and GreatFrontEnd for
  JavaScript/TypeScript front-end questions (debounce, throttle, promise utilities, deep clone…). The problem statements
  here are written from scratch; nothing is copied from LeetCode-style sites.
- Code execution options compared:

| Option | Pros | Cons |
|---|---|---|
| In-browser runtimes (chosen) | Offline after first load, private, no server, instant | Java/C++/C#/Go cannot run; a CPU-bound infinite loop freezes the tab |
| Piston (self-hosted) | Runs 50+ languages in sandboxes | Needs Docker and a server to maintain |
| Judge0 (hosted or self-hosted) | Mature judge API, many languages | API keys and sending code to a service, or running its stack yourself |

  For a personal review tool, privacy and zero setup won, so the compiled languages use self-review with a checklist. The
  references in those languages are still compile-checked by `verify` (see below).

## Layout

```
index.html            page, styles and script order (harness → problems → generators → catalog → app)
app.js                UI: dashboard, workspace, runtime loaders, timer, grading
harness.js            engine: problem registry, starter code per language, runners and comparison (no DOM)
problems/*.js         problem data: core-*, languages*, debug, sql, concepts; generators.js adds fresh-test generators
scripts/verify.mjs    the one check (below)
scripts/catalog.mjs   the "from your code" generator
logo.svg              logo and favicon
```

### Adding a problem

Call `Practice.add({...})` in a `problems/*.js` file:

- `id`, `title`, `difficulty` (Easy/Medium/Hard), `topic`, `langs` (`'core'` or a list), `description` (HTML), `hints`,
  `approach`, `solutions` keyed by language.
- Function problems: `sig: { fn, params: [[name, type]], ret }` and `tests: [{ args, expected }]`. Starters are generated
  for every language from `sig`. Optional `compare`: `unordered`, `unorderedDeep` or `float`.
- Class problems: `design` with `ops/args/expected` tests. Behaviour problems: `checks: [{ name, code }]`, which return
  `true` in JS/TS and use `assert` in Python.
- SQL: `tests: [{ name, setup, rows }]`, `columns`, and `ordered` when row order matters.
- Self-review languages: `tasks` (a checklist) and a reference in `solutions`.
- Optional `gen(R)` in `problems/generators.js` returns random arguments for Fresh tests.

Then run `node scripts/verify.mjs`.

## Verify

```
node scripts/verify.mjs
```

It loads every data file the page loads, checks the shape of every problem, and runs every reference solution against its
own tests: JS and TS in-process, and Python and SQL through the local `python`. It also runs every generator 25 times and
checks that the Python reference agrees with the JavaScript one on those inputs. It checks that every "fix the bug" starter
fails, that every JS/Python scaffold parses, finishes within 10 s, and fails until its marked line is written, that the catalog extractor works in all seven languages, and it compiles the Java (javac) and C# (dotnet) references.
C++ (`g++`), Go (`go`) and TypeScript (`npm i -D typescript`) are checked when installed and reported as SKIPPED
otherwise. A skip is not a pass.

## Known limits

- JavaScript/TypeScript run on the page's thread: a synchronous infinite loop freezes the tab (reload it; your code was
  saved). Python's infinite loop does the same.
- TypeScript is transpiled, not type-checked: type errors do not fail a run.
- C++ and Go references are only compile-checked where `g++`/`go` exist. On the machine this was built on, they were not
  installed, so those references are unverified.
- Java, C++, C# and Go answers are self-graded.
