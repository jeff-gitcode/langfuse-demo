how to do it from my claude code prompt ?



Jeff, the best approach is to give **Claude Code one comprehensive implementation prompt** that tells it to inspect your existing project, design the solution, write the code, run tests, fix failures, and validate the final artifacts.

Since you're building a Langfuse POC, I recommend using the official **Langfuse Agent Skill** with Claude Code. It provides Langfuse-specific implementation guidance. [\[](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)[langfuse.com](http://langfuse.com)[\]](https://langfuse.com/docs/api-and-data-platform/features/agent-skill)

## Step 1. Open Claude Code

From your existing project directory:



cd your-langfuse-poc

claude



Optionally, install the Langfuse skill:



npx skills add langfuse/skills --skill langfuse



Then paste the following prompt.

---

# Step 2. Complete Claude Code Implementation Prompt

Copy everything below into Claude Code.



\# ROLE

Act as a Principal Software Engineer, Test Automation Architect,

AI Observability Engineer, and DevOps Engineer.

Your task is to implement a complete, production-quality

Langfuse Demo POC automation solution.

Technology stack:

\- TypeScript

\- Node.js

\- Playwright

\- Allure Report

\- Langfuse SDK/API

\- FFmpeg

\- Docker where appropriate

\- GitHub Actions or existing CI/CD platform

\# OBJECTIVE

Build a fully automated system that:

1\. Prepares reproducible Langfuse demo data.

2\. Validates the Langfuse environment.

3\. Authenticates securely.

4\. Navigates through the Langfuse console.

5\. Demonstrates Langfuse features.

6\. Captures screenshots.

7\. Records a continuous 1080p browser video.

8\. Generates an Allure HTML report.

9\. Attaches screenshots and video evidence.

10\. Converts the video to MP4.

11\. Validates all generated artifacts.

12\. Supports automated CI/CD execution.

The final goal is:

ONE COMMAND → COMPLETE DEMO → VIDEO + ALLURE REPORT

IMPLEMENTATION SOURCE OF TRUTH:

Use `docs/architecture.md` as the architecture source of truth. The
implemented system is:

Streamlit -> FastAPI -> RAG/ChromaDB -> OpenCode Go `hy4-flash`
-> Langfuse v4.

The E2E workflow must distinguish direct service evidence from UI evidence:

- Call POC APIs directly for chat, retrieval, agent and feedback behavior.
- Query Langfuse observations directly for real trace and usage verification.
- Use Playwright to demonstrate corresponding Langfuse UI only after direct evidence exists.
- Record every service scene as native 1920x1080 footage.
- Keep screenshots as supporting attachments, not the primary recording.

\# IMPORTANT INSTRUCTIONS

Do not simply provide explanations or code snippets.

Actually implement the solution in this repository.

Before implementation:

\- Inspect the existing repository.

\- Identify its architecture and dependencies.

\- Read existing instructions and configuration.

\- Reuse existing components where appropriate.

\- Identify the installed Langfuse version.

\- Check the current official documentation.

\- Use the installed Langfuse Agent Skill if available.

\- Determine whether Langfuse is cloud-hosted or self-hosted.

\- Understand existing authentication mechanisms.

Do not assume that example URLs, API endpoints, selectors,

or test data already exist.

Do not use deprecated Langfuse APIs.

Do not introduce unnecessary architectural complexity.

Preserve existing functionality.

Do not modify production data.

Use a dedicated demo environment or demo project.

\# PHASE 1: REQUIREMENTS AND ARCHITECTURE

Inspect the repository.

Create:

docs/LANGFUSE_DEMO\_[ARCHITECTURE.md](http://ARCHITECTURE.md)

docs/LANGFUSE_DEMO_IMPLEMENTATION\_[PLAN.md](http://PLAN.md)

docs/LANGFUSE_DEMO_ACCEPTANCE\_[CRITERIA.md](http://CRITERIA.md)

Document:

\- Current architecture

\- Functional requirements

\- Nonfunctional requirements

\- Testing strategy

\- Recording strategy

\- Reporting strategy

\- Security requirements

\- CI/CD strategy

\- Error-handling strategy

Clearly separate:

1\. Requirements

2\. Architecture

3\. Implementation

4\. Testing

5\. Deployment

6\. Validation

Create a requirements traceability matrix.

Proceed with implementation after documenting

the architecture and assumptions.

\# PHASE 2: PROJECT STRUCTURE

Create or adapt the following structure:

langfuse-demo/

├── config/

├── scripts/

├── pages/

├── fixtures/

├── tests/

│   ├── auth/

│   ├── regression/

│   └── demo/

├── artifacts/

│   ├── videos/

│   ├── screenshots/

│   └── logs/

├── allure-results/

├── allure-report/

├── docs/

├── playwright.config.ts

├── package.json

├── .env.example

└── [README.md](http://README.md)

Reuse existing folders wherever possible.

\# PHASE 3: DEMO DATA GENERATION

Implement a deterministic Langfuse data seeder.

Generate synthetic examples for:

\- Successful LLM traces

\- Failed LLM traces

\- Nested spans

\- LLM generations

\- RAG retrieval

\- Embeddings where supported

\- Agent execution

\- Token usage

\- Cost information

\- Latency information

\- Prompt versions

\- Evaluation scores

\- Evaluation datasets

\- Experiments

\- Conversation sessions

\- User feedback

Use the current supported Langfuse SDK/API.

Do not fabricate unsupported metrics or features.

Use predictable demo identifiers.

Example naming convention:

demo-rag-request

demo-agent-workflow

demo-llm-generation

demo-evaluation

demo-error-trace

Requirements:

\- Idempotent execution

\- Unique demo run identifier

\- No production data

\- No hardcoded secrets

\- Reusable fixtures

\- Proper logging

\- Retry with bounded backoff for transient failures

\- API verification after seeding

Do not begin browser recording until mandatory

demo data is confirmed available.

\# PHASE 4: AUTHENTICATION

Implement secure Playwright authentication.

Requirements:

\- Dedicated demo account

\- Reusable authentication state

\- Session expiration detection

\- Login recovery

\- No credentials in source control

\- No credentials in videos

\- No authentication tokens in Allure attachments

Use environment variables.

Create .env.example.

Update .gitignore.

\# PHASE 5: PAGE OBJECT MODEL

Implement reusable page objects for:

1\. DashboardPage

2\. TracesPage

3\. TraceDetailPage

4\. SessionsPage

5\. PromptsPage

6\. EvaluationPage

7\. DatasetsPage

8\. ExperimentsPage

Requirements:

\- Prefer accessible role-based locators.

\- Avoid brittle CSS selectors.

\- Avoid arbitrary sleeps for application readiness.

\- Use Playwright auto-waiting.

\- Use explicit assertions.

\- Handle loading and empty states.

\- Handle navigation failures.

\- Verify locators against the actual installed UI.

Use a clear separation of responsibilities.

Page objects should handle UI interactions.

Tests should define scenarios and assertions.

\# PHASE 6: DEMO SCENARIOS

Implement the following scenarios.

TC01: Dashboard Overview
TC02: LLM Tracing
TC03: Nested Spans and Generations
TC04: Token Usage Monitoring
TC05: LLM Cost Monitoring
TC06: Latency Monitoring
TC07: Session Tracking
TC08: Prompt Management
TC09: Prompt Version Comparison
TC10: Evaluation Scores
TC11: Evaluation Datasets
TC12: Experiment Comparison
TC13: Failed Trace Investigation
TC14: Agent Workflow Observability
TC15: User Feedback

Direct verification requirements:

- TC02 and TC03 require direct Langfuse lookup by `trace_id` and observations `rag-chat`, `retrieve-context`, `llm-generation`.
- TC04-TC06 require real usage, cost and latency fields or explicit unavailable status.
- TC07 requires session ID `demo-session-main`.
- TC08-TC09 require prompt name `rag-answer` and versions `v1`, `v2`, `v3`.
- TC10 requires named score `user_feedback` linked to a known chat trace.
- TC11 requires dataset `langfuse-e2e-dataset-v1` with 50 cases.
- TC12 requires experiment `langfuse-e2e-experiment-v1` and baseline `V3 + hy4-flash + Top-K 5 + temperature 0.0`.
- TC13 requires real trace `demo-error-trace` with `level=ERROR`.
- TC14 requires real trace `demo-agent-workflow` with `agent-execution`, `search_documents` and `get_document_metadata`.
- TC15 requires direct `POST /feedback` calls with positive and negative scores linked to known traces.

For each scenario:

\- Navigate to the correct screen.

\- Verify the expected demonstration data.

\- Assert the important UI elements.

\- Capture screenshot evidence.

\- Create descriptive Allure steps.

\- Record test status.

\- Handle unexpected failures.

If a feature is unavailable in the installed

Langfuse version, document the limitation

rather than pretending it works.

\# PHASE 7: VIDEO RECORDING

Implement a dedicated presentation workflow.

Requirements:

\- Chromium

\- 1920x1080 resolution

\- One browser context

\- One continuous recording

\- Stable navigation

\- No unnecessary browser tabs

\- No login screen in the final recording

\- Readable UI text

\- Consistent viewport

\- Presentation-friendly pacing

\- No credentials or sensitive information

Recording flow:

1\. Dashboard overview

2\. Trace list

3\. Trace details

4\. Nested spans

5\. Token and cost information

6\. Prompt management

7\. Prompt versioning

8\. Evaluation results

9\. Datasets and experiments

10\. Final summary

Do not use fixed delays for synchronization.

Short presentation pauses are acceptable

after a screen has been verified as ready.

Save:

artifacts/videos/langfuse-demo.webm

Ensure the browser context closes cleanly

before processing the recording.

Implement a reliable recording lifecycle

that preserves the video after errors.

\# PHASE 8: ALLURE REPORTING

Configure allure-playwright.

Generate structured reporting using:

Epic:

Langfuse Demo POC

Features:

\- Observability

\- Prompt Management

\- Evaluation

\- Agent Monitoring

Stories:

Individual feature demonstrations

Each test must include:

\- Descriptive test name

\- Execution steps

\- Pass/fail result

\- Screenshot evidence

\- Video attachment

\- Failure details where applicable

Use testInfo.attach or supported Allure APIs.

Ensure videos are fully saved before attachment.

Verify that attachments actually appear

in the generated HTML report.

Do not assume configuration alone guarantees

successful video attachment.

Generate:

allure-results/

allure-report/

\# PHASE 9: VIDEO EXPORT

Implement automatic video conversion.

Input:

artifacts/videos/langfuse-demo.webm

Output:

artifacts/videos/langfuse-demo.mp4

Use FFmpeg.

Recommended output:

\- H.264

\- 1920x1080

\- yuv420p

\- faststart

\- High visual quality

Validate:

\- File exists

\- Nonzero size

\- Expected resolution

\- Valid codec

\- Expected duration

\- Successful decoding

Use ffprobe and FFmpeg where appropriate.

Do not declare success if conversion fails.

\# PHASE 10: ERROR HANDLING

Handle:

\- Missing environment variables

\- Langfuse unavailable

\- Authentication failure

\- Expired browser session

\- Missing demo data

\- API timeout

\- Slow dashboard

\- Missing UI elements

\- Unexpected navigation

\- Browser crash

\- Missing video

\- Failed conversion

\- Missing Allure attachments

\- Insufficient disk space

Requirements:

\- Descriptive exceptions

\- Structured logging

\- Bounded retries

\- Screenshot on UI failure

\- Playwright traces for debugging

\- Preserve failure evidence

\- Correct process exit codes

Never hide failures by reporting false success.

\# PHASE 11: ORCHESTRATION

Implement:

npm run demo:seed

npm run demo:preflight

npm run demo:test

npm run demo:record

npm run demo:report

npm run demo:validate

npm run demo:all

The command:

npm run demo:all

must execute the complete workflow.

Sequence:

1\. Validate environment

2\. Seed demo data

3\. Verify data

4\. Execute regression checks

5\. Record demonstration

6\. Generate Allure report

7\. Export MP4

8\. Verify all deliverables

9\. Produce execution summary

Avoid duplicate recordings.

Preserve diagnostic artifacts when failures occur.

\# PHASE 12: CI/CD

Inspect the repository's existing CI/CD setup.

Reuse the existing platform if present.

Otherwise, implement GitHub Actions.

Pipeline requirements:

\- Install dependencies

\- Install Playwright Chromium

\- Install FFmpeg

\- Configure secrets

\- Run preflight checks

\- Seed demo data

\- Execute tests

\- Record walkthrough

\- Generate Allure

\- Export MP4

\- Validate artifacts

\- Publish downloadable artifacts

Upload diagnostic evidence even on test failure.

Never publish secrets or authentication state.

Make the pipeline fail when mandatory

acceptance criteria are not satisfied.

\# PHASE 13: QUALITY VALIDATION

Implement automatic quality gates.

Mandatory checks:

1\. Langfuse environment accessible.

2\. Authentication succeeds.

3\. Demo data is available.

4\. Mandatory UI scenarios pass.

5\. Screenshots exist.

6\. Continuous WebM exists.

7\. MP4 exists and is playable.

8\. Resolution is 1920x1080.

9\. Allure report exists.

10\. Required attachments are present.

11\. No secrets appear in artifacts.

12\. Critical errors are reported.

13\. Entire workflow can be rerun.

Create:

artifacts/validation-summary.json

Include:

\- Execution status

\- Test counts

\- Failed scenarios

\- Video validation results

\- Report validation results

\- Artifact locations

\- Outstanding limitations

\# PHASE 14: DOCUMENTATION

Create a complete README covering:

\- Prerequisites

\- Installation

\- Environment setup

\- Langfuse configuration

\- Authentication setup

\- Running individual stages

\- Running the whole demo

\- Accessing Allure

\- Finding recorded videos

\- CI/CD execution

\- Troubleshooting

\- Security considerations

Provide real executable commands.

\# PHASE 15: EXECUTION AND VERIFICATION

Do not stop after writing implementation code.

Run the relevant installation, build, lint,

type-check, and testing commands.

Execute the complete POC where the required

environment and permissions are available.

Fix errors caused by your implementation.

Validate the final video and Allure artifacts.

Do not report unexecuted tests as passing.

If real execution is blocked by missing

credentials, infrastructure, or permissions,

document the blocker precisely.

Provide a final report containing:

1\. Changes implemented

2\. Files created or modified

3\. Commands executed

4\. Actual test results

5\. Artifacts generated

6\. Remaining problems

7\. Acceptance criteria status

\# DEFINITION OF DONE

The implementation is complete only when:

\- npm run demo:all works successfully.

\- Mandatory Langfuse features are demonstrated.

\- Playwright automation passes.

\- A continuous video is generated.

\- MP4 export succeeds.

\- Allure displays the necessary evidence.

\- Quality gates pass.

\- Documentation is complete.

\- The workflow is repeatable.

IMPORTANT:

Prioritize a working end-to-end solution

over architectural complexity.

Implement incrementally.

Validate every major stage.

Do not claim completion without evidence.

Begin by inspecting the repository,

then proceed through implementation and validation.



---

## Step 3. Add One Extra Instruction

After pasting the main prompt, I recommend sending this follow-up:



Before you finish, perform an independent implementation review.

Act as a senior QA Automation Architect.

Review the complete Langfuse Demo POC for:

1\. Missing requirements

2\. Incomplete implementations

3\. Incorrect Playwright usage

4\. Unstable selectors

5\. Authentication vulnerabilities

6\. Incomplete Allure attachments

7\. Video recording failures

8\. Missing error handling

9\. CI/CD reliability

10\. Unverified acceptance criteria

Create a gap analysis with:

\- Requirement

\- Implementation status

\- Evidence

\- Severity

\- Required correction

Fix all critical and high-severity issues.

Run the validation suite again.

Do not mark any requirement complete

without execution evidence.

Provide the final acceptance report.



## Step 4. Recommended Claude Code Workflow

For a complex project like this, I'd use two passes:

**Pass 1: Architecture review**

Start Claude Code in Plan Mode, which allows it to inspect the project and propose changes without modifying files. [\[](https://support.claude.com/en/articles/14553413-claude-code-cheatsheet)[support.claude.com](http://support.claude.com)[\]](https://support.claude.com/en/articles/14553413-claude-code-cheatsheet)



claude --permission-mode plan



Paste the prompt and review the architecture.

**Pass 2: Implementation**

Start a normal Claude Code session:



claude



Ask:



Implement the approved Langfuse Demo POC plan.

Complete all implementation stages and available validation.

Preserve existing functionality.

Do not stop after creating the initial project structure.

Report blockers honestly and provide execution evidence.



Keep approvals enabled for sensitive actions such as installing dependencies, changing external services, or modifying data. Claude Code supports fine-grained permission controls. [\[](https://code.claude.com/docs/en/permissions)[code.claude.com](http://code.claude.com)[\]](https://code.claude.com/docs/en/permissions)

---

### My recommendation for your POC

Jeff, since you're exploring AI-assisted SDLC workflows, I would make this Claude Code implementation itself a small example of your preferred development process:

**Requirements → Architecture → Implementation → Testing → Quality Review → Deliverables**

The prompt deliberately requires evidence at each stage instead of letting Claude produce an impressive-looking project that has never actually run.

**The key improvement is the Definition of Done:** Claude Code must demonstrate that both the automated Langfuse walkthrough and the Allure evidence work, not merely report that their code has been created.

I structured the prompt around implementation, verification, and independent review so you can reuse it directly in your existing repository.