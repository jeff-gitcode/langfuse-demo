from typing import Annotated

from fastapi import APIRouter, Depends

from app.config import Settings
from app.observability.langfuse_client import LangfuseFacade
from app.services.llm_service import LLMService

router = APIRouter(tags=["health"])


def get_health_settings() -> Settings:
    from app.config import get_settings

    return get_settings()


SettingsDep = Annotated[Settings, Depends(get_health_settings)]


def get_health_langfuse(
    settings: SettingsDep,
) -> LangfuseFacade:
    return LangfuseFacade(settings)


def get_health_llm(
    settings: SettingsDep,
) -> LLMService:
    return LLMService(settings)


@router.get("/health")
def health(
    settings: SettingsDep,
    langfuse: Annotated[LangfuseFacade, Depends(get_health_langfuse)],
    llm: Annotated[LLMService, Depends(get_health_llm)],
) -> dict[str, object]:
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "environment": settings.app_env,
        "langfuse": {
            "configured": langfuse.configured,
            "reachable": langfuse.auth_check(),
        },
        "llm": llm.get_provider_status(),
    }
