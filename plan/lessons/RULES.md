# Lesson rules

Every lesson in `plan/lessons/` must follow these rules. `npm run check-lessons` checks them and fails on any lesson that breaks one. The lesson generator uses this file as its instructions and re-writes any lesson that fails the check.

## Format

- Markdown only. Slides are separated by a line containing only `---`.
- The file may start with one HTML comment (`<!-- lesson: ... -->`). Nothing else may come before the first slide.
- Every slide starts with exactly one level-1 heading: `# Slide title`.
- Required slides use the **exact titles** below (a required title may be followed by a colon and more words, for example `# Step 2: run and lint`).
- 14 to 24 slides in total.
- At most **150 words of prose per slide**, not counting code blocks and tables. Prefer bullets.
- Code goes in fenced blocks with a language tag. Code must be complete and runnable: no `...` placeholders, no "rest of the code here".
- Architecture diagrams go in ```` ```text ```` blocks, drawn with boxes and arrows.
- Callouts are blockquotes starting with `> **Tip:**`, `> **Watch out:**` or `> **Interview:**`, at most one per slide.
- No HTML, no images, no emoji. Don't invent URLs; name sources by title (for example "FastAPI docs, Tutorial: Request Body").
- If something is uncertain (a version, a chapter number, a price), say so on the slide instead of stating it as fact.

## Session types

The type comes from the session name:

| Type | Session names |
|---|---|
| `ai` | Python, LLM, RAG, Evals, Agents, MCP, Production, Safety, Fine-tuning |
| `design` | Design #1 to Design #50 |
| `project` | Weekend N · Sat / Sun |
| `career` | Job hunt · ... |

## Required slides for every lesson, in this order

1. `# Today`: first slide. What the session is, why an AI engineer job needs it, and what you'll have at the end. One line each, plus the time it takes.
2. `# Before you start`: 3 bullets recapping what this builds on (yesterday's session, or the setup you need on day one).
3. Concept slides: teach the ideas from first principles with real numbers and small examples. Compare with TypeScript, Node or AWS when it helps. Any titles.
4. Type-specific slides (below).
5. `# Common mistakes`: 4 or 5 mistakes, each with the fix.
6. `# Check yourself`: 4 or 5 numbered questions, with no answers on this slide.
7. `# Answers`: the answers, numbered to match.
8. `# Recap`: exactly 5 bullets.
9. `# Sources`: 2 to 4 official docs or book chapters to open if stuck, by title.
10. `# Flashcards`: last slide. 5 to 8 cards, each written as two lines:

```markdown
- Q: What does `uv add --dev pytest` change?
  A: Adds pytest to the dev dependencies in pyproject.toml, updates uv.lock and installs it into .venv.
```

## Extra required slides by type

**`ai` (evening sessions)**
- At least one `# Step N: ...` walkthrough slide, following the session's steps in order, with complete code and the expected output.
- `# Break it`: one deliberate change to make, what will fail, and why. Doing this is part of the session.
- `# Say it in 2 minutes`: the outline for the daily recording (problem, what you built, one thing you learned, one thing you'd improve).

**`design` (morning sessions)**
- `# Architecture`: a `text` diagram of the design or concept.
- `# Estimate`: a worked estimate with real numbers and the decision it leads to.
- `# Tradeoffs`: at least 2, each as option A vs option B and when to pick each.
- `# AI angle`: how the topic shows up in an AI product.
- `# Interview questions`: 4 questions with short model answers.
- `# Present it in 5 minutes`: the order you'd say it out loud, as numbered points.

**`project` (weekends)**
- `# What we're adding`: a `text` diagram of what you're building today and how it connects to what exists.
- At least one `# Step N: ...` slide with the commands and code.
- `# AWS services and permissions`: the services used and the IAM actions each part needs.
- `# Cost`: what today's resources cost (with the assumption) and how to keep it low.
- `# Debugging`: the 3 or 4 most likely failures and how to find the cause.
- `# Done when`: a checklist of what must be true before you stop.

**`career` (job hunt evenings)**
- `# Example`: a filled-in example (a resume bullet, a story, a message).
- `# Done when`: a checklist.

## How to use a lesson

Reading is about a quarter of the session. Read the slides, then do the steps yourself: type the code, don't paste it. Try "Check yourself" before you look at the answers, do "Break it", record "Say it in 2 minutes", and copy the flashcards into your deck.
