from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.agent import router as agent_router
from app.api.chat import router as chat_router
from app.api.feedback import router as feedback_router
from app.api.health import router as health_router
from app.config import get_settings
from app.observability.langfuse_client import LangfuseFacade
from app.services.feedback_service import FeedbackService
from app.services.llm_service import LLMService
from app.services.rag_service import RAGService
from app.services.retrieval_service import RetrievalService


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    langfuse = LangfuseFacade(settings)
    app.state.settings = settings
    app.state.langfuse = langfuse
    app.state.llm = LLMService(settings)
    app.state.retrieval = RetrievalService(
        settings=settings,
        persist_directory="data/chromadb",
    )
    app.state.rag = RAGService(settings=settings)
    app.state.feedback = FeedbackService(langfuse=langfuse)
    try:
        app.state.retrieval.ingest_directory("data/policies")
    except RuntimeError:
        pass
    yield
    langfuse.shutdown()


settings = get_settings()
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
)
app.include_router(health_router)
app.include_router(chat_router)
app.include_router(feedback_router)
app.include_router(agent_router)


@app.get("/", include_in_schema=False)
def root() -> dict[str, str]:
    return {"service": settings.app_name, "status": "ok"}
