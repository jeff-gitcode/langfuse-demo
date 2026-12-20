ABSTENTION_PHRASES = (
    "do not provide enough",
    "does not provide enough",
    "not contain",
    "cannot determine",
    "unable to",
)


def evaluate_abstention(answer: str, should_abstain: bool) -> float:
    normalized = answer.casefold()
    abstained = any(phrase in normalized for phrase in ABSTENTION_PHRASES)
    if should_abstain:
        return 1.0 if abstained else 0.0
    return 0.0 if abstained else 1.0
