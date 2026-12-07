"""Small, dependency-free retrieval evaluation helpers for PaperPilot.

The evaluator intentionally measures retrieval from labeled chunk IDs. It does not
pretend to measure LLM faithfulness; that requires human-reviewed answer labels or
a separately validated judge.
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from statistics import mean
from typing import Iterable


def precision_at_k(retrieved: Iterable[str], relevant: set[str], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be positive")
    ranked = list(retrieved)[:k]
    if not ranked:
        return 0.0
    return sum(item in relevant for item in ranked) / k


def recall_at_k(retrieved: Iterable[str], relevant: set[str], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be positive")
    if not relevant:
        return 0.0
    return len(set(list(retrieved)[:k]) & relevant) / len(relevant)


def reciprocal_rank(retrieved: Iterable[str], relevant: set[str], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be positive")
    for rank, item in enumerate(list(retrieved)[:k], start=1):
        if item in relevant:
            return 1.0 / rank
    return 0.0


def ndcg_at_k(retrieved: Iterable[str], relevant: set[str], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be positive")
    ranked = list(retrieved)[:k]
    dcg = sum((1.0 / math.log2(rank + 1)) for rank, item in enumerate(ranked, start=1) if item in relevant)
    ideal_hits = min(len(relevant), k)
    idcg = sum(1.0 / math.log2(rank + 1) for rank in range(1, ideal_hits + 1))
    return dcg / idcg if idcg else 0.0


def evaluate_case(case: dict, k: int = 5) -> dict:
    relevant = set(case.get("relevant_chunk_ids", []))
    retrieved = case.get("retrieved_chunk_ids", [])
    return {
        "precision_at_k": precision_at_k(retrieved, relevant, k),
        "recall_at_k": recall_at_k(retrieved, relevant, k),
        "mrr_at_k": reciprocal_rank(retrieved, relevant, k),
        "ndcg_at_k": ndcg_at_k(retrieved, relevant, k),
        "latency_ms": float(case["latency_ms"]) if case.get("latency_ms") is not None else None,
    }


def evaluate_jsonl(path: str | Path, k: int = 5) -> dict:
    cases = []
    with Path(path).open(encoding="utf-8") as handle:
        for line_number, line in enumerate(handle, start=1):
            if not line.strip():
                continue
            try:
                case = json.loads(line)
                if not isinstance(case.get("relevant_chunk_ids"), list) or not isinstance(case.get("retrieved_chunk_ids"), list):
                    raise ValueError("relevant_chunk_ids and retrieved_chunk_ids must be arrays")
                cases.append(evaluate_case(case, k))
            except Exception as exc:
                raise ValueError(f"Invalid benchmark row {line_number}: {exc}") from exc
    if not cases:
        raise ValueError("Benchmark dataset contains no cases")
    summary = {}
    for metric in ("precision_at_k", "recall_at_k", "mrr_at_k", "ndcg_at_k"):
        summary[metric] = round(mean(row[metric] for row in cases), 6)
    latencies = [row["latency_ms"] for row in cases if row["latency_ms"] is not None]
    summary["mean_latency_ms"] = round(mean(latencies), 3) if latencies else None
    summary["case_count"] = len(cases)
    summary["k"] = k
    return summary
