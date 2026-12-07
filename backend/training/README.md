# PaperPilot embedding fine-tuning

This adds a real, runnable bi-encoder training pipeline; it does not silently train during
API startup. Training must be run on a machine with network access to download the base
model and sufficient RAM/VRAM.

## 1. Install optional dependencies

```bash
pip install -r requirements-training.txt
```

## 2. Export chunks

Create `chunks.jsonl`, one record per chunk:

```json
{"source_id":"manual-01","chunk_id":"manual-01-p03-c02","text":"The complete chunk text..."}
```

Use stable source IDs and do not mix chunks from the same source across splits.

## 3. Generate candidate pairs

```bash
export GROQ_API_KEY="..."
python training/build_pairs.py --input chunks.jsonl --output candidate_pairs.jsonl
```

The LLM-generated questions are weak labels. Review and remove ambiguous, duplicated,
unanswerable, or unsupported questions before training. Keep sensitive documents local
and obtain permission before sending document text to an external provider.

## 4. Fine-tune

```bash
python training/train_embeddings.py --data reviewed_pairs.jsonl --epochs 1
```

The default base model is `BAAI/bge-small-en-v1.5`. The script uses in-batch negatives
with MultipleNegativesRankingLoss and keeps documents together when reserving validation
examples. The validation split is reserved, not automatically scored.

## 5. Before deployment

Compare the base and fine-tuned encoders on the same held-out, manually labelled queries
using Recall@k, MRR@k and NDCG@k. Also measure latency, memory and index rebuild cost.
Do not replace the production model unless the held-out results improve. Re-embed the
document index with the selected encoder; vectors from different encoders are not
interchangeable.

No model weights or benchmark results are committed by this workflow.
