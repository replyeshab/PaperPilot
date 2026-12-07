"""Fine-tune a sentence-transformers bi-encoder on reviewed JSONL query/passage pairs."""
import argparse
import hashlib
import json
from collections import defaultdict
from pathlib import Path

from sentence_transformers import SentenceTransformer, InputExample, losses
from torch.utils.data import DataLoader


def source_split(source_id: str) -> str:
    # Keep all chunks from a document in one split to reduce document leakage.
    bucket = int(hashlib.sha256(source_id.encode()).hexdigest()[:8], 16) % 10
    return "validation" if bucket == 0 else "train"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", required=True, help="Reviewed JSONL from build_pairs.py")
    parser.add_argument("--output", default="artifacts/paperpilot-embedding")
    parser.add_argument("--base-model", default="BAAI/bge-small-en-v1.5")
    parser.add_argument("--epochs", type=int, default=1)
    parser.add_argument("--batch-size", type=int, default=16)
    args = parser.parse_args()

    grouped = defaultdict(list)
    for line in Path(args.data).read_text(encoding="utf-8").splitlines():
        if line.strip():
            row = json.loads(line)
            if row.get("query") and row.get("positive") and row.get("source_id"):
                grouped[source_split(str(row["source_id"]))].append(row)

    if len(grouped["train"]) < 4:
        raise SystemExit("Need at least 4 reviewed training pairs. Add more document chunks.")
    if len({r["source_id"] for r in grouped["train"]}) < 2:
        raise SystemExit("Training requires pairs from at least two distinct source documents.")

    model = SentenceTransformer(args.base_model)
    train_examples = [
        InputExample(texts=[r["query"], r["positive"]]) for r in grouped["train"]
    ]
    loader = DataLoader(train_examples, shuffle=True, batch_size=args.batch_size)
    loss = losses.MultipleNegativesRankingLoss(model)
    warmup = max(1, int(len(loader) * args.epochs * 0.1))
    model.fit(
        train_objectives=[(loader, loss)],
        epochs=args.epochs,
        warmup_steps=warmup,
        output_path=args.output,
        show_progress_bar=True,
    )
    print(json.dumps({
        "output": args.output,
        "base_model": args.base_model,
        "train_pairs": len(grouped["train"]),
        "validation_pairs_reserved": len(grouped["validation"]),
        "note": "Evaluate on held-out documents before replacing production embeddings.",
    }, indent=2))


if __name__ == "__main__":
    main()
