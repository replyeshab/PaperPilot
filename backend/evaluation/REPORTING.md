## Extended reporting and retrieval comparisons

The base benchmark records retrieval IDs and metrics. For a fuller report (latency p50/p95,
per-language/per-document slices, optional human-review rates, and side-by-side named
retrieval configurations), use:

```bash
python -m evaluation.reporting --k 5 \
  --run dense=results/dense.jsonl \
  --run bm25=results/bm25.jsonl \
  --run hybrid=results/hybrid.jsonl \
  --output results/comparison.json
```

All runs must use the same held-out questions, relevance labels, corpus and chunk-ID
policy. Record hardware and cache conditions for latency comparisons. This report does
not execute the production retriever or LLM: export each configuration's ranked chunk IDs
and measured retrieval latency to the documented JSONL schema first. Human answer labels
must be reviewed by a person; retrieval metrics are not answer-faithfulness metrics.
