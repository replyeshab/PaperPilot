import sys
import unittest
from pathlib import Path

EVALUATION_DIR = Path(__file__).resolve().parents[1] / "evaluation"
if str(EVALUATION_DIR) not in sys.path:
    sys.path.insert(0, str(EVALUATION_DIR))

from metrics import evaluate_case, evaluate_jsonl, ndcg_at_k, precision_at_k, recall_at_k, reciprocal_rank


class RetrievalMetricTests(unittest.TestCase):
    def test_perfect_ranking(self):
        relevant = {"a", "b"}
        ranked = ["a", "b", "c"]
        self.assertEqual(precision_at_k(ranked, relevant, 2), 1.0)
        self.assertEqual(recall_at_k(ranked, relevant, 2), 1.0)
        self.assertEqual(reciprocal_rank(ranked, relevant, 2), 1.0)
        self.assertEqual(ndcg_at_k(ranked, relevant, 2), 1.0)

    def test_rank_sensitive_metrics(self):
        relevant = {"target"}
        self.assertEqual(reciprocal_rank(["noise", "target"], relevant, 5), 0.5)
        self.assertLess(ndcg_at_k(["noise", "target"], relevant, 5), ndcg_at_k(["target", "noise"], relevant, 5))

    def test_empty_relevance_is_zero(self):
        self.assertEqual(recall_at_k(["a"], set(), 5), 0.0)
        self.assertEqual(ndcg_at_k(["a"], set(), 5), 0.0)

    def test_invalid_k_rejected(self):
        with self.assertRaises(ValueError):
            precision_at_k(["a"], {"a"}, 0)

    def test_case_and_jsonl_summary(self):
        case = {"relevant_chunk_ids": ["p1"], "retrieved_chunk_ids": ["p1", "p2"], "latency_ms": 42}
        self.assertEqual(evaluate_case(case, 2)["recall_at_k"], 1.0)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "cases.jsonl"
            path.write_text(json.dumps(case) + "\n", encoding="utf-8")
            result = evaluate_jsonl(path, 2)
        self.assertEqual(result["case_count"], 1)
        self.assertEqual(result["mean_latency_ms"], 42.0)


if __name__ == "__main__":
    unittest.main()
