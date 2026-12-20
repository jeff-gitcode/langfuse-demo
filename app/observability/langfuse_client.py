from collections.abc import Iterator
from contextlib import contextmanager, nullcontext
from hashlib import sha256

from langfuse import Langfuse, propagate_attributes

from app.config import Settings
from app.prompts.prompt_service import PromptService


class LangfuseFacade:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client: Langfuse | None = None
        if (
            settings.langfuse_tracing_enabled
            and settings.langfuse_public_key
            and settings.langfuse_secret_key
        ):
            self._client = Langfuse(
                public_key=settings.langfuse_public_key,
                secret_key=settings.langfuse_secret_key,
                base_url=settings.langfuse_base_url,
                tracing_enabled=True,
            )

    def auth_check(self) -> bool:
        if self._client is None:
            return False
        try:
            return bool(self._client.auth_check())
        except Exception:  # noqa: BLE001 - telemetry failures must not affect application health.
            return False

    def flush(self) -> None:
        if self._client is not None:
            self._client.flush()

    def shutdown(self) -> None:
        if self._client is not None:
            self._client.shutdown()

    def trace_metadata(
        self,
        session_id: str,
        user_id: str | None,
        model: str,
        prompt_version: str,
    ) -> dict[str, str]:
        pseudonymous_user = None
        if user_id:
            pseudonymous_user = f"user-{sha256(user_id.encode()).hexdigest()[:12]}"
        return {
            "session_id": session_id,
            "user_id": pseudonymous_user or "anonymous",
            "environment": "test" if not hasattr(self, "_settings") else self._settings.app_env,
            "model": model,
            "prompt_version": prompt_version,
        }

    @contextmanager
    def start_chat_turn(
        self,
        *,
        session_id: str,
        user_id: str | None,
        question: str,
        model: str,
        prompt_version: str,
        metadata: dict[str, str] | None = None,
    ) -> Iterator[object | None]:
        trace_metadata = self.trace_metadata(
            session_id=session_id,
            user_id=user_id,
            model=model,
            prompt_version=prompt_version,
        )
        if metadata:
            trace_metadata.update(metadata)
        if self._client is None:
            yield None
            return
        with propagate_attributes(
            session_id=session_id,
            user_id=trace_metadata["user_id"],
            metadata=trace_metadata,
            environment=trace_metadata["environment"],
            trace_name="rag-chat",
        ), self._client.start_as_current_observation(
            name="rag-chat",
            as_type="span",
            input={"question": question},
            metadata=trace_metadata,
        ) as observation:
            yield observation

    def start_observation(self, **kwargs: object) -> object:
        if self._client is None:
            return nullcontext(None)
        return self._client.start_as_current_observation(**kwargs)

    def current_trace_id(self) -> str | None:
        if self._client is None:
            return None
        return self._client.get_current_trace_id()

    def ensure_prompt_versions(self) -> dict[str, str]:
        if self._client is None:
            return {}
        return PromptService(langfuse_client=self._client).ensure_langfuse_prompt_versions()

    def create_score(
        self,
        *,
        name: str,
        trace_id: str,
        value: float,
        comment: str | None = None,
    ) -> None:
        if self._client is None:
            return
        try:
            self._client.create_score(
                name=name,
                trace_id=trace_id,
                value=value,
                data_type="NUMERIC",
                comment=comment,
                environment=self._settings.app_env,
            )
        except Exception:  # noqa: BLE001 - feedback must not break chat UX.
            return

    @property
    def configured(self) -> bool:
        return self._client is not None
