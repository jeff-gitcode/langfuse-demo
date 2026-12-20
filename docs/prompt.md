how to do it from my claude code prompt ?

Jeff, you can use **Claude Code to implement the entire Langfuse POC from a master prompt**, but I recommend making Claude follow a structured software development lifecycle rather than generating everything in one pass.

My recommendation is:

**Plan → Architecture → Implementation → Testing → Evaluation → Review**

Use the following approach.

## Step 1. Set up Claude Code

Open your Ubuntu WSL2 terminal:



mkdir langfuse-poc

cd langfuse-poc

claude



Inside Claude Code, run:



/init



This initializes project-level instructions through [`CLAUDE.md`](http://CLAUDE.md). Claude Code also supports planning and permission modes to control implementation. [\[](https://code.claude.com/docs/en/commands)[code.claude.com](http://code.claude.com)[\]](https://code.claude.com/docs/en/commands), [\[](https://code.claude.com/docs/en/permission-modes)[code.claude.com](http://code.claude.com)[\]](https://code.claude.com/docs/en/permission-modes)

### Install the Langfuse Agent Skill

Inside Claude Code, enter:



Install the official Langfuse Agent Skill from

[https://github.com/langfuse/skills](https://github.com/langfuse/skills)

Use this skill whenever implementing Langfuse

tracing, prompt management, evaluations,

datasets, experiments, or monitoring.



Langfuse officially provides an agent skill compatible with Claude Code. [\[](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)[langfuse.com](http://langfuse.com)[\]](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)

### Existing Langfuse Docker setup

Before starting Langfuse infrastructure, inspect existing Docker containers and host ports.

This repository has a verified local Langfuse v4 Docker Compose setup. The selected
server, worker and AI gateway image is `4.101.0`. The stack is reachable at:

- Langfuse web: `http://localhost:3000`
- AI Gateway: `http://localhost:3031`

Do not download, create, or start a duplicate Langfuse stack if this existing stack
is already healthy. Reuse the existing stack unless the architecture changes or a
clean local reinstallation is explicitly requested.

Use `.env` for generated local secrets and `.env.example` for placeholders. Never
commit `.env` or print credentials in implementation summaries. The Docker Compose
file must remain the official supported v4 deployment, and the SDK/server
compatibility must be checked before coding.

### OpenCode Go provider setup

OpenCode Go is the selected POC LLM provider. Store the key locally in `.env` as
`OPENCODE_API_KEY`. Configure:

- `LLM_PROVIDER=opencode-go`
- `OPENCODE_BASE_URL=https://opencode.ai/inference/go/openai/v1`
- `OPENCODE_MODEL=hy4-flash`
- `OPENCODE_SESSION_ID=langfuse-poc-development`

Send `x-opencode-session` on chat requests. Use the OpenAI-compatible chat
completions or Responses API supported by the OpenCode endpoint. Never place the
personal API key in `.env.example`, source files or documentation.

---

# Step 2. Copy This Master Prompt into Claude Code

This prompt instructs Claude to design, implement, test and document the project in controlled stages.



You are a Principal AI Engineer, Software Architect,

and Langfuse observability specialist.

Your task is to design and implement a comprehensive,

production-minded Langfuse Proof of Concept (POC).

PROJECT NAME:

langfuse-poc

PRIMARY OBJECTIVE:

Build a small RAG Knowledge Assistant that demonstrates

Langfuse's major capabilities and engineering best practices.

IMPORTANT:

The application should remain simple.

The primary focus is demonstrating Langfuse.

==================================================

1\. TECHNOLOGY STACK

==================================================

Use:

\- Python

\- FastAPI

\- LangChain

\- OpenCode Go through an OpenAI-compatible client

\- ChromaDB

\- Langfuse v4

\- Langfuse Python SDK v5

\- OpenTelemetry

\- Streamlit

\- Pytest

\- Docker Compose

\- GitHub Actions

Use current stable and compatible package versions.

Consult the official documentation before implementing

version-sensitive integrations.

Prefer official Langfuse SDKs and integrations.

==================================================

2\. ENGINEERING PRINCIPLES

==================================================

Follow:

\- Clean Architecture principles

\- SOLID principles where useful

\- Separation of concerns

\- Dependency injection

\- Configuration-driven development

\- Type hints

\- Structured logging

\- Secure secrets management

\- Error handling

\- Testability

\- Maintainability

\- Simple, readable code

Avoid overengineering.

Do not introduce unnecessary abstractions.

Keep observability separate from business logic.

==================================================

3\. APPLICATION REQUIREMENTS

==================================================

Build a RAG Knowledge Assistant.

Features:

1\. Document ingestion

2\. Embedding generation

3\. Vector storage

4\. Similarity search

5\. Context retrieval

6\. Prompt construction

7\. LLM generation

8\. Multi-turn conversations

9\. User feedback

10\. Simple agent tool calling

Use synthetic company policy documents.

Never use real customer information.

==================================================

4\. LANGFUSE OBSERVABILITY

==================================================

Implement:

\- End-to-end tracing

\- Nested observations

\- LLM generation tracking

\- Retrieval tracing

\- Tool-call tracing

\- Token usage

\- Cost tracking

\- Latency monitoring

\- Error tracking

\- Session tracking

\- Pseudonymous user tracking

\- Custom metadata

\- Environment tracking

Use one trace per chatbot turn.

Use session IDs for conversations.

Ensure observations have stable,

meaningful names.

Prevent duplicate traces.

==================================================

5\. PROMPT MANAGEMENT

==================================================

Integrate Langfuse Prompt Management.

Implement:

\- Centralized prompts

\- Prompt versioning

\- Prompt labels

\- Prompt retrieval

\- Prompt-to-trace linking

\- Prompt comparison

\- Prompt rollback

Create three prompt variants:

V1: Basic answering

V2: Context-grounded answering

V3: Context-grounded answering with

    explicit uncertainty handling

Demonstrate switching prompt versions

without modifying application code.

==================================================

6\. EVALUATION FRAMEWORK

==================================================

Implement:

\- Evaluation datasets

\- Dataset versioning

\- Online evaluation

\- Offline evaluation

\- LLM-as-a-Judge

\- Deterministic checks

\- Custom evaluation metrics

\- Human review workflow

\- User feedback scores

Create 50 synthetic evaluation cases.

Include:

\- Correct answers

\- Incorrect answers

\- Missing context

\- Ambiguous questions

\- Multi-document questions

\- Multi-turn conversations

\- Prompt injection attempts

\- Edge cases

Metrics:

\- Correctness

\- Faithfulness

\- Relevance

\- Completeness

\- Abstention accuracy

\- Retrieval precision

\- Retrieval recall

\- Latency

\- Token usage

\- Cost

Use expected source document IDs where relevant.

Do not treat missing evaluator results as passes.

==================================================

7\. EXPERIMENTATION

==================================================

Implement four experiment types.

Experiment A:

Compare prompt V1, V2 and V3.

Experiment B:

Compare two configured LLM models.

Experiment C:

Compare retrieval Top-K values:

3, 5 and 10.

Experiment D:

Compare model generation configurations.

For reproducibility, record:

\- Dataset version

\- Prompt version

\- Model version

\- Evaluator version

\- Application commit

\- Experiment configuration

\- Approved baseline

Support comparison of experiment results.

==================================================

8\. USER FEEDBACK

==================================================

Implement:

\- Thumbs up

\- Thumbs down

\- Optional feedback comment

\- Feedback-to-trace association

Demonstrate converting a failed interaction

into a regression test.

==================================================

9\. MONITORING

==================================================

Configure or document dashboards for:

\- Request volume

\- LLM latency

\- Token usage

\- Cost

\- Error rate

\- Evaluation quality

\- User feedback

\- Model comparison

Implement a controlled alert demonstration

where supported.

Do not claim that a feature works until verified.

==================================================

10\. SECURITY

==================================================

Implement:

\- Environment-based credentials

\- Sensitive-data masking

\- Pseudonymous user identifiers

\- Trace sampling

\- Safe error handling

\- Prompt injection test cases

\- Secure configuration defaults

Never commit secrets.

Never send real personal data to an LLM.

==================================================

11\. AGENT OBSERVABILITY

==================================================

Implement a small read-only agent.

Tools:

\- search_documents

\- get_document_metadata

Trace:

\- Agent execution

\- Model decisions

\- Tool calls

\- Tool outputs

\- Errors

\- Final response

Keep the workflow deterministic where practical.

Do not introduce a complex multi-agent system.

==================================================

12\. OPENTELEMETRY

==================================================

Demonstrate:

\- FastAPI instrumentation

\- Trace correlation

\- Parent-child spans

\- Langfuse interoperability

\- Error propagation

Avoid duplicate instrumentation.

==================================================

13\. CI/CD

==================================================

Create GitHub Actions workflows for:

\- Linting

\- Unit testing

\- Integration testing

\- Evaluation experiments

\- Regression detection

\- Quality gates

Fail the quality gate when:

\- Critical tests fail

\- Approved passing cases regress

\- Evaluator results are invalid

\- Required test cases are missing

Do not automatically approve new baselines.

==================================================

14\. DOCKER

==================================================

Provide:

\- Dockerfile

\- Docker Compose configuration

\- Persistent local development volumes

\- Environment variable examples

\- Health checks

\- Startup instructions

For self-hosted Langfuse, use the official

supported v4 deployment configuration.

Do not invent an incomplete Langfuse stack.

==================================================

15\. DOCUMENTATION

==================================================

Create:

docs/[requirements.md](http://requirements.md)

docs/[architecture.md](http://architecture.md)

docs/[implementation-plan.md](http://implementation-plan.md)

docs/[evaluation-strategy.md](http://evaluation-strategy.md)

docs/[observability.md](http://observability.md)

docs/[security.md](http://security.md)

docs/[testing.md](http://testing.md)

docs/[demo-script.md](http://demo-script.md)

docs/[production-readiness.md](http://production-readiness.md)

Also create:

[README.md](http://README.md)

[CLAUDE.md](http://CLAUDE.md)

Use Mermaid diagrams where useful.

==================================================

16\. REQUIRED IMPLEMENTATION WORKFLOW

==================================================

PHASE 1: Requirements and architecture

PHASE 2: Project scaffolding

PHASE 3: RAG implementation

PHASE 4: Langfuse observability

PHASE 5: Prompt management

PHASE 6: Evaluation framework

PHASE 7: Experiments

PHASE 8: Feedback and monitoring

PHASE 9: Security and OpenTelemetry

PHASE 10: Agent observability

PHASE 11: CI/CD

PHASE 12: Docker and deployment

PHASE 13: Final testing and documentation

For each phase:

1\. Review existing implementation.

2\. Confirm requirements.

3\. Produce a short implementation plan.

4\. Implement the feature.

5\. Write automated tests.

6\. Run relevant tests.

7\. Fix identified problems.

8\. Update documentation.

9\. Report implementation status.

10\. Identify remaining risks.

Use these statuses:

\- Complete

\- Partial

\- Blocked

\- Not Started

Never mark a feature complete without evidence.

==================================================

17\. HUMAN APPROVAL GATES

==================================================

Require human approval at these points:

Gate 1:

Architecture and technology decisions.

Gate 2:

Evaluation strategy and dataset.

Gate 3:

Approved experiment baseline.

Gate 4:

Production-readiness recommendations.

Do not deploy externally without approval.

Do not create paid cloud infrastructure

without approval.

==================================================

18\. PROJECT TRACKING

==================================================

Maintain:

docs/[progress.md](http://progress.md)

Include:

\- Current phase

\- Completed tasks

\- Remaining tasks

\- Test results

\- Known issues

\- Architecture decisions

\- Next implementation steps

Update progress after each phase.

==================================================

19\. DEFINITION OF DONE

==================================================

The project is complete when:

\- The RAG assistant works.

\- Langfuse traces are visible.

\- Nested observations are correct.

\- Model usage and latency are recorded.

\- Prompt versions can be compared.

\- Evaluation datasets run successfully.

\- Experiment results can be compared.

\- Negative feedback can be investigated.

\- CI quality gates detect regressions.

\- Sensitive data is masked.

\- Agent tool calls are traceable.

\- Documentation is complete.

\- Demo scenarios are reproducible.

Distinguish locally verified functionality from

features requiring external credentials or services.

==================================================

20\. EXECUTION INSTRUCTIONS

==================================================

First inspect the repository and environment.

Then:

1\. Identify missing dependencies.

2\. Verify Langfuse SDK/API compatibility.

3\. Produce the system architecture.

4\. Create detailed implementation tasks.

5\. Create documentation.

6\. Present the architecture for review.

Do not immediately implement everything.

Wait for architecture approval before coding.

After approval, implement one phase at a time.

At the end of each phase:

\- Run tests.

\- Update progress.

\- Summarize changes.

\- Report blockers.

\- Request approval only at defined gates.

START WITH PHASE 1.



---

# Step 3. Let Claude Create the Plan First

After you paste the master prompt, Claude should begin with architecture and requirements.

Review these documents:



docs/[requirements.md](http://requirements.md)

docs/[architecture.md](http://architecture.md)

docs/[implementation-plan.md](http://implementation-plan.md)



Once the design looks right, use this follow-up prompt.

### Architecture approval prompt



Architecture approved.

Implement Phase 2: Project Scaffolding.

Follow the approved architecture and

implementation plan.

Requirements:

1\. Create the complete project structure.

2\. Configure Python dependencies.

3\. Configure FastAPI.

4\. Configure environment variables.

5\. Integrate the Langfuse SDK.

6\. Add Docker configuration.

7\. Add initial unit tests.

8\. Update docs/[progress.md](http://progress.md).

Run all relevant tests.

Fix any failures.

Do not implement later phases yet.

Report:

\- Files created

\- Tests executed

\- Test results

\- Remaining issues

\- Next steps



---

# Step 4. Continue Implementation

For subsequent phases, you can use a reusable prompt:



Continue with the next incomplete phase

from docs/[implementation-plan.md](http://implementation-plan.md).

Before making changes:

1\. Read [CLAUDE.md](http://CLAUDE.md).

2\. Read docs/[architecture.md](http://architecture.md).

3\. Read docs/[progress.md](http://progress.md).

4\. Review the existing implementation.

Then:

1\. Implement the next phase.

2\. Follow Langfuse best practices.

3\. Add automated tests.

4\. Execute the tests.

5\. Fix identified problems.

6\. Update progress documentation.

Do not skip unfinished requirements.

Do not repeat completed work.

Do not claim successful testing without execution.

Stop at the next human approval gate.

Provide a concise implementation summary.



This is particularly useful when starting a new Claude Code session.

---

# Step 5. Use Claude Code for Code Review

After implementing a phase, you can ask:



Review the implementation against:

1\. Official Langfuse best practices

2\. Clean Architecture principles

3\. Python coding standards

4\. Security requirements

5\. Evaluation reproducibility

6\. Observability completeness

7\. Error handling

8\. Test coverage

Identify:

\- Critical issues

\- Design weaknesses

\- Missing tests

\- Incorrect Langfuse integrations

\- Unnecessary complexity

Fix confirmed issues.

Run affected tests again.

Update docs/[progress.md](http://progress.md).



Claude Code also has built-in code-review and security-review commands. [\[](https://code.claude.com/docs/en/commands)[code.claude.com](http://code.claude.com)[\]](https://code.claude.com/docs/en/commands)

---

## My Recommended Claude Code Workflow


| Stage          | Claude Code responsibility        | Your responsibility          |
| -------------- | --------------------------------- | ---------------------------- |
| Requirements   | Analyze requirements              | Review                       |
| Architecture   | Design solution                   | Approve                      |
| Planning       | Break into tasks                  | Review priorities            |
| Implementation | Write code                        | Review significant decisions |
| Testing        | Run tests and fix failures        | Review results               |
| Evaluation     | Configure and execute experiments | Approve baseline             |
| Security       | Review code and configuration     | Review findings              |
| Deployment     | Prepare deployment                | Approve external changes     |
| Documentation  | Maintain project documentation    | Review                       |
| Demo           | Prepare reproducible scenarios    | Validate outcomes            |


### One additional recommendation

Use **Langfuse's official Agent Skill** alongside Claude Code, rather than relying entirely on the master prompt. The skill provides Langfuse-specific implementation guidance, while your master prompt defines the project requirements and engineering process. [\[](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)[langfuse.com](http://langfuse.com)[\]](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)

**My preferred approach for your POC:** Start Claude Code with the master prompt, approve the architecture, and implement in controlled phases with automated testing and human approval gates.

This gives you a much better foundation than asking Claude to generate a complete application in one shot.