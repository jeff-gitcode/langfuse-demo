# Langfuse POC Monitoring

## Dashboard Views

- Request volume: chat turns per hour
- LLM latency: retrieval and generation observations
- Token usage: input, output and total usage
- Cost: generation cost details and OpenCode allowance metadata
- Error rate: failed chat and provider observations
- Evaluation quality: deterministic and judge scores
- User feedback: numeric user-feedback scores
- Model comparison: experiment runs against the approved baseline

## Controlled Alert Demonstration

Start with a low-cost alert rule: if the rolling 15-minute chat error rate exceeds
10 percent or a critical evaluation case falls below 1.0, open a manual review.

No alert should be interpreted as proof of a production incident until the
supporting trace, observation and evaluator output are inspected.
