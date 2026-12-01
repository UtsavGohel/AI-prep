# Evening steps: Python and LLM fundamentals

Each heading must match the task name in the roadmap. Each numbered line is one step.
Evenings are about 1 hour, plus 15 minutes for the README and recording.

## Python · Setup and core language
1. (10 min) Install uv: `curl -LsSf https://astral.sh/uv/install.sh | sh`, then `uv python install 3.12` and check with `uv --version`.
2. (5 min) Create the project: `uv init logtool`, `cd logtool`, `uv add --dev ruff pytest`, `git init`. Open it in VS Code and install the Python extension.
3. (15 min) Read the official Python tutorial sections 5 (data structures), 8 (errors) and 9 (classes). In `notes.md`, write one line comparing each to TypeScript: type hints vs TS types, `@dataclass` vs interface, list comprehensions vs map/filter, try/except vs try/catch, `with` vs try/finally.
4. (5 min) Ask an LLM to generate `logs.json`: a list of 50 objects shaped like `{"ts": "...", "level": "ERROR", "type": "TimeoutError", "msg": "..."}` with about 8 different error types.
5. (20 min) Write `src/logtool/cli.py`: a `@dataclass LogEntry`, a `load(path) -> list[LogEntry]` that reads the file inside a `with open(...)` block, and a `top_errors(entries, n=5)` that uses `collections.Counter`. Print the top 5 with counts. Raise a clear error when the file is missing. Use type hints on everything.
6. (5 min) Run it with `uv run python -m logtool.cli logs.json`. Run `uv run ruff check . --fix` until it is clean.
7. (15 min, after) Write the README (what it does, how to run it) and record a 2-minute explanation. Commit and push to a new GitHub repo.

## Python · Pydantic, FastAPI and pytest
1. (5 min) `uv add fastapi uvicorn pydantic`.
2. (15 min) Read the FastAPI tutorial pages "First steps", "Request body" and "Response model", and the Pydantic "Models" page. Note how a Pydantic model is like a Zod schema.
3. (10 min) Replace the dataclass with a Pydantic `LogEntry` model; validate each line and skip bad ones with a warning.
4. (15 min) Create `src/logtool/api.py` with `POST /analyze` that takes `{"logs": [LogEntry]}` and returns `{"top": [{"type": str, "count": int}]}` using a response model. Run `uv run uvicorn logtool.api:app --reload` and test it at `/docs`.
5. (15 min) Write 8 tests in `tests/test_api.py` using FastAPI's `TestClient`: a pytest fixture for sample logs, `@pytest.mark.parametrize` for 4 input cases, plus empty input, a bad record, n larger than the number of types, and a 422 on invalid JSON.
6. (5 min) `uv run pytest -q` is green and `uv run ruff check .` is clean.
7. (15 min, after) Update the README with the API and the tests; record 2 minutes; commit.

## Python · Async
1. (15 min) Read the Python docs page "Coroutines and tasks". In notes, compare `async/await`, `asyncio.gather`, `asyncio.Semaphore` and `asyncio.wait_for` with `Promise.all`, p-limit and `AbortController` in Node.
2. (5 min) `uv add httpx`. Start a tiny local server that serves log files: put 20 JSON files in `samples/` and run `python -m http.server 8001` in that folder.
3. (20 min) Add `async def fetch_all(urls)` that uses one `httpx.AsyncClient`, a `Semaphore(5)`, a 3-second timeout and up to 2 retries with a short sleep between attempts. Return results plus a list of failed URLs.
4. (10 min) Add `POST /analyze-urls` taking a list of URLs. It fetches all of them, merges the logs and returns the top errors plus failures.
5. (5 min) Add 2 tests: one with a URL that 404s (it lands in failures) and one with 20 URLs (it finishes and never runs more than 5 at once). Use a counter inside a fake fetch to check the limit.
6. (15 min, after) README, a 2-minute recording, and a commit. logtool is done.

## LLM · Tokens and context
1. (15 min) Watch the first 30 minutes of Andrej Karpathy's "Let's build the GPT Tokenizer" (YouTube), or read OpenAI's tiktoken README plus Anthropic's docs page on token counting. Note what a token is and why the context window is counted in tokens.
2. (5 min) Create the next project: `uv init llmkit`, `cd llmkit`, `uv add tiktoken anthropic`.
3. (15 min) Write `llmkit/tokens.py`: `count_tokens(text)` using tiktoken's `cl100k_base` as an estimate, plus a `PRICES` dict (input and output price per million tokens for 2–3 models, copied from the provider pricing pages) and `estimate_cost(input_tokens, output_tokens, model)`.
4. (15 min) Write `compare.py` that prints the token count and characters per token for 4 samples: an English paragraph, the same paragraph in Hindi, a Python function, and a JSON object. Check exact counts for one sample with Anthropic's token counting API if you have a key.
5. (10 min) In `notes.md`, write 3 findings, for example why Hindi costs more tokens than English and why JSON is token-heavy.
6. (15 min, after) README and a 2-minute recording; commit.

## LLM · Transformers, conceptually
1. (20 min) Read Jay Alammar's "The Illustrated Transformer", or watch 3Blue1Brown's videos "But what is a GPT?" and "Attention in transformers". Focus on embeddings, attention and next-token prediction.
2. (5 min) `uv add transformers torch`.
3. (20 min) Write `gpt2_steps.py`: load `gpt2` with `AutoModelForCausalLM` and `AutoTokenizer`, take the prompt "The capital of France is", and loop 10 times. Each time run the model, take the softmax of the last position's logits, print the top 5 tokens with probabilities, and append the top token.
4. (10 min) Try 2 more prompts. In notes, explain in 5 lines why attention over n tokens costs roughly n² and why long context is slower and more expensive.
5. (15 min, after) README section and a 2-minute recording; commit.

## LLM · How models are trained
1. (20 min) Read about pretraining, SFT, RLHF and DPO. Good sources are Chip Huyen's "AI Engineering" chapter 2 or the Hugging Face blog post "Illustrating RLHF". Note why models hallucinate, flatter and refuse.
2. (5 min) Pick a small model pair on Hugging Face, for example `Qwen/Qwen2.5-0.5B` (base) and `Qwen/Qwen2.5-0.5B-Instruct`.
3. (20 min) Reuse yesterday's script to run both models on the same 5 prompts: a question, an instruction, a math problem, a request to refuse, and a chat greeting. Use the chat template for the instruct model.
4. (10 min) Write a 5-row table in notes: prompt, what the base model did, what the instruct model did, and which training stage explains the difference.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · How inference runs
1. (15 min) Read about the KV cache, batching and quantization. Good sources are Hugging Face's "KV cache" docs page and the vLLM README section on PagedAttention. Note why the first token is slow (prefill) and later tokens are fast (decode).
2. (15 min) In the GPT-2 script, time generating 100 tokens with `model.generate(..., use_cache=True)` and then with `use_cache=False`. Print both times.
3. (5 min) Install Ollama from ollama.com and pull two sizes of one model, for example `ollama pull llama3.2:1b` and `ollama pull llama3.2:3b`, or two quantization tags of the same model.
4. (15 min) Write `ttft.py` that calls Ollama's local API with streaming and measures time to first token for prompts of about 100, 1,000 and 4,000 tokens, for both models. Print a small table.
5. (10 min) Write 3 findings in notes: the cache speed-up, how time to first token grows with prompt length, and what quantization did to speed and quality.
6. (15 min, after) README and a 2-minute recording; commit.

## LLM · Sampling and calling models
1. (15 min) Read Anthropic's Messages API docs (messages, system prompt, streaming) and the parameters temperature, top_p and stop_sequences. Optionally skim the Bedrock Converse API docs.
2. (5 min) Put your API key in an environment variable (`export ANTHROPIC_API_KEY=...` in your shell, never in code) and `uv add anthropic boto3`.
3. (25 min) Write `llmkit/client.py` with a class `LLM` and a method `chat(messages, system=None, temperature=1.0, max_tokens=500, stream=False)`. It supports the Anthropic SDK, and Bedrock if you have AWS access. After each call, log input and output tokens and the cost using `tokens.py`.
4. (10 min) Add streaming that prints text as it arrives. Run one prompt at temperatures 0, 0.7 and 1.0 three times each and note how much the answers vary.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · Prompting fundamentals
1. (15 min) Read Anthropic's prompt engineering overview plus the pages "Be clear and direct" and "Use XML tags".
2. (20 min) Add `llmkit/prompts/` with versioned templates such as `summarize_v1.txt`, `v2` and `v3` using `{placeholders}`, and a `render(name, version, **vars)` function.
3. (10 min) Write the 3 versions for one task, for example summarizing a support ticket: v1 is one line, v2 adds a role, rules and delimiters, v3 adds an output format.
4. (10 min) Write `run_versions.py`: send one input through all 3 versions and save the outputs side by side in `outputs/compare.md`. Note which is best and why.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · Advanced prompting
1. (15 min) Read Anthropic's pages on multishot examples, letting the model think (chain of thought) and prompt chaining, plus the extended thinking overview.
2. (10 min) Make a dataset of 20 short support messages, each labelled with a category such as billing, bug, feature or account. Save it as `data/classify.jsonl`.
3. (15 min) Add helpers `few_shot(examples, input)` and `chain(steps)` to llmkit.
4. (15 min) Run 3 strategies on the 20 items: zero-shot, few-shot with 4 examples, and step-by-step reasoning with the label at the end. Print accuracy and cost for each.
5. (5 min) Note which won, by how much, and what it cost.
6. (15 min, after) README and a 2-minute recording; commit.

## LLM · Structured outputs
1. (15 min) Read Anthropic's docs on structured outputs (JSON schemas and getting tool-use style JSON) and the Pydantic page on `model_json_schema` and validation errors.
2. (25 min) Add `structured(prompt, Model: type[BaseModel], retries=2)` to llmkit. It sends the schema, parses the reply with `Model.model_validate_json`, and on a `ValidationError` sends the error back to the model and asks it to fix the output.
3. (10 min) Write 10 messy support emails (typos, two issues in one email, missing order number) and a `Ticket` model with fields such as category, urgency, order_id (optional) and summary.
4. (10 min) Run all 10 and print how many passed first time, how many after a retry, and how many failed.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · Tool calling
1. (15 min) Read Anthropic's tool use docs: defining tools, the tool_use and tool_result blocks, and parallel tool calls.
2. (25 min) Add `run_tools(messages, tools)` to llmkit. It calls the model, and for each tool request validates the arguments with a Pydantic model, runs the function, and returns the result. Arguments that fail validation and tool errors go back as `is_error` results. Loop until the model answers or 5 rounds pass.
3. (10 min) Register 3 tools: `get_weather(city)` (fake data), `calculator(expression)` and `lookup_order(order_id)` (reads a dict).
4. (5 min) Test a question that needs 2 tools at once, a bad order id, and a question that needs no tools. Run independent tool calls in parallel with `asyncio.gather`.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · API reliability
1. (10 min) Read Anthropic's errors and rate limits docs and AWS's article "Exponential backoff and jitter".
2. (20 min) Add a retry wrapper to the client: retry on 429, 5xx and timeouts; use exponential backoff with full jitter (`sleep = random.uniform(0, base * 2**attempt)`); respect a `retry-after` header if present; give up after 4 attempts.
3. (10 min) Add a total timeout per call and a clear `LLMError` with the cause.
4. (15 min) Write tests with a fake transport that returns 429 twice and then succeeds, always times out, and returns 400 (no retry). Assert on the attempt counts.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · Context and memory
1. (10 min) Read Anthropic's docs on context windows. Note the two strategies: a sliding window and a running summary.
2. (25 min) Add `Conversation` to llmkit: it stores messages, keeps the last N turns, and when the token count from `tokens.py` passes a budget it summarizes the oldest turns into one running-summary message.
3. (15 min) Write a 30-turn scripted chat where turn 3 mentions a fact ("my order is 4417"), and ask about it at turn 30. Check whether it survives with the window alone and with window plus summary.
4. (5 min) Print tokens per turn to show the budget holds.
5. (15 min, after) README and a 2-minute recording; commit.

## LLM · Cost, latency and choosing models
1. (15 min) Read Anthropic's pages on prompt caching and on choosing a model, and their pricing page. Note the price gap between small and large models.
2. (15 min) Add prompt caching to the client for a long, fixed system prompt. Log cache-read tokens and compare the cost of two identical calls.
3. (5 min) Add a latency log: time to first token and total time for every call.
4. (15 min) Run 10 tasks (extraction, summarizing, classification, a reasoning question) on a small model and a large model. Make a table of quality (your 1–5 score), cost and latency.
5. (10 min) Write a one-paragraph rule for when you would pick each model. llmkit is done; tag it `v1`.
6. (15 min, after) README and a 2-minute recording; commit.
