import json
import os
import re
from pathlib import Path

import httpx
from langfuse import Langfuse


ROOT = Path(__file__).resolve().parents[2]
POC_API_URL = os.getenv("POC_API_URL", "http://localhost:8000")
PROJECT_ID = os.getenv("LANGFUSE_INIT_PROJECT_ID", "crewai-demo")


def read_env_file() -> dict[str, str]:
    values: dict[str, str] = {}
    env_path = ROOT / ".env"
    if not env_path.exists():
        return values
    for line in env_path.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key] = value
    return values


env = read_env_file()
public_key = os.getenv("LANGFUSE_PUBLIC_KEY") or env.get("LANGFUSE_PUBLIC_KEY")
secret_key = os.getenv("LANGFUSE_SECRET_KEY") or env.get("LANGFUSE_SECRET_KEY")
base_url = os.getenv("LANGFUSE_BASE_URL") or env.get("LANGFUSE_BASE_URL", "http://localhost:3000")

if not public_key or not secret_key:
    raise SystemExit("LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY are required")

lf = Langfuse(
    public_key=public_key,
    secret_key=secret_key,
    base_url=base_url,
)

prompts = {
    "v1": "You are a knowledge assistant. Answer the question concisely.",
    "v2": "You are a knowledge assistant. Answer only from the provided context and cite source IDs.",
    "v3": "You are a knowledge assistant. Answer only from the provided context. If context is missing, explicitly say that it does not provide enough information.",
}


def post_json(path: str, payload: dict) -> dict:
    response = httpx.post(
        f"{POC_API_URL}{path}",
        json=payload,
        timeout=120,
    )
    response.raise_for_status()
    return response.json()


def ensure_prompt_versions() -> dict[str, int]:
    versions: dict[str, int] = {}
    for label, template in prompts.items():
        try:
            prompt = lf.get_prompt("rag-answer", label=label)
            versions[label] = prompt.version
            continue
        except Exception:
            pass
        prompt = lf.create_prompt(
            name="rag-answer",
            prompt=template,
            type="text",
            labels=[label, "rag"],
            commit_message=f"Seed Langfuse E2E prompt {label}",
        )
        versions[label] = prompt.version
    return versions


def seed_dataset() -> int:
    cases = json.loads(
        (ROOT / "evaluations" / "datasets" / "rag_test_cases.json").read_text(
            encoding="utf-8"
        )
    )
    lf.create_dataset(
        name="langfuse-e2e-dataset-v1",
        description="Synthetic 50-case Langfuse POC E2E dataset",
        metadata={"run_id": "langfuse-e2e-v1", "synthetic": True},
    )
    for case in cases:
        lf.create_dataset_item(
            id=f"langfuse-e2e-v1-{case['id']}",
            dataset_name="langfuse-e2e-dataset-v1",
            input={"question": case["question"]},
            expected_output={"answer": case["expected_answer"]},
            metadata={
                "category": case["category"],
                "critical": case["critical"],
                "expected_source_ids": ",".join(case["expected_source_ids"]),
                "run_id": "langfuse-e2e-v1",
            },
        )
    return len(cases)


def seed_failed_trace() -> str:
    with lf.start_as_current_observation(
        name="demo-error-trace",
        as_type="span",
        input={"question": "Synthetic provider timeout"},
        level="ERROR",
        status_message="synthetic provider timeout",
        metadata={"run_id": "langfuse-e2e-v1", "synthetic": True},
    ) as span:
        with lf.start_as_current_observation(
            name="llm-generation",
            as_type="generation",
            model="hy4-flash",
            input={"question": "Synthetic provider timeout"},
            level="ERROR",
            status_message="synthetic provider timeout",
            metadata={"run_id": "langfuse-e2e-v1"},
        ) as generation:
            generation.update(output="Synthetic provider timeout")
        span.update(output={"error": "synthetic provider timeout"})
        trace_id = span.trace_id
    if not trace_id:
        raise RuntimeError("Failed trace did not produce a trace ID")
    return trace_id


def seed_agent_trace() -> str:
    with lf.start_as_current_observation(
        name="demo-agent-workflow",
        as_type="agent",
        input={"query": "remote work security"},
        metadata={"run_id": "langfuse-e2e-v1", "synthetic": True},
    ) as agent:
        with lf.start_as_current_observation(
            name="search_documents",
            as_type="tool",
            input={"query": "remote work security"},
        ) as search:
            search.update(output={"document_id": "remote-work-policy-0"})
        with lf.start_as_current_observation(
            name="get_document_metadata",
            as_type="tool",
            input={"document_id": "remote-work-policy-0"},
        ) as metadata:
            metadata.update(output={"source": "remote-work-policy.md"})
        agent.update(output={"answer": "Synthetic agent workflow complete"})
        trace_id = agent.trace_id
    if not trace_id:
        raise RuntimeError("Agent trace did not produce a trace ID")
    return trace_id


def seed_chat_traces() -> list[str]:
    post_json("/documents/ingest", {})
    questions = [
        "How many annual leave days are available?",
        "How many working days before leave should a request be submitted?",
        "What approval does remote work require?",
        "How many remote work days are allowed each week?",
        "What is the standard meal expense limit?",
        "When must routine meal expenses be submitted?",
        "What approvals are required for expense exceptions?",
        "What security applies to personal remote-work devices?",
        "How should employees connect securely while working remotely?",
        "Compare the leave and expense submission deadlines.",
    ]
    trace_ids: list[str] = []
    for index, question in enumerate(questions):
        body = post_json(
            "/chat",
            {
                "question": question,
                "session_id": "demo-session-main",
                "user_id": "demo-synthetic-user",
                "top_k": 5,
            },
        )
        trace_id = body.get("trace_id")
        if not trace_id:
            raise RuntimeError(f"Chat case {index} did not produce a trace ID")
        trace_ids.append(trace_id)
    return trace_ids


def seed_agent_searches() -> list[dict]:
    results = []
    for query in ("remote work", "leave approval", "expense approval"):
        response = httpx.post(
            f"{POC_API_URL}/agent/search",
            json={"query": query, "top_k": 5},
            timeout=120,
        )
        response.raise_for_status()
        results.append(response.json())
    return results


def seed_feedback(trace_ids: list[str]) -> str:
    for index, trace_id in enumerate(trace_ids):
        score = 0.0 if index == 0 else 1.0
        lf.create_score(
            name="user_feedback",
            trace_id=trace_id,
            value=score,
            data_type="NUMERIC",
            comment="Synthetic E2E feedback",
            environment="local",
        )
        post_json(
            "/feedback",
            {
                "trace_id": trace_id,
                "score": score,
                "comment": "Synthetic E2E feedback",
            },
        )
    return trace_ids[0]


def seed_experiment() -> str:
    experiment_marker = ROOT / "fixtures" / "demo-experiment.json"
    if experiment_marker.exists():
        return "langfuse-e2e-experiment-v1"
    cases = json.loads(
        (ROOT / "evaluations" / "datasets" / "rag_test_cases.json").read_text(
            encoding="utf-8"
        )
    )

    def task(item: dict) -> dict:
        question = item["input"]["question"]
        body = post_json(
            "/chat",
            {
                "question": question,
                "session_id": "demo-experiment-session",
                "user_id": "demo-synthetic-experiment",
                "top_k": 5,
            },
        )
        return {
            "answer": body["answer"],
            "trace_id": body["trace_id"],
        }

    data = [
        {
            "input": {"question": case["question"]},
            "expected_output": {"answer": case["expected_answer"]},
        }
        for case in cases
    ]
    lf.run_experiment(
        name="langfuse-e2e-experiment-v1",
        run_name="langfuse-e2e-v1-baseline",
        description="Synthetic 50-case approved baseline experiment",
        data=data,
        task=task,
        evaluators=[],
        max_concurrency=5,
        metadata={
            "run_id": "langfuse-e2e-v1",
            "approved_baseline": "V3 + hy4-flash + Top-K 5 + temperature 0.0",
            "dataset_version": "v1",
            "evaluator_version": "v1",
        },
    )
    experiment_marker.parent.mkdir(parents=True, exist_ok=True)
    experiment_marker.write_text(
        json.dumps({
            "experimentName": "langfuse-e2e-experiment-v1",
            "datasetName": "langfuse-e2e-dataset-v1",
            "datasetItemCount": len(cases),
            "approvedBaseline": "V3 + hy4-flash + Top-K 5 + temperature 0.0",
        }),
        encoding="utf-8",
    )
    return "langfuse-e2e-experiment-v1"


def verify_chat_traces(trace_ids: list[str]) -> list[dict]:
    verified = []
    for trace_id in trace_ids:
        response = httpx.get(
            f"{base_url}/api/public/v2/observations",
            params={
                "traceId": trace_id,
                "fields": "core,basic,metadata,model,usage,trace_context",
                "limit": 100,
            },
            auth=(public_key, secret_key),
            timeout=120,
        )
        response.raise_for_status()
        observations = response.json().get("data", [])
        names = {item.get("name") for item in observations}
        if not {"rag-chat", "retrieve-context", "llm-generation"} <= names:
            raise RuntimeError(
                f"Trace {trace_id} missing required observations: {sorted(names)}"
            )
        verified.append({"traceId": trace_id, "observationNames": sorted(names)})
    return verified


def main() -> dict:
    post_json("/documents/ingest", {})
    prompt_versions = ensure_prompt_versions()
    dataset_item_count = seed_dataset()
    chat_trace_ids = seed_chat_traces()
    agent_searches = seed_agent_searches()
    failed_trace_id = seed_failed_trace()
    agent_trace_id = seed_agent_trace()
    feedback_trace_id = seed_feedback(chat_trace_ids)
    experiment_name = seed_experiment()
    verified_traces = verify_chat_traces(chat_trace_ids)
    lf.flush()

    fixture = {
        "runId": "langfuse-e2e-v1",
        "projectId": PROJECT_ID,
        "sessionId": "demo-session-main",
        "chatTraceIds": chat_trace_ids,
        "failedTraceId": failed_trace_id,
        "failedTraceName": "demo-error-trace",
        "agentTraceId": agent_trace_id,
        "agentTraceName": "demo-agent-workflow",
        "promptName": "rag-answer",
        "promptVersions": ["v1", "v2", "v3"],
        "promptVersionsInLangfuse": prompt_versions,
        "datasetName": "langfuse-e2e-dataset-v1",
        "datasetItemCount": dataset_item_count,
        "experimentName": experiment_name,
        "feedbackTraceId": feedback_trace_id,
        "scoreNames": [
            "user_feedback",
            "correctness",
            "abstention",
            "retrieval_recall",
        ],
        "agentSearches": agent_searches,
        "verifiedTraces": verified_traces,
    }
    return fixture


if __name__ == "__main__":
    print(json.dumps(main()))
