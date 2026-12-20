from fastapi.testclient import TestClient

from app.config import Settings
from app.main import app
from app.observability.langfuse_client import LangfuseFacade
from app.services.llm_service import LLMService


def test_root_endpoint() -> None:
    with TestClient(app) as client:
        response = client.get("/")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_health_status_is_safe_when_services_are_unconfigured() -> None:
    settings = Settings(
        langfuse_tracing_enabled=False,
        langfuse_public_key=None,
        langfuse_secret_key=None,
        opencode_api_key=None,
    )

    langfuse = LangfuseFacade(settings)
    llm = LLMService(settings)

    assert langfuse.configured is False
    assert langfuse.auth_check() is False
    assert llm.configured is False


def test_chat_endpoint_contract() -> None:
    with TestClient(app) as client:
        response = client.post(
            "/chat",
            json={
                "question": "How much annual leave is available?",
                "session_id": "test-session",
            },
        )

    assert response.status_code == 200
    body = response.json()
    assert body["answer"]
    assert body["session_id"] == "test-session"
    assert isinstance(body["sources"], list)
    assert "trace_id" in body


def test_prompt_endpoint_lists_supported_versions() -> None:
    with TestClient(app) as client:
        response = client.get("/prompts")

    assert response.status_code == 200
    assert response.json()["versions"] == ["v1", "v2", "v3"]


def test_feedback_endpoint_associates_score_with_trace() -> None:
    with TestClient(app) as client:
        response = client.post(
            "/feedback",
            json={
                "trace_id": "trace-123",
                "score": 0,
                "comment": "The answer was incorrect",
            },
        )

    assert response.status_code == 200
    body = response.json()
    assert body["trace_id"] == "trace-123"
    assert body["score"] == 0
