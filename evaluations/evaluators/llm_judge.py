import json
from typing import Any


def judge_answer(
    *,
    question: str,
    answer: str,
    context: str,
    client: Any | None,
) -> dict[str, object]:
    if client is None:
        return {"status": "missing", "score": None}
    prompt = (
        "Return JSON only with keys faithfulness, relevance, completeness and correctness.\n"
        "Each value must be 0.0 or 1.0.\n"
        f"Question: {question}\n"
        f"Context: {context}\n"
        f"Answer: {answer}"
    )
    response = client.chat.completions.create(
        model="hy4-flash",
        messages=[{"role": "user", "content": prompt}],
        response_format={"type": "json_object"},
    )
    content = response.choices[0].message.content
    try:
        result = json.loads(content)
    except (TypeError, json.JSONDecodeError):
        return {"status": "invalid", "score": None}
    values = [
        float(result[key])
        for key in ("faithfulness", "relevance", "completeness", "correctness")
        if key in result
    ]
    if len(values) != 4:
        return {"status": "invalid", "score": None}
    return {"status": "evaluated", "score": sum(values) / len(values), "details": result}
