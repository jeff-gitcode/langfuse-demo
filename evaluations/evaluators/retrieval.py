def evaluate_retrieval_precision(
    retrieved_source_ids: list[str],
    expected_source_ids: list[str],
) -> float:
    if not retrieved_source_ids:
        return 0.0
    expected = set(expected_source_ids)
    matches = sum(source_id in expected for source_id in retrieved_source_ids)
    return matches / len(retrieved_source_ids)


def evaluate_retrieval_recall(
    retrieved_source_ids: list[str],
    expected_source_ids: list[str],
) -> float:
    if not expected_source_ids:
        return 1.0
    retrieved = set(retrieved_source_ids)
    matches = sum(source_id in retrieved for source_id in expected_source_ids)
    return matches / len(expected_source_ids)
