# Langfuse POC Testing

Run:

```powershell
uv run pytest -q
uv run ruff check .
docker compose -f docker-compose.poc.yml config --quiet
```

Coverage includes configuration, health, RAG prompt construction, retrieval
contracts, prompt variants, evaluation datasets, quality gates, experiment
configuration, feedback and read-only agent tool naming.
