from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Langfuse POC"
    app_version: str = "0.1.0"
    app_env: str = "local"

    langfuse_public_key: str | None = Field(default=None)
    langfuse_secret_key: str | None = Field(default=None)
    langfuse_base_url: str = "http://localhost:3000"
    langfuse_tracing_enabled: bool = True

    llm_provider: str = "opencode-go"
    opencode_api_key: str | None = Field(default=None)
    opencode_base_url: str = "https://opencode.ai/inference/go/openai/v1"
    opencode_model: str = "hy4-flash"
    opencode_session_id: str = "langfuse-poc-development"
    embedding_model: str = "text-embedding-3-small"
    retrieval_top_k: int = 5
    prompt_variant: str = "v3"


@lru_cache
def get_settings() -> Settings:
    return Settings()
