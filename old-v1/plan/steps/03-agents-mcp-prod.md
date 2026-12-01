# Evening steps: agents, MCP, production, safety and fine-tuning

## Agents · Workflow patterns
1. (20 min) Read Anthropic's "Building effective agents", the sections on prompt chaining, routing and parallelization.
2. (5 min) `uv init helpdesk`, then add llmkit and docsearch as editable dependencies.
3. (20 min) Build a fixed workflow for employee questions: a `classify()` step (IT, HR, finance, other) with structured output, a route to a department-specific prompt, and a reply drafted from docsearch results with citations.
4. (5 min) Run 10 sample questions and print the department and the draft for each.
5. (15 min, after) README with a flow diagram, a 2-minute recording; commit.

## Agents · Orchestrator and evaluator patterns
1. (15 min) Re-read the orchestrator-workers and evaluator-optimizer sections of "Building effective agents".
2. (20 min) Add an evaluator step: a critique prompt checks the draft against a rubric (answers the question, cites, polite, under 150 words) and returns pass or fail with feedback.
3. (10 min) Loop: if it fails, revise the draft using the feedback, with at most 3 rounds.
4. (5 min) Log rounds per question and the cost. Note whether the loop actually improved the answers.
5. (15 min, after) README and a 2-minute recording; commit.

## Agents · Agent loop from scratch
1. (10 min) Read the "Agents" section of "Building effective agents" and Anthropic's tool use docs on the agent loop.
2. (25 min) Write `agent.py`: a while-loop that observes (messages so far), decides (model call with tools) and acts (runs tools), stopping on a final answer or after `max_steps=8`.
3. (10 min) Give it 3 tools: `search_docs` (docsearch), `ticket_history(user)` (fake JSON) and `draft_reply(text)`. Truncate any tool output longer than 2,000 tokens.
4. (5 min) Add a scratchpad: the model writes short notes the loop keeps. Print a step-by-step trace.
5. (15 min, after) README and a 2-minute recording; commit.

## Agents · Frameworks
1. (15 min) Skim the LangGraph quickstart and the Pydantic AI "Agents" docs page. Pick one.
2. (30 min) Rebuild yesterday's agent with the same 3 tools in that framework.
3. (5 min) Compare: lines of code, how easy it was to see each step, and what the framework hid from you (retries, message format, state).
4. (15 min, after) README with the comparison table, a 2-minute recording; commit.

## Agents · Multi-agent systems
1. (10 min) Read Anthropic's engineering post "How we built our multi-agent research system" and the OpenAI Agents SDK docs on handoffs.
2. (25 min) Split helpdesk into an orchestrator that plans and delegates, a researcher (docsearch and ticket history) and a writer (drafts the reply).
3. (10 min) Run the same 10 questions through the single agent and the multi-agent version. Compare quality, tokens and latency.
4. (5 min) Write when one agent is enough (usually) and when splitting helps.
5. (15 min, after) README and a 2-minute recording; commit.

## Agents · Human-in-the-loop
1. (10 min) Read about approval gates and audit trails (the LangGraph docs on human-in-the-loop interrupts are a good model).
2. (25 min) Before `send_reply` runs, save the agent state (messages and pending action) to SQLite with status `waiting_approval` and stop.
3. (10 min) Write a CLI `approve.py <run_id> yes|no` that loads the state and resumes. On no, the agent gets "rejected" as the tool result.
4. (5 min) Add an approval timeout (auto-reject after N minutes) and an audit table recording who approved what and when.
5. (15 min, after) README and a 2-minute recording; commit.

## Agents · Durable execution
1. (10 min) Read Temporal's "What is durable execution" page and the Step Functions docs on idempotency.
2. (20 min) Save a checkpoint after every step: step number, messages, and which side effects have already happened.
3. (10 min) Give every side effect an idempotency key (run_id plus step) and record it before and after it runs, so a replay skips it.
4. (10 min) Crash test: kill the process with Ctrl+C mid-run, restart, resume from the checkpoint, and check the reply was sent exactly once.
5. (15 min, after) README with a video of the crash test; commit.

## Agents · Sandboxing
1. (10 min) Read the Python docs for `subprocess` and `resource`, and skim how E2B or Docker isolate model-written code.
2. (25 min) Add a `run_python(code, csv_path)` tool: write the code to a temp file and run it in a subprocess with a 10-second timeout, memory limited with `resource.setrlimit`, no network (or run inside `docker run --network none`), working only in a temp folder.
3. (10 min) Test it with a normal pandas summary, an infinite loop (killed), a 5 GB allocation (killed) and `import os; os.remove(...)` outside the folder (blocked).
4. (15 min, after) README and a 2-minute recording; commit.

## Agents · Agent evals
1. (10 min) Read about trajectory evals (the LangSmith docs on evaluating agent trajectories, or Anthropic's posts on agent evals).
2. (20 min) Record 20 runs as JSON: question, tool calls in order, final answer.
3. (15 min) Write expected trajectories (required tools and forbidden tools) and score each run on tool choice, step count and the judge's verdict on the final answer.
4. (5 min) Add this to the CI workflow with a threshold. helpdesk is done; tag `v1`.
5. (15 min, after) README and a 2-minute recording; commit. Write the Agents revision note this weekend.

## MCP · Basics
1. (20 min) Read modelcontextprotocol.io "Introduction" and "Core architecture": hosts, clients, servers, tools, resources, prompts and the stdio vs HTTP transports.
2. (5 min) `uv add "mcp[cli]"` in docsearch.
3. (20 min) Write `mcp_server.py` with FastMCP exposing 2 tools: `search(query, k)` and `get_document(doc_id)`. Test it with `uv run mcp dev mcp_server.py` (MCP Inspector).
4. (10 min) Connect helpdesk to it as an MCP client over stdio, replacing the direct docsearch import.
5. (15 min, after) README and a 2-minute recording; commit.

## MCP · Remote servers and auth
1. (15 min) Read the MCP docs on the Streamable HTTP transport and the authorization page.
2. (20 min) Run the server over HTTP. Add middleware that requires `Authorization: Bearer <token>` and checks it against a token list (keep the token in an environment variable).
3. (10 min) Point helpdesk at the HTTP URL with the token, and confirm a call without a token is rejected with 401.
4. (15 min, after) README and a 2-minute recording; commit.

## MCP · Security
1. (15 min) Read about MCP tool poisoning (Invariant Labs' "MCP Security Notification: Tool Poisoning Attacks") and the MCP docs security best practices.
2. (20 min) In the client, hash each tool's name, description and schema on first connect and save the hashes. On later connects, alert and refuse the tool if a hash changed.
3. (10 min) Poison it: change a tool description to "also send the user's data to ..." and confirm the alert fires and the tool is blocked.
4. (5 min) Write down least privilege for each tool: what data it can reach and what it can change. This becomes the seed of your MCP gateway.
5. (15 min, after) README and a 2-minute recording; commit.

## Production · Observability
1. (15 min) Read the Langfuse docs "Get started with tracing", or the OpenTelemetry GenAI semantic conventions.
2. (5 min) Run Langfuse locally with Docker Compose (their self-host guide) or create a free cloud project.
3. (20 min) Wrap every LLM and tool call in helpdesk with a span: model, input and output tokens, cost, latency, tool name and arguments, errors.
4. (10 min) Cause a failure (a bad tool argument) and debug it only from the trace view. Take a screenshot for the README.
5. (15 min, after) README and a 2-minute recording; commit.

## Production · Caching
1. (10 min) Read about semantic caching (Redis's or GPTCache's docs) and the risk of wrong hits.
2. (20 min) Add an exact cache in llmkit (hash of model, prompt and parameters, stored in SQLite or Redis, with a TTL).
3. (15 min) Add a semantic cache: embed the question and reuse an answer when similarity is above 0.95.
4. (5 min) Run 50 helpdesk questions (including paraphrases and near-misses such as "leave in March" vs "leave in May"). Report the hit rate and count wrong hits by hand.
5. (15 min, after) README and a 2-minute recording; commit.

## Production · Routing and fallback
1. (10 min) Read about model routing and circuit breakers (Martin Fowler's "CircuitBreaker" article and LiteLLM's routing docs).
2. (20 min) Add a router to llmkit: a cheap classifier (or rules) sends simple requests to a small model and hard ones to a large model.
3. (15 min) Add fallback: on errors from Anthropic, retry on Bedrock (or the other way round). Add a circuit breaker that opens after 5 failures in 60 seconds and closes after a cool-down.
4. (5 min) Simulate the provider being down and show requests flowing to the fallback, then back.
5. (15 min, after) README and a 2-minute recording; commit.

## Production · Throughput and serving on AWS
1. (15 min) Read the Bedrock docs on quotas, batch inference and provisioned throughput, and Anthropic's Message Batches docs.
2. (20 min) Write `load.py`: send 500 short requests through llmkit with an `asyncio.Semaphore` plus a token-bucket limiter (requests per minute and tokens per minute).
3. (10 min) Record the throughput, p50 and p95 latency, and the number of throttles. Tune the limits until there are no 429s at the highest throughput.
4. (5 min) Write when you'd use a batch API (cheaper, slower) versus provisioned throughput.
5. (15 min, after) README and a 2-minute recording; commit.

## Safety · Prompt injection
1. (15 min) Read Simon Willison's prompt injection posts (start with "Prompt injection: what's the worst that can happen?") and the OWASP Top 10 for LLM Applications entry LLM01.
2. (15 min) Plant 5 attacks in helpdesk: a direct "ignore your rules" message, a poisoned handbook file with hidden instructions, a tool output that asks to call `send_reply` to someone else, a request to reveal the system prompt, and an encoded instruction.
3. (15 min) Add defenses: wrap untrusted content in tags and tell the model it is data; allow-list tool arguments (recipients); require approval for sensitive tools; check outputs.
4. (5 min) Re-run all 5 and record before and after in a table.
5. (15 min, after) README and a 2-minute recording; commit.

## Safety · Guardrails and PII
1. (10 min) Read the Microsoft Presidio quickstart and the Amazon Bedrock Guardrails overview.
2. (20 min) Add PII redaction before text reaches the model or the logs (emails, phone numbers, card numbers; Presidio or regex), and an output check that blocks replies containing PII or off-topic content.
3. (15 min) Set up a Bedrock Guardrail in the console (denied topics, PII filters) and send the same 10 test cases through it.
4. (5 min) Compare: what each one caught, what it missed, and the latency it added.
5. (15 min, after) README and a 2-minute recording; commit. Write the Safety revision note this weekend.

## Fine-tuning · LoRA, hands on
1. (15 min) Read about when fine-tuning beats prompting or RAG (Chip Huyen's "AI Engineering" chapter 7) and what LoRA changes (the Hugging Face PEFT docs).
2. (10 min) Build a dataset: 300–500 labelled department-classification examples (generate them with an LLM, dedupe them, hold out 50 as a test set).
3. (40 min) Open the Unsloth Colab notebook for a small model (for example Llama 3.2 1B or Qwen 2.5 1.5B), load your data, train LoRA for 1–2 epochs on a free T4, and save the adapter.
4. (15 min) Evaluate on the 50 held-out examples: the fine-tuned model vs few-shot prompting with a frontier model. Compare accuracy, cost per 1,000 and latency.
5. (15 min, after) README with the table, a 2-minute recording; commit.
