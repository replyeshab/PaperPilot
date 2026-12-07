# PaperPilot retrieval evaluation

This is an offline benchmark harness. It evaluates the retrieval stage using manually
labeled relevant chunk IDs; it does not call the production LLM or database.

## Dataset format

Create a JSONL file (one JSON object per query):

```json
{"query_id":"q001","document_id":"paper-a","question":"What is the main finding?","relevant_chunk_ids":["chunk-12","chunk-13"],"retrieved_chunk_ids":["chunk-12","chunk-4","chunk-13"],"latency_ms":37.4}
```

Use stable chunk identifiers from the retrieval response. Relevant IDs should be labeled
before inspecting the system's ranking where possible. Keep train/development documents
separate from the held-out evaluation set.

## Run

From `backend/evaluation_tests`:

```bash
python -m unittest -v
```

From `backend/evaluation`:

```bash
python -c "from metrics import evaluate_jsonl; import json; print(json.dumps(evaluate_jsonl('../evaluation_tests/benchmark.jsonl', k=5), indent=2))"
```

The harness reports Precision@5, Recall@5, MRR@5, NDCG@5, mean measured retrieval
latency, and case count. Compare the same held-out queries against each retrieval
configuration (dense-only, BM25-only, and hybrid/RRF) to make an apples-to-apples
comparison.

## Interpretation

- Precision@5: fraction of the top five slots that contain relevant chunks.
- Recall@5: fraction of all labeled relevant chunks recovered in the top five.
- MRR@5: reciprocal rank of the first relevant chunk.
- NDCG@5: rank-sensitive gain for relevant chunks.
- Mean latency: average retrieval time recorded by the caller; do not include generation
  time unless the caller explicitly measures end-to-end latency.

Faithfulness, answer correctness, and citation support are not inferred from retrieval
metrics. Add human-reviewed answer labels (or a separately validated evaluation protocol)
before publishing those claims. Do not report benchmark values until a representative
held-out dataset has been run.
