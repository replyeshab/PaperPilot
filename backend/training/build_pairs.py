"""Generate candidate retrieval training pairs from document chunks using Groq.

Input JSONL: {"source_id": "...", "chunk_id": "...", "text": "..."}
Output JSONL: {"source_id": "...", "chunk_id": "...", "query": "...", "positive": "..."}
Generated questions are weak supervision and must be reviewed before training.
"""
import argparse
import json
import os
from pathlib import Path

from groq import Groq


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="JSONL document chunks")
    parser.add_argument("--output", required=True, help="Output JSONL pairs")
    parser.add_argument("--model", default="llama-3.3-70b-versatile")
    parser.add_argument("--questions-per-chunk", type=int, default=3)
    args = parser.parse_args()

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise SystemExit("Set GROQ_API_KEY; never put API keys in the dataset or source code.")
    client = Groq(api_key=api_key)
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)

    with open(args.input, encoding="utf-8") as src, output.open("w", encoding="utf-8") as dst:
        for line_no, line in enumerate(src, 1):
            if not line.strip():
                continue
            item = json.loads(line)
            text = str(item.get("text", "")).strip()
            if len(text) < 120:
                continue
            prompt = (
                "Create factual questions answerable ONLY from this passage. "
                f"Return JSON only: {{\\"questions\\":[...]}}. "
                f"Generate at most {args.questions_per_chunk} distinct questions. "
                "Do not add facts not stated in the passage. Passage:\\n" + text[:12000]
            )
            response = client.chat.completions.create(
                model=args.model,
                temperature=0.1,
                response_format={"type": "json_object"},
                messages=[{"role": "user", "content": prompt}],
            )
            payload = json.loads(response.choices[0].message.content or "{}")
            questions = payload.get("questions", [])
            for question in questions[: args.questions_per_chunk]:
                if not isinstance(question, str) or len(question.strip()) < 8:
                    continue
                record = {
                    "source_id": str(item.get("source_id", "unknown")),
                    "chunk_id": str(item.get("chunk_id", line_no)),
                    "query": question.strip(),
                    "positive": text,
                }
                dst.write(json.dumps(record, ensure_ascii=False) + "\\n")


if __name__ == "__main__":
    main()
