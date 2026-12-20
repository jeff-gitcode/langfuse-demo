from app.config import Settings
from app.observability.langfuse_client import LangfuseFacade


def test_trace_metadata_uses_pseudonymous_session_and_environment() -> None:
    settings = Settings(
        langfuse_tracing_enabled=False,
        app_env="test",
    )
    facade = LangfuseFacade(settings)

    metadata = facade.trace_metadata(
        session_id="session-123",
        user_id="user@example.com",
        model="hy4-flash",
        prompt_version="v3",
    )

    assert metadata["session_id"] == "session-123"
    assert metadata["user_id"] != "user@example.com"
    assert metadata["environment"] == "test"
    assert metadata["model"] == "hy4-flash"
    assert metadata["prompt_version"] == "v3"
