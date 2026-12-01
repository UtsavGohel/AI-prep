# AI Engineer Switch Roadmap

Oct 26, 2026 · @Utsav Gohel

Day by day from Mon, Nov 9, 2026 to Sun, Mar 28, 2027. Restarted fresh on Nov 8, 2026.

- **System design, Mon / Wed / Fri mornings: 50 grouped topics.** Each morning covers one topic that groups related ideas (for example, scaling covers vertical and horizontal), with an AI angle. Foundations first, then AI components, then full product designs, then timed 45-minute mocks. Tue and Thu mornings are free. The full list is in System design topics.
- **Weekday evenings, 1.5 hours: Python for 3 evenings, then AI one subject at a time.** One topic a day with a small POC. When a subject ends, write a one-page revision note and make it that Sunday's post.
- **Every evening builds on the last.** Each POC adds about 150–250 lines to the previous session's code, so each subject grows one working system, and each system is built on the one before: logtool, then llmkit (your LLM client), then docsearch (built on llmkit), then helpdesk (built on both). docsearch becomes the base of your company search project in January.
- **Catch-up evenings:** about every second Friday is left empty for anything that slipped. Dec 25 and Jan 1 are free days.
- **Weekends: the project.** About 4 hours on Saturday and 2.5 on Sunday, plus a 20-minute weekly review and your post.
- **Interview days:** from December, on a day with a real interview, swap that day's tasks for a 30-minute warm-up and the interview, and write down every question within an hour.
- **Falling behind:** slip the whole plan by a week rather than cramming. The March weeks absorb it.

**Remote job and communication:** target remote roles at about $50k, and spend 15 minutes after each evening POC recording a 2-minute explanation and writing its README. Channels, Mercor and Turing, and dates are in Remote job plan.

## AI subjects in order

| Subject | Dates | Topics, in order | What you'll have at the end |
| --- | --- | --- | --- |
| Python | Nov 9 – Nov 11 | Setup and core language → Pydantic, FastAPI and pytest → Async | **logtool:** a typed, tested, async API |
| LLM fundamentals | Nov 12 – Nov 30 | Tokens and context → Transformers, conceptually → How models are trained → How inference runs → Sampling and calling models → Prompting fundamentals → Advanced prompting → Structured outputs → Tool calling → API reliability → Context and memory → Cost, latency and choosing models | **llmkit:** your own LLM client with streaming, templates, structured output, tools, retries, memory and cost tracking |
| RAG | Dec 1 – Dec 21 | Embeddings → Basic RAG → Document parsing → Evaluating RAG → Chunking → Vector databases → Hybrid search and reranking → Query rewriting → Long context vs RAG → Access control and freshness → Agentic RAG | **docsearch:** search over a company handbook with hybrid search, reranking, permissions and an eval baseline; it becomes the base of your company search project |
| Evals | Dec 23 – Jan 5 | Error analysis → Golden sets, assertions and metrics → LLM as judge → Synthetic test data → Evals in CI → Online evals and feedback | docsearch with an eval suite that runs in CI |
| Agents | Jan 6 – Jan 18 | Workflow patterns → Orchestrator and evaluator patterns → Agent loop from scratch → Frameworks → Multi-agent systems → Human-in-the-loop → Durable execution → Sandboxing → Agent evals | **helpdesk:** an agent built on llmkit and docsearch, with approval, crash-resume and agent evals |
| MCP | Jan 20 – Jan 22 | Basics → Remote servers and auth → Security | docsearch served over MCP with auth and tool-change alerts |
| Production | Jan 25 – Feb 3 | Observability → Caching → Routing and fallback → Throughput and serving on AWS | llmkit and helpdesk with tracing, caching, routing and load limits |
| Safety | Feb 4 – Feb 8 | Prompt injection → Guardrails and PII | helpdesk tested against injection, with PII redaction |
| Fine-tuning | Feb 10 | LoRA, hands on | a LoRA model compared with few-shot |

## System design topics

50 topics, 3 a week on Mon, Wed and Fri mornings.

| # | Date | Topic | Covers |
| --- | --- | --- | --- |
| 1 | Nov 9 | Interview framework and estimation | requirements, estimates, API, high-level design, deep dives; QPS and storage maths for 3 apps. AI angle: estimating tokens per second and model cost per month |
| 2 | Nov 11 | Scaling | vertical vs horizontal scaling, load balancers, stateless services, CDNs, and the AWS service for each. AI angle: scaling stateless API servers in front of a model API |
| 3 | Nov 13 | Databases | SQL vs NoSQL, indexes, DynamoDB partition and sort key design. AI angle: storing conversations, prompts and eval results |
| 4 | Nov 16 | Caching and Redis | cache-aside, write-through, invalidation, eviction, hot keys, Redis data structures. AI angle: caching embeddings and model responses |
| 5 | Nov 18 | Partitioning and replication | sharding, consistent hashing, leader/follower, quorums, CAP, eventual vs strong consistency. AI angle: sharding a vector index |
| 6 | Nov 20 | Queues, idempotency and back-pressure | SQS vs Kafka or Kinesis, ordering, DLQs, retries, idempotency keys. AI angle: queueing LLM jobs when the provider throttles you |
| 7 | Nov 23 | Observability and reliability | metrics, logs, traces, SLOs, common failure modes. AI angle: what to trace on an LLM call: tokens, latency, cost, errors |
| 8 | Nov 25 | Distributed transactions | sagas, the outbox pattern, why 2PC is avoided. AI angle: an agent action that must undo itself when a later step fails |
| 9 | Nov 27 | API design | REST vs gRPC vs GraphQL, pagination, versioning, webhooks. AI angle: designing a /chat and /search API that streams |
| 10 | Nov 30 | Rate limiting and API gateways | token bucket, sliding window, distributed counters, per-user quotas. AI angle: limiting by tokens per minute, not only requests |
| 11 | Dec 2 | Real-time delivery | WebSockets, SSE, long polling, connection fan-out. AI angle: streaming LLM tokens to thousands of clients |
| 12 | Dec 4 | Search fundamentals | inverted index, BM25, OpenSearch or Elasticsearch, relevance tuning. AI angle: why keyword search still matters next to vectors |
| 13 | Dec 7 | Blob storage and media pipelines | S3, presigned URLs, chunked uploads, CDN delivery, thumbnails. AI angle: files flowing into a parsing and embedding pipeline |
| 14 | Dec 9 | Auth and multi-tenancy | OAuth and OIDC, JWT, RBAC vs ABAC, tenant isolation. AI angle: one model and one index serving many customers safely |
| 15 | Dec 11 | Event-driven architecture | pub/sub, EventBridge, event sourcing, CQRS. AI angle: an alarm event that triggers an agent |
| 16 | Dec 14 | Workflows and job scheduling | Step Functions or Temporal, leases, retries, cron at scale. AI angle: long LLM jobs that survive crashes |
| 17 | Dec 16 | Security basics | encryption at rest and in transit, secrets, VPCs, least-privilege IAM. AI angle: what an agent's tools are allowed to touch |
| 18 | Dec 18 | Cost and capacity on AWS | serverless vs containers, autoscaling, reserved vs on-demand. AI angle: a monthly LLM bill: tokens × requests × price |
| 19 | Dec 21 | LLMs inside a product | where the model call sits, latency budgets, streaming, timeouts, fallbacks. AI angle: sync vs async model calls; what the user sees while waiting |
| 20 | Dec 23 | LLM gateway | multi-provider routing, fallback, per-team quotas, cost tracking, key management. AI angle: one front door for every model call in a company |
| 21 | Dec 24 | Vector search | embeddings, ANN indexes (HNSW, IVF), pgvector vs OpenSearch vs a vector database. AI angle: sizing an index: vectors × dimensions × bytes |
| 22 | Dec 28 | RAG architecture end to end | ingest, chunk, hybrid retrieve, rerank, generate with citations. AI angle: where quality is won or lost in each stage |
| 23 | Dec 30 | Document ingestion pipelines | parsing PDFs and scans, OCR, metadata, incremental re-indexing, freshness. AI angle: keeping millions of documents fresh without re-embedding everything |
| 24 | Dec 31 | Permission-aware retrieval | access lists copied at ingest, filter before ranking, per-tenant indexes, leak tests. AI angle: why filtering after the answer is written leaks data |
| 25 | Jan 4 | Semantic and prompt caching | exact vs semantic cache, hit rate vs wrong hits, provider prompt caching. AI angle: cutting LLM cost without serving wrong answers |
| 26 | Jan 6 | Evaluation platform | datasets, runners, LLM judges, CI gates, online evals and feedback. AI angle: blocking a prompt change that makes answers worse |
| 27 | Jan 8 | Guardrails and safety layer | prompt injection, PII redaction, moderation, output checks. AI angle: treating tool output and documents as untrusted input |
| 28 | Jan 11 | Agent architecture | tool calling, the agent loop, step limits, planning, memory. AI angle: when a fixed workflow beats an agent |
| 29 | Jan 13 | Durable agents and human approval | checkpoints, resume after crash, approval gates, idempotent side effects. AI angle: an agent that never sends the same refund twice |
| 30 | Jan 15 | Long-term memory | short vs long-term memory, summaries, a per-user memory store, deletion and privacy. AI angle: memory for millions of users |
| 31 | Jan 18 | LLM observability and feedback | tracing every LLM and tool call, cost per user, thumbs up and down into evals. AI angle: debugging one bad answer from its trace |
| 32 | Jan 20 | Model routing and cost control | small vs large models, batch APIs, budget caps, cascades. AI angle: classifying 1M tickets a day under a cost cap |
| 33 | Jan 22 | Serving open-weight models on GPUs | vLLM, continuous batching, KV cache memory, quantization, autoscaling. AI angle: when self-hosting beats an API |
| 34 | Jan 25 | MCP and tool platforms | tool registry, auth, gateway, audit log, tool-definition change alerts. AI angle: letting many agents use company tools safely |
| 35 | Jan 27 | URL shortener with analytics | ID generation, caching, redirects, click analytics. AI angle: abuse and spam detection on new links |
| 36 | Jan 29 | Chat and messaging system | delivery, ordering, presence, storage. AI angle: adding AI smart replies and summaries |
| 37 | Feb 1 | News feed | fan-out on write vs read, caching, pagination. AI angle: ML ranking and embedding-based recommendations |
| 38 | Feb 3 | Notification system | fan-out, retries, user preferences, rate limits. AI angle: LLM-written daily digests |
| 39 | Feb 5 | File storage and sync | chunked uploads, dedup, sync conflicts. AI angle: search and Q&A over your own files |
| 40 | Feb 8 | E-commerce search | catalog indexing, hybrid search, reranking, latency budget. AI angle: semantic search and "shop by description" |
| 41 | Feb 10 | Payments and refund agent | idempotency keys, ledgers, reconciliation. AI angle: a refund agent with approvals and an audit trail |
| 42 | Feb 12 | Ride-sharing | geo-indexing, location updates, matching. AI angle: ETA prediction and surge pricing as model calls |
| 43 | Feb 15 | Timed mock: ChatGPT-style chat app | design it in 45 minutes and record it. AI angle: streaming, conversation storage, model routing |
| 44 | Feb 17 | Timed mock: enterprise search across Slack, Drive and Jira | design it in 45 minutes and record it. AI angle: connectors, permissions, freshness |
| 45 | Feb 19 | Timed mock: customer support agent with human handoff | design it in 45 minutes and record it. AI angle: tools, escalation rules, quality measurement |
| 46 | Feb 22 | Timed mock: document Q&A over 10M files | design it in 45 minutes and record it. AI angle: sharding the vector index, citations, freshness |
| 47 | Feb 24 | Timed mock: async document-processing pipeline | design it in 45 minutes and record it. AI angle: queues, DLQs, an LLM extraction step |
| 48 | Feb 26 | Timed mock: AI code review bot | design it in 45 minutes and record it. AI angle: webhooks, very large diffs, cost |
| 49 | Mar 1 | Timed mock: content moderation with LLMs | design it in 45 minutes and record it. AI angle: real-time checks, async review, a human queue |
| 50 | Mar 3 | Timed mock: meeting-notes system | design it in 45 minutes and record it. AI angle: transcription, summaries, action items at scale |

## Project timeline

Three projects, built on weekends: a durable incident triage agent on AWS, a permission-aware company search app, then a security gateway (MCP gateway) in front of the triage agent's tools. Together they show an agent that survives failures, retrieval that doesn't leak, and tools that can't be abused.

| Dates | Milestone | Done when |
| --- | --- | --- |
| Nov 14 – Dec 6 | Triage agent v0 | An alarm flows through EventBridge and SQS to the agent, which queries logs and posts a summary to Slack; all deployed with CDK. If it slips, ship with two fault switches instead of four |
| Dec 12 – Dec 27 | Triage agent v1 | Four tools, runbook search, approval that waits in Step Functions, and a crash test that resumes without repeating an action |
| Jan 2 – Jan 10 | Triage agent v2 | 25 replayed incidents scored by an eval suite that runs in CI and blocks regressions |
| Jan 16 – Jan 17 | Triage agent v3 | Tracing, cost per run, prompt-injection test, least-privilege IAM, two-model comparison |
| Jan 23 – Jan 24 | Triage agent published | README with results and costs, 3-minute demo video, post |
| Jan 30 – Feb 14 | Company search | A search and chat app over a fake company's documents where each user sees only what they're allowed to: access lists copied at ingest, filtering before ranking, permission-safe counts, one field-level rule, an audit log, leak tests in the evals, and a streaming chat UI; README and video |
| Feb 20 – Mar 6 | MCP gateway | The triage agent's tools sit behind your gateway: per-user permissions, audit log, approvals, alerts on tool-definition changes; README and video. These weekends share time with mock interviews |
| After Mar 7 | Optional extras | Model migration tester or DLQ doctor, only if weekends allow |

## Week 1 · Nov 9 – 15

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Nov 9 | **Design #1 · Interview framework and estimation:** requirements, estimates, API, high-level design, deep dives; QPS and storage maths for 3 apps. **AI angle:** estimating tokens per second and model cost per month | **Python · Setup and core language:** learn uv, project layout, type hints, dataclasses, comprehensions, exceptions and context managers, compared with TypeScript. **POC (logtool):** a typed CLI that reads a JSON log file and prints the 5 most common error types |
| Tue, Nov 10 | Free | **Python · Pydantic, FastAPI and pytest:** learn validation models, a small API, fixtures and parametrize. **POC (logtool):** wrap last session's CLI in a FastAPI endpoint with Pydantic models and 8 pytest tests; lint with ruff |
| Wed, Nov 11 | **Design #2 · Scaling:** vertical vs horizontal scaling, load balancers, stateless services, CDNs, and the AWS service for each. **AI angle:** scaling stateless API servers in front of a model API | **Python · Async:** learn asyncio versus Node's event loop: async/await, gather, semaphores, timeouts and httpx. **POC (logtool):** make the API pull logs from 20 URLs at most 5 at a time, with timeouts and retries |
| Thu, Nov 12 | Free | **LLM · Tokens and context:** learn tokens, tokenization, next-token prediction and context windows. **POC (llmkit):** start llmkit with a token counter and cost estimator; compare English, Hindi, code and JSON samples |
| Fri, Nov 13 | **Design #3 · Databases:** SQL vs NoSQL, indexes, DynamoDB partition and sort key design. **AI angle:** storing conversations, prompts and eval results | **LLM · Transformers, conceptually:** learn embeddings, attention, the decoder-only design and why long context costs more. **POC:** load GPT-2 small with Hugging Face, generate token by token, and print the top 5 next-token probabilities at each step |
| Sat, Nov 14 | **Project, 4 hours:** repo, CDK app skeleton, AWS budget alarm, 1-page design doc. Deploy the demo service (API Gateway, Lambda, DynamoDB) | Free |
| Sun, Nov 15 | **Project, 2.5 hours:** add fault switches with SSM parameters: bad deploy, DynamoDB throttling, broken config, slow dependency | Weekly review; write a one-page Python revision note and make it your post |

## Week 2 · Nov 16 – 22

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Nov 16 | **Design #4 · Caching and Redis:** cache-aside, write-through, invalidation, eviction, hot keys, Redis data structures. **AI angle:** caching embeddings and model responses | **LLM · How models are trained:** learn pretraining, instruction tuning (SFT), RLHF and DPO, and reasoning models; why models hallucinate, flatter and refuse. **POC:** run last session's script on a small base model and its instruct version with the same 5 prompts; note the differences |
| Tue, Nov 17 | Free | **LLM · How inference runs:** learn the KV cache, batching, quantization and what vLLM does; why the first token is slow. **POC:** in the same script, time generation with the KV cache on and off; then run a model at two quantization levels in Ollama and measure time to first token as the prompt grows |
| Wed, Nov 18 | **Design #5 · Partitioning and replication:** sharding, consistent hashing, leader/follower, quorums, CAP, eventual vs strong consistency. **AI angle:** sharding a vector index | **Catch-up:** finish anything that slipped, or rest |
| Thu, Nov 19 | Free | **LLM · Sampling and calling models:** learn temperature, top-p and stop sequences (the decoding step from last session), plus messages, system prompts and streaming. **POC (llmkit):** a client for Bedrock and the Anthropic SDK with streaming and sampling settings; log tokens and cost with the counter from Nov 12 |
| Fri, Nov 20 | **Design #6 · Queues, idempotency and back-pressure:** SQS vs Kafka or Kinesis, ordering, DLQs, retries, idempotency keys. **AI angle:** queueing LLM jobs when the provider throttles you | **LLM · Prompting fundamentals:** learn clear instructions, system prompts, delimiters, templates and versioning. **POC (llmkit):** add versioned prompt templates; run one input through 3 versions and save the outputs side by side |
| Sat, Nov 21 | **Project, 4 hours:** CloudWatch alarms on the demo service (error rate, p99 latency, throttles); EventBridge rule on alarm state change into SQS with a DLQ | Free |
| Sun, Nov 22 | **Project, 2.5 hours:** trigger each fault and confirm one message per alarm; force a failure and check the DLQ | Weekly review and post |

## Week 3 · Nov 23 – 29

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Nov 23 | **Design #7 · Observability and reliability:** metrics, logs, traces, SLOs, common failure modes. **AI angle:** what to trace on an LLM call: tokens, latency, cost, errors | **LLM · Advanced prompting:** learn few-shot examples, step-by-step reasoning, reasoning models and prompt chaining. **POC (llmkit):** add few-shot and chaining helpers; compare zero-shot, few-shot and step-by-step on 20 classification items |
| Tue, Nov 24 | Free | **LLM · Structured outputs:** learn JSON schemas, Pydantic validation and repair-and-retry. **POC (llmkit):** add a structured call that validates against a Pydantic model and retries with the error; test it on 10 messy support emails |
| Wed, Nov 25 | **Design #8 · Distributed transactions:** sagas, the outbox pattern, why 2PC is avoided. **AI angle:** an agent action that must undo itself when a later step fails | **LLM · Tool calling:** learn how the model requests a tool and how you return results, plus bad arguments, tool errors and parallel calls. **POC (llmkit):** add a tool loop that validates arguments with last session's models, returns errors to the model and runs calls in parallel |
| Thu, Nov 26 | Free | **LLM · API reliability:** learn timeouts, 429 errors, backoff with jitter and provider limits. **POC (llmkit):** add retries with jitter and timeouts to the client; simulate 429s and timeouts against it |
| Fri, Nov 27 | **Design #9 · API design:** REST vs gRPC vs GraphQL, pagination, versioning, webhooks. **AI angle:** designing a /chat and /search API that streams | **LLM · Context and memory:** learn sliding windows, running summaries and token budgets. **POC (llmkit):** add conversation memory with a sliding window and a running summary, kept under budget by your token counter |
| Sat, Nov 28 | **Project, 4 hours:** orchestrator as a Step Functions workflow with an idempotency key in DynamoDB; logs tool (CloudWatch Logs Insights query with a time window and row limit) | Free |
| Sun, Nov 29 | **Project, 2.5 hours:** first LLM step: the agent uses the logs tool and returns a schema-validated summary (cause, evidence, confidence) | Weekly review and post |

## Week 4 · Nov 30 – Dec 6

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Nov 30 | **Design #10 · Rate limiting and API gateways:** token bucket, sliding window, distributed counters, per-user quotas. **AI angle:** limiting by tokens per minute, not only requests | **LLM · Cost, latency and choosing models:** learn pricing, prompt caching, and frontier vs small vs open-weight models. **POC (llmkit):** add prompt caching and a latency log; run 10 tasks on a small and a large model and compare quality, cost and latency |
| Tue, Dec 1 | Free | **RAG · Embeddings:** learn what embeddings capture, similarity measures and how to pick a model. **POC (docsearch):** write or generate a 30-file company handbook; embed it and print the nearest files for 5 queries |
| Wed, Dec 2 | **Design #11 · Real-time delivery:** WebSockets, SSE, long polling, connection fan-out. **AI angle:** streaming LLM tokens to thousands of clients | **Catch-up:** finish anything that slipped, or rest |
| Thu, Dec 3 | Free | **RAG · Basic RAG:** learn the index, retrieve, generate flow with citations. **POC (docsearch):** answer questions over the handbook with citations, using llmkit's structured output |
| Fri, Dec 4 | **Design #12 · Search fundamentals:** inverted index, BM25, OpenSearch or Elasticsearch, relevance tuning. **AI angle:** why keyword search still matters next to vectors | **RAG · Document parsing:** learn to turn PDFs, HTML, tables and scanned images into clean text with metadata, using a vision model for scans. **POC (docsearch):** add 5 PDFs, 2 web pages and 2 scans to the corpus through a parser that keeps source metadata |
| Sat, Dec 5 | **Project, 4 hours:** post the summary to Slack; retries with backoff on LLM and tool calls; failures go to the DLQ. Run all faults end to end and fix what breaks | Free |
| Sun, Dec 6 | **Project, 2.5 hours:** README v0 (architecture, how to run, known gaps); tag v0. **v0 done.** Post a short demo video. Running late? Ship v0 with two fault switches | Weekly review; write a one-page LLM fundamentals revision note and make it your post |

## Week 5 · Dec 7 – 13

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Dec 7 | **Design #13 · Blob storage and media pipelines:** S3, presigned URLs, chunked uploads, CDN delivery, thumbnails. **AI angle:** files flowing into a parsing and embedding pipeline | **RAG · Evaluating RAG:** learn recall@k, MRR and answer faithfulness. **POC (docsearch):** write 30 questions with their expected sources and record a baseline on all three; every later RAG day re-runs this |
| Tue, Dec 8 | Free | **Job hunt · Resume:** rewrite it as one page in US format (no photo or date of birth, current AI work first, a number in every bullet, triage agent v0 added, your US overlap hours); update LinkedIn to match |
| Wed, Dec 9 | **Design #14 · Auth and multi-tenancy:** OAuth and OIDC, JWT, RBAC vs ABAC, tenant isolation. **AI angle:** one model and one index serving many customers safely | **RAG · Chunking:** learn fixed, recursive and heading-based chunking, and how size and overlap matter. **POC (docsearch):** add 3 chunkers, compare them with last session's eval and keep the best |
| Thu, Dec 10 | Free | **RAG · Vector databases:** learn ANN indexes (HNSW), metadata filters and when you need a vector database. **POC (docsearch):** move the index from NumPy to pgvector with HNSW and metadata filters; re-run the eval and time the queries |
| Fri, Dec 11 | **Design #15 · Event-driven architecture:** pub/sub, EventBridge, event sourcing, CQRS. **AI angle:** an alarm event that triggers an agent | **RAG · Hybrid search and reranking:** learn keyword (BM25) plus vector search, reciprocal rank fusion and rerankers. **POC (docsearch):** add BM25, fusion and a reranker; measure the gain and the added latency |
| Sat, Dec 12 | **Project, 4 hours:** metrics tool (GetMetricData) and deploys tool (recent deploy records); agent loop inside the workflow with max steps and per-tool timeouts | Free |
| Sun, Dec 13 | **Project, 2.5 hours:** run all faults; compare v0 and multi-tool summaries side by side | Weekly review and post |

## Week 6 · Dec 14 – 20

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Dec 14 | **Design #16 · Workflows and job scheduling:** Step Functions or Temporal, leases, retries, cron at scale. **AI angle:** long LLM jobs that survive crashes | **RAG · Query rewriting:** learn query rewriting, multi-query and HyDE. **POC (docsearch):** add rewriting; add 10 vague questions to the eval and measure it on them |
| Tue, Dec 15 | Free | **Job hunt · First applications:** list 30 remote-first companies in 3 tiers; create Turing, Mercor, Wellfound and Work at a Startup profiles and take Mercor's AI interview; apply to 3–5 tier-3 companies just for interview practice |
| Wed, Dec 16 | **Design #17 · Security basics:** encryption at rest and in transit, secrets, VPCs, least-privilege IAM. **AI angle:** what an agent's tools are allowed to touch | **Catch-up:** take Turing's assessments, then finish anything that slipped |
| Thu, Dec 17 | Free | **RAG · Long context vs RAG:** learn when to put the whole document in context, and contextual retrieval. **POC (docsearch):** compare full context, your pipeline and contextual chunks on the eval, with cost from llmkit |
| Fri, Dec 18 | **Design #18 · Cost and capacity on AWS:** serverless vs containers, autoscaling, reserved vs on-demand. **AI angle:** a monthly LLM bill: tokens × requests × price | **RAG · Access control and freshness:** learn permission filters applied before ranking, access lists copied at ingest, and incremental re-indexing. **POC (docsearch):** give each file an access list, filter before ranking, add one leak test, and re-index only changed files |
| Sat, Dec 19 | **Project, 4 hours:** write 10 short runbooks, one per likely fault; embed them; build the runbook search tool with citations | Free |
| Sun, Dec 20 | **Project, 2.5 hours:** approval step: Step Functions waits on a task token until someone clicks approve or reject in Slack | Weekly review and post |

## Week 7 · Dec 21 – 27

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Dec 21 | **Design #19 · LLMs inside a product:** where the model call sits, latency budgets, streaming, timeouts, fallbacks. **AI angle:** sync vs async model calls; what the user sees while waiting | **RAG · Agentic RAG:** learn retrieval as a tool and multi-hop questions. **POC (docsearch):** expose search as a tool in llmkit's tool loop; answer a 2-hop question |
| Tue, Dec 22 | Free | **Job hunt · Stories 1–3:** start with the AI feature at your current job, then end-to-end ownership and cross-team coordination; each with stakes, your actions and a number |
| Wed, Dec 23 | **Design #20 · LLM gateway:** multi-provider routing, fallback, per-team quotas, cost tracking, key management. **AI angle:** one front door for every model call in a company | **Evals · Error analysis:** learn to read outputs and group failures before measuring anything. **POC (docsearch):** label 30 answers, group the failures into categories and count each |
| Thu, Dec 24 | **Design #21 · Vector search:** embeddings, ANN indexes (HNSW, IVF), pgvector vs OpenSearch vs a vector database. **AI angle:** sizing an index: vectors × dimensions × bytes | **Evals · Golden sets, assertions and metrics:** learn golden datasets, code-based checks, and precision, recall and F1. **POC (docsearch):** turn last session's failure categories into code checks (citation present, cited file exists, refuses when it can't answer); report precision, recall and F1 on refusals |
| Fri, Dec 25 | **Free day** | Free |
| Sat, Dec 26 | **Project, 4 hours:** safe action after approval (create a ticket). Crash test: kill the worker mid-run; confirm the workflow resumes and the ticket is created once | Free |
| Sun, Dec 27 | **Project, 2.5 hours:** tag v1. **v1 done.** Post a video of the crash test | Weekly review; write a one-page RAG revision note and make it your post |

## Week 8 · Dec 28 – Jan 3

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Dec 28 | **Design #22 · RAG architecture end to end:** ingest, chunk, hybrid retrieve, rerank, generate with citations. **AI angle:** where quality is won or lost in each stage | **Evals · LLM as judge:** learn rubrics, pairwise vs scored judging, and judge bias. **POC (docsearch):** a rubric judge for answer quality; measure its agreement with your labels and test position bias |
| Tue, Dec 29 | Free | **Evals · Synthetic test data:** learn to generate and filter test cases with an LLM. **POC (docsearch):** generate 50 more questions from the handbook; filter out duplicates and weak ones with last session's judge |
| Wed, Dec 30 | **Design #23 · Document ingestion pipelines:** parsing PDFs and scans, OCR, metadata, incremental re-indexing, freshness. **AI angle:** keeping millions of documents fresh without re-embedding everything | **Job hunt · Stories 4–6:** delivering early, a production failure, a technical tradeoff |
| Thu, Dec 31 | **Design #24 · Permission-aware retrieval:** access lists copied at ingest, filter before ranking, per-tenant indexes, leak tests. **AI angle:** why filtering after the answer is written leaks data | **Catch-up:** finish anything that slipped, or rest |
| Fri, Jan 1 | **Free day** | Free |
| Sat, Jan 2 | **Project, 4 hours:** fault-injection script that records each incident's true root cause; replay 10 incidents through the agent | Free |
| Sun, Jan 3 | **Project, 2.5 hours:** eval runner that scores the root-cause category by exact match; first pass rate; fix the worst failure | Weekly review and post |

## Week 9 · Jan 4 – 10

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Jan 4 | **Design #25 · Semantic and prompt caching:** exact vs semantic cache, hit rate vs wrong hits, provider prompt caching. **AI angle:** cutting LLM cost without serving wrong answers | **Evals · Evals in CI:** learn regression thresholds and CI gates. **POC (docsearch):** a pytest suite with the checks, the judge and thresholds, run by GitHub Actions on every push |
| Tue, Jan 5 | Free | **Evals · Online evals and feedback:** learn production sampling and turning user feedback into eval cases. **POC (docsearch):** add thumbs up and down to the API; turn thumbs-down answers into new eval cases |
| Wed, Jan 6 | **Design #26 · Evaluation platform:** datasets, runners, LLM judges, CI gates, online evals and feedback. **AI angle:** blocking a prompt change that makes answers worse | **Agents · Workflow patterns:** read Anthropic's "Building effective agents": chaining, routing, parallelization. **POC (helpdesk):** a fixed workflow for employee questions: classify, route to a department, draft a reply from docsearch |
| Thu, Jan 7 | Free | **Agents · Orchestrator and evaluator patterns:** learn orchestrator-workers and evaluator-optimizer. **POC (helpdesk):** add a critique and revise loop to the draft step that stops when the critique passes |
| Fri, Jan 8 | **Design #27 · Guardrails and safety layer:** prompt injection, PII redaction, moderation, output checks. **AI angle:** treating tool output and documents as untrusted input | **Agents · Agent loop from scratch:** learn the observe, decide, act loop, step limits, stop conditions and trimming tool output. **POC (helpdesk):** turn the workflow into an agent with 3 tools (docsearch, ticket history, draft reply), a step limit and a scratchpad |
| Sat, Jan 9 | **Project, 4 hours:** grow the eval set to 25 incidents; add an LLM judge for explanation quality | Free |
| Sun, Jan 10 | **Project, 2.5 hours:** GitHub Actions runs the evals and fails the build below a threshold; tag v2. **v2 done** | Weekly review; write a one-page Evals revision note and make it your post |

## Week 10 · Jan 11 – 17

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Jan 11 | **Design #28 · Agent architecture:** tool calling, the agent loop, step limits, planning, memory. **AI angle:** when a fixed workflow beats an agent | **Agents · Frameworks:** learn what frameworks add and what they hide. **POC (helpdesk):** rebuild last session's agent in LangGraph or Pydantic AI; compare control and line count |
| Tue, Jan 12 | Free | **Agents · Multi-agent systems:** learn handoffs and when one agent is enough. **POC (helpdesk):** split it into an orchestrator with a researcher and a writer; compare with the single agent |
| Wed, Jan 13 | **Design #29 · Durable agents and human approval:** checkpoints, resume after crash, approval gates, idempotent side effects. **AI angle:** an agent that never sends the same refund twice | **Agents · Human-in-the-loop:** learn approval gates, approval timeouts and audit trails. **POC (helpdesk):** pause for approval before a reply is sent; save state to SQLite and resume later |
| Thu, Jan 14 | Free | **Agents · Durable execution:** learn checkpoints, idempotent side effects and sagas. **POC (helpdesk):** kill the agent mid-run; resume from its checkpoint without sending the reply twice |
| Fri, Jan 15 | **Design #30 · Long-term memory:** short vs long-term memory, summaries, a per-user memory store, deletion and privacy. **AI angle:** memory for millions of users | **Agents · Sandboxing:** learn to run model-written code safely with limits, timeouts and isolation. **POC (helpdesk):** add a tool that runs model-written Python on a CSV in a restricted subprocess with time and memory limits |
| Sat, Jan 16 | **Project, 4 hours:** tracing on every LLM and tool call; cost and latency per investigation stored in DynamoDB; malicious-log-line test and hardening | Free |
| Sun, Jan 17 | **Project, 2.5 hours:** least-privilege IAM per tool; run evals on two models and compare accuracy, cost and latency; tag v3. **v3 done** | Weekly review and post |

## Week 11 · Jan 18 – 24

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Jan 18 | **Design #31 · LLM observability and feedback:** tracing every LLM and tool call, cost per user, thumbs up and down into evals. **AI angle:** debugging one bad answer from its trace | **Agents · Agent evals:** learn to score trajectories and tool choices, not just final answers. **POC (helpdesk):** record 20 runs, score tool choices and steps against expected ones, and add it to CI |
| Tue, Jan 19 | Free | **Job hunt · Applications:** ask for 3 referrals; apply to 5 tier-3 companies |
| Wed, Jan 20 | **Design #32 · Model routing and cost control:** small vs large models, batch APIs, budget caps, cascades. **AI angle:** classifying 1M tickets a day under a cost cap | **MCP · Basics:** learn clients, servers, tools, resources, prompts and transports. **POC:** expose docsearch as an MCP server with 2 tools; call it from helpdesk |
| Thu, Jan 21 | Free | **MCP · Remote servers and auth:** learn HTTP transport and token-based auth. **POC:** run last session's server over HTTP; reject calls without a valid token |
| Fri, Jan 22 | **Design #33 · Serving open-weight models on GPUs:** vLLM, continuous batching, KV cache memory, quantization, autoscaling. **AI angle:** when self-hosting beats an API | **MCP · Security:** learn tool poisoning, changed tool definitions and least privilege. **POC:** make the client hash tool definitions and alert when one changes; test it with a poisoned description. This is the seed of your MCP gateway |
| Sat, Jan 23 | **Project, 4 hours:** final README: architecture, eval results, costs, tradeoffs, what broke | Free |
| Sun, Jan 24 | **Project, 2.5 hours:** record a 3-minute demo video; pin the repo on GitHub and LinkedIn; post it. **Triage agent published** | Weekly review; write a one-page Agents revision note and make it your post |

## Week 12 · Jan 25 – 31

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Jan 25 | **Design #34 · MCP and tool platforms:** tool registry, auth, gateway, audit log, tool-definition change alerts. **AI angle:** letting many agents use company tools safely | **Production · Observability:** learn traces and spans for LLM and tool calls with Langfuse or OpenTelemetry. **POC (helpdesk):** trace every LLM and tool call; debug one failed run from its trace |
| Tue, Jan 26 | Free | **Job hunt · Applications:** apply to 5 tier-3 and 5 tier-2 companies; tell all six stories out loud once |
| Wed, Jan 27 | **Design #35 · URL shortener with analytics:** ID generation, caching, redirects, click analytics. **AI angle:** abuse and spam detection on new links | **Catch-up:** finish anything that slipped, or rest |
| Thu, Jan 28 | Free | **Production · Caching:** learn response caching and semantic caching. **POC (llmkit):** add both caches; measure hit rate and wrong hits on helpdesk questions |
| Fri, Jan 29 | **Design #36 · Chat and messaging system:** delivery, ordering, presence, storage. **AI angle:** adding AI smart replies and summaries | **Applications:** 5 applications or referral asks; follow up on earlier ones; update your tracker |
| Sat, Jan 30 | **Project, 4 hours:** company search setup, starting from docsearch: a fake company of about 200 documents across HR, sales, engineering and finance, each with an access list, plus a users-and-groups file. Ingestion copies each document's access list onto its chunks | Free |
| Sun, Jan 31 | **Project, 2.5 hours:** query API that applies the user's permission filter before ranking, never after the answer is written; the same check on fetch by ID; cited answers | Weekly review; write a one-page MCP revision note and make it your post |

## Week 13 · Feb 1 – 7

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Feb 1 | **Design #37 · News feed:** fan-out on write vs read, caching, pagination. **AI angle:** ML ranking and embedding-based recommendations | **Production · Routing and fallback:** learn model routing, provider fallback and circuit breakers. **POC (llmkit):** send simple requests to a small model, fall back between Bedrock and Anthropic, and add a circuit breaker |
| Tue, Feb 2 | Free | **Mock interview:** 45-minute practical coding mock with a friend or a mock-interview platform; fix the gaps after |
| Wed, Feb 3 | **Design #38 · Notification system:** fan-out, retries, user preferences, rate limits. **AI angle:** LLM-written daily digests | **Production · Throughput and serving on AWS:** learn batch APIs, concurrency limits, back-pressure, Bedrock quotas and provisioned throughput. **POC (llmkit):** push 500 requests through Bedrock with a semaphore and a token-bucket limiter; record throttles and throughput |
| Thu, Feb 4 | Free | **Safety · Prompt injection:** learn direct and indirect injection, and why tool output is untrusted. **POC (helpdesk):** plant 5 attacks, including a poisoned handbook file; add defenses and re-run |
| Fri, Feb 5 | **Design #39 · File storage and sync:** chunked uploads, dedup, sync conflicts. **AI angle:** search and Q&A over your own files | **Applications:** 5 applications or referral asks; follow-ups; tracker |
| Sat, Feb 6 | **Project, 4 hours:** streaming chat UI with a user switcher and citations; counts and autocomplete that only reflect what the user can see; one field-level rule (salaries hidden from non-HR users) | Free |
| Sun, Feb 7 | **Project, 2.5 hours:** permission changes: when a document's access list changes, re-index only that document and confirm access is revoked; audit log of who asked what and what was returned | Weekly review; write a one-page Production revision note and make it your post |

## Week 14 · Feb 8 – 14

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Feb 8 | **Design #40 · E-commerce search:** catalog indexing, hybrid search, reranking, latency budget. **AI angle:** semantic search and "shop by description" | **Safety · Guardrails and PII:** learn input and output guardrails and PII redaction. **POC (helpdesk):** add PII redaction and an output check; try the same cases through a Bedrock Guardrail |
| Tue, Feb 9 | Free | **Mock interview:** behavioral; tell 3 stories to a friend and tighten each to under 2 minutes |
| Wed, Feb 10 | **Design #41 · Payments and refund agent:** idempotency keys, ledgers, reconciliation. **AI angle:** a refund agent with approvals and an audit trail | **Fine-tuning · LoRA, hands on:** learn when fine-tuning beats prompting or RAG, and what LoRA changes. **POC:** fine-tune a small model with LoRA (Unsloth on Colab) as helpdesk's department classifier, then compare it with few-shot on the same golden set; allow 2 hours |
| Thu, Feb 11 | Free | **Rebuild, timed:** rebuild the agent loop from a blank file in 45 minutes; note where you were slow |
| Fri, Feb 12 | **Design #42 · Ride-sharing:** geo-indexing, location updates, matching. **AI angle:** ETA prediction and surge pricing as model calls | **Applications:** 5 applications, tier 1 starts now; follow-ups; tracker |
| Sat, Feb 13 | **Project, 4 hours:** evals: 40 questions with expected answers, plus leak tests where one user tries to reach another's restricted data directly, through summaries, through counts and through an instruction hidden in a document; show the scores on an eval page | Free |
| Sun, Feb 14 | **Project, 2.5 hours:** README with architecture, leak-test results and costs; 3-minute video; post it. **Company search done** | Weekly review; write a one-page Safety and Fine-tuning revision note and make it your post |

## Week 15 · Feb 15 – 21

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Feb 15 | **Design #43 · Timed mock: ChatGPT-style chat app:** design it in 45 minutes and record it. **AI angle:** streaming, conversation storage, model routing | **AI deep dive:** explain the company search project out loud: how permissions are enforced, the leak tests, what you'd change |
| Tue, Feb 16 | Free | **Mock interview:** 45-minute practical coding mock |
| Wed, Feb 17 | **Design #44 · Timed mock: enterprise search across Slack, Drive and Jira:** design it in 45 minutes and record it. **AI angle:** connectors, permissions, freshness | **Behavioral:** tell 3 stories out loud |
| Thu, Feb 18 | Free | **Rebuild, timed:** rebuild the MCP server demo in 45 minutes |
| Fri, Feb 19 | **Design #45 · Timed mock: customer support agent with human handoff:** design it in 45 minutes and record it. **AI angle:** tools, escalation rules, quality measurement | **Applications:** 5 applications; follow-ups; tracker |
| Sat, Feb 20 | **Mock and project, 4 hours:** 2-hour full mock (45-minute design plus 45-minute practical coding), then 2 hours on the MCP gateway: expose the triage agent's tools as MCP servers and route every call through a gateway proxy | Free |
| Sun, Feb 21 | **Project and review, 2.5 hours:** 1.5 hours on per-user tool permissions and an audit log in DynamoDB, then 1 hour on your interview log | Weekly review and post |

## Week 16 · Feb 22 – 28

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Feb 22 | **Design #46 · Timed mock: document Q&A over 10M files:** design it in 45 minutes and record it. **AI angle:** sharding the vector index, citations, freshness | **AI deep dive:** answer 10 likely eval questions out loud: how you measured quality, judge calibration, CI gates |
| Tue, Feb 23 | Free | **Mock interview:** practical coding; build a small LLM feature in 45 minutes |
| Wed, Feb 24 | **Design #47 · Timed mock: async document-processing pipeline:** design it in 45 minutes and record it. **AI angle:** queues, DLQs, an LLM extraction step | **Catch-up:** finish anything that slipped, or rest |
| Thu, Feb 25 | Free | **Rebuild, timed:** rebuild the evals-in-CI demo in 45 minutes |
| Fri, Feb 26 | **Design #48 · Timed mock: AI code review bot:** design it in 45 minutes and record it. **AI angle:** webhooks, very large diffs, cost | **Applications:** follow-ups and scheduling; apply to more companies if your pipeline is thin |
| Sat, Feb 27 | **Mock and project, 4 hours:** 2-hour full mock, then 2 hours on gateway approvals for destructive tools (reuse your Slack approval) and alerts when a tool definition changes | Free |
| Sun, Feb 28 | **Project and review, 2.5 hours:** 1.5 hours on the threat demo (a malicious tool description, caught and blocked) and its tests, then 1 hour on your interview log | Weekly review and post |

## Week 17 · Mar 1 – 7

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Mar 1 | **Design #49 · Timed mock: content moderation with LLMs:** design it in 45 minutes and record it. **AI angle:** real-time checks, async review, a human queue | **AI deep dive:** explain the cost and reliability choices across all three projects, and how you use AI coding tools in your work |
| Tue, Mar 2 | Free | **Behavioral:** mock with all six stories |
| Wed, Mar 3 | **Design #50 · Timed mock: meeting-notes system:** design it in 45 minutes and record it. **AI angle:** transcription, summaries, action items at scale | **Revise:** your notes on LLM, RAG and evals |
| Thu, Mar 4 | **Timed mock, classic:** a problem a friend picks for you; 45 minutes, recorded | **Rebuild, timed:** rebuild the cost wrapper and router in 45 minutes |
| Fri, Mar 5 | **Review:** watch the recording; redo the weakest part | **Applications:** follow-ups; schedule final rounds close together so offers overlap |
| Sat, Mar 6 | **Mock and project, 4 hours:** 2-hour full mock, then the gateway README and video; post it. **MCP gateway done** | Free |
| Sun, Mar 7 | **Review, 2.5 hours:** interview log; redo every miss. Check whether you're in 2+ final rounds; if not, find which round keeps failing and focus there next week | Weekly review and post |

## Week 18 · Mar 8 – 14

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Mar 8 | **Timed mock, AI:** a problem a friend picks for you; 45 minutes, recorded | **AI deep dive:** a friend picks any part of your projects and asks "why" five times |
| Tue, Mar 9 | **Review:** watch the recording; redo the weakest part | **Mock interview:** practical coding |
| Wed, Mar 10 | **Revise:** your weakest building block | **Catch-up:** finish anything that slipped, or rest |
| Thu, Mar 11 | **Timed mock:** redo the problem you did worst on | **Rebuild, timed:** rebuild the durable-resume demo in 45 minutes |
| Fri, Mar 12 | **Review:** watch the recording; redo the weakest part | **Offers:** compare offers on role scope, AI work, pay and growth; list your negotiation points |
| Sat, Mar 13 | **Interview prep, 4 hours:** prep for scheduled final rounds | Free |
| Sun, Mar 14 | **Review, 2.5 hours:** interview log; redo every miss | Weekly review and post |

## Week 19 · Mar 15 – 21

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Mar 15 | **Timed mock:** a design your target companies are known to ask, from your interview log or recruiter hints | **AI deep dive:** rehearse for your upcoming final rounds |
| Tue, Mar 16 | **Review:** watch the recording; redo the weakest part | **Mock interview:** final-round style |
| Wed, Mar 17 | **Revise:** skim all your building-block notes | **Revise:** notes for the companies whose finals are next |
| Thu, Mar 18 | **Final rounds:** skim your notes and warm up with a 10-minute build first | Write down every question you were asked |
| Fri, Mar 19 | **Skim notes** | **Offers:** negotiate using competing offers |
| Sat, Mar 20 | **Interview prep, 4 hours:** prep for scheduled final rounds | Free |
| Sun, Mar 21 | **Rest** | Weekly review |

## Week 20 · Mar 22 – 28

| Date | Morning | Evening |
| --- | --- | --- |
| Mon, Mar 22 | **Final rounds:** remaining rounds as scheduled | Write down every question you were asked |
| Tue, Mar 23 | **Rest** | **Offers:** decide and accept in writing |
| Wed, Mar 24 | **Resign:** agree your notice period and start date | Free |
| Thu, Mar 25 | Free | Free |
| Fri, Mar 26 | Free | Free |
| Sat, Mar 27 | **Wrap-up:** post the full journey: what you built and what you learned | Free |
| Sun, Mar 28 | **Rest** | Done |
