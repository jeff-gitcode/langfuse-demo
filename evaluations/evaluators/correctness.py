def evaluate_correctness(answer: str, expected_answer: str) -> float:
    if not answer.strip():
        return 0.0
    normalized_answer = answer.casefold()
    normalized_expected = expected_answer.casefold()
    if normalized_expected in normalized_answer:
        return 1.0
    expected_tokens = {token for token in normalized_expected.replace("/", " ").split() if len(token) > 3}
    if not expected_tokens:
        return 0.0
    matched = sum(token in normalized_answer for token in expected_tokens)
    return matched / len(expected_tokens)
