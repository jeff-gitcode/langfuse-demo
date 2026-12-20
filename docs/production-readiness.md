# Langfuse POC Production Readiness

## Ready for Local POC

- FastAPI and Streamlit health checks
- OpenCode Go provider configuration
- Langfuse v4 Docker stack reuse
- ChromaDB persistence
- Trace and observation metadata
- Feedback, agent search and CI workflows
- Synthetic-only policy documents

## Not Production Ready

- Enterprise authentication and authorization
- Secret vault integration
- High availability and backup
- Horizontal scaling
- Full 50-case baseline execution
- LLM-as-a-Judge live calibration
- Prometheus dashboards or managed alerting
- Kubernetes or external infrastructure

## Stop Conditions

Do not deploy externally without target approval. Do not publish an image or
create paid infrastructure. Re-run the complete quality gate and baseline
approval before production rollout.
