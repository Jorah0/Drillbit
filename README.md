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

The header changes with where you are: **Dashboard** shows your streak and what is due (code reviews and study questions),
**Code** shows the languages with their due counts, **Learn** shows every study topic, and inside a topic it shows that
topic's study tools and how ready you are.

## Learning Center (`#/learn`)

Study for a license or exam, or any topic you add, with multiple-choice questions and flashcards.

| Topic | Questions | Practice exam |
|---|---|---|
| Amateur radio: FCC Technician (Element 2) | 409: the complete official 2026–2030 pool, with its 3 figures | 35 questions, one per group, as on the real exam; 26 to pass |
| Drone pilot: FAA Part 107 + TRUST | 153: the FAA's 33 published sample questions that need no chart figure, word for word, and 120 written for this app from the FAA's official material, each with an explanation, a source and its ACS task | 60 questions, 2 hours, 70% to pass |

- **Study tools** for every topic: *Smart practice* (rounds of 10 with spaced review: due questions, then new ones, misses
  asked again at the end), *Practice exam*, *Flashcards*, *Missed questions*, *Question bank* and *AI tools*. Answer order
  is shuffled so you learn answers, not letters. Keys: 1–6 answer, H hint, Enter next, Space flips a card.
- **Practice exams** come in two kinds: with hints, or under *real-test conditions* (no hints, as on the official test;
  link on the exam page and the topic page, route `#/learn/<topic>/exam/real`). Past results say which kind each was.
- **Certification pools stay official.** The real test asks only the official questions, so a built-in pool gets no AI
  "More questions": only verified variations of its own questions, used in practice and never in exams. The radio pool's
  calculation questions (Ohm's law T5D04–12, power T5C09–11, decibels T5B09–11) are also asked with new numbers: the
  official wording, new values, the answer worked out exactly (`learn/ham-calc.js`). Verify checks that each template,
  given the official numbers, gives back the official question and its official answer.
- **Hints** on every question, in practice, flashcards and practice exams. The first hint says where the answer is in the
  official material: the pool's syllabus group title and the 47 CFR Part 97 rule for radio; the ACS task
  (FAA-S-ACS-10B, e.g. "ACS UA.V.B") and the regulation or handbook chapter for drones. A hint part that would name the
  answer is left out; the 34 radio questions whose answer is in their group's title have a written hint of their own.
  The second hint strikes out half the wrong choices (always leaving one), or shows the answer's first letters on a
  flashcard. An answer given after a hint counts as not yet known, so it comes back the next day; exam results say how
  many questions were hinted.
- **Official sources**: the radio pool is the NCVEC pool word for word, with 47 CFR Part 97 (eCFR) and the FCC.
  The drone topic lists the FAA's own test material: the Remote Pilot Study Guide (FAA-G-8082-22), the Airman
  Certification Standards (FAA-S-ACS-10B), the Pilot's Handbook of Aeronautical Knowledge (FAA-H-8083-25),
  AC 107-2, the FAA sample questions and 14 CFR Part 107.
- **Search** finds topics, areas, questions and study tools at once. No match offers to create the topic or generate it.
- **Your own topics**: *New topic* takes questions in plain text (`## Area`, `Q:`, `* right`, `- wrong`, `A:` for a
  flashcard, optional `Why:`, `Ref:` and `Hint:`). Topics are exported and imported as JSON files to back them up or share them.
- **AI tools** (optional, only when you press a button): plan a new topic's areas and fill it with questions, write more
  questions for one of your topics, write reworded *answer variations* of questions (asked in place of the original about half the
  time in practice, never in practice exams), and attach a free picture from Wikimedia Commons to a question.
  The writer is told the topic's official study material (a built-in topic's sources; for a new topic, the official
  handbooks the plan names, which you can edit) and writes a hint for each question; the fact check rejects a question
  that strays from that material or whose hint gives the answer away.
  Every AI question and variation goes through four checks before it can be added: a format check, two *blind solves*
  (the model and then the verifier model answer it with shuffled choices and no answer key, each in a fresh request: both
  must pick the marked answer, with more than low confidence) and a *fact check* that rejects anything wrong, ambiguous,
  outdated or unsupported. Pictures pass a vision check (relevant, accurate, not misleading). Only items that pass every
  check can be added, and you choose which. Each one is labelled with the model and date, and can be removed from the
  Question bank.
  - **Claude**: paste a Claude API key in *AI settings* (create one in the Claude Console, with a spend limit). The key is
    sent only to api.anthropic.com and is forgotten when the tab closes unless you tick *Remember*. The SDK
    (`@anthropic-ai/sdk` 1.18.0) loads from jsDelivr on first use. Default model: `claude-opus-5-5` for both roles; a
    different verifier model makes the second solve more independent. Each question costs about four model calls.
  - **Ollama**: Ollama refuses pages opened as files, so serve the folder (`python -m http.server 8000`, then open
    <http://localhost:8000>) or start Ollama with `OLLAMA_ORIGINS=*`. Picture checks need a vision model.
  - **Check with a real model**: `node scripts/ai-check.mjs [--topic drone-part107] [--model mistral-small3.2:24b-48k] [--write]`
    blind-solves every question of a built-in topic with a local Ollama model, through the page's own code, and lists each
    disagreement with the stored answer; `--write` also writes 2 new questions and runs them through all four checks. A
    model's answer is a second opinion, not proof: check each disagreement against the cited source. A call that fails is
    reported as a failure, not as a disagreement.
- Rebuild the radio pool from a newer NCVEC release: `pdftotext -layout pool.pdf pool.txt` then
  `node scripts/ham-pool.mjs pool.txt`. The pool is public domain (NCVEC). FAA rules change: check faa.gov/uas before a test.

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
learn.js              Learning Center: spaced review, exams, question format, topics, extras (engine half has no DOM)
learn-ai.js           AI writing, the verification pipeline, Wikimedia Commons pictures, AI settings
learn/*.js            built-in topics (learn/ham-technician.js is generated; learn/ham-calc.js gives its calculations new numbers); learn/figures/ the radio pool's diagrams
scripts/ham-pool.mjs  builds learn/ham-technician.js from the NCVEC pool text
scripts/verify.mjs    the one check (below)
scripts/ai-check.mjs  checks a built-in topic against a real local model (not part of verify)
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
For the Learning Center it checks every built-in topic's shape and figures, the exam formats, the spaced-review queue, the
question format and its errors, the cleaning of imported files, and the AI verification pipeline against a scripted model
(a wrong or unsure blind solve, a rejected fact check or a failed call must each stop an item). No real model or
Wikimedia search is called.
TypeScript is checked with the local compiler from `npm install` (pinned to 5.9.3, the version the page loads). C++
(`g++`) and Go (`go`) are checked when installed and reported as SKIPPED otherwise. A skip is not a pass.

## Known limits

- JavaScript/TypeScript run on the page's thread: a synchronous infinite loop freezes the tab (reload it; your code was
  saved). Python's infinite loop does the same.
- TypeScript is transpiled, not type-checked: type errors do not fail a run.
- C++ and Go references are only compile-checked where `g++`/`go` exist. On the machine this was built on, they were not
  installed, so those references are unverified.
- Java, C++, C# and Go answers are self-graded.
