<!-- lesson: Python · Setup and core language · written by hand, follows RULES.md -->

# Today

- **What:** a modern Python toolchain (uv) and the core language, learned by comparing it with TypeScript.
- **Why it matters:** almost every AI library is Python-first: the Anthropic SDK, Hugging Face, LangGraph and eval tools. AI engineer interviews expect clean, typed Python written quickly.
- **What you'll have:** `logtool`, a typed CLI that reads a JSON log file and prints the 5 most common error types, pushed to GitHub.
- **Time:** about 1 hour, plus 15 minutes for the README and recording.

---

# Before you start

- This is the first evening, so there's nothing to recap. You need a terminal, VS Code, git and a GitHub account.
- You already know the ideas (types, classes, errors, collections) from TypeScript. Tonight is mostly mapping them to Python syntax.
- Install the VS Code "Python" extension now (it includes Pylance for type checking).

---

# uv is your npm

In Node you use nvm, npm, `package.json` and `node_modules`. In modern Python, **uv** does all of that in one fast tool.

| Node | Python with uv |
|---|---|
| `nvm install 20` | `uv python install 3.12` |
| `npm init` | `uv init logtool` |
| `npm install zod` | `uv add pydantic` |
| `npm install -D jest` | `uv add --dev pytest` |
| `package.json` | `pyproject.toml` |
| `package-lock.json` | `uv.lock` (commit it) |
| `node_modules/` | `.venv/` (a virtual environment) |
| `npx tsx file.ts` | `uv run python file.py` |

A **virtual environment** is a folder with its own Python and packages, so projects don't clash. uv creates and uses `.venv` for you.

---

# Types are hints, not a compiler

Python type hints look like TypeScript annotations, but **Python does not enforce them at runtime**. Editors and checkers such as Pylance and mypy read them.

```python
name: str = "logtool"
maybe: str | None = None        # like string | null
counts: dict[str, int] = {}     # like Record<string, number>
pair: tuple[str, int] = ("TimeoutError", 3)

def greet(user: str, times: int = 1) -> str:
    return f"hi {user} " * times
```

| TypeScript | Python |
|---|---|
| `string`, `number`, `boolean` | `str`, `int` or `float`, `bool` |
| `string[]` | `list[str]` |
| `T \| null` | `T \| None` |

> **Tip:** In VS Code settings, set "Python › Analysis: Type Checking Mode" to `basic` to get red squiggles like TypeScript.

---

# Dataclasses: a typed record for free

A **dataclass** generates the constructor, a readable `repr` and equality from typed fields, like a TypeScript class with public constructor parameters.

```python
from dataclasses import dataclass

@dataclass(frozen=True)   # frozen = immutable, like readonly
class LogEntry:
    ts: str
    level: str
    type: str
    msg: str

e = LogEntry(ts="2026-11-09T07:00:00Z", level="ERROR",
             type="TimeoutError", msg="db call timed out")
print(e.type)   # TimeoutError
print(e)        # LogEntry(ts='2026-11-09T07:00:00Z', level='ERROR', ...)
```

Dataclasses do **no validation**: `LogEntry(ts=1, level=2, type=3, msg=4)` works. Tomorrow, Pydantic adds runtime validation, like Zod.

---

# Comprehensions, errors and `with`

```python
# filter + map in one line (TS: entries.filter(...).map(...))
error_types = [e.type for e in entries if e.level == "ERROR"]

# errors: try/except instead of try/catch, raise instead of throw
class LogFileError(Exception):
    pass

try:
    data = open("missing.json", encoding="utf-8").read()
except FileNotFoundError:
    raise LogFileError("No log file at missing.json") from None

# with = try/finally cleanup done for you
with open("logs.json", encoding="utf-8") as f:
    text = f.read()
# the file is closed here, even if read() failed
```

Catch **specific** exceptions. A bare `except:` hides bugs, like an empty `catch {}`.

---

# Counter: the tool for "top N"

```python
from collections import Counter

types = ["TimeoutError", "KeyError", "TimeoutError", "DBError", "TimeoutError"]
c = Counter(types)
print(c.most_common(2))   # [('TimeoutError', 3), ('KeyError', 1)]
```

In TypeScript you'd `reduce` into an object, convert it to entries and sort. Here it's one line, and you'll use it constantly in evals and log analysis.

---

# Step 1: install uv and Python

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
# open a new terminal so uv is on your PATH
uv --version
uv python install 3.12
```

Expected output: a version line such as `uv 0.x.y` (your version will differ), then a message that Python 3.12 was installed.

> **Watch out:** macOS ships an old system Python. Never `pip install` into it; always go through uv.

---

# Step 2: create the project

```bash
uv init --package logtool
cd logtool
uv add --dev ruff pytest
git init
code .
```

`--package` gives you the **src layout**, which stops imports from accidentally picking up the wrong files:

```text
logtool/
├── pyproject.toml
├── uv.lock
├── src/
│   └── logtool/
│       └── __init__.py
└── tests/        (create this folder yourself)
```

`ruff` is your ESLint plus Prettier. `pytest` is your Jest.

---

# Step 3 and 4: notes and sample data

**Step 3 (15 min):** create `notes.md` and write one line for each comparison: type hints vs TS types, `@dataclass` vs interface, comprehension vs map/filter, try/except vs try/catch, `with` vs try/finally. Skim sections 5, 8 and 9 of the official Python tutorial if a comparison isn't clear.

**Step 4 (5 min):** ask an LLM for *"a JSON array of 50 log objects with fields ts (ISO time), level (INFO, WARN or ERROR), type (one of 8 error class names) and msg; about 30 should be ERROR"*. Save it as `logs.json` in the project root. It should look like:

```json
[
  {"ts": "2026-11-09T07:00:01Z", "level": "ERROR", "type": "TimeoutError", "msg": "payment API timed out after 3s"},
  {"ts": "2026-11-09T07:00:04Z", "level": "INFO", "type": "Request", "msg": "GET /orders 200"}
]
```

---

# Step 5: write the CLI

Create `src/logtool/cli.py`:

```python
import json
import sys
from collections import Counter
from dataclasses import dataclass


@dataclass(frozen=True)
class LogEntry:
    ts: str
    level: str
    type: str
    msg: str


class LogFileError(Exception):
    pass


def load(path: str) -> list[LogEntry]:
    try:
        with open(path, encoding="utf-8") as f:
            raw = json.load(f)
    except FileNotFoundError:
        raise LogFileError(f"No log file at {path}") from None
    return [LogEntry(**item) for item in raw]
```

---

# Step 5 continued: top errors and main

Add to the same file:

```python
def top_errors(entries: list[LogEntry], n: int = 5) -> list[tuple[str, int]]:
    return Counter(e.type for e in entries if e.level == "ERROR").most_common(n)


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print("usage: python -m logtool.cli <logs.json>", file=sys.stderr)
        return 2
    try:
        entries = load(argv[1])
    except LogFileError as err:
        print(f"error: {err}", file=sys.stderr)
        return 1
    for error_type, count in top_errors(entries):
        print(f"{count:>4}  {error_type}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
```

`if __name__ == "__main__":` means "only run when executed directly, not when imported", like `require.main === module` in Node.

---

# Step 6: run and lint

```bash
uv run python -m logtool.cli logs.json
uv run python -m logtool.cli missing.json
uv run ruff check . --fix
uv run ruff format .
```

Expected output (your counts will differ):

```text
  14  TimeoutError
   6  DBError
   4  KeyError
   3  ValidationError
   2  RateLimitError
error: No log file at missing.json
All checks passed!
```

If you see `ModuleNotFoundError: No module named 'logtool'`, check that `src/logtool/__init__.py` exists and you ran `uv init --package`.

---

# Step 7: README, recording, push

```bash
git add .
git commit -m "logtool: typed CLI for top error types"
gh repo create logtool --public --source . --push
```

(`gh` is the GitHub CLI. Without it, create the repo on github.com and follow its "push an existing repository" instructions.)

README sections: what it does, how to run it (`uv run python -m logtool.cli logs.json`), example output, and what's next (an API tomorrow).

---

# Break it

Change one line in `logs.json` so an object is missing the `msg` field, then run the CLI again.

**What fails:** `TypeError: LogEntry.__init__() missing 1 required positional argument: 'msg'`, and the whole run crashes on one bad line.

**Why:** `LogEntry(**item)` passes the dict's keys as arguments, and dataclasses require every field. Nothing validated the data before it reached your code, and nothing caught the error.

**What to notice:** real log files always contain bad lines. Tomorrow you'll use Pydantic to validate each line and skip bad ones with a warning instead of crashing. Put the field back before moving on.

---

# Say it in 2 minutes

Record yourself (phone or screen recording) answering these in order:

1. **Problem:** "On-call engineers need to see the most common errors in a log file quickly."
2. **What I built:** a typed Python CLI using a dataclass, `json`, and `Counter.most_common`, set up with uv and linted with ruff.
3. **One thing I learned:** for example, that type hints aren't enforced at runtime, which is why one bad log line crashed it.
4. **One thing I'd improve:** validate each line and skip bad ones (that's tomorrow), and add tests.

Don't script it word for word. Talking through it is the practice.

---

# Common mistakes

- **Using the system Python or `pip install` globally.** Fix: always `uv add` and `uv run`.
- **Mutable default arguments** such as `def f(items: list = [])`, which share one list across calls. Fix: default to `None`, then create the list inside.
- **Using `is` to compare values.** Fix: use `is` only for `None`; use `==` for everything else.
- **Forgetting `encoding="utf-8"`** when opening files, which breaks on non-English text on some systems. Fix: always pass it.
- **Mixing tabs and spaces.** Fix: let `ruff format` handle indentation (4 spaces).

---

# Check yourself

1. What does `uv add --dev pytest` change in your project?
2. Will `def f(x: int)` reject `f("hi")` when the code runs?
3. Why use `with open(...)` instead of `open()` on its own?
4. What does `Counter(items).most_common(3)` return?
5. Why did one missing field crash the whole CLI in "Break it"?

---

# Answers

1. It adds pytest to the dev dependencies in `pyproject.toml`, updates `uv.lock` and installs it into `.venv`.
2. No. Type hints are for tools; Python runs it and only fails if the code does something a string can't do.
3. It closes the file automatically, even when an exception is raised inside the block.
4. A list of the 3 most common `(item, count)` tuples, highest count first.
5. `LogEntry(**item)` requires every field, the data was never validated, and the error wasn't caught.

---

# Recap

- `uv` replaces nvm and npm: `uv init --package`, `uv add`, `uv run`.
- Type hints are like TypeScript types that nobody enforces at runtime; use them everywhere anyway.
- `@dataclass` gives you a typed record with a free constructor but no validation.
- Comprehensions replace filter plus map; `with` replaces try/finally cleanup.
- `Counter.most_common(n)` is the one-line answer to "top N".

---

# Sources

- uv documentation, "Getting started" and "Working on projects".
- The Python Tutorial (docs.python.org), sections 5 "Data Structures", 8 "Errors and Exceptions" and 9 "Classes".
- Python docs, `dataclasses` and `collections.Counter`.

---

# Flashcards

- Q: What is the uv equivalent of `npm install -D jest`?
  A: `uv add --dev pytest`
- Q: Does Python enforce type hints at runtime?
  A: No. Editors and checkers such as Pylance and mypy use them; the interpreter ignores them.
- Q: What does `@dataclass(frozen=True)` give you?
  A: An immutable class with a generated constructor, repr and equality, but no validation.
- Q: Rewrite `entries.filter(e => e.ok).map(e => e.id)` in Python.
  A: `[e.id for e in entries if e.ok]`
- Q: What does a `with` block guarantee?
  A: Cleanup (for example closing a file) runs even if an exception is raised.
- Q: How do you get the 5 most common items in a list?
  A: `Counter(items).most_common(5)`
- Q: What does `if __name__ == "__main__":` mean?
  A: Run this only when the file is executed directly, not when it's imported.
