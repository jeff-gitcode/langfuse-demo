# Langfuse POC Architecture

## Status

**Draft for Gate 1 approval.** No application code is authorized by this document until architecture approval is recorded.

## Architecture summary

```mermaid
flowchart LR
    U[Streamlit UI] --> API[FastAPI]
    API --> CHAT[RAG Chat Service]
    CHAT --> RET[Retrieval Service]
    RET --> CHROMA[(ChromaDB)]
    CHAT --> PROMPT[Prompt Service]
    PROMPT --> LF[Langfuse]
    CHAT --> LLM[OpenCode Go]
    API --> FB[Feedback Service]
    FB --> LF
    CHAT -. traces and spans .-> LF
    API -. OTEL spans .-> LF

    EVAL[Evaluation Runner] --> LF
    EVAL --> CHAT
    CI[GitHub Actions] --> EVAL
```

## Component boundaries

| Component | Responsibility |
| --- | --- |
| `app/api` | HTTP validation, routing and response contracts |
| `app/services/rag_service.py` | Coordinates retrieval, prompt rendering and generation |
| `app/services/retrieval_service.py` | Embedding generation and ChromaDB retrieval |
| `app/services/llm_service.py` | Provider configuration and generation |
| `app/services/agent_service.py` | Deterministic read-only tool orchestration |
| `app/prompts/prompt_service.py` | Langfuse prompt retrieval and label/version selection |
| `app/observability` | Langfuse spans, metadata, masking and sampling |
| `evaluations` | Dataset, deterministic evaluators, judge evaluators and experiments |
| `frontend` | Streamlit demonstration client |

## Trace model

Use one root observation named `rag-chat` for each chatbot turn. Stable child observations:

- `validate-input`
- `retrieve-context`
- `build-prompt`
- `llm-generation`
- `format-response`
- `agent-execution`
- `tool-search-documents`
- `tool-get-document-metadata`

Use Langfuse SDK generations for LLM calls. Use observation metadata for session, pseudonymous user, environment, application commit, prompt version and model.

## Deployment model

The selected primary environment is the official Langfuse v4 Docker Compose configuration, which runs web, worker, AI Gateway, ClickHouse, MinIO, Redis and Postgres. Docker Compose is limited to local or single-test-VM use.

The Langfuse stack's documented local sizing is at least 4 CPU cores, 16 GiB RAM and 100 GiB disk. The POC Docker configuration must not invent incomplete infrastructure.

## Technology decisions for approval

| Technology | Candidate version | Decision |
| --- | --- | --- |
| Langfuse server | v4 | Required by the approved SDK/server compatibility |
| Langfuse Python SDK | 5.3.0 | Current PyPI release; minimum self-hosted server 4.59.0 |
| FastAPI | 0.168.3 | Current PyPI release |
| LangChain | 1.7.0 | Candidate current major; validate provider integrations during Phase 2 |
| ChromaDB | 1.5.9 | Candidate current release |
| OpenAI SDK | 3.74.1 | OpenAI-compatible client for the OpenCode Go endpoint |
| OpenCode Go | Personal API key | Primary POC provider; base URL `/inference/go/openai/v1` |
| Default model | `hy4-flash` | Selected for lower Go list cost; live completion verified |
| Streamlit | 1.68.0 | Candidate current release |
| Python | 3.12 | Selected for broader package compatibility |
| Embedding model | `text-embedding-3-small` | Selected for the OpenAI-compatible provider route |
| Streamlit | 1.68.0 | Included in the first implementation slice |

Exact versions remain candidates until the Phase 2 compatibility test is complete and the lock file is resolved.

## Security and data handling

- Credentials come only from environment variables or secret stores.
- Synthetic documents contain no real personal or customer data.
- Trace inputs and outputs pass through configured masking before export.
- Pseudonymous users use application-generated identifiers, not names or email addresses.
- Trace sampling is configurable and defaults conservatively.
- OpenTelemetry and Langfuse must be correlated without duplicate span export.

## Failure behavior

Application behavior must not depend on Langfuse availability. SDK errors are caught and logged; a telemetry-export failure is observable as an application warning and does not change the RAG response contract.

## Open decisions for Gate 1

1. Preferred embedding model name.
2. Whether Streamlit is required in the first working slice.
3. Whether Python 3.13 remains supported by every chosen package.
