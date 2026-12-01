<!-- lesson: Design #1 · written by hand, follows RULES.md -->

# Today

- **What:** the 4-step structure every system design interview follows, plus quick estimation maths.
- **Why it matters:** most candidates fail design rounds by drawing boxes before they know the requirements or the numbers. A clear structure is half the score, and AI engineer loops include design rounds.
- **What you'll have:** a framework you can run without thinking, a table of numbers to memorise, and three practised estimates, one of them for an LLM product.
- **Time:** 2 hours.

---

# Before you start

- This is day one, so there's nothing to recap. You only need paper or Excalidraw and a timer.
- Create a `design-notes/` folder. Every design morning adds one file to it; it becomes your revision deck.
- Have Alex Xu's "System Design Interview" Vol 1 nearby. Chapters 2 and 3 cover today's material if you want a second explanation.

---

# The 4 steps

In a 45-minute interview, spend your time roughly like this:

| Step | Minutes | Output |
|---|---|---|
| 1. Requirements and scope | 5–8 | Functional and non-functional requirements, what's out of scope |
| 2. Estimates | 3–5 | Users, QPS, storage, bandwidth: only what drives decisions |
| 3. API and high-level design | 10–15 | Endpoints, data model, a box diagram that works end to end |
| 4. Deep dives | 15–20 | 2–3 hard parts in detail: bottlenecks, failures, scaling |

Keep 2–3 minutes at the end to summarise and say what you'd do next.

> **Interview:** Say the plan out loud at the start: "I'll clarify requirements, do quick estimates, sketch the API and design, then go deep on the hardest parts."

---

# Step 1 of the framework: requirements

Write two lists where the interviewer can see them.

**Functional** (what it does), for example a URL shortener:
- Users can shorten a URL; visiting the short URL redirects.
- Optional: custom aliases, expiry, click analytics.

**Non-functional** (how well it does it):
- Scale: how many users, the read-to-write ratio.
- Latency: for example, redirect in under 50 ms at p99.
- Availability vs consistency: can a new link take a second to work everywhere?
- Durability, security and cost.

Ask 3–5 questions, then **state assumptions** instead of waiting: "I'll assume 100M daily users and 100 reads per write. Tell me if that's off."

---

# Numbers to memorise

| Thing | Rough value |
|---|---|
| Seconds in a day | 86,400 ≈ **10^5** |
| 1M requests/day | ≈ **12 QPS** |
| 1B requests/day | ≈ **12,000 QPS** |
| Peak vs average | **2–3×** average |
| 1 KB × 1M items | 1 GB |
| 1 KB × 1B items | 1 TB |
| Memory read | ~100 ns |
| SSD random read | ~100 µs |
| Network round trip, same region | ~0.5–1 ms |
| Network round trip, across continents | ~150 ms |

> **Tip:** Round hard. Interviewers want the order of magnitude and your reasoning, not exact arithmetic.

---

# The estimation recipe

Go in this order and write each line down:

1. **Daily active users** × **actions per user per day** = actions per day.
2. Actions per day ÷ 10^5 = **average QPS**. Multiply by 2–3 for **peak QPS**.
3. Split **reads vs writes**; they scale differently.
4. **Storage** = writes per day × size per item × days kept. Multiply by 3 for replicas.
5. **Bandwidth** = QPS × response size, only when media is involved.

Then say what the number **means**: "20k read QPS is easy with a cache and a few app servers; 365 TB of storage needs a sharded or managed store."

---

# Step 3 of the framework: API first

Write the API before drawing boxes. It forces you to be concrete about inputs and outputs.

```text
POST /urls               { longUrl, alias?, expiresAt? }  ->  { shortUrl }
GET  /{code}             ->  302 redirect to longUrl
GET  /urls/{code}/stats  ->  { clicks, byDay[] }
```

Then walk one request through your design out loud: "A GET hits the load balancer, an app server checks Redis, on a miss it reads the database and fills the cache, then returns a 302."

Only add complexity (sharding, queues, extra caches) once the simple version works end to end.

---

# Architecture

The simplest design that works for most read-heavy web products, and the starting point you'll grow in later topics:

```text
            +-------------+
 client --> | load        | --> +-------------+     +---------+
            | balancer    |     | app servers | --> |  Redis  |  (cache)
            +-------------+     | (stateless) |     +---------+
                                |             | --> +----------+
                                +-------------+     | database |
                                       |            +----------+
                                       v
                                +-------------+
                                | ID generator|
                                +-------------+
```

The app servers are **stateless**, so you can add more behind the load balancer. The cache absorbs reads. The database holds the truth.

---

# Estimate

Twitter-like timeline. Assume 100M daily users; each posts 2 tweets and reads the timeline 20 times a day.

```text
Writes: 100M × 2  = 200M/day ÷ 10^5 ≈ 2,000 QPS   (peak ~5,000)
Reads:  100M × 20 = 2B/day   ÷ 10^5 ≈ 20,000 QPS  (peak ~50,000)

Tweet size ≈ 1 KB (text + metadata)
Storage per day: 200M × 1 KB = 200 GB
5 years: 200 GB × 365 × 5 ≈ 365 TB, × 3 replicas ≈ 1 PB
```

**Decision:** reads are 10× writes, so cache timelines. Storage reaches petabytes, so shard the database and keep media in object storage.

**Your turn (photo app):** 50M daily users, 10% upload one 2 MB photo a day. Work out uploads per second and storage per year before you look at the next slide.

---

# Photo app answer and an LLM estimate

**Photo app:** 5M uploads a day ≈ 50 QPS. Storage ≈ 10 TB a day ≈ 3.7 PB a year. Tiny QPS, huge storage: use S3 with lifecycle rules and a CDN; keep only metadata in the database.

**LLM chat product:** 1M users × 10 messages a day, 1,500 input tokens (prompt plus history) and 300 output tokens per message.

```text
Requests:      10M/day ≈ 100 QPS average, ~300 peak
Input tokens:  10M × 1,500 = 15B per day
Output tokens: 10M × 300   = 3B per day
Cost per day = 15,000 × (input price per 1M tokens)
             +  3,000 × (output price per 1M tokens)
```

Look up the current price per million tokens on the provider's pricing page; prices change often.

---

# Tradeoffs

**Estimate everything vs only what matters**
- Everything: thorough, but eats 10 minutes and the interviewer gets bored.
- Only what drives decisions: QPS for scaling, storage for the database choice. **Pick this** almost always.

**Ask lots of questions vs state assumptions**
- Many questions: safe, but slow, and some interviewers won't answer.
- State assumptions and invite correction: fast and shows judgement. **Pick this**, after 3–5 key questions.

**Start simple vs start "web scale"**
- A simple design first proves it works end to end, then you scale the bottleneck.
- Starting with Kafka, sharding and microservices looks like cargo culting. **Start simple.**

---

# AI angle

In AI products, estimate **tokens**, not only requests:

- **Tokens per second at peak** decides your provider rate-limit tier, or how many GPUs you need if you self-host.
- **Input tokens usually dominate** because every request resends the prompt and history. The biggest cost levers are prompt caching and trimming history.
- **Latency budget:** say "time to first token under 1 second, full answer under 8 seconds" the way you'd say "p99 under 200 ms" for an API.

In the LLM estimate: 3B output tokens a day ÷ 10^5 × 3 for peak ≈ **90,000 output tokens per second**. That number decides whether one provider account is enough.

---

# Interview questions

1. **"Why estimate at all?"** Numbers decide the architecture. 50 QPS fits on one server; 50,000 QPS needs caching and horizontal scaling.
2. **"Your reads are 20,000 QPS. What changes?"** Put a cache in front of the database, run several stateless app servers behind a load balancer, and check the database can handle the cache-miss rate.
3. **"How do you estimate storage?"** Writes per day × size per item × retention, then × 3 for replicas, plus indexes.
4. **"What's the difference between functional and non-functional requirements?"** Functional is what the system does; non-functional is how well (latency, availability, scale, cost). Non-functional ones usually drive the design.

---

# Present it in 5 minutes

Practise this out loud on "design a to-do app with shared lists for 10M users":

1. **Plan (15 s):** "Requirements, estimates, API, design, then deep dives."
2. **Requirements (60 s):** create lists and tasks, share lists, mark done; low latency; high availability.
3. **Estimate (30 s):** 10M × 20 actions a day ≈ 2,000 QPS; storage is small.
4. **API (60 s):** `POST /lists`, `POST /lists/{id}/tasks`, `PATCH /tasks/{id}`, `GET /lists/{id}`.
5. **Design (90 s):** load balancer, stateless servers, Postgres, Redis for hot lists.
6. **Deep dive (60 s):** sharing permissions, or live updates over WebSockets.

Record it. Note every pause longer than 5 seconds.

---

# Common mistakes

- **Drawing boxes before requirements.** Fix: always spend the first 5 minutes on the two requirement lists.
- **Exact maths with no conclusion.** Fix: end every estimate with "so we need…".
- **Naming every technology you know.** Fix: one technology per box, with one reason.
- **Ignoring failure, monitoring and cost.** Fix: in deep dives, ask "what happens when this box dies?"
- **Thinking in silence.** Fix: narrate: "I'm choosing between X and Y because…"

---

# Check yourself

1. What are the 4 steps, and roughly how many minutes does each get?
2. How many QPS is 5 million requests a day, on average and at peak?
3. Write the storage formula.
4. Why do input tokens usually cost more in total than output tokens in a chat product?
5. What do you do when the interviewer won't answer your requirement questions?

---

# Answers

1. Requirements (5–8), estimates (3–5), API and high-level design (10–15), deep dives (15–20).
2. 5M ÷ 10^5 = 50 QPS on average; about 100–150 QPS at peak.
3. Writes per day × size per item × days kept, then × 3 for replicas.
4. Every request resends the system prompt and the conversation history, so input tokens grow with each turn while output stays short.
5. State a reasonable assumption out loud and ask them to correct you, then move on.

---

# Recap

- 4 steps: requirements, estimates, API and high-level design, deep dives.
- 1 day ≈ 10^5 seconds; 1M requests a day ≈ 12 QPS; peak is 2–3× average.
- Every number must lead to a decision.
- Start with the simple design and scale the bottleneck.
- For LLM products, estimate tokens per second and cost per day, not just requests.

---

# Sources

- Alex Xu, "System Design Interview" Vol 1, chapter 2 (back-of-the-envelope estimation) and chapter 3 (a framework for interviews). Chapter numbers may differ between editions.
- "Latency Numbers Every Programmer Should Know" (Jeff Dean's list, widely reproduced).
- Your model provider's pricing page for current token prices.

---

# Flashcards

- Q: What are the 4 steps of a system design interview?
  A: Requirements, estimates, API and high-level design, deep dives.
- Q: How many seconds are in a day, rounded?
  A: About 10^5 (86,400).
- Q: 1 million requests a day is about how many QPS?
  A: About 12 QPS on average; peak is 2–3× that.
- Q: What is the storage formula?
  A: Writes per day × size per item × days kept, × 3 for replicas.
- Q: Functional vs non-functional requirements?
  A: Functional is what the system does; non-functional is how well (latency, availability, scale, cost).
- Q: In an LLM chat product, why do input tokens dominate?
  A: Every request resends the prompt and conversation history.
- Q: What should end every estimate?
  A: A decision, for example "so we need a cache" or "so we shard the database".
