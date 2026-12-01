# Evening steps: RAG and evals

## RAG · Embeddings
1. (15 min) Read an embeddings explainer (OpenAI's or Voyage AI's embeddings docs, or the "Embeddings" section of Chip Huyen's "AI Engineering"). Note cosine similarity versus dot product and what makes a good embedding model (check the MTEB leaderboard on Hugging Face).
2. (5 min) `uv init docsearch`, `cd docsearch`, `uv add numpy sentence-transformers`, and add llmkit as a local dependency: `uv add --editable ../llmkit`.
3. (15 min) Ask an LLM to write a 30-file handbook for a made-up company in `corpus/`: leave policy, expenses, security, onboarding, the on-call process, benefits and so on, each 300–800 words.
4. (15 min) Write `index.py`: embed every file with `all-MiniLM-L6-v2` (or Titan or Voyage embeddings), save the vectors to `index.npy` and the file names to JSON. Write `search.py "query"` to print the 3 nearest files with their scores.
5. (10 min) Try 5 queries, including one with different words from the document ("time off" vs "leave"). Note where it worked and where it didn't.
6. (15 min, after) README and a 2-minute recording; commit.

## RAG · Basic RAG
1. (10 min) Read Anthropic's or LangChain's basic RAG tutorial for the flow: index, retrieve, build a prompt, generate with citations.
2. (25 min) Write `answer.py`: retrieve the top 4 files, put them in the prompt inside `<doc id="...">` tags, and use llmkit's `structured()` with a model `Answer(text, citations: list[str], confident: bool)`.
3. (10 min) Tell the model to cite only the given doc ids and say "I don't know" when the answer isn't there.
4. (10 min) Ask 5 questions, including one with no answer in the handbook. Check that the citations point at real files.
5. (15 min, after) README and a 2-minute recording; commit.

## RAG · Document parsing
1. (10 min) Skim the docs for `pypdf` or `pymupdf`, BeautifulSoup and Anthropic's PDF and vision support.
2. (10 min) Collect 5 PDFs (generate them from handbook pages or use public policy PDFs), save 2 web pages as HTML, and take 2 phone photos or scans of printed pages.
3. (25 min) Write `parsers.py` with one function per type returning `Doc(id, text, source, page, type)`: PDF to text per page, HTML to clean text with BeautifulSoup (drop nav and footer), and scans to text through a vision model call.
4. (5 min) Feed every document through the parser into the index so each chunk keeps its source and page.
5. (5 min) Ask one question whose answer sits only in a scan, and check the citation shows the file and page.
6. (15 min, after) README and a 2-minute recording; commit.

## RAG · Evaluating RAG
1. (15 min) Read about recall@k, MRR and faithfulness (Pinecone's "Evaluation measures in information retrieval" or the Ragas docs on metrics).
2. (15 min) Write `eval/questions.jsonl` with 30 questions, each with `expected_sources` (file ids) and a short `expected_answer`. Include 5 questions with no answer.
3. (20 min) Write `eval/run.py` that prints recall@4 and MRR from retrieval, and faithfulness via a simple LLM check ("is every claim supported by the cited docs? yes/no").
4. (5 min) Save the results to `eval/baseline.json`. Every later RAG evening re-runs this and compares.
5. (15 min, after) README with the baseline numbers, a 2-minute recording; commit.

## RAG · Chunking
1. (10 min) Read Pinecone's "Chunking strategies" article or the LangChain text splitter docs.
2. (25 min) Write 3 chunkers: fixed size (500 tokens, 50 overlap), recursive (split on headings, then paragraphs, then sentences), and heading-based (one chunk per section with the heading prepended).
3. (10 min) Re-index with each chunker and run the eval.
4. (5 min) Put a table in the README of chunker vs recall@4, MRR and faithfulness. Keep the best one as the default.
5. (15 min, after) A 2-minute recording; commit.

## RAG · Vector databases
1. (15 min) Read the pgvector README (HNSW and IVFFlat indexes, distance operators) and a short HNSW explainer (Pinecone's).
2. (10 min) Run Postgres with pgvector in Docker: `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev pgvector/pgvector:pg16`. Then `uv add "psycopg[binary]" pgvector`.
3. (20 min) Create a `chunks` table (id, doc_id, text, metadata jsonb, embedding vector(384)) with an HNSW index. Move indexing and search to Postgres, with an optional metadata filter (for example `type = 'policy'`).
4. (5 min) Re-run the eval (it should match the NumPy results) and time 50 queries.
5. (15 min, after) README and a 2-minute recording; commit.

## RAG · Hybrid search and reranking
1. (15 min) Read about BM25 and reciprocal rank fusion (Elastic's or Weaviate's hybrid search blog) and Cohere's rerank docs or the `cross-encoder/ms-marco-MiniLM-L-6-v2` model card.
2. (15 min) Add keyword search: use Postgres full-text search (`tsvector` with `ts_rank`) or the `rank_bm25` package.
3. (10 min) Fuse the keyword and vector lists with RRF: `score = Σ 1/(60 + rank)`.
4. (10 min) Rerank the top 20 with a cross-encoder and keep 4.
5. (5 min) Run the eval for vector only, hybrid, and hybrid plus reranking, with latency for each. Record the numbers in the README.
6. (15 min, after) A 2-minute recording; commit.

## RAG · Query rewriting
1. (10 min) Read about multi-query retrieval and HyDE (the LangChain docs on MultiQueryRetriever, or the HyDE paper's abstract).
2. (10 min) Add 10 vague questions to the eval, such as "can I work from Goa?" or "laptop broke what now".
3. (20 min) Add `rewrite(query)`: the LLM produces 3 clearer queries; search each and merge with RRF. Add a HyDE option: generate a fake answer, embed it, and search with that.
4. (5 min) Run the eval on the vague set for no rewrite, multi-query and HyDE. Keep whichever wins and note the extra latency.
5. (15 min, after) README and a 2-minute recording; commit.

## RAG · Long context vs RAG
1. (15 min) Read Anthropic's post "Introducing Contextual Retrieval" and its long-context tips docs page.
2. (15 min) Mode A: put the whole handbook (if it fits) in the prompt and answer the 30 questions. Log cost per question from llmkit.
3. (15 min) Mode C: contextual chunks. Ask the LLM for a 1–2 sentence context for each chunk, prepend it, re-embed, and run the eval.
4. (5 min) Make a table of full context vs your pipeline vs contextual chunks: quality, cost per question and latency. Write when you would pick each.
5. (15 min, after) README and a 2-minute recording; commit.

## RAG · Access control and freshness
1. (10 min) Read about permission-aware retrieval (search for "RAG access control filtering before retrieval", for example Pinecone's or Elastic's articles).
2. (10 min) Add `acl.json` mapping each file to allowed groups (for example finance-only, hr-only, everyone) and a `users.json` mapping users to groups.
3. (15 min) Copy the access list onto every chunk at indexing time. At query time, filter by the user's groups inside the SQL `WHERE` clause, before ranking.
4. (10 min) Leak test: a user without HR access asks about salaries. Assert that no HR chunk is ever retrieved.
5. (10 min) Freshness: store a content hash per file and re-index only files whose hash changed. Show it skipping the unchanged ones.
6. (15 min, after) README and a 2-minute recording; commit.

## RAG · Agentic RAG
1. (10 min) Read about retrieval as a tool and multi-hop questions (Anthropic's "Building effective agents" or the LlamaIndex docs on agentic RAG).
2. (20 min) Expose `search_handbook(query, k)` as a tool in llmkit's tool loop, so the model decides when and what to search.
3. (10 min) Ask a 2-hop question, for example "who approves expenses for the team that owns on-call?", and print each search the model made.
4. (10 min) Add a limit of 4 searches and require citations in the final answer.
5. (5 min) Run the normal eval through the agent and compare quality and cost with the fixed pipeline. docsearch is done; tag `v1`.
6. (15 min, after) README and a 2-minute recording; commit.

## Evals · Error analysis
1. (15 min) Read Hamel Husain's post "Your AI Product Needs Evals" and the error analysis section of his evals FAQ.
2. (25 min) Run docsearch on 30 questions and save the question, answer, citations and retrieved chunks to a CSV. Read each one and write a one-line note on what went wrong, if anything.
3. (10 min) Group the notes into 4–6 failure categories, for example wrong document retrieved, right document but wrong answer, missing citation, or should have refused. Count each.
4. (5 min) Put the counts in `eval/error_analysis.md`, sorted by size. The biggest category is what you fix first.
5. (15 min, after) README and a 2-minute recording; commit.

## Evals · Golden sets, assertions and metrics
1. (10 min) Read about code-based assertions versus model-based checks (Hamel's evals FAQ, or the "Evaluation" chapters of Chip Huyen's "AI Engineering").
2. (25 min) Write `eval/checks.py` with code checks that come from your failure categories: a citation is present, every cited file exists, the answer refuses when `expected_answer` is empty, and the answer stays under N words.
3. (10 min) Treat refusal as a classifier and compute precision, recall and F1 against the questions that should be refused.
4. (5 min) Save the golden set (questions, expected sources and answers, should_refuse) as `eval/golden.jsonl`.
5. (15 min, after) README and a 2-minute recording; commit.

## Evals · LLM as judge
1. (15 min) Read Hamel Husain's "Creating a LLM-as-a-Judge That Drives Business Results" or Eugene Yan's post on LLM evaluators. Note rubrics, pass/fail versus 1–5 scores, and position bias.
2. (20 min) Write `eval/judge.py`: a rubric prompt (correct, grounded in the cited docs, complete) that returns pass or fail with a reason, using `structured()`.
3. (10 min) Label 20 answers yourself as pass or fail, run the judge on them, and compute the agreement rate. Tighten the rubric until agreement is above 80%.
4. (5 min) Position-bias test: in pairwise mode, show answers A/B and then B/A, and count how often the verdict flips.
5. (15 min, after) README and a 2-minute recording; commit.

## Evals · Synthetic test data
1. (10 min) Read about generating eval data with LLMs (the Ragas test set generation docs, or Hamel's post on synthetic data).
2. (20 min) Write `eval/synth.py`: for random chunks, ask the LLM for a realistic question, its answer and the source. Vary the style (short, vague, multi-part).
3. (15 min) Generate 70 and filter them: drop near-duplicates (embedding similarity above 0.9) and drop those your judge marks as unanswerable or trivial. Keep the best 50.
4. (5 min) Spot-check 10 by hand, then add the survivors to the golden set with a `source: synthetic` tag.
5. (15 min, after) README and a 2-minute recording; commit.

## Evals · Evals in CI
1. (10 min) Read the GitHub Actions quickstart and how to add repository secrets.
2. (20 min) Wrap everything in pytest: `tests/test_eval.py` runs the golden set and asserts thresholds, for example recall@4 ≥ 0.8, judge pass rate ≥ 0.75, refusal F1 ≥ 0.8.
3. (15 min) Add `.github/workflows/eval.yml`: install uv, run `uv run pytest tests/test_eval.py` on every push, and pass the API key from secrets.
4. (5 min) Push, watch it pass, then make a deliberately bad prompt change and watch the build fail.
5. (15 min, after) README with a badge, a 2-minute recording; commit.

## Evals · Online evals and feedback
1. (10 min) Read about online evals and user feedback loops (Chip Huyen's "AI Engineering" chapter 10 on user feedback, or the Langfuse docs on scores).
2. (20 min) Wrap docsearch in FastAPI: `POST /ask` returns an answer with an `answer_id`, and `POST /feedback` takes `{answer_id, thumbs: up|down, comment}`. Store both in SQLite.
3. (10 min) Sample 10% of live answers and run the judge on them in the background, storing the score.
4. (10 min) Write `export_feedback.py` that turns thumbs-down answers into new golden-set entries for you to label.
5. (15 min, after) README and a 2-minute recording; commit. Write the Evals revision note this weekend.
