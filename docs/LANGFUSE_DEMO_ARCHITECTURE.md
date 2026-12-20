# Langfuse Demo POC Architecture

## Purpose

Automate the Langfuse POC walkthrough, evidence capture and presentation artifact
generation while keeping the POC and browser automation isolated.

## Components

- **Demo seeder:** Calls the POC API to generate 10 synthetic chat traces, 3
  agent searches and feedback scores.
- **Preflight:** Validates POC/Langfuse/Streamlit endpoints, auth state and FFmpeg.
- **Playwright:** Reuses an authenticated browser state and records one continuous
  walkthrough through the project dashboard, traces, sessions, prompts, scores,
  datasets and experiments.
- **Allure:** Converts Playwright results and attachments into an HTML report.
- **Video export:** Converts the Playwright WebM recording to H264 MP4.
- **Validator:** Checks required artifacts, sizes, screenshots and secret exposure.
- **Orchestrator:** Runs every stage and exits nonzero on a failed quality gate.

## Security

- API keys and passwords remain in `.env`.
- Playwright authentication state is Git-ignored.
- Demo data contains only synthetic policy and feedback content.
- Text validation rejects known Langfuse/OpenCode key prefixes in artifacts.
- No external deployment or paid infrastructure is included.

## Execution Flow

```mermaid
flowchart LR
  PF[Preflight] --> Seed[Demo Seeder]
  Seed --> PW[Playwright Presentation]
  PW --> Allure[Allure Report]
  PW --> WebM[WebM Recording]
  WebM --> MP4[H264 MP4]
  Allure --> Validate[Artifact Validator]
  MP4 --> Validate
```
