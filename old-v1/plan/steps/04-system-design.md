# Morning steps: 50 system design topics

Mornings are 2 hours. Main books: Alex Xu's "System Design Interview" Volumes 1 and 2 (SDI),
Martin Kleppmann's "Designing Data-Intensive Applications" (DDIA), and Chip Huyen's "AI Engineering" (AIE).
Keep one notes file per topic in a `design-notes/` folder; it becomes your revision deck.

## Design #1
1. (30 min) Read SDI Vol 1 chapter 3, "A framework for system design interviews", and chapter 2, "Back-of-the-envelope estimation". Copy the 4 steps and the latency and power-of-two tables into `design-notes/01-framework.md`.
2. (15 min) Memorize the shortcuts: 1 day ≈ 86,400 s ≈ 10^5 s, so 1M requests a day ≈ 12 QPS; peak ≈ 2–3× average.
3. (45 min) Estimate on paper, 15 minutes each: (a) Twitter-like app, 100M daily users: write and read QPS and 5-year storage. (b) Photo-sharing app: storage per year. (c) A chat app built on an LLM, 1M users × 10 messages a day × 1,500 tokens: tokens per second and monthly cost at a real model price.
4. (20 min) Practise the framework out loud on "design a to-do app" in 10 minutes: requirements, estimates, API, boxes, one deep dive.
5. (10 min) Write 5 flashcards (question and answer) from today.

## Design #2
1. (40 min) Read SDI Vol 1 chapter 1, "Scale from zero to millions of users".
2. (20 min) In notes, define with one example each: vertical vs horizontal scaling, load balancers (L4 vs L7, round robin vs least connections), stateless servers (sessions moved to Redis), CDN, health checks and auto scaling.
3. (20 min) Draw the final architecture from the chapter. Next to each box, write the AWS service (ALB, EC2 or ECS Auto Scaling, ElastiCache, CloudFront, RDS with read replicas, S3).
4. (20 min) AI angle: draw a FastAPI service calling a model API at 200 requests a second. Where is the bottleneck: your servers or the provider's rate limit? What do you scale?
5. (20 min) Explain the whole chapter out loud in 5 minutes, then write 5 flashcards.

## Design #3
1. (40 min) Read DDIA chapter 2 (data models, skim) and chapter 3 (storage and retrieval: B-trees vs LSM trees, indexes).
2. (20 min) Read the DynamoDB developer guide pages "Partitions and data distribution" and "Best practices for designing and using partition keys effectively".
3. (30 min) Design tables for a chat app's conversations and messages twice: once in Postgres (tables and indexes) and once in DynamoDB (partition key `conversation_id`, sort key `timestamp`, a GSI for "my conversations").
4. (15 min) AI angle: where do you store prompts, model responses, token usage and eval results? Write when you'd choose SQL vs DynamoDB for each.
5. (15 min) Write 5 flashcards (SQL vs NoSQL, when an index helps, hot partitions).

## Design #4
1. (30 min) Read the AWS whitepaper "Database Caching Strategies Using Redis" (cache-aside, write-through, TTL, eviction).
2. (20 min) Read the Redis docs "Data types" overview: strings, hashes, lists, sets, sorted sets, streams. Note one use for each (sessions, leaderboard, rate limit, queue).
3. (20 min) In notes, answer: how do you invalidate? What is a cache stampede and how do you stop it (locks, early refresh)? What is a hot key and how do you handle it (local cache, key replicas)?
4. (30 min) Run Redis in Docker (`docker run -p 6379:6379 redis`) and in Python implement cache-aside for a slow function, a sorted-set leaderboard and a TTL.
5. (20 min) AI angle: design caching for an LLM app: embeddings cache (by text hash), exact response cache, and when not to cache (personal or fresh data). Write 5 flashcards.

## Design #5
1. (40 min) Read DDIA chapter 5 (replication: leader/follower, sync vs async, replication lag) and chapter 6 (partitioning: by key range vs hash, rebalancing).
2. (20 min) Read SDI Vol 1 chapter 5, "Design consistent hashing", and draw the hash ring with virtual nodes.
3. (20 min) In notes, explain CAP and quorums (N, W, R with W + R > N) using a 3-replica example, plus read-your-writes and eventual consistency.
4. (20 min) AI angle: you have 500M vectors that don't fit on one machine. How do you shard the vector index (by tenant or by hash), how does a query fan out and merge, and how do replicas help?
5. (20 min) Explain consistent hashing out loud in 3 minutes, then write 5 flashcards.

## Design #6
1. (30 min) Read the AWS SQS developer guide pages on standard vs FIFO queues, visibility timeout and dead-letter queues, plus Kafka's "Introduction" page (topics, partitions, consumer groups).
2. (20 min) Read Stripe's blog post "Designing robust and predictable APIs with idempotency" (idempotency keys).
3. (30 min) In notes, compare SQS, Kafka and Kinesis on ordering, replay, throughput and when to use each. Explain at-least-once delivery, why consumers must be idempotent, and back-pressure (bounded queues, rate limits, shedding load).
4. (20 min) AI angle: design a queue for 100k document-summarizing jobs when the LLM provider allows 50 requests a second. Cover worker concurrency, retries with backoff on 429, a DLQ after 5 failures, and an idempotency key per document.
5. (20 min) Draw that design and write 5 flashcards.

## Design #7
1. (30 min) Read the Google SRE book chapters "Service Level Objectives" and "Monitoring Distributed Systems" (the four golden signals). Both are free online.
2. (20 min) In notes, define metrics vs logs vs traces, SLI, SLO and SLA, error budgets, and p50/p95/p99.
3. (20 min) List 8 common failure modes (timeouts, retry storms, cascading failures, thundering herd, memory leaks, bad deploys, dependency outages, full disks) and the defense for each.
4. (30 min) AI angle: design observability for an LLM feature. What goes on each trace (model, tokens, cost, latency, tool calls)? What SLOs make sense (time to first token, error rate, cost per request)? Which alerts would you set?
5. (20 min) Draw the observability stack (CloudWatch or OpenTelemetry to Grafana, Langfuse for LLM traces) and write 5 flashcards.

## Design #8
1. (30 min) Read Chris Richardson's microservices.io pages on the Saga pattern and the Transactional outbox pattern.
2. (20 min) Read DDIA chapter 9's section on two-phase commit, and note why 2PC is avoided across services.
3. (30 min) Design an order flow (reserve stock, charge card, create shipment) as a choreographed saga and then an orchestrated one, with a compensating action for each step.
4. (20 min) AI angle: an agent books a flight, then a hotel, then fails on the car. Design the saga: which actions it must undo, and how idempotency keys stop double booking on retry.
5. (20 min) Draw the outbox pattern (a database write plus an event in one transaction, then a relay to the queue) and write 5 flashcards.

## Design #9
1. (30 min) Read the Google Cloud API Design Guide (resource-oriented design, standard methods) or Microsoft's REST API guidelines. Skim the gRPC "Introduction" and the GraphQL "Learn" pages.
2. (20 min) In notes, compare REST, gRPC and GraphQL (when to use each); cursor vs offset pagination; API versioning; webhooks (signing, retries, idempotency).
3. (30 min) Design the API for a document Q&A product: `POST /documents`, `GET /documents/{id}`, `POST /conversations/{id}/messages` (streaming), `GET /conversations?cursor=`, and a webhook when ingestion finishes. Write request and response shapes.
4. (20 min) AI angle: how do you stream an answer (SSE event types: token, citation, done, error)? How do you version prompts and models behind a stable API?
5. (20 min) Present the API out loud in 5 minutes, then write 5 flashcards.

## Design #10
1. (40 min) Read SDI Vol 1 chapter 4, "Design a rate limiter".
2. (20 min) In notes, compare token bucket, leaky bucket, fixed window, sliding window log and sliding window counter: memory use, burst behaviour and accuracy.
3. (20 min) Design a distributed rate limiter with Redis (a Lua script or `INCR` with `EXPIRE`) and show where it sits in an API gateway. Include the headers (`X-RateLimit-Remaining`, `Retry-After`).
4. (20 min) AI angle: limit by tokens per minute per team, not only requests. How do you count tokens before the response finishes? (Reserve an estimate, then settle the real count.)
5. (20 min) Present it out loud in 10 minutes, then write 5 flashcards.

## Design #11
1. (30 min) Read the MDN pages on WebSockets and on Server-Sent Events, and a long-polling vs WebSockets vs SSE comparison (for example Ably's).
2. (20 min) In notes, cover when to use each, how to scale WebSocket servers (sticky sessions, pub/sub between servers with Redis), and reconnect with resume.
3. (30 min) Design token streaming for a ChatGPT-like app with 50k concurrent streams: client to load balancer to stream servers to the model API, plus what happens on disconnect (cancel the upstream call to save cost).
4. (20 min) Do the estimate: connections per server, memory per connection, how many servers.
5. (20 min) Draw it and write 5 flashcards.

## Design #12
1. (30 min) Read Elastic's guide pages on inverted indexes and on "Practical BM25" (their 3-part blog), or the "Text search" section of DDIA chapter 3.
2. (20 min) In notes, cover inverted indexes, tokenizing and stemming, BM25 (term frequency, inverse document frequency, length normalization), shards and replicas in OpenSearch, and index vs query time.
3. (30 min) Design search for 50M product listings with OpenSearch: mapping, sharding, an indexing pipeline from the database via CDC, query flow, typo tolerance and autocomplete (SDI Vol 1 chapter 13 covers autocomplete).
4. (20 min) AI angle: where does keyword search beat vectors (exact codes, names, SKUs)? Sketch hybrid search (BM25 plus vectors merged with RRF).
5. (20 min) Write 5 flashcards.

## Design #13
1. (30 min) Read the S3 user guide pages on presigned URLs and multipart upload, and skim SDI Vol 2's "S3-like object storage" chapter.
2. (20 min) In notes, cover blob vs block vs file storage, presigned upload and download, multipart and resumable uploads, CDN delivery with CloudFront, and lifecycle rules to cheaper tiers.
3. (30 min) Design a media pipeline: a client uploads straight to S3 with a presigned URL, an S3 event goes to SQS, workers make thumbnails and extract metadata, and the database is updated.
4. (20 min) AI angle: extend the pipeline so uploaded PDFs are parsed, chunked, embedded and indexed. Show status tracking (uploaded, parsing, indexed, failed) and re-processing.
5. (20 min) Draw it and write 5 flashcards.

## Design #14
1. (30 min) Read Auth0's or Okta's "OAuth 2.0 and OpenID Connect" overview and jwt.io's introduction.
2. (20 min) In notes, cover the authorization code flow with PKCE, access vs refresh tokens, JWT validation, RBAC vs ABAC, and API keys for service-to-service calls.
3. (30 min) Read AWS's SaaS Lens "Tenant isolation" section. Design multi-tenancy three ways (silo: separate databases; pool: shared tables with a tenant_id column and row-level security; bridge) and list the trade-offs.
4. (20 min) AI angle: one shared vector index for 1,000 customers. How do you guarantee tenant A never retrieves tenant B's chunks? (A tenant filter enforced server-side, or an index per tenant.) And per-tenant model quotas?
5. (20 min) Write 5 flashcards.

## Design #15
1. (30 min) Read Martin Fowler's "What do you mean by Event-Driven?" and the EventBridge user guide's "What is Amazon EventBridge".
2. (20 min) In notes, cover event notification vs event-carried state transfer vs event sourcing; CQRS; pub/sub vs queues; schema evolution.
3. (30 min) Design an e-commerce backend with events: OrderPlaced fans out to inventory, email, analytics and fraud services. Include ordering, retries and a DLQ per consumer.
4. (20 min) AI angle: a CloudWatch alarm becomes an EventBridge event, then an SQS message, then an agent. This is your triage project, so draw it exactly.
5. (20 min) Write 5 flashcards.

## Design #16
1. (30 min) Read the AWS Step Functions developer guide's "What is Step Functions" and Temporal's "What is a Temporal Workflow".
2. (20 min) Read SDI-style material on a distributed job scheduler (any "design a distributed job scheduler" article). Note leases or heartbeats, at-least-once execution and idempotent jobs.
3. (30 min) Design a scheduler for 10M scheduled jobs a day: storage partitioned by run time, workers that claim jobs with leases, retries with backoff, missed-run handling and a DLQ.
4. (20 min) AI angle: an agent run that takes 20 minutes and waits for human approval. Why a workflow engine and not a Lambda? Draw it in Step Functions with a task token.
5. (20 min) Write 5 flashcards.

## Design #17
1. (30 min) Read the AWS Well-Architected Security Pillar summary (identity, detection, infrastructure protection, data protection).
2. (20 min) In notes, cover encryption in transit (TLS) and at rest (KMS), secrets management (Secrets Manager, never in code or env files committed to git), VPCs with private subnets and security groups, least-privilege IAM, and audit logs (CloudTrail).
3. (30 min) Review the triage agent design and write the IAM policy for each tool: which actions and which resources. Remove every `*` you can.
4. (20 min) AI angle: the OWASP Top 10 for LLM Applications. For 4 risks (prompt injection, sensitive information disclosure, excessive agency, insecure output handling), write one concrete defense each.
5. (20 min) Write 5 flashcards.

## Design #18
1. (30 min) Read the AWS Well-Architected Cost Optimization Pillar summary and the Lambda vs Fargate vs EC2 pricing pages.
2. (20 min) In notes, cover serverless vs containers vs VMs (cost curve vs traffic), autoscaling policies, reserved instances and savings plans vs on-demand vs spot.
3. (30 min) Capacity plan: an API at 2,000 QPS peak and 300 average. Estimate the monthly cost on Lambda vs Fargate and pick one.
4. (20 min) AI angle: an LLM feature with 50k users × 20 requests a day × 2,000 input and 400 output tokens. Compute the monthly bill for a small vs large model, then the savings from prompt caching and from routing 70% to the small model.
5. (20 min) Write 5 flashcards.

## Design #19
1. (40 min) Read Chip Huyen's "AI Engineering" chapter 10 (AI engineering architecture), or her blog post "Building A Generative AI Platform".
2. (20 min) In notes, sketch the reference architecture: context construction, guardrails, model router, gateway, cache, the model, output checks, logging and feedback.
3. (30 min) Design an "AI summary" button in an existing SaaS product: sync vs async call, a latency budget (time to first token under 1 s, total under 8 s), streaming, timeouts, fallback to a smaller model, and what the UI shows when it fails.
4. (10 min) List what you would log for every call.
5. (20 min) Present it out loud in 10 minutes, then write 5 flashcards.

## Design #20
1. (30 min) Read the LiteLLM proxy docs overview, or Portkey's AI gateway docs, to see what a real LLM gateway does.
2. (20 min) In notes, list the features: one API for many providers, routing and fallback, per-team keys and quotas, cost tracking, caching, logging, PII redaction, model allow-lists.
3. (40 min) Design it for a company of 50 teams: requirements, estimates (requests a second, tokens a minute), API, high-level design (gateway servers, Redis for quotas, a config store, a usage database, a logging pipeline), and deep dives on per-team rate limits and cost attribution.
4. (10 min) Draw it.
5. (20 min) Present it out loud in 15 minutes, then write 5 flashcards.

## Design #21
1. (30 min) Read Pinecone's "Hierarchical Navigable Small Worlds (HNSW)" and "Product Quantization" articles.
2. (20 min) In notes, compare exact vs approximate nearest neighbour; HNSW vs IVF vs PQ (speed, memory, recall); metadata filtering (pre vs post); pgvector vs OpenSearch vs a managed vector database (Pinecone, Turbopuffer).
3. (30 min) Size an index: 100M chunks × 1,024 dimensions × 4 bytes = ? Add HNSW overhead. How many machines? What does quantizing to 1 byte save?
4. (20 min) Design vector search for 100M chunks: sharding, replicas, the query path (embed, fan out, merge top-k), and updates and deletes.
5. (20 min) Write 5 flashcards.

## Design #22
1. (40 min) Read Chip Huyen's "AI Engineering" chapter 6 (RAG and agents), the RAG half.
2. (20 min) Read Anthropic's "Introducing Contextual Retrieval".
3. (30 min) Draw a production RAG system end to end: ingestion (parse, chunk, embed, index), query (rewrite, hybrid retrieve, rerank, prompt, generate with citations), and evals. For each stage, write one way it fails and how you'd measure it.
4. (10 min) Latency budget: where do the 2–3 seconds go?
5. (20 min) Present it out loud in 15 minutes, then write 5 flashcards.

## Design #23
1. (30 min) Read the Unstructured.io docs overview or LlamaParse's docs to see real-world parsing (tables, scans, layouts).
2. (20 min) In notes, cover parsing by file type, OCR and vision models for scans, keeping metadata (source, page, section, ACL, updated_at), deduplication and incremental re-indexing with content hashes.
3. (40 min) Design ingestion for 10M documents with 100k changes a day: connectors, change detection, a queue, parse workers, embed workers (batch them, respect rate limits), an index writer, deletes (tombstones), and a status dashboard.
4. (10 min) Estimate the embedding cost of the first full load and of daily updates.
5. (20 min) Write 5 flashcards.

## Design #24
1. (30 min) Read about permission-aware RAG (for example Glean's engineering posts on permissions, or Elastic's "document level security").
2. (20 min) In notes, cover ACLs copied onto chunks at ingest, filtering before ranking (never after generation), group expansion, permission changes and re-sync, permission-safe counts and snippets, and audit logs.
3. (40 min) Design it: users and groups synced from the identity provider, ACL storage, a query-time filter in the vector database, a cache keyed by permission set, and leak tests in CI.
4. (10 min) List 5 ways it can leak (summaries, counts, autocomplete, caching, prompt injection in a document) and the defense for each.
5. (20 min) Write 5 flashcards. This is the core of your company search project.

## Design #25
1. (30 min) Read Anthropic's prompt caching docs and the GPTCache or Redis semantic cache docs.
2. (20 min) In notes, cover exact cache vs semantic cache vs provider prompt caching; the hit-rate vs wrong-hit trade-off; cache keys that include model, prompt version and user permissions; invalidation when documents change.
3. (40 min) Design caching for a support chatbot with 1M questions a day: estimate the hit rate, the savings and the risk; choose the similarity threshold; decide what you never cache.
4. (10 min) Draw where each cache sits in the request path.
5. (20 min) Write 5 flashcards.

## Design #26
1. (40 min) Read Chip Huyen's "AI Engineering" chapters 3 and 4 (evaluation), or Hamel Husain's evals FAQ.
2. (20 min) In notes, cover golden datasets, code assertions, LLM judges (calibrated against humans), pairwise comparisons, regression gates in CI, online sampling and feedback.
3. (30 min) Design an eval platform that tests every prompt change: a dataset registry, a runner (parallel, cached), judges, a results store, reports (diff vs baseline), and CI hooks that block merges.
4. (10 min) Estimate the cost of one eval run (cases × judges × tokens).
5. (20 min) Present it out loud in 15 minutes, then write 5 flashcards.

## Design #27
1. (30 min) Read the OWASP Top 10 for LLM Applications and the Amazon Bedrock Guardrails overview.
2. (20 min) In notes, cover input guards (injection detection, topic limits, PII redaction), output guards (PII, toxicity, grounding checks, schema validation), tool guards (allow-lists, approvals) and where each runs.
3. (40 min) Design a safety layer for an agent that reads emails and can send replies: trust boundaries, untrusted content handling, which actions need approval, logging and red-team tests.
4. (10 min) Latency and cost: which guards run on every request and which run only on risky ones?
5. (20 min) Write 5 flashcards.

## Design #28
1. (30 min) Re-read Anthropic's "Building effective agents" (the agents section and the appendix on tools).
2. (20 min) In notes, cover workflow vs agent, the tool-calling loop, step limits, stop conditions, planning, memory (scratchpad vs long-term), tool design (clear names, small outputs) and cost control.
3. (40 min) Design a coding or support agent platform: an agent runtime service, a tool registry, a session store, a model gateway, a trace store, limits per run, and a UI that shows steps.
4. (10 min) Explain when you'd refuse to build an agent and use a fixed workflow instead.
5. (20 min) Write 5 flashcards.

## Design #29
1. (30 min) Read Temporal's "Durable execution" docs and the Step Functions page on "wait for a callback with a task token".
2. (20 min) In notes, cover checkpoints, replay, idempotent side effects, approval gates with timeouts, audit trails and compensation.
3. (40 min) Design a refund agent: it investigates, proposes a refund, waits for a manager's approval (possibly for hours), executes exactly once, and survives a crash at any point. Draw the state machine.
4. (10 min) List the failure points and what happens at each.
5. (20 min) Write 5 flashcards.

## Design #30
1. (30 min) Read the MemGPT paper's abstract and introduction, and the docs of a memory layer (Mem0 or LangGraph memory).
2. (20 min) In notes, cover short-term (conversation window) vs long-term memory (facts and preferences), extraction (what to remember), retrieval (by relevance and recency), conflicts and updates, privacy and user deletion.
3. (40 min) Design memory for an assistant with 10M users: storage per user, extraction pipeline (async after each conversation), retrieval at query time, cost per user per month, and a "forget me" flow.
4. (10 min) Estimate the storage and the extra tokens per request.
5. (20 min) Present it out loud in 15 minutes, then write 5 flashcards.

## Design #31
1. (30 min) Read the Langfuse docs concepts (traces, observations, scores) and the OpenTelemetry GenAI semantic conventions.
2. (20 min) In notes, cover tracing every LLM and tool call, cost attribution per user, team and feature, sampling, PII in logs, and linking feedback to traces.
3. (40 min) Design an LLM observability pipeline for 50M calls a day: SDK, collector, queue, storage (hot vs cold), dashboards, alerts (cost spikes, error rates, quality drops).
4. (10 min) Estimate the storage per day if you log full prompts vs only metadata.
5. (20 min) Write 5 flashcards.

## Design #32
1. (30 min) Read the RouteLLM paper's abstract or LMSYS's blog post on it, and Anthropic's Message Batches docs.
2. (20 min) In notes, cover routing (rules vs classifier), cascades (try the small model, escalate on low confidence), batch APIs (about 50% cheaper, slower), and budget caps.
3. (40 min) Design classification of 1M support tickets a day under a $500/day budget: work out the cost per ticket per model, routing, batching, a quality check on a sample, and what happens when you hit the cap.
4. (10 min) Check the numbers twice.
5. (20 min) Present it out loud in 15 minutes, then write 5 flashcards.

## Design #33
1. (30 min) Read the vLLM docs overview and the PagedAttention blog post; skim Chip Huyen's "AI Engineering" chapter 9 (inference optimization).
2. (20 min) In notes, cover prefill vs decode, continuous batching, KV cache memory (layers × heads × dimensions × tokens × bytes), quantization (FP16, INT8, INT4), tensor parallelism, and autoscaling on queue depth.
3. (40 min) Design serving a 70B open-weight model for 200 concurrent users: GPUs needed (memory for weights plus KV cache), batching, a load balancer, autoscaling, cold starts, and the cost compared with an API.
4. (10 min) Decide: when does self-hosting win (privacy, very high volume, fine-tuned models)?
5. (20 min) Write 5 flashcards.

## Design #34
1. (30 min) Read the MCP docs "Core architecture" and the authorization and security best-practices pages.
2. (20 min) In notes, cover a tool registry, auth (OAuth per user), a gateway (policy, audit, rate limits), tool-definition pinning, and approvals for destructive tools.
3. (40 min) Design an MCP platform where 30 internal agents use 100 company tools: registry, gateway, per-user permissions, audit log, change alerts and a kill switch.
4. (10 min) List 4 attacks (tool poisoning, confused deputy, token theft, excessive scope) and the defenses.
5. (20 min) Write 5 flashcards. This is your MCP gateway project.

## Design #35
1. (40 min) Read SDI Vol 1 chapter 8, "Design a URL shortener", and chapter 7, "Design a unique ID generator".
2. (40 min) Design it with the 4-step framework: requirements, estimates (100M new URLs a day), API, high-level design; deep dives on ID generation (base62 counter vs hash vs Snowflake), caching redirects, 301 vs 302, and click analytics through a stream.
3. (10 min) AI angle: detect spam and phishing links at creation (a cheap classifier first, an LLM for unclear cases).
4. (15 min) Present it out loud in 35 minutes, timed. Note where you were slow.
5. (15 min) Write 5 flashcards.

## Design #36
1. (40 min) Read SDI Vol 1 chapter 12, "Design a chat system".
2. (40 min) Design it: 1:1 and group chat, online presence, delivery and read receipts, message ordering (per-conversation sequence IDs), storage (wide-column or DynamoDB), WebSocket servers, push for offline users.
3. (10 min) AI angle: add smart replies and conversation summaries. Sync or async? Privacy? Cost per active user?
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #37
1. (40 min) Read SDI Vol 1 chapter 11, "Design a news feed system".
2. (40 min) Design it: fan-out on write vs on read vs hybrid (celebrities), feed cache in Redis, pagination, media through a CDN.
3. (10 min) AI angle: a ranking stage (candidate generation, then an ML ranker on features), embedding-based "for you" candidates, and how you measure ranking quality.
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #38
1. (40 min) Read SDI Vol 1 chapter 10, "Design a notification system".
2. (40 min) Design it: push, SMS and email providers, a queue per channel, retries and dedup, user preferences, rate limits per user, templates, and tracking.
3. (10 min) AI angle: an LLM writes a personalized daily digest for 5M users. Batch it overnight with a batch API, cache shared parts, and check quality on a sample.
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #39
1. (40 min) Read SDI Vol 1 chapter 15, "Design Google Drive".
2. (40 min) Design it: block-level chunked uploads, dedup by block hash, metadata database, sync conflicts (versions, conflict copies), notifications to other devices, storage tiers.
3. (10 min) AI angle: "ask questions about my files". Index on upload, keep it permission-aware, re-index on edit, and delete vectors when a file is deleted.
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #40
1. (30 min) Read any "design e-commerce search" write-up (Hello Interview or a company engineering blog such as Shopify's or Etsy's on search).
2. (40 min) Design search for 100M products: indexing from the catalog through CDC, hybrid retrieval (BM25 plus vectors), filters and facets, a reranker, a latency budget under 200 ms, and A/B testing.
3. (20 min) AI angle: "shop by description" (a query rewrite turns "red dress for a beach wedding under $100" into filters plus a semantic query) and image search with multimodal embeddings.
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #41
1. (40 min) Read SDI Vol 2's "Payment system" chapter.
2. (40 min) Design it: payment service, PSP integration, idempotency keys, double-entry ledger, reconciliation with the PSP's settlement files, retries and exactly-once effects, refunds.
3. (10 min) AI angle: a refund agent that investigates and proposes, a human approves above $X, the execution is idempotent, and every step is in an audit trail.
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #42
1. (40 min) Read SDI Vol 2's "Proximity service" and "Nearby friends" chapters (geohash, quadtree, location updates).
2. (40 min) Design ride-sharing matching: drivers send their location every 4 seconds, a geo index (geohash in Redis), matching riders to drivers, trip state machine, surge pricing.
3. (10 min) AI angle: ETA prediction and surge as model calls. Where do features come from? How fresh must they be?
4. (15 min) Present it out loud, timed at 35 minutes.
5. (15 min) Write 5 flashcards.

## Design #43
1. (5 min) Set up: a blank page or Excalidraw, a phone recording your screen and voice, and a 45-minute timer.
2. (45 min) Timed mock: design a ChatGPT-style chat app. Use the framework: 5 min requirements, 5 min estimates, 5 min API, 15 min high-level design, 15 min deep dives (streaming, conversation storage, model routing and fallback, rate limits, cost).
3. (30 min) Watch the recording. Write down where you went silent, what you skipped and any wrong numbers.
4. (25 min) Redo the weakest 10 minutes properly.
5. (15 min) Add the lessons to `design-notes/mock-log.md`.

## Design #44
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: enterprise search across Slack, Drive and Jira. Deep dives: connectors and sync, permission-aware retrieval, freshness, ranking, citations.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Update `mock-log.md`.

## Design #45
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: a customer support agent with human handoff. Deep dives: tools and permissions, escalation rules, conversation state, quality measurement (evals plus CSAT), cost per conversation.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Update `mock-log.md`.

## Design #46
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: document Q&A over 10M files. Deep dives: ingestion pipeline, sharding the vector index, hybrid retrieval and reranking, citations, freshness.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Update `mock-log.md`.

## Design #47
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: an async document-processing pipeline (invoices to structured data). Deep dives: queues and DLQs, idempotency, the LLM extraction step with schema validation, human review for low confidence, cost.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Update `mock-log.md`.

## Design #48
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: an AI code review bot for pull requests. Deep dives: webhooks and queueing, very large diffs (chunking, picking files), context from the repo, cost per PR, avoiding noisy comments.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Update `mock-log.md`.

## Design #49
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: content moderation with LLMs. Deep dives: a real-time path (cheap classifier) vs an async path (LLM), a human review queue, appeals, policy updates, measuring precision and recall.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Update `mock-log.md`.

## Design #50
1. (5 min) Set up the recording and a 45-minute timer.
2. (45 min) Timed mock: a meeting-notes system for thousands of meetings a day. Deep dives: audio upload, transcription (batch vs streaming), summaries and action items, speaker labels, search over past meetings, privacy.
3. (30 min) Watch the recording and list the gaps.
4. (25 min) Redo the weakest part.
5. (15 min) Read your whole `mock-log.md` and write your top 5 recurring mistakes at the top.
