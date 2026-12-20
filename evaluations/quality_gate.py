def evaluate_quality_gate(results: list[dict[str, object]]) -> tuple[bool, list[str]]:
    failures: list[str] = []
    for result in results:
        if "correctness" not in result:
            failures.append(f"{result.get('id', 'unknown')}: missing evaluator result")
            continue
        if float(result["correctness"]) < 0.8:
            failures.append(f"{result.get('id', 'unknown')}: correctness below threshold")
        if result.get("critical") is True and float(result["correctness"]) < 1.0:
            failures.append(f"{result.get('id', 'unknown')}: critical case failed")
    return not failures, failures
