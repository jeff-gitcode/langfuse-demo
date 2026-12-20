from openai import OpenAI

from app.config import Settings


class LLMService:
    def __init__(self, settings: Settings) -> None:
        self.provider = settings.llm_provider
        self.model = settings.opencode_model
        self.session_id = settings.opencode_session_id
        self._client: OpenAI | None = None

        if settings.opencode_api_key:
            self._client = OpenAI(
                api_key=settings.opencode_api_key,
                base_url=settings.opencode_base_url,
            )

    @property
    def configured(self) -> bool:
        return self._client is not None

    def get_provider_status(self) -> dict[str, str | bool]:
        return {
            "provider": self.provider,
            "model": self.model,
            "configured": self.configured,
        }
