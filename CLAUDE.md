# Langfuse POC Repository Instructions

- `docs/implementation.md` is the source of truth.
- Follow `docs/prompt.md` for workflow and human approval gates.
- Do not implement later phases without plan approval.
- Keep OpenCode Go credentials in `.env`, never in source or documentation.
- Reuse the existing Langfuse 4.101.0 Docker stack.
- Use `hy4-flash` as the default model.
- Use Python 3.12 and exact dependencies.
- Keep Langfuse integration separate from RAG business logic.
- Update `docs/progress.md` after every implementation phase.
